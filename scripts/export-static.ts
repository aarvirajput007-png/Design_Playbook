/**
 * Static API for hosted (read-only) builds: writes each GET endpoint the app reads to
 * dist/static-api/*.json. vercel.json rewrites /api/... to these files, so the deployed
 * site browses exactly like local; edits stay a local-only feature.
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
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
};

await mkdir(OUT, { recursive: true });
for (const [name, value] of Object.entries(files)) await writeFile(path.join(OUT, name), JSON.stringify(value));
console.log(`static api: ${Object.keys(files).length} files → dist/static-api`);
