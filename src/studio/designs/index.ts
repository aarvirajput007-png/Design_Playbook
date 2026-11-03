import type { FinalDesign } from './types';
import { MC_AI_DESIGN } from './mcAiWebsite';

/** Final designs by project id. Built in code by the engine (docs/studio-engine.md → Final design). */
export const DESIGNS: Record<string, FinalDesign> = {
  'mc-ai-website': MC_AI_DESIGN,
};
