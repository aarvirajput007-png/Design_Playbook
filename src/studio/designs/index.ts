import type { FinalDesign } from './types';
import type { SpecialistId } from '../types';
import { MC_AI_DESIGN } from './mcAiWebsite';
import { MC_AI_DESIGN_V1 } from './mcAiWebsite.v1';
import { MC_AI_DESIGN_V3 } from './mcAiWebsite.v3';
import { T3_DESIGN } from './test3Genstudio';
import { T3_DESIGN_V2 } from './test3Genstudio.v2';
import { T3_DESIGN_V1 } from './test3Genstudio.v1';
import { ADUNBOX_REPORTING_DESIGN } from './adunboxReporting';

/** Final designs by project id. Built in code by the engine (docs/studio-engine.md → Final design). */
export const DESIGNS: Record<string, FinalDesign> = {
  'mc-ai-website': MC_AI_DESIGN_V3,
  'test3-genstudio': T3_DESIGN,
  'adunbox-reporting-copilot': ADUNBOX_REPORTING_DESIGN,
};

/** A design version, with the team members who made it (lead first) and when. */
export interface DesignVersion {
  label: string;
  d: FinalDesign;
  team?: SpecialistId[];
  at?: string;
}

/** Earlier versions of a project's design, newest first after the current one, for comparison. */
export const DESIGN_VERSIONS: Record<string, DesignVersion[]> = {
  'mc-ai-website': [
    { label: 'v3 · art-directed', d: MC_AI_DESIGN_V3, team: ['noor', 'jules'], at: '2026-11-05T23:01:00+05:30' },
    { label: 'v2 · sources dialog', d: MC_AI_DESIGN, team: ['jules'], at: '2026-11-05T12:04:00+05:30' },
    { label: 'v1 · first build', d: MC_AI_DESIGN_V1, team: ['jules'], at: '2026-11-03T21:25:00+05:30' },
  ],
  'test3-genstudio': [
    { label: 'v3 · premium pass', d: T3_DESIGN, team: ['jules'], at: '2026-11-04T03:03:00+05:30' },
    { label: 'v2 · after review', d: T3_DESIGN_V2, team: ['jules'], at: '2026-11-04T02:59:00+05:30' },
    { label: 'v1 · first build', d: T3_DESIGN_V1, team: ['jules'], at: '2026-11-03T23:08:00+05:30' },
  ],
  'adunbox-reporting-copilot': [
    { label: 'v1 · first build', d: ADUNBOX_REPORTING_DESIGN, team: ['jules', 'noor', 'arjun', 'elena'], at: '2026-11-06T04:30:00+05:30' },
  ],
};
