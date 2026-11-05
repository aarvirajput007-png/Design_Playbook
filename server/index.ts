// keys live in a local .env (gitignored); missing file is fine
try { process.loadEnvFile(); } catch { /* no .env */ }
import express from 'express';
import type { DiscoverEntry, IconEntry, LibraryItem, PatternRef, UxLaw } from '../src/types.ts';
import { readJson, writeJson } from './store.ts';
import { entryId, getDiscover, tagFor } from './discover.ts';
import { assetsRouter } from './assets.ts';
import { logosRouter } from './logos.ts';
import { trendsRouter } from './trends.ts';
import { illustrationFamiliesRouter } from './illustrationFamilies.ts';
import { lessonsRouter } from './lessons.ts';
import { KITS } from '../src/styles/kits.ts';
import { tasteToKit, type TasteProfile, type TasteLibrary } from '../src/taste/types.ts';
import { measureBoard, findDrift } from '../src/brain/measure.ts';
import { tellFromProject } from '../src/brain/told.ts';
import { boardIdFor, brainFile, type Brain, type LearnedRule, type DriftDecision, type PatternRule, type ProjectStatus } from '../src/brain/types.ts';
import { appendFile, mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LOGIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../scripts/logic');

const PORT = 5180;
const app = express();
// Last "Copy for Figma" payload, so the Figma plugin can insert it without a paste step.
let figmaLast: { at: number; payload: unknown } | null = null;
app.use('/api/figma', (req, res, next) => {
  // the plugin UI runs in a null-origin iframe
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return void res.sendStatus(204);
  next();
});
app.post('/api/figma/last', express.json({ limit: '20mb' }), (req, res) => {
  figmaLast = { at: Date.now(), payload: req.body };
  res.json({ ok: true });
});
app.get('/api/figma/last', (_req, res) => {
  if (!figmaLast) return void res.status(404).json({ error: 'Nothing copied yet' });
  res.json(figmaLast);
});

// Studio projects: one JSON file each under data/projects/, so Claude Code can write specialist
// work (drafts, questions, discussion rounds) into the same file the app edits
const PROJECTS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/projects');
// screenshots brought into critique / add-on projects
const STUDIO_IMG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/studio');
const projectFile = (id: string) => (/^[a-z0-9-]{1,80}$/.test(id) ? path.join(PROJECTS_DIR, `${id}.json`) : null);
app.get('/api/projects', async (_req, res) => {
  const files = (await readdir(PROJECTS_DIR).catch(() => [] as string[])).filter((f) => f.endsWith('.json') && !f.endsWith('.brain.json'));
  const list = [];
  for (const f of files) {
    try {
      const p = JSON.parse(await readFile(path.join(PROJECTS_DIR, f), 'utf8'));
      list.push(p);
    } catch {
      /* a half-written file is skipped, never fatal */
    }
  }
  list.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  res.json(list);
});
app.get('/api/projects/:id', async (req, res) => {
  const file = projectFile(req.params.id);
  if (!file) return void res.status(400).json({ error: 'Bad project id' });
  try {
    res.json(JSON.parse(await readFile(file, 'utf8')));
  } catch {
    res.status(404).json({ error: 'No such project' });
  }
});
// The project brain: Told (project + kit + taste) and Measured (the Board) are rebuilt whenever
// either source changed; Learned rules and drift decisions are the only parts written by hand.
const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/i;
async function kitFor(brand: string | undefined) {
  if (!brand) return null;
  const kit = KITS.find((k) => k.id === brand);
  if (kit) return kit;
  if (brand.startsWith('taste-')) {
    const profile = await readJson<TasteProfile | null>(`taste/profiles/${brand.slice(6)}.json`, null);
    return profile ? tasteToKit(profile) : null;
  }
  return null;
}
async function loadBrain(id: string, refresh: boolean): Promise<Brain | null> {
  const project = await readJson<import('../src/studio/types.ts').Project | null>(`projects/${id}.json`, null);
  if (!project) return null;
  const board = await readJson<import('../src/board/types.ts').BoardDoc | null>(`boards/${boardIdFor(id)}.json`, null);
  const prev = await readJson<Brain | null>(brainFile(id), null);
  const stale = refresh || !prev || prev.projectUpdatedAt !== project.updatedAt || (prev.measured?.boardUpdatedAt ?? null) !== (board?.updatedAt ?? null) || !!board !== !!prev.measured;
  if (!stale) return prev;
  const [kit, taste] = await Promise.all([kitFor(project.brand), readJson<TasteLibrary>('taste/references.json', { about: '', references: [] })]);
  const told = tellFromProject(project, kit, taste.references);
  const measured = board ? measureBoard(board, told.kit) : null;
  const brain: Brain = {
    id,
    version: 1,
    told,
    measured,
    drift: findDrift(told, measured, board?.grid?.base ?? 4),
    decisions: prev?.decisions ?? {},
    learned: prev?.learned ?? [],
    patterns: prev?.patterns ?? [],
    status: prev?.status,
    projectUpdatedAt: project.updatedAt,
    builtAt: new Date().toISOString(),
  };
  await writeJson(brainFile(id), brain);
  return brain;
}
app.get('/api/projects/:id/brain', async (req, res) => {
  if (!PROJECT_ID.test(req.params.id)) return void res.status(400).json({ error: 'Bad project id' });
  const brain = await loadBrain(req.params.id, req.query.refresh === '1');
  if (!brain) return void res.status(404).json({ error: 'No such project' });
  res.json(brain);
});
app.put('/api/projects/:id/brain', express.json({ limit: '4mb' }), async (req, res) => {
  if (!PROJECT_ID.test(req.params.id)) return void res.status(400).json({ error: 'Bad project id' });
  const brain = await loadBrain(req.params.id, false);
  if (!brain) return void res.status(404).json({ error: 'No such project' });
  const body = req.body as { learned?: LearnedRule[]; decisions?: Record<string, DriftDecision>; patterns?: PatternRule[]; status?: ProjectStatus };
  if (Array.isArray(body.learned)) brain.learned = body.learned;
  if (Array.isArray(body.patterns)) brain.patterns = body.patterns;
  if (body.status && typeof body.status === 'object') brain.status = body.status;
  if (body.decisions && typeof body.decisions === 'object') brain.decisions = body.decisions;
  await writeJson(brainFile(req.params.id), brain);
  res.json(brain);
});
app.put('/api/projects/:id', express.json({ limit: '12mb' }), async (req, res) => {
  const file = projectFile(req.params.id);
  const body = req.body as { id?: string; updatedAt?: string };
  if (!file || body?.id !== req.params.id) return void res.status(400).json({ error: 'Body must be a project whose id matches the URL' });
  // refuse to overwrite newer work (e.g. a discussion round the engine just wrote)
  try {
    const current = JSON.parse(await readFile(file, 'utf8'));
    const base = req.get('if-unmodified-since');
    if (base && current.updatedAt && String(current.updatedAt) > base) {
      return void res.status(409).json({ error: 'The project changed since you opened it', project: current });
    }
  } catch {
    /* new project */
  }
  const saved = { ...body, updatedAt: new Date().toISOString() } as typeof body & { existingScreen?: { image?: string } };
  // a pasted or uploaded screenshot arrives as a data URL; store it as a file, keep the path
  const shot = saved.existingScreen?.image?.match(/^data:image\/(png|jpe?g|webp);base64,(.+)$/);
  if (shot && saved.existingScreen) {
    await mkdir(STUDIO_IMG, { recursive: true });
    const name = `${req.params.id}-${Date.now()}.${shot[1] === 'jpeg' ? 'jpg' : shot[1]}`;
    await writeFile(path.join(STUDIO_IMG, name), Buffer.from(shot[2], 'base64'));
    saved.existingScreen.image = `/studio/${name}`;
  }
  await mkdir(PROJECTS_DIR, { recursive: true });
  const tmp = `${file}.tmp`;
  await writeFile(tmp, JSON.stringify(saved, null, 2) + '\n');
  await rename(tmp, file);
  res.json(saved);
});
app.delete('/api/projects/:id', async (req, res) => {
  const file = projectFile(req.params.id);
  if (!file) return void res.status(400).json({ error: 'Bad project id' });
  await unlink(file).catch(() => {});
  res.json({ ok: true });
});

// Board design files: one JSON file each under data/boards/
const BOARDS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/boards');
const boardFile = (id: string) => (/^[a-z0-9-]{1,80}$/.test(id) ? path.join(BOARDS_DIR, `${id}.json`) : null);
/**
 * The file browser only needs a thumbnail: send each board's first page down to three levels deep,
 * without embedded image data, instead of the whole file (a Studio export can be 2 MB and 2,000+
 * layers, and drawing all of that per card made the browser sluggish to hover and click).
 * The editor still loads the full file from /api/boards/:id.
 */
type PNode = { id: string; parent: string; children: string[]; fills?: { src?: string; type?: string }[] };
function previewOf(doc: { pages?: { id: string; children: string[] }[]; nodes?: Record<string, PNode> } & Record<string, unknown>) {
  const page = doc.pages?.[0];
  const nodes: Record<string, PNode> = {};
  const keep = (id: string, depth: number) => {
    const n = doc.nodes?.[id];
    if (!n || depth > 3) return;
    nodes[id] = {
      ...n,
      children: depth === 3 ? [] : n.children,
      fills: (n.fills ?? []).map((f) => (f.type === 'IMAGE' && f.src?.startsWith('data:') ? { ...f, type: 'SOLID', src: undefined } : f)),
    };
    if (depth < 3) n.children.forEach((c) => keep(c, depth + 1));
  };
  page?.children.forEach((c) => keep(c, 1));
  const { system: _s, comments: _c, ...rest } = doc;
  return { ...rest, nodes, preview: true } as Record<string, unknown> & { updatedAt?: string };
}
app.get('/api/boards', async (_req, res) => {
  const files = (await readdir(BOARDS_DIR).catch(() => [] as string[])).filter((f) => f.endsWith('.json'));
  const list = [];
  for (const f of files) {
    try {
      const L = live.get(f.replace(/\.json$/, ''));
      list.push(previewOf(L ? L.doc : JSON.parse(await readFile(path.join(BOARDS_DIR, f), 'utf8'))));
    } catch {
      /* skip a half-written file */
    }
  }
  list.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  res.json(list);
});
/*
 * Saving works the way Figma describes it: the editor sends only the layers that changed (PATCH),
 * the server applies them to its live copy and appends them to a journal, and writes a full
 * snapshot now and then. Loading = snapshot + journal. Images live outside the document, once each,
 * named by their content hash, so a board stays small and a save stays a few kilobytes.
 */
type BDoc = Record<string, unknown> & { id: string; nodes: Record<string, Record<string, unknown>>; pages: unknown[]; version?: number; updatedAt?: string };
type BPatch = { nodes?: Record<string, Record<string, unknown> | null>; pages?: unknown[]; meta?: Record<string, unknown>; /** the version the client last saw: a patch built on an older board is stale */ base?: number };
const ASSET_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/board-assets');
const journalFile = (id: string) => path.join(BOARDS_DIR, `${id}.journal.ndjson`);
const live = new Map<string, { doc: BDoc; pending: number; timer?: ReturnType<typeof setTimeout> }>();

/** data: images → files under data/board-assets, referenced by URL. Returns whether anything moved. */
async function externalise(nodes: Record<string, Record<string, unknown> | null>): Promise<boolean> {
  let moved = false;
  for (const n of Object.values(nodes)) {
    if (!n) continue;
    for (const key of ['fills', 'strokes'] as const) {
      const list = n[key] as { src?: string }[] | undefined;
      if (!Array.isArray(list)) continue;
      for (const f of list) {
        const m = typeof f?.src === 'string' ? f.src.match(/^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,(.+)$/) : null;
        if (!m) continue;
        const bytes = Buffer.from(m[2], 'base64');
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1] === 'svg+xml' ? 'svg' : m[1];
        const name = `${createHash('sha1').update(bytes).digest('hex')}.${ext}`;
        await mkdir(ASSET_DIR, { recursive: true });
        await writeFile(path.join(ASSET_DIR, name), bytes, { flag: 'wx' }).catch(() => {}); // already there: same content
        f.src = `/api/board-assets/${name}`;
        moved = true;
      }
    }
  }
  return moved;
}

