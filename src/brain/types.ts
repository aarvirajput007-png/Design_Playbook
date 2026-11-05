/**
 * The project brain: one file per Studio project (data/projects/<id>.brain.json) that every
 * specialist run and the Board's canvas agent read before the brief.
 *
 *   Told      what the owner said: the brief, the kit, the taste references. Regenerated from the
 *             project file; edited where it already lives, never here.
 *   Measured  what the Board actually contains, computed by code on every read when the Board
 *             changed. Evidence with node ids, not opinion.
 *   Drift     where Told and Measured disagree. The one place the brain asks the owner to decide;
 *             a decision is written back as a confirmed rule.
 *   Learned   rules in plain language with a source and a status. Agents may only propose.
 */

export interface BrainKit {
  id: string;
  name: string;
  mode: 'light' | 'dark';
  fonts: { display: string; body: string; mono?: string };
  colors: Record<string, string>;
  radius: Record<string, number>;
  spacing: Record<string, number>;
}

export interface BrainTasteRef {
  id: string;
  name: string;
  /** a still (jpg/png) under data/taste, served by /api/taste/file/<name> */
  file?: string;
  traits: string[];
  take: string[];
  note?: string;
  rating?: { looks: number | null; works: number | null; why: string } | null;
}

export interface BrainTold {
  title: string;
  requestType: string;
  ambition: number;
  brief: { problem: string; audience: string; scope: string; exclusions: string; success: string; acceptance: string[] };
  intents: string[];
  existingScreen?: { url?: string; note?: string; image?: string };
  kit: BrainKit | null;
  /** the screens the owner holds up as "this is what I expect" for this project */
  taste: BrainTasteRef[];
}

export interface MeasuredComponent {
  id: string;
  name: string;
  type: 'COMPONENT' | 'COMPONENT_SET';
  variants: string[];
  props: string[];
  instances: number;
  pages: string[];
}
/** Frames that repeat under one role name ("Button · Save", "Button · Cancel") without being a component. */
export interface RepeatedFrame {
  role: string;
  count: number;
  sizes: string[];
  samples: { id: string; name: string; page: string }[];
}
export interface MeasuredScreen {
  id: string;
  name: string;
  page: string;
  pageName: string;
  w: number;
  h: number;
}
export interface BrainMeasured {
  boardId: string;
  boardUpdatedAt?: string;
  measuredAt: string;
  nodes: number;
  pages: { id: string; name: string; screens: number }[];
  screens: MeasuredScreen[];
  components: MeasuredComponent[];
  repeated: RepeatedFrame[];
  textStyles: { id: string; name: string; family: string; size: number; weight: number; uses: number }[];
  adhocText: { family: string; size: number; weight: number; count: number }[];
  fonts: { family: string; count: number }[];
  colours: { hex: string; count: number; style?: string; inKit: boolean | null }[];
  gaps: { v: number; count: number }[];
  pads: { v: number; count: number }[];
  radii: { v: number; count: number }[];
  images: number;
  icons: number;
  comments: { total: number; owner: number; open: number };
  ownerComments: { id: string; text: string; author: string; at: string; page: string; node?: string; resolved: boolean }[];
}

export type DriftKind = 'colour-off-kit' | 'font-off-kit' | 'text-adhoc' | 'spacing-off-grid' | 'radius-off-kit' | 'repeated-not-component' | 'component-name-clash';
export interface DriftFinding {
  id: string;
  kind: DriftKind;
  title: string;
  detail: string;
  count: number;
  nodes: string[];
  /** what "kit wins" and "board wins" mean for this finding, as the rule each would write */
  rules: { kit: string; board: string };
}
export interface DriftDecision {
  choice: 'kit' | 'board' | 'ignore';
  at: string;
}

export type RuleStatus = 'proposed' | 'confirmed' | 'rejected';
export interface LearnedRule {
  id: string;
  text: string;
  status: RuleStatus;
  source: { kind: 'comment' | 'run' | 'owner' | 'drift'; ref?: string; quote?: string; by?: string };
  /** a component role or screen the rule is about; empty = the whole project */
  scope?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * The project's interaction grammar: one answer per job, so the same kind of thing behaves the same
 * way on every screen ("details open in a right drawer", never a popup on one screen and a drawer on
 * the next). Noor proposes from the screens and the kit; the owner confirms; Jules designs with them;
 * Noor's review flags any screen that breaks one.
 */
export const PATTERN_JOBS = [
  { id: 'detail', label: 'Show the detail of an item' },
  { id: 'create', label: 'Create or edit an item' },
  { id: 'confirm', label: 'Confirm a destructive action' },
  { id: 'more', label: 'More actions on an item' },
  { id: 'filter', label: 'Filter, sort and search' },
  { id: 'secondary', label: 'Secondary info, help, sources' },
  { id: 'primary', label: 'Where the primary action sits' },
  { id: 'feedback', label: 'Feedback after an action' },
  { id: 'nav', label: 'Move between sections' },
  { id: 'empty', label: 'Empty state' },
  { id: 'loading', label: 'Loading' },
  { id: 'error', label: 'Errors' },
] as const;
export type PatternJob = (typeof PATTERN_JOBS)[number]['id'];
export type PatternContainer = 'drawer' | 'dialog' | 'popover' | 'sheet' | 'page' | 'inline' | 'toast' | 'menu' | 'bar';
export interface PatternRule {
  job: PatternJob;
  /** one sentence: what happens, where, at what size ("Opens in a 480px right drawer over the list; Esc closes") */
  answer: string;
  container?: PatternContainer;
  /** the Board screen or component that shows it done right */
  example?: { screen: string; node?: string };
  status: RuleStatus;
  by: string;
  updatedAt: string;
}

/** Where the project stands: what is built, what is in review, what's next. Noor keeps it current after every review. */
export type ScreenState = 'planned' | 'designing' | 'in-review' | 'on-bar' | 'approved';
export interface ScreenStatus {
  name: string;
  state: ScreenState;
  /** Noor's latest score out of 10 */
  score?: number;
  /** the one thing holding it back, or what changed in the last revision */
  note?: string;
  /** Board frame id, once it exists */
  node?: string;
}
export interface ProjectStatus {
  /** one sentence: what the team is doing right now */
  now: string;
  /** one sentence: what happens next, and who does it */
  next: string;
  screens: ScreenStatus[];
  /** decisions waiting on the owner */
  openDecisions: string[];
  by: string;
  updatedAt: string;
}

export interface Brain {
  id: string;
  version: 1;
  told: BrainTold;
  measured: BrainMeasured | null;
  drift: DriftFinding[];
  decisions: Record<string, DriftDecision>;
  learned: LearnedRule[];
  /** one answer per interaction job (see PATTERN_JOBS) */
  patterns?: PatternRule[];
  /** where the project stands right now */
  status?: ProjectStatus;
  /** the project's updatedAt that Told was built from */
  projectUpdatedAt: string;
  builtAt: string;
}

export const brainFile = (projectId: string) => `projects/${projectId}.brain.json`;
export const boardIdFor = (projectId: string) => `studio-${projectId}`;
