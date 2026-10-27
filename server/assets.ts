import express, { type Router } from 'express';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Asset, AssetFolder, AssetLibrary } from '../src/types.ts';
import { DATA_DIR, readJson, writeJson } from './store.ts';

const DIR = path.join(DATA_DIR, 'assets');
const MANIFEST = 'assets.json';
/** Images, SVG illustrations, GIFs and short reels. */
const ALLOWED = /^(image\/(png|jpeg|gif|webp|svg\+xml|avif)|video\/(mp4|webm|quicktime))$/;
const EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

const load = () => readJson<AssetLibrary>(MANIFEST, { folders: [], items: [] });
const cleanName = (s: unknown, fallback: string) => String(s ?? '').trim().slice(0, 80) || fallback;

export function assetsRouter(): Router {
  const r = express.Router();

  // uploaded files, served straight from disk. SVGs can carry scripts, so files are sandboxed.
  r.use(
    '/file',
    express.static(DIR, {
      maxAge: '1h',
      fallthrough: false,
      setHeaders: (res) => {
        res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; media-src 'self'; style-src 'unsafe-inline'; sandbox");
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );

  r.get('/', async (_req, res) => {
    res.json(await load());
  });

  r.post('/folders', express.json(), async (req, res) => {
    const lib = await load();
    const name = cleanName(req.body?.name, '');
    if (!name) return void res.status(400).json({ error: 'Folder name is required' });
    if (lib.folders.some((f) => f.name.toLowerCase() === name.toLowerCase())) return void res.status(409).json({ error: `A folder called “${name}” already exists` });
    const folder: AssetFolder = { id: randomUUID().slice(0, 8), name, createdAt: new Date().toISOString() };
    lib.folders.push(folder);
    await writeJson(MANIFEST, lib);
    res.json(folder);
  });

  r.patch('/folders/:id', express.json(), async (req, res) => {
    const lib = await load();
    const folder = lib.folders.find((f) => f.id === req.params.id);
    if (!folder) return void res.status(404).json({ error: 'Folder not found' });
    folder.name = cleanName(req.body?.name, folder.name);
    await writeJson(MANIFEST, lib);
    res.json(folder);
  });

  // deleting a folder keeps its files: they move to Unsorted
  r.delete('/folders/:id', async (req, res) => {
    const lib = await load();
    lib.folders = lib.folders.filter((f) => f.id !== req.params.id);
    for (const it of lib.items) if (it.folderId === req.params.id) it.folderId = null;
    await writeJson(MANIFEST, lib);
    res.json({ ok: true });
  });

  r.post('/upload', express.raw({ type: () => true, limit: '200mb' }), async (req, res) => {
    const type = String(req.headers['content-type'] ?? '').split(';')[0].trim();
    if (!ALLOWED.test(type)) return void res.status(415).json({ error: `Unsupported file type: ${type || 'unknown'}` });
    const body = req.body as Buffer;
    if (!body?.length) return void res.status(400).json({ error: 'Empty file' });
    const lib = await load();
    const folderId = typeof req.query.folder === 'string' && lib.folders.some((f) => f.id === req.query.folder) ? req.query.folder : null;
    const id = randomUUID();
    const file = `${id}.${EXT[type]}`;
    await mkdir(DIR, { recursive: true });
    await writeFile(path.join(DIR, file), body);
    const name = cleanName(decodeURIComponent(String(req.query.name ?? '')).replace(/\.[a-z0-9]+$/i, ''), 'Untitled');
    const asset: Asset = { id, name, folderId, file, type, size: body.length, createdAt: new Date().toISOString() };
    lib.items.unshift(asset);
    await writeJson(MANIFEST, lib);
    res.json(asset);
  });

  r.patch('/:id', express.json(), async (req, res) => {
    const lib = await load();
    const it = lib.items.find((a) => a.id === req.params.id);
    if (!it) return void res.status(404).json({ error: 'Not found' });
    if ('name' in (req.body ?? {})) it.name = cleanName(req.body.name, it.name);
    if ('folderId' in (req.body ?? {})) it.folderId = req.body.folderId && lib.folders.some((f) => f.id === req.body.folderId) ? req.body.folderId : null;
    await writeJson(MANIFEST, lib);
    res.json(it);
  });

  r.delete('/:id', async (req, res) => {
    const lib = await load();
    const it = lib.items.find((a) => a.id === req.params.id);
    if (!it) return void res.status(404).json({ error: 'Not found' });
    lib.items = lib.items.filter((a) => a.id !== it.id);
    await writeJson(MANIFEST, lib);
    await unlink(path.join(DIR, it.file)).catch(() => {});
    res.json({ ok: true });
  });

  return r;
}
