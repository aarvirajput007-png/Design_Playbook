import express from 'express';
import type { DiscoverEntry, IconEntry, LibraryItem, PatternRef, UxLaw } from '../src/types.ts';
import { readJson, writeJson } from './store.ts';
import { entryId, getDiscover, tagFor } from './discover.ts';
import { assetsRouter } from './assets.ts';
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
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
  const files = (await readdir(PROJECTS_DIR).catch(() => [] as string[])).filter((f) => f.endsWith('.json'));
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
app.use(express.json({ limit: '2mb' }));

// Studio team profiles: your edits to each specialist (skills, checks, way of thinking), merged over
// the defaults in src/studio/types.ts. The engine reads this file before running any specialist.
const TEAM_IDS = new Set(['maya', 'kai', 'arjun', 'elena', 'jules', 'arthur']);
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

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
