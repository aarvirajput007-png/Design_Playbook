/**
 * Static API for hosted (read-only) builds: writes each GET endpoint the app reads to
 * dist/static-api/*.json. vercel.json rewrites /api/... to these files, so the deployed
 * site browses exactly like local; edits stay a local-only feature.
 */
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist/static-api');

async function data<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path.join(ROOT, 'data', file), 'utf8')) as T;
  } catch {
    return fallback;
  }
}

async function logic(): Promise<Record<string, unknown>> {
  const dir = path.join(ROOT, 'scripts/logic');
  const out: Record<string, unknown> = {};
  for (const f of (await readdir(dir)).filter((f) => f.endsWith('.json')).sort()) {
    Object.assign(out, JSON.parse(await readFile(path.join(dir, f), 'utf8')));
  }
  return out;
}

const files: Record<string, unknown> = {
  'library.json': await data('library.json', []),
  'logic.json': await logic(),
  'refs.json': await data('refs.json', {}),
  'icons.json': await data('icons.json', []),
  'ux-laws.json': await data('ux-laws.json', []),
  'discover.json': await data('discover-cache.json', { entries: [], fetchedAt: new Date().toISOString(), errors: [] }),
  'discover-saved.json': await data('discover-saved.json', []),
  'assets.json': { folders: [], items: [] },
  'team.json': await data('team.json', {}),
  'studio-lessons.json': await data('studio-lessons.json', []),
  'trend-talks.json': await data('trend-talks.json', { talks: [], requests: [] }),
  'taste.json': await data('taste/references.json', { about: '', references: [] }),
  'combos.json': await data('combos.json', []),
};

await mkdir(OUT, { recursive: true });
for (const [name, value] of Object.entries(files)) await writeFile(path.join(OUT, name), JSON.stringify(value));

// Studio projects (read-only on Vercel). Edits still need the local API.
const projectsDir = path.join(ROOT, 'data/projects');
const projectFiles = (await readdir(projectsDir).catch(() => [] as string[])).filter((f) => f.endsWith('.json') && !f.endsWith('.brain.json'));
const projectList: unknown[] = [];
await mkdir(path.join(OUT, 'projects'), { recursive: true });
for (const f of projectFiles) {
  try {
    const p = JSON.parse(await readFile(path.join(projectsDir, f), 'utf8'));
    projectList.push(p);
    await writeFile(path.join(OUT, 'projects', f), JSON.stringify(p));
  } catch {
    /* skip a half-written file */
  }
}
projectList.sort((a, b) => String((b as { updatedAt?: string }).updatedAt).localeCompare(String((a as { updatedAt?: string }).updatedAt)));
await writeFile(path.join(OUT, 'projects.json'), JSON.stringify(projectList));
for (const f of (await readdir(projectsDir).catch(() => [] as string[])).filter((x) => x.endsWith('.brain.json'))) {
  await copyFile(path.join(projectsDir, f), path.join(OUT, 'projects', f)).catch(() => undefined);
}

// Boards: the list (light, for the file browser) and each board in full. The hosted site is read-only:
// edits made there stay in that browser. Board images and the fonts used for Figma copies ship too.
type BNode = { id: string; parent: string; children: string[]; fills?: { src?: string; type?: string }[] };
type BDoc = { id: string; pages?: { id: string; children: string[] }[]; nodes?: Record<string, BNode>; updatedAt?: string } & Record<string, unknown>;
const boardsDir = path.join(ROOT, 'data/boards');
const boardFiles = (await readdir(boardsDir).catch(() => [] as string[])).filter((f) => /^[a-z0-9-]+\.json$/.test(f) && !f.startsWith('zz-'));
const previews: unknown[] = [];
await mkdir(path.join(OUT, 'boards'), { recursive: true });
for (const f of boardFiles) {
  const doc = JSON.parse(await readFile(path.join(boardsDir, f), 'utf8')) as BDoc;
  await writeFile(path.join(OUT, 'boards', f), JSON.stringify(doc));
  const page = doc.pages?.[0];
  const nodes: Record<string, BNode> = {};
  const keep = (id: string, depth: number) => {
    const n = doc.nodes?.[id];
    if (!n || depth > 3) return;
    nodes[id] = { ...n, children: depth === 3 ? [] : n.children, fills: (n.fills ?? []).map((p) => (p.type === 'IMAGE' && p.src?.startsWith('data:') ? { ...p, type: 'SOLID', src: undefined } : p)) };
    if (depth < 3) n.children.forEach((c) => keep(c, depth + 1));
  };
  page?.children.forEach((c) => keep(c, 1));
  const { system: _s, comments: _c, ...rest } = doc;
  previews.push({ ...rest, nodes, preview: true });
}
previews.sort((a, b) => String((b as BDoc).updatedAt).localeCompare(String((a as BDoc).updatedAt)));
await writeFile(path.join(OUT, 'boards.json'), JSON.stringify(previews));
for (const [from, to] of [['data/board-assets', 'board-assets'], ['data/board-fonts', 'fonts']] as const) {
  const src = path.join(ROOT, from);
  const dst = path.join(OUT, to);
  await mkdir(dst, { recursive: true });
  for (const f of await readdir(src).catch(() => [] as string[])) await copyFile(path.join(src, f), path.join(dst, f));
}
console.log(`static api: ${Object.keys(files).length} files, ${projectFiles.length} projects, ${boardFiles.length} boards, images and fonts → dist/static-api`);
