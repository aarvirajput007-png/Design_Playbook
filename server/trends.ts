/**
 * Trend talks (src/studio/trends.ts). The app reads them and queues requests; Claude Code runs
 * the talks with the specialists and writes them here.
 *
 *   GET    /api/trend-talks                 { talks, requests }
 *   POST   /api/trend-talks/requests        { topic? } → queue a talk
 *   DELETE /api/trend-talks/requests/:id    withdraw a queued talk
 */
import express, { type Router } from 'express';
import { readJson, writeJson } from './store.ts';
import type { TrendTalks } from '../src/studio/trends.ts';

const FILE = 'trend-talks.json';
const empty = (): TrendTalks => ({ talks: [], requests: [] });

export function trendsRouter(): Router {
  const r = express.Router();
  r.get('/', async (_req, res) => {
    const t = await readJson<TrendTalks>(FILE, empty());
    res.json({ talks: t.talks ?? [], requests: t.requests ?? [] });
  });
  r.post('/requests', async (req, res) => {
    const t = await readJson<TrendTalks>(FILE, empty());
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 300) : '';
    const request = { id: 'tr-' + Date.now().toString(36), topic, at: new Date().toISOString() };
    t.requests = [...(t.requests ?? []), request];
    await writeJson(FILE, t);
    res.json(request);
  });
  r.delete('/requests/:id', async (req, res) => {
    const t = await readJson<TrendTalks>(FILE, empty());
    t.requests = (t.requests ?? []).filter((x) => x.id !== req.params.id);
    await writeJson(FILE, t);
    res.json({ ok: true });
  });
  return r;
}