function applyPatch(doc: BDoc, p: BPatch) {
  for (const [id, n] of Object.entries(p.nodes ?? {})) {
    if (n === null) delete doc.nodes[id];
    else doc.nodes[id] = n;
  }
  if (p.pages) doc.pages = p.pages;
  for (const [k, v] of Object.entries(p.meta ?? {})) {
    if (k === 'nodes' || k === 'pages' || k === 'id') continue;
    if (v === null) delete doc[k];
    else doc[k] = v;
  }
}

async function writeSnapshot(id: string) {
  const L = live.get(id);
  const file = boardFile(id);
  if (!L || !file) return;
  if (L.timer) clearTimeout(L.timer);
  L.timer = undefined;
  const count = L.pending;
  await mkdir(BOARDS_DIR, { recursive: true });
  const tmp = `${file}.tmp`;
  await writeFile(tmp, JSON.stringify(L.doc) + '\n');
  // keep the last five snapshots next to the file, so any bad write can be undone by hand
  for (let i = 4; i >= 1; i--) await rename(`${file}.bak${i}`, `${file}.bak${i + 1}`).catch(() => {});
  await rename(file, `${file}.bak1`).catch(() => {});
  await rename(tmp, file);
  // the snapshot holds everything journaled so far; start the journal again
  if (L.pending === count) {
    await unlink(journalFile(id)).catch(() => {});
    L.pending = 0;
  }
}

