/**
 * The logo set: brand marks designers can place instead of typesetting a brand name.
 *
 *   - "yours": files under data/logos/ with a manifest (data/logos.json). They come from
 *     Wikimedia Commons (searched and imported here, credit kept) or from an upload.
 *   - Simple Icons (CC0): 3,400+ monochrome brand marks served straight from the package,
 *     each with its brand colour.
 *
 *   GET    /api/logos                 the manifest plus the Simple Icons index
 *   GET    /api/logos/file/:name      a file from data/logos, or si-<slug>.svg[?color=hex]
 *   GET    /api/logos/by/:id          the mark for an id, wherever it lives (used by designs)
 *   GET    /api/logos/search?q=       Commons candidates for a brand name
 *   POST   /api/logos/import          { title, name, aliases? } → download one Commons file
 *   POST   /api/logos/upload?name=    raw SVG or PNG
 *   PATCH  /api/logos/:id             { name?, aliases? }
 *   DELETE /api/logos/:id
 */
import express, { type Router } from 'express';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as simple from 'simple-icons';
import type { LogoEntry, LogoLibrary } from '../src/types.ts';
import { DATA_DIR, readJson, writeJson } from './store.ts';

const DIR = path.join(DATA_DIR, 'logos');
const MANIFEST = 'logos.json';
const UA = 'FormDesignShelf/1.0 (https://github.com/aarvirajput007-png/Design_Playbook)';
const EXT: Record<string, string> = { 'image/svg+xml': 'svg', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const MIME: Record<string, string> = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

type SimpleIcon = { slug: string; title: string; hex: string; svg: string };
const SIMPLE: SimpleIcon[] = Object.values(simple as unknown as Record<string, SimpleIcon>).filter((i) => i && typeof i.slug === 'string');
const bySlug = new Map(SIMPLE.map((i) => [i.slug, i]));

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'logo';
const load = () => readJson<LogoEntry[]>(MANIFEST, []);
const save = (list: LogoEntry[]) => writeJson(MANIFEST, list);
const strip = (html: string) => html.replace(/<[^>]+>/g, '').trim();

async function commons(params: Record<string, string>) {
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ format: 'json', ...params })}`;
  const r = await fetch(url, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error(`Commons ${r.status}`);
  return r.json() as Promise<{ query?: { search?: { title: string }[]; pages?: Record<string, { title: string; imageinfo?: { url: string; thumburl?: string; mime: string; width: number; height: number; descriptionurl?: string; extmetadata?: Record<string, { value: string }> }[] }> } }>;
}

export function logosRouter(): Router {
  const r = express.Router();

  r.get('/', async (_req, res) => {
    const lib: LogoLibrary = { yours: await load(), simple: SIMPLE.map((i) => ({ slug: i.slug, title: i.title, hex: i.hex })) };
    res.setHeader('Cache-Control', 'no-cache');
    res.json(lib);
  });

  const sendSimple = (res: express.Response, s: SimpleIcon, color?: string) => {
    const fill = color && /^[0-9a-f]{6}$/i.test(color) ? `#${color}` : color === 'brand' ? `#${s.hex}` : null;
    const svg = fill ? s.svg.replace('<svg ', `<svg fill="${fill}" `) : s.svg;
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(svg);
  };
  const sendFile = (res: express.Response, file: string) => {
    const ext = file.split('.').pop() ?? '';
    if (!MIME[ext] || !/^[a-z0-9-]+\.[a-z]+$/.test(file)) return void res.status(404).end();
    res.setHeader('Content-Type', MIME[ext]);
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIR, file), (e) => e && !res.headersSent && res.status(404).end());
  };

  r.get('/file/:name', (req, res) => {
    const name = req.params.name;
    if (name.startsWith('si-') && name.endsWith('.svg')) {
      const s = bySlug.get(name.slice(3, -4));
      return s ? sendSimple(res, s, typeof req.query.color === 'string' ? req.query.color.replace('#', '') : undefined) : res.status(404).end();
    }
    sendFile(res, name);
  });

  // one id, wherever the mark lives: your set first, then Simple Icons (in its brand colour unless ?color=)
  r.get('/by/:id', async (req, res) => {
    const yours = (await load()).find((l) => l.id === req.params.id || l.aliases.includes(req.params.id));
    if (yours?.file) return sendFile(res, yours.file);
    const s = bySlug.get(yours?.slug ?? req.params.id);
    if (!s) return void res.status(404).end();
    sendSimple(res, s, typeof req.query.color === 'string' ? req.query.color.replace('#', '') : 'brand');
  });

  r.get('/search', async (req, res) => {
    const q = String(req.query.q ?? '').trim();
    if (!q) return void res.json([]);
    try {
      const found = await commons({ action: 'query', list: 'search', srnamespace: '6', srlimit: '12', srsearch: `${q} logo filetype:drawing|bitmap` });
      const titles = (found.query?.search ?? []).map((s) => s.title);
      if (!titles.length) return void res.json([]);
      const info = await commons({ action: 'query', titles: titles.join('|'), prop: 'imageinfo', iiprop: 'url|mime|size|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist|Credit', iiurlwidth: '240' });
      const out = Object.values(info.query?.pages ?? {})
        .filter((p) => p.imageinfo?.[0] && EXT[p.imageinfo[0].mime])
        .map((p) => {
          const ii = p.imageinfo![0];
          return { title: p.title, name: p.title.replace(/^File:/, '').replace(/\.[^.]+$/, ''), thumb: ii.thumburl ?? ii.url, mime: ii.mime, width: ii.width, height: ii.height, page: ii.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`, license: strip(ii.extmetadata?.LicenseShortName?.value ?? ''), author: strip(ii.extmetadata?.Artist?.value ?? '') };
        })
        .sort((a, b) => titles.indexOf(a.title) - titles.indexOf(b.title));
      res.json(out);
    } catch (e) {
      res.status(502).json({ error: `Could not reach Wikimedia Commons (${e instanceof Error ? e.message : e})` });
    }
  });

  r.post('/import', express.json(), async (req, res) => {
    const { title, name, aliases } = req.body as { title?: string; name?: string; aliases?: string[] };
    if (!title?.startsWith('File:')) return void res.status(400).json({ error: 'title must be a Commons File: title' });
    try {
      const info = await commons({ action: 'query', titles: title, prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist' });
      const page = Object.values(info.query?.pages ?? {})[0];
      const ii = page?.imageinfo?.[0];
      if (!ii || !EXT[ii.mime]) return void res.status(404).json({ error: 'That file is not an SVG or bitmap on Commons' });
      const file = await fetch(ii.url, { headers: { 'user-agent': UA } });
      if (!file.ok) throw new Error(`download ${file.status}`);
      const list = await load();
      let id = slug(name || page.title.replace(/^File:/, '').replace(/\.[^.]+$/, ''));
      while (list.some((l) => l.id === id)) id = `${id}-${Math.random().toString(36).slice(2, 5)}`;
      const fname = `${id}.${EXT[ii.mime]}`;
      await mkdir(DIR, { recursive: true });
      await writeFile(path.join(DIR, fname), Buffer.from(await file.arrayBuffer()));
      const entry: LogoEntry = {
        id,
        name: (name || page.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/\s*logo.*$/i, '')).trim().slice(0, 80),
        aliases: (aliases ?? []).map((a) => String(a).trim().toLowerCase()).filter(Boolean),
        file: fname,
        source: 'commons',
        credit: { title: page.title, url: ii.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`, license: strip(ii.extmetadata?.LicenseShortName?.value ?? ''), author: strip(ii.extmetadata?.Artist?.value ?? '') },
        addedAt: new Date().toISOString(),
      };
      list.unshift(entry);
      await save(list);
      res.json(entry);
    } catch (e) {
      res.status(502).json({ error: `Import failed (${e instanceof Error ? e.message : e})` });
    }
  });

  r.post('/upload', express.raw({ type: () => true, limit: '20mb' }), async (req, res) => {
    const original = String(req.query.name ?? 'logo');
    const ext = original.split('.').pop()?.toLowerCase() ?? '';
    if (!MIME[ext] || !Buffer.isBuffer(req.body) || !req.body.length) return void res.status(400).json({ error: 'Upload an SVG, PNG, JPG or WebP' });
    const list = await load();
    let id = slug(original.replace(/\.[^.]+$/, ''));
    while (list.some((l) => l.id === id)) id = `${id}-${Math.random().toString(36).slice(2, 5)}`;
    await mkdir(DIR, { recursive: true });
    await writeFile(path.join(DIR, `${id}.${ext}`), req.body);
    const entry: LogoEntry = { id, name: original.replace(/\.[^.]+$/, '').slice(0, 80), aliases: [], file: `${id}.${ext}`, source: 'upload', addedAt: new Date().toISOString() };
    list.unshift(entry);
    await save(list);
    res.json(entry);
  });

  r.patch('/:id', express.json(), async (req, res) => {
    const list = await load();
    const e = list.find((l) => l.id === req.params.id);
    if (!e) return void res.status(404).json({ error: 'No such logo' });
    const b = req.body as { name?: string; aliases?: string[] };
    if (typeof b.name === 'string' && b.name.trim()) e.name = b.name.trim().slice(0, 80);
    if (Array.isArray(b.aliases)) e.aliases = b.aliases.map((a) => String(a).trim().toLowerCase()).filter(Boolean);
    await save(list);
    res.json(e);
  });

  r.delete('/:id', async (req, res) => {
    const list = await load();
    const e = list.find((l) => l.id === req.params.id);
    if (!e) return void res.status(404).json({ error: 'No such logo' });
    if (e.file) await unlink(path.join(DIR, e.file)).catch(() => {});
    await save(list.filter((l) => l.id !== e.id));
    res.json({ ok: true });
  });

  return r;
}
