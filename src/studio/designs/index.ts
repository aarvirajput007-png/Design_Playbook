import type { FinalDesign } from './types';
import type { SpecialistId } from '../types';
import { MC_AI_DESIGN } from './mcAiWebsite';
import { MC_AI_DESIGN_V1 } from './mcAiWebsite.v1';
import { MC_AI_DESIGN_V3 } from './mcAiWebsite.v3';
import { T3_DESIGN } from './test3Genstudio';
import { T3_DESIGN_V2 } from './test3Genstudio.v2';
import { T3_DESIGN_V1 } from './test3Genstudio.v1';
import { ADUNBOX_REPORTING_DESIGN } from './adunboxReporting';
import { ADUNBOX_DIR_A } from './adunboxReporting.dir-a';
import { ADUNBOX_DIR_B } from './adunboxReporting.dir-b';
import { ADUNBOX_DIR_C } from './adunboxReporting.dir-c';
import { THOMPSON_STYLE_FRAME } from './thompsonStyleFrame';
import { THOMPSON_DIR_A, THOMPSON_DIR_A_LANDING } from './thompson.dir-a';
import { THOMPSON_DIR_B, THOMPSON_DIR_B_LANDING } from './thompson.dir-b';
import { THOMPSON_DIR_C, THOMPSON_DIR_C_LANDING } from './thompson.dir-c';
import { ADUNBOX_STYLE_FRAME } from './adunboxStyleFrame';
import { ADUNBOX_DIR_A_R1 } from './adunboxReporting.dir-a.r1';
import { ADUNBOX_DIR_B_R1 } from './adunboxReporting.dir-b.r1';
import { ADUNBOX_DIR_C_R1 } from './adunboxReporting.dir-c.r1';

/** Final designs by project id. Built in code by the engine (docs/studio-engine.md → Final design). */
export const DESIGNS: Record<string, FinalDesign> = {
  'mc-ai-website': MC_AI_DESIGN_V3,
  'test3-genstudio': T3_DESIGN,
  'adunbox-reporting-copilot': ADUNBOX_REPORTING_DESIGN,
  'thompson-motor-aftersales': THOMPSON_STYLE_FRAME,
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
    { label: 'Style frame · round 3 (approve first)', d: ADUNBOX_STYLE_FRAME, team: ['noor'], at: '2026-11-06T17:30:00+05:30' },
    { label: 'Round 2 · A · two sheets, the table reacts', d: ADUNBOX_DIR_A, team: ['jules'], at: '2026-11-06T15:40:00+05:30' },
    { label: 'Round 2 · B · two trays on one sheet', d: ADUNBOX_DIR_B, team: ['jules'], at: '2026-11-06T15:35:00+05:30' },
    { label: 'Round 2 · C · one sheet, one voice', d: ADUNBOX_DIR_C, team: ['jules'], at: '2026-11-06T15:35:00+05:30' },
    { label: 'Round 1 · A · start with the worst', d: ADUNBOX_DIR_A_R1, team: ['jules'], at: '2026-11-06T14:10:00+05:30' },
    { label: 'Round 1 · B · ledger and margin note', d: ADUNBOX_DIR_B_R1, team: ['jules'], at: '2026-11-06T14:05:00+05:30' },
    { label: 'Round 1 · C · one voice', d: ADUNBOX_DIR_C_R1, team: ['jules'], at: '2026-11-06T14:02:00+05:30' },
    { label: 'v1 · first build', d: ADUNBOX_REPORTING_DESIGN, team: ['jules', 'noor', 'arjun', 'elena'], at: '2026-11-06T04:30:00+05:30' },
  ],
  'thompson-motor-aftersales': [
    { label: 'Round 1 · A · instrument and decisions · app', d: THOMPSON_DIR_A, team: ['jules'], at: '2026-11-06T20:30:00+05:30' },
    { label: 'Round 1 · A · landing', d: THOMPSON_DIR_A_LANDING, team: ['jules'], at: '2026-11-06T20:30:00+05:30' },
    { label: 'Round 1 · B · the road ahead · app', d: THOMPSON_DIR_B, team: ['jules'], at: '2026-11-06T20:25:00+05:30' },
    { label: 'Round 1 · B · landing', d: THOMPSON_DIR_B_LANDING, team: ['jules'], at: '2026-11-06T20:25:00+05:30' },
    { label: 'Round 1 · C · the car on its road · app', d: THOMPSON_DIR_C, team: ['jules'], at: '2026-11-06T20:35:00+05:30' },
    { label: 'Round 1 · C · landing', d: THOMPSON_DIR_C_LANDING, team: ['jules'], at: '2026-11-06T20:35:00+05:30' },
    { label: 'Design system v0.1 · style frame', d: THOMPSON_STYLE_FRAME, team: ['noor'], at: '2026-11-06T19:00:00+05:30' },
  ],
};