function scheduleSnapshot(id: string) {
  const L = live.get(id);
  if (!L) return;
  if (L.pending >= 200) return void writeSnapshot(id);
  if (L.timer) clearTimeout(L.timer);
  L.timer = setTimeout(() => void writeSnapshot(id), 5000);
}

async function loadLive(id: string): Promise<BDoc | null> {
  const hit = live.get(id);
  if (hit) return hit.doc;
  const file = boardFile(id);
  if (!file) return null;
  let doc: BDoc;
  try {
    doc = JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return null;
  }
  let pending = 0;
  const journal = await readFile(journalFile(id), 'utf8').catch(() => '');
  for (const line of journal.split('\n')) {
    if (!line.trim()) continue;
    try {
      applyPatch(doc, JSON.parse(line));
      doc.version = (doc.version ?? 0) + 1;
      pending++;
    } catch {
      break; // a half-written last line: everything before it stands
    }
  }
  live.set(id, { doc, pending });
  // boards saved before images moved out: migrate once
  if ((await externalise(doc.nodes)) || pending) await writeSnapshot(id);
  return doc;
}

app.get('/api/boards/:id', async (req, res) => {
  const doc = await loadLive(req.params.id);
  if (!doc) return void res.status(boardFile(req.params.id) ? 404 : 400).json({ error: 'No such board' });
  res.json(doc);
});
app.put('/api/boards/:id', express.json({ limit: '60mb' }), async (req, res) => {
  const file = boardFile(req.params.id);
  const body = req.body as BDoc;
  if (!file || body?.id !== req.params.id) return void res.status(400).json({ error: 'Body must be a board whose id matches the URL' });
  // a board whose pages point at layers it doesn't have is damaged: never let that overwrite a good copy
  const missing = (body.pages as { children?: string[] }[] | undefined)?.flatMap((p) => (p.children ?? []).filter((c) => !body.nodes?.[c])) ?? [];
  await mkdir(BOARDS_DIR, { recursive: true });
  await appendFile(path.join(BOARDS_DIR, `${req.params.id}.patch.log`), `${new Date().toISOString()} PUT nodes=${Object.keys(body.nodes ?? {}).length} missingRoots=${missing.length}\n`);
  if (missing.length && !req.query.force) return void res.status(409).json({ error: `Refused: ${missing.length} page layer(s) are missing from the board`, ids: missing.slice(0, 20) });
  await externalise(body.nodes ?? {});
  const prev = live.get(req.params.id);
  if (prev?.timer) clearTimeout(prev.timer);
  const doc = { ...body, updatedAt: new Date().toISOString(), version: (prev?.doc.version ?? body.version ?? 0) + 1 };
  live.set(req.params.id, { doc, pending: prev?.pending ?? 0 });
  await writeSnapshot(req.params.id);
  res.json({ ok: true, updatedAt: doc.updatedAt, version: doc.version });
});
/** Only the layers that changed: { nodes: { id: layer | null }, pages?, meta? }. */
app.patch('/api/boards/:id', express.json({ limit: '30mb' }), async (req, res) => {
  const id = req.params.id;
  const doc = await loadLive(id);
  if (!doc) return void res.status(404).json({ error: 'No such board' });
  const patch = req.body as BPatch;
  // a real delete removes a whole subtree; a patch that would leave a deleted layer's children behind
  // is corruption (or a stale client), never an edit — refuse it and keep the evidence
  const gone = Object.entries(patch.nodes ?? {}).filter(([, n]) => n === null).map(([k]) => k);
  const goneSet = new Set(gone);
  // a child counts as orphaned only if, after this patch, it still exists and still points at the deleted layer
  // (an undo of "create component set" deletes the set and moves its variant back to the page in one patch)
  const parentAfter = (c: string) => {
    const p = patch.nodes?.[c];
    return p === null ? undefined : p ? (p.parent as string | undefined) : (doc.nodes[c]?.parent as string | undefined);
  };
  const orphaning = gone.filter((k) => (doc.nodes[k]?.children as string[] | undefined)?.some((c) => doc.nodes[c] && !goneSet.has(c) && parentAfter(c) === k));
  const added = Object.values(patch.nodes ?? {}).filter((n) => n !== null).length;
  await mkdir(BOARDS_DIR, { recursive: true });
  await appendFile(path.join(BOARDS_DIR, `${id}.patch.log`), `${new Date().toISOString()} ua=${JSON.stringify(req.headers['user-agent'] ?? '').slice(0, 40)} +${added} -${gone.length}${orphaning.length ? ` ORPHANING ${orphaning.length}: ${orphaning.slice(0, 5).join(',')}` : ''}${patch.pages ? ' pages' : ''}${patch.meta ? ' meta:' + Object.keys(patch.meta).join('/') : ''}\n`);
  if (orphaning.length) return void res.status(409).json({ error: `Refused: the patch deletes ${orphaning.length} layer(s) but leaves their children in place`, ids: orphaning.slice(0, 20) });
  // a patch built on an older version of the board (another tab or an export wrote in between) must be
  // rebuilt on the current board by the client, the way Figma reconciles edits made offline
  if (patch.base !== undefined && patch.base !== (doc.version ?? 0)) return void res.status(409).json({ stale: true, version: doc.version ?? 0, error: `Stale: the board is at version ${doc.version ?? 0}, the patch was built on ${patch.base}` });
  // page lists may only point at layers the board has (after this patch's additions)
  const willHave = (id: string) => (patch.nodes && id in patch.nodes ? patch.nodes[id] !== null : !!doc.nodes[id]);
  const badRefs = ((patch.pages ?? []) as { children?: string[] }[]).flatMap((pg) => (pg.children ?? []).filter((c) => !willHave(c)));
  if (badRefs.length) return void res.status(409).json({ error: `Refused: page lists point at ${badRefs.length} layer(s) the board doesn't have`, ids: badRefs.slice(0, 20) });
  await externalise(patch.nodes ?? {}); // a pasted image travels as data once, then lives as a file
  applyPatch(doc, patch);
  doc.version = (doc.version ?? 0) + 1;
  doc.updatedAt = new Date().toISOString();
  const L = live.get(id)!;
  await appendFile(journalFile(id), JSON.stringify({ ...patch, base: undefined, meta: { ...(patch.meta ?? {}), updatedAt: doc.updatedAt } }) + '\n');
  L.pending++;
  scheduleSnapshot(id);
  res.json({ ok: true, updatedAt: doc.updatedAt, version: doc.version });
});
/** Figma's clipboard carries image hashes, not pixels: fetch them from Figma's image service (as the
 *  Figma app does), check each against its SHA-1, and keep them with the board's other images. */
