/**
 * The Studio team's lessons from the owner (src/studio/lessons.ts). Read-only here: lessons are
 * written by Claude Code when the owner corrects the team.
 *
 *   GET /api/studio-lessons   Lesson[]
 */
import express, { type Router } from 'express';
import { readJson } from './store.ts';
import type { Lesson } from '../src/studio/lessons.ts';

export function lessonsRouter(): Router {
  const r = express.Router();
  r.get('/', async (_req, res) => res.json(await readJson<Lesson[]>('studio-lessons.json', [])));
  return r;
}
