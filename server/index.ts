import express from 'express';
import type { DiscoverEntry, IconEntry, LibraryItem, UxLaw } from '../src/types.ts';
import { readJson, writeJson } from './store.ts';
import { entryId, getDiscover, tagFor } from './discover.ts';
import { assetsRouter } from './assets.ts';
import { readdir, readFile } from 'node:fs/promises';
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

// mounted before the JSON parser so uploads arrive as raw bytes
app.use('/api/assets', assetsRouter());
app.use(express.json({ limit: '2mb' }));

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