app.post('/api/board-figma-images', express.json(), async (req, res) => {
  const { fileKey, hashes } = req.body as { fileKey?: string; hashes?: string[] };
  const want = [...new Set((hashes ?? []).filter((h) => /^[a-f0-9]{40}$/.test(h)))];
  if (!fileKey || !/^[\w-]{1,128}$/.test(fileKey) || !want.length) return void res.json({});
  const out: Record<string, string> = {};
  try {
    const batch = await fetch(`https://www.figma.com/file/${encodeURIComponent(fileKey)}/image/batch`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sha1s: want, needs_compressed_textures: false }), signal: AbortSignal.timeout(15000) });
    const urls = ((await batch.json()) as { meta?: { s3_urls?: Record<string, string> } }).meta?.s3_urls ?? {};
    await mkdir(ASSET_DIR, { recursive: true });
    await Promise.all(
      want.map(async (h) => {
        if (!urls[h]) return;
        const r = await fetch(urls[h], { signal: AbortSignal.timeout(15000) }).catch(() => null);
        if (!r?.ok) return;
        const bytes = Buffer.from(await r.arrayBuffer());
        if (createHash('sha1').update(bytes).digest('hex') !== h) return;
        const ext = bytes[0] === 0x89 ? 'png' : bytes[0] === 0x47 ? 'gif' : bytes[0] === 0x52 ? 'webp' : 'jpg';
        await writeFile(path.join(ASSET_DIR, `${h}.${ext}`), bytes, { flag: 'wx' }).catch(() => {});
        out[h] = `/api/board-assets/${h}.${ext}`;
      }),
    );
  } catch {
    /* offline or not allowed: the paste keeps placeholders */
  }
  res.json(out);
});
/** A font file (static TTF per weight) for shaping text that is copied to Figma: Figma draws pasted
 *  text from glyph outlines sent with it. Fetched once from Google Fonts, kept on disk. */
