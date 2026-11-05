/**
 * Illustration families (src/illustrations/familyTypes.ts). The app queues requests with reference
 * images, moves pieces between families and serves the files; Claude Code runs the team and
 * writes families and pieces here.
 *
 *   GET    /api/illustration-families              { families, items, requests }
 *   GET    /api/illustration-families/file/:name   a reference image or a piece's SVG
 *   POST   /api/illustration-families/refs?name=   raw image → { file }
 *   POST   /api/illustration-families/requests     { brief, for, count, refs } → queue
 *   DELETE /api/illustration-families/requests/:id withdraw a queued request
 *   PATCH  /api/illustration-families/items/:id    { family?, name? } → move or rename (owner)
 *   DELETE /api/illustration-families/items/:id    remove a piece (its file stays, for history)
 */
import express, { type Router } from 'express';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson, writeJson } from './store.ts';
import type { IllusFamilies, IllusRequest } from '../src/illustrations/familyTypes.ts';

const FILE = 'illustration-families.json';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/illustration-families');
const MIME: Record<string, string> = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };
const empty = (): IllusFamilies => ({ families: [], items: [], requests: [] });
const load = async () => {
  const d = await readJson<IllusFamilies>(FILE, empty());
  return { families: d.families ?? [], items: d.items ?? [], requests: d.requests ?? [] };
};
const safe = (s: string) => s.toLowerCase().replace(/[^a-z0-9.-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'file';

export function illustrationFamiliesRouter(): Router {
  const r = express.Router();
  r.get('/', async (_req, res) => res.json(await load()));
  r.get('/file/:name', (req, res) => {
    const name = path.basename(req.params.name);
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    if (!MIME[ext]) return void res.status(404).end();
    res.type(MIME[ext]);
    res.sendFile(path.join(DIR, name), (err) => err && !res.headersSent && res.status(404).end());
  });
  r.post('/refs', express.raw({ type: () => true, limit: '20mb' }), async (req, res) => {
    const original = String(req.query.name ?? 'reference.png');
    const ext = original.split('.').pop()?.toLowerCase() ?? '';
    if (!MIME[ext] || !Buffer.isBuffer(req.body) || !req.body.length) return void res.status(400).json({ error: 'Add a PNG, JPG, WebP or SVG' });
    const file = `ref-${Date.now().toString(36)}-${safe(original.replace(/\.[^.]+$/, ''))}.${ext}`;
    await mkdir(DIR, { recursive: true });
    await writeFile(path.join(DIR, file), req.body);
    res.json({ file });
  });
  r.post('/requests', express.json(), async (req, res) => {
    const b = req.body as Partial<IllusRequest>;
    const brief = typeof b.brief === 'string' ? b.brief.trim().slice(0, 2000) : '';
    if (!brief) return void res.status(400).json({ error: 'Say what to make' });
    const d = await load();
    const request: IllusRequest = {
      id: 'ir-' + Date.now().toString(36),
      brief,
      for: typeof b.for === 'string' ? b.for.trim().slice(0, 120) : '',
      count: Math.max(1, Math.min(48, Number(b.count) || 12)),
      refs: Array.isArray(b.refs) ? b.refs.map((x) => path.basename(String(x))).slice(0, 24) : [],
      at: new Date().toISOString(),
      status: 'queued',
    };
    d.requests.push(request);
    await writeJson(FILE, d);
    res.json(request);
  });
  r.delete('/requests/:id', async (req, res) => {
    const d = await load();
    d.requests = d.requests.filter((x) => !(x.id === req.params.id && x.status === 'queued'));
    await writeJson(FILE, d);
    res.json({ ok: true });
  });
  r.patch('/items/:id', express.json(), async (req, res) => {
    const d = await load();
    const it = d.items.find((x) => x.id === req.params.id);
    if (!it) return void res.status(404).json({ error: 'No such piece' });
    const b = req.body as { family?: string; name?: string };
    if (typeof b.family === 'string' && b.family !== it.family) {
      if (!d.families.some((f) => f.id === b.family)) return void res.status(400).json({ error: 'No such family' });
      it.family = b.family;
      it.movedBy = 'owner';
    }
    if (typeof b.name === 'string' && b.name.trim()) it.name = b.name.trim().slice(0, 80);
    await writeJson(FILE, d);
    res.json(it);
  });
  r.delete('/items/:id', async (req, res) => {
    const d = await load();
    d.items = d.items.filter((x) => x.id !== req.params.id);
    await writeJson(FILE, d);
    res.json({ ok: true });
  });
  return r;
}
