/**
 * The team's lessons: every correction the owner makes becomes a permanent rule for every project.
 * Hard rule (docs/studio-engine.md → Lessons): every run reads them first; Noor's inspection checks
 * every lesson against the work, pass or fail; a repeated lesson fails the set outright.
 * Stored in data/studio-lessons.json.
 */
import type { SpecialistId } from './types';

export interface Lesson {
  id: string;
  /** when the owner made the correction */
  at: string;
  /** the owner's words */
  said: string;
  /** what went wrong, plainly */
  wrong: string;
  /** the rule the team now follows, everywhere */
  rule: string;
  /** how it is enforced: a measured gate (scripts/studio/basics.mjs section) or a line on Noor's inspection */
  enforced: { by: 'gate' | 'inspection'; what: string };
  /** who owns not repeating it */
  owner: SpecialistId[];
  /** the project it came from */
  project?: string;
}
