import type { FinalDesign } from './types';
import { MC_AI_DESIGN } from './mcAiWebsite';
import { T3_DESIGN } from './test3Genstudio';
import { T3_DESIGN_V2 } from './test3Genstudio.v2';
import { T3_DESIGN_V1 } from './test3Genstudio.v1';

/** Final designs by project id. Built in code by the engine (docs/studio-engine.md → Final design). */
export const DESIGNS: Record<string, FinalDesign> = {
  'mc-ai-website': MC_AI_DESIGN,
  'test3-genstudio': T3_DESIGN,
};

/** Earlier versions of a project's design, newest first after the current one, for comparison. */
export const DESIGN_VERSIONS: Record<string, { label: string; d: FinalDesign }[]> = {
  'test3-genstudio': [
    { label: 'v3 · premium pass', d: T3_DESIGN },
    { label: 'v2 · after review', d: T3_DESIGN_V2 },
    { label: 'v1 · first build', d: T3_DESIGN_V1 },
  ],
};