const FONT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/board-fonts');
app.get('/api/board-fonts', async (req, res) => {
  const family = String(req.query.family ?? '');
  const weight = Math.round(Number(req.query.weight ?? 400) / 100) * 100;
  const italic = req.query.italic === '1';
  // text=…: a small file with just these characters (the Latin files leave out ₹, →, ▲ …)
  const text = typeof req.query.text === 'string' ? req.query.text.slice(0, 200) : '';
  if (!/^[\w \-]{1,60}$/.test(family) || weight < 100 || weight > 900) return void res.status(400).end();
  const tag = text ? `-${createHash('sha1').update(text).digest('hex').slice(0, 12)}` : '';
  const file = path.join(FONT_DIR, `${family.replace(/ /g, '_')}-${weight}${italic ? 'i' : ''}${tag}.ttf`);
  try {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return void res.type('font/ttf').send(await readFile(file));
  } catch {
    /* not cached yet */
  }
  try {
    // an old user agent gets TrueType (not WOFF2) from Google Fonts
    const api = text
      ? `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:${italic ? `ital,wght@1,${weight}` : `wght@${weight}`}&text=${encodeURIComponent(text)}`
      : `https://fonts.googleapis.com/css?family=${encodeURIComponent(family)}:${weight}${italic ? 'i' : ''}`;
    const css = await (await fetch(api, { headers: { 'User-Agent': 'Mozilla/4.0' }, signal: AbortSignal.timeout(15000) })).text();
    const url = css.match(/url\((https:[^)]+?)\)\s*format\('truetype'\)/)?.[1] ?? css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return void res.status(404).end();
    const bytes = Buffer.from(await (await fetch(url, { signal: AbortSignal.timeout(15000) })).arrayBuffer());
    await mkdir(FONT_DIR, { recursive: true });
    await writeFile(file, bytes);
    res.type('font/ttf').send(bytes);
  } catch {
    res.status(502).end();
  }
});
/** Every Figma clipboard the Board decodes is kept (data/figma-pastes/), so a paste can be checked and replayed. */
const PASTE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/figma-pastes');
app.post('/api/figma-pastes', express.text({ type: '*/*', limit: '200mb' }), async (req, res) => {
  const name = `${new Date().toISOString().replace(/[:.]/g, '-')}.html`;
  await mkdir(PASTE_DIR, { recursive: true });
  await writeFile(path.join(PASTE_DIR, name), String(req.body));
  res.json({ ok: true, file: name });
});
/** A video for a video paint (Figma's video fill): the file's bytes as they are, kept once by content hash next
 *  to the board's images and referenced by URL, never inlined into the board. MP4, WebM and QuickTime only. */
app.post('/api/board-assets', express.raw({ type: '*/*', limit: '200mb' }), async (req, res) => {
  const bytes = req.body as Buffer;
  if (!Buffer.isBuffer(bytes) || bytes.length < 16) return void res.status(400).json({ error: 'No file' });
  const box = bytes.subarray(4, 8).toString('latin1');
  const brand = bytes.subarray(8, 12).toString('latin1');
  const ext = bytes.readUInt32BE(0) === 0x1a45dfa3 ? 'webm' : box === 'ftyp' ? (brand === 'qt  ' ? 'mov' : 'mp4') : box === 'moov' || box === 'mdat' || box === 'wide' ? 'mov' : null;
  if (!ext) return void res.status(415).json({ error: 'Only MP4, WebM and MOV videos can be uploaded' });
  const name = `${createHash('sha1').update(bytes).digest('hex')}.${ext}`;
  await mkdir(ASSET_DIR, { recursive: true });
  await writeFile(path.join(ASSET_DIR, name), bytes, { flag: 'wx' }).catch(() => {}); // already there: same content
  res.json({ src: `/api/board-assets/${name}`, bytes: bytes.length });
});
app.get('/api/board-assets/:file', (req, res) => {
  if (!/^[a-f0-9]{40}\.(png|jpg|gif|webp|svg|mp4|webm|mov)$/.test(req.params.file)) return void res.status(400).end();
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  // a QuickTime file is served as MP4 so Chrome plays the H.264 inside it; video is streamed with Range requests
  if (req.params.file.endsWith('.mov')) res.type('video/mp4');
  res.sendFile(path.join(ASSET_DIR, req.params.file), (err) => err && !res.headersSent && res.status(404).end());
});
app.delete('/api/boards/:id', async (req, res) => {
  const file = boardFile(req.params.id);
  if (!file) return void res.status(400).json({ error: 'Bad board id' });
  const L = live.get(req.params.id);
  if (L?.timer) clearTimeout(L.timer);
  live.delete(req.params.id);
  await unlink(journalFile(req.params.id)).catch(() => {});
  await unlink(file).catch(() => {});
  res.json({ ok: true });
});

// Board snapshots: named or automatic copies of a board, one file each, with a light index for the list
const SNAP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/board-snapshots');
type SnapMeta = { id: string; name: string; at: string; auto?: boolean; layers: number; pages: number };
const snapDir = (id: string) => (/^[a-z0-9-]{1,80}$/.test(id) ? path.join(SNAP_DIR, id) : null);
const readIndex = async (dir: string): Promise<SnapMeta[]> => JSON.parse(await readFile(path.join(dir, 'index.json'), 'utf8').catch(() => '[]'));
app.get('/api/boards/:id/snapshots', async (req, res) => {
  const dir = snapDir(req.params.id);
  if (!dir) return void res.status(400).json({ error: 'Bad board id' });
  res.json(await readIndex(dir));
});
app.post('/api/boards/:id/snapshots', express.json({ limit: '60mb' }), async (req, res) => {
  const dir = snapDir(req.params.id);
  const body = req.body as { name?: string; auto?: boolean; doc?: { nodes?: object; pages?: unknown[] } };
  if (!dir || !body?.doc) return void res.status(400).json({ error: 'Send { name, doc }' });
  await mkdir(dir, { recursive: true });
  const meta: SnapMeta = { id: `s-${Date.now().toString(36)}`, name: String(body.name || 'Snapshot'), at: new Date().toISOString(), auto: !!body.auto, layers: Object.keys(body.doc.nodes ?? {}).length, pages: body.doc.pages?.length ?? 0 };
  await writeFile(path.join(dir, `${meta.id}.json`), JSON.stringify(body.doc));
  let index = [meta, ...(await readIndex(dir))];
  // keep the 30 newest automatic snapshots; named ones stay until you delete them
  const autos = index.filter((s) => s.auto);
  for (const old of autos.slice(30)) {
    await unlink(path.join(dir, `${old.id}.json`)).catch(() => {});
    index = index.filter((s) => s.id !== old.id);
  }
  await writeFile(path.join(dir, 'index.json'), JSON.stringify(index, null, 1));
  res.json(meta);
});
app.get('/api/boards/:id/snapshots/:sid', async (req, res) => {
  const dir = snapDir(req.params.id);
  if (!dir || !/^s-[a-z0-9]+$/.test(req.params.sid)) return void res.status(400).json({ error: 'Bad id' });
  try {
    res.json(JSON.parse(await readFile(path.join(dir, `${req.params.sid}.json`), 'utf8')));
  } catch {
    res.status(404).json({ error: 'No such snapshot' });
  }
});
app.patch('/api/boards/:id/snapshots/:sid', express.json(), async (req, res) => {
  const dir = snapDir(req.params.id);
  if (!dir) return void res.status(400).json({ error: 'Bad board id' });
  const index = (await readIndex(dir)).map((s) => (s.id === req.params.sid ? { ...s, name: String(req.body?.name ?? s.name), auto: false } : s));
  await writeFile(path.join(dir, 'index.json'), JSON.stringify(index, null, 1));
  res.json({ ok: true });
});
app.delete('/api/boards/:id/snapshots/:sid', async (req, res) => {
  const dir = snapDir(req.params.id);
  if (!dir || !/^s-[a-z0-9]+$/.test(req.params.sid)) return void res.status(400).json({ error: 'Bad id' });
  await unlink(path.join(dir, `${req.params.sid}.json`)).catch(() => {});
  await writeFile(path.join(dir, 'index.json'), JSON.stringify((await readIndex(dir)).filter((s) => s.id !== req.params.sid), null, 1));
  res.json({ ok: true });
});

// "Seen in" references: verified by scripts/refs/capture.ts, or added by hand with a pasted screenshot
const REFS_IMG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/refs');
app.get('/api/refs', async (_req, res) => {
  res.json(await readJson<Record<string, PatternRef[]>>('refs.json', {}));
});
app.post('/api/refs/:component', express.json({ limit: '12mb' }), async (req, res) => {
  const { brand, title, url, platform, variationId, image } = req.body as Partial<PatternRef> & { image?: string };
  let link: URL;
  try {
    link = new URL(String(url));
    if (!/^https?:$/.test(link.protocol)) throw new Error();
  } catch {
    res.status(400).json({ error: 'A reference needs a valid http(s) link' });
    return;
  }
  if (!brand?.trim()) {
    res.status(400).json({ error: 'A reference needs a brand' });
    return;
  }
  const ref: PatternRef = {
    brand: brand.trim(),
    title: (title ?? '').trim() || link.hostname,
    url: link.href,
    platform: platform === 'ios' || platform === 'android' || platform === 'web' ? platform : 'all',
    source: 'user',
    checked: new Date().toISOString().slice(0, 10),
    ...(variationId ? { variationId } : {}),
  };
  const m = typeof image === 'string' ? image.match(/^data:image\/(png|jpe?g|webp);base64,(.+)$/) : null;
  if (m) {
    await mkdir(REFS_IMG, { recursive: true });
    const file = `${req.params.component}--user-${Date.now()}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
    await writeFile(path.join(REFS_IMG, file), Buffer.from(m[2], 'base64'));
    ref.image = `/refs/${file}`;
  }
  const all = await readJson<Record<string, PatternRef[]>>('refs.json', {});
  (all[req.params.component] ??= []).push(ref);
  await writeJson('refs.json', all);
  res.json(ref);
});
app.delete('/api/refs/:component/:index', async (req, res) => {
  const all = await readJson<Record<string, PatternRef[]>>('refs.json', {});
  const list = all[req.params.component] ?? [];
  const i = Number(req.params.index);
  if (!list[i] || list[i].source !== 'user') {
    res.status(400).json({ error: 'Only references you added can be removed' });
    return;
  }
  const [gone] = list.splice(i, 1);
  if (gone.image?.startsWith('/refs/')) await unlink(path.join(REFS_IMG, path.basename(gone.image))).catch(() => {});
  await writeJson('refs.json', all);
  res.json({ ok: true });
});

// mounted before the JSON parser so uploads arrive as raw bytes
app.use('/api/assets', assetsRouter());
app.use('/api/logos', logosRouter());
app.use('/api/trend-talks', trendsRouter());
app.use('/api/illustration-families', illustrationFamiliesRouter());
app.use('/api/studio-lessons', lessonsRouter());
app.use(express.json({ limit: '2mb' }));

// Studio team profiles: your edits to each specialist (skills, checks, way of thinking), merged over
// the defaults in src/studio/types.ts. The engine reads this file before running any specialist.
const TEAM_IDS = new Set(['maya', 'kai', 'arjun', 'elena', 'jules', 'arthur', 'noor']);
const strList = (v: unknown, max: number) => (Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean).slice(0, max) : undefined);
// Styles → Colour combinations you saved (two quiet colours and one loud)
app.get('/api/combos', async (_req, res) => {
  res.json(await readJson<unknown[]>('combos.json', []));
});
app.put('/api/combos', async (req, res) => {
  const hex = (v: unknown) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const list = Array.isArray(req.body) ? (req.body as Record<string, unknown>[]) : [];
  const clean = list
    .filter((c) => typeof c?.id === 'string' && Array.isArray(c.colors) && c.colors.length === 3 && (c.colors as { hex?: unknown }[]).every((x) => hex(x?.hex)))
    .slice(0, 100)
    .map((c) => ({
      id: String(c.id).slice(0, 60),
      name: String(c.name ?? 'Untitled').slice(0, 80),
      colors: (c.colors as { name?: unknown; hex: string }[]).map((x) => ({ name: String(x.name ?? '').slice(0, 40), hex: x.hex.toLowerCase() })),
      ink: c.ink === 'light' || c.ink === 'dark' ? c.ink : 'auto',
      headline: String(c.headline ?? '').slice(0, 80),
      word: String(c.word ?? '').slice(0, 40),
    }));
  await writeJson('combos.json', clean);
  res.json(clean);
});
app.get('/api/team', async (_req, res) => {
  res.json(await readJson<Record<string, unknown>>('team.json', {}));
});
app.put('/api/team/:id', async (req, res) => {
  if (!TEAM_IDS.has(req.params.id)) return void res.status(400).json({ error: 'Unknown specialist' });
  const b = req.body as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);
  const drawsOn = Array.isArray(b.drawsOn)
    ? (b.drawsOn as { ref?: unknown; label?: unknown }[]).filter((d) => typeof d?.ref === 'string' && typeof d?.label === 'string').slice(0, 12).map((d) => ({ ref: String(d.ref), label: String(d.label) }))
    : undefined;
  const profile = { bio: text(b.bio, 600), lens: text(b.lens, 200), thinking: text(b.thinking, 4000), skills: strList(b.skills, 20), checks: strList(b.checks, 12), drawsOn, updatedAt: new Date().toISOString() };
  const all = await readJson<Record<string, unknown>>('team.json', {});
  all[req.params.id] = profile;
  await writeJson('team.json', all);
  res.json(profile);
});
app.delete('/api/team/:id', async (req, res) => {
  const all = await readJson<Record<string, unknown>>('team.json', {});
  delete all[req.params.id];
  await writeJson('team.json', all);
  res.json({ ok: true });
});

app.get('/api/library', async (_req, res) => {
  res.json(await readJson<LibraryItem[]>('library.json', []));
});

app.put('/api/library/:id', async (req, res) => {
  const item = req.body as LibraryItem;
  if (!item?.id || item.id !== req.params.id || !Array.isArray(item.variations)) {
    res.status(400).json({ error: 'Body must be a LibraryItem whose id matches the URL' });
    return;
  }
  const items = await readJson<LibraryItem[]>('library.json', []);
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx === -1) items.push(item);
  else items[idx] = item;
  await writeJson('library.json', items);
  res.json(item);
});

// Pattern logic: every scripts/logic/*.json is merged, read fresh so new parts show up without a restart.
app.get('/api/logic', async (_req, res) => {
  const out: Record<string, unknown> = {};
  const files = (await readdir(LOGIC_DIR).catch(() => [] as string[])).filter((f) => f.endsWith('.json')).sort();
  for (const f of files) {
    try {
      Object.assign(out, JSON.parse(await readFile(path.join(LOGIC_DIR, f), 'utf8')));
    } catch {
      // a part still being written may be mid-save; skip it this time
    }
  }
  res.json(out);
});

app.get('/api/icons', async (_req, res) => {
  res.json(await readJson<IconEntry[]>('icons.json', []));
});

app.get('/api/ux-laws', async (_req, res) => {
  res.json(await readJson<UxLaw[]>('ux-laws.json', []));
});

app.get('/api/discover', async (req, res) => {
  try {
    res.json(await getDiscover(req.query.refresh === '1'));
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

app.get('/api/discover/saved', async (_req, res) => {
  res.json(await readJson<DiscoverEntry[]>('discover-saved.json', []));
});

app.post('/api/discover/saved', async (req, res) => {
  const body = req.body as Partial<DiscoverEntry>;
  if (!body?.title || !body.link) {
    res.status(400).json({ error: 'title and link are required' });
    return;
  }
  const saved = await readJson<DiscoverEntry[]>('discover-saved.json', []);
  const entry: DiscoverEntry = {
    id: body.id ?? entryId(body.link),
    title: body.title,
    link: body.link,
    source: body.source || 'My picks',
    date: body.date ?? new Date().toISOString(),
    summary: body.summary,
    image: body.image,
    tags: body.tags?.length ? body.tags : tagFor(`${body.title} ${body.summary ?? ''}`),
    manual: body.manual,
  };
  const next = [entry, ...saved.filter((s) => s.id !== entry.id)];
  await writeJson('discover-saved.json', next);
  res.json(entry);
});

app.delete('/api/discover/saved/:id', async (req, res) => {
  const saved = await readJson<DiscoverEntry[]>('discover-saved.json', []);
  await writeJson('discover-saved.json', saved.filter((s) => s.id !== req.params.id));
  res.json({ ok: true });
});

/* ---------- Taste: references (pins, images, videos) and the taste profiles read from them ---------- */

const TASTE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/taste');
const TASTE_REFS = path.join(TASTE_DIR, 'refs');
const TASTE_PROFILES = path.join(TASTE_DIR, 'profiles');
type TasteLib = { about: string; references: { id: string; files: string[]; [k: string]: unknown }[] };
const tasteLib = () => readJson<TasteLib>('taste/references.json', { about: '', references: [] });
const saveTasteLib = async (lib: TasteLib) => (await mkdir(TASTE_DIR, { recursive: true }), writeJson('taste/references.json', lib));
const tasteSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'ref';
const MEDIA: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm' };

app.get('/api/taste', async (_req, res) => res.json(await tasteLib()));

app.get('/api/taste/file/:name', async (req, res) => {
  const name = req.params.name;
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (!/^[\w.-]{1,120}$/.test(name) || !MEDIA[ext]) return void res.status(400).end();
  // range requests let the browser seek inside videos (frame sampling)
  res.sendFile(path.join(TASTE_REFS, name), { headers: { 'Cache-Control': 'no-cache' } }, (e) => e && !res.headersSent && res.status(404).end());
});

/** Import a Pinterest pin: its full-size image, its video (if any), title and original source. */
app.post('/api/taste/refs/pin', express.json(), async (req, res) => {
  const url = String(req.body?.url ?? '');
  if (!/^https:\/\/([a-z]{2,3}\.)?(www\.)?pinterest\.[a-z.]+\/pin\/\d+/.test(url) && !/^https:\/\/pin\.it\/\w+/.test(url)) return void res.status(400).json({ error: 'Paste a Pinterest pin link (…pinterest.com/pin/123…)' });
  try {
    const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';
    const html = await (await fetch(url, { headers: { 'user-agent': UA } })).text();
    const meta = (p: string) => html.match(new RegExp(`<meta content="([^"]*)"[^>]*property="og:${p}"`))?.[1]?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
    const og = meta('image');
    if (!og) return void res.status(422).json({ error: 'No image found on that pin' });
    const imgUrl = og.replace(/\/\d+x\//, '/originals/');
    const title = (meta('title') ?? 'Pinterest reference').split(/\s\[Video\]|\s\|/)[0].trim().slice(0, 80);
    const source = meta('see_also') ?? null;
    const videos = [...new Set(html.match(/https:\/\/v\d?\.pinimg\.com\/videos\/[^"\\]+?\.mp4/g) ?? [])];
    const pick = videos.find((v) => /\/mc\/720p\//.test(v)) ?? videos.find((v) => /expMp4\/.*_720w\.mp4$/.test(v)) ?? videos.find((v) => /av1Mp4-control-v3\/.*_720w\.mp4$/.test(v)) ?? videos.find((v) => /_720w\.mp4$/.test(v) && !/h265|hevc/.test(v));
    const lib = await tasteLib();
    let id = tasteSlug(title);
    while (lib.references.some((r) => r.id === id)) id = `${id}-${Math.random().toString(36).slice(2, 5)}`;
    await mkdir(TASTE_REFS, { recursive: true });
    const files: string[] = [];
    const save = async (u: string, name: string) => {
      const r = await fetch(u, { headers: { 'user-agent': UA } });
      if (!r.ok) throw new Error(`${r.status}`);
      await writeFile(path.join(TASTE_REFS, name), Buffer.from(await r.arrayBuffer()));
      files.push(`refs/${name}`);
    };
    if (pick) await save(pick, `${id}.mp4`).catch(() => {});
    const ext = imgUrl.split('.').pop()?.toLowerCase().replace(/\?.*/, '') ?? 'jpg';
    await save(imgUrl, `${id}.${MEDIA[ext] ? ext : 'jpg'}`).catch(() => save(og, `${id}.jpg`));
    const ref = { id, name: title, kind: pick ? 'video' : 'image', pin: url, source, files, addedAt: new Date().toISOString().slice(0, 10), traits: [], take: [], issues: [], yourRating: null };
    lib.references.unshift(ref);
    await saveTasteLib(lib);
    res.json(ref);
  } catch (e) {
    res.status(502).json({ error: `Could not read that pin: ${(e as Error).message}` });
  }
});

/** Upload an image or video file as a reference. */
app.post('/api/taste/refs/upload', express.raw({ type: () => true, limit: '80mb' }), async (req, res) => {
  const name = String(req.query.name ?? 'reference');
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (!MEDIA[ext] || !Buffer.isBuffer(req.body) || !req.body.length) return void res.status(400).json({ error: 'Upload a JPG, PNG, WebP, GIF or MP4' });
  const lib = await tasteLib();
  let id = tasteSlug(name.replace(/\.[^.]+$/, ''));
  while (lib.references.some((r) => r.id === id)) id = `${id}-${Math.random().toString(36).slice(2, 5)}`;
  await mkdir(TASTE_REFS, { recursive: true });
  await writeFile(path.join(TASTE_REFS, `${id}.${ext}`), req.body);
  const ref = { id, name: name.replace(/\.[^.]+$/, ''), kind: ext === 'mp4' || ext === 'webm' ? 'video' : 'image', files: [`refs/${id}.${ext}`], addedAt: new Date().toISOString().slice(0, 10), traits: [], take: [], issues: [], yourRating: null };
  lib.references.unshift(ref);
  await saveTasteLib(lib);
  res.json(ref);
});

/** Edit a reference (rename, rating, note). Files and ids can't change here. */
app.patch('/api/taste/refs/:id', express.json(), async (req, res) => {
  const lib = await tasteLib();
  const r = lib.references.find((x) => x.id === req.params.id);
  if (!r) return void res.status(404).end();
  const { id: _i, files: _f, ...patch } = req.body ?? {};
  Object.assign(r, patch);
  await saveTasteLib(lib);
  res.json(r);
});

app.delete('/api/taste/refs/:id', async (req, res) => {
  const lib = await tasteLib();
  const r = lib.references.find((x) => x.id === req.params.id);
  if (!r) return void res.status(404).end();
  lib.references = lib.references.filter((x) => x !== r);
  await saveTasteLib(lib);
  await Promise.all(r.files.map((f) => unlink(path.join(TASTE_DIR, f)).catch(() => {})));
  res.json({ ok: true });
});

const profileFile = (id: string) => (/^[a-z0-9-]{1,60}$/.test(id) ? path.join(TASTE_PROFILES, `${id}.json`) : null);
app.get('/api/taste/profiles', async (_req, res) => {
  const files = (await readdir(TASTE_PROFILES).catch(() => [] as string[])).filter((f) => f.endsWith('.json'));
  const all = await Promise.all(files.map((f) => readFile(path.join(TASTE_PROFILES, f), 'utf8').then((t) => JSON.parse(t)).catch(() => null)));
  res.json(all.filter(Boolean).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))));
});
app.get('/api/taste/profiles/:id', async (req, res) => {
  const f = profileFile(req.params.id);
  if (!f) return void res.status(400).end();
  readFile(f, 'utf8').then((t) => res.type('json').send(t), () => res.status(404).end());
});
app.put('/api/taste/profiles/:id', express.json({ limit: '2mb' }), async (req, res) => {
  const f = profileFile(req.params.id);
  if (!f || req.body?.id !== req.params.id) return void res.status(400).end();
  await mkdir(TASTE_PROFILES, { recursive: true });
  await writeFile(`${f}.tmp`, JSON.stringify(req.body, null, 2) + '\n');
  await rename(`${f}.tmp`, f);
  res.json(req.body);
});
app.delete('/api/taste/profiles/:id', async (req, res) => {
  const f = profileFile(req.params.id);
  if (!f) return void res.status(400).end();
  await unlink(f).catch(() => {});
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
