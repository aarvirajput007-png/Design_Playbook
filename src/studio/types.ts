/**
 * Studio: a design project worked through five stages by six accountable specialists.
 * Projects live as data/projects/<id>.json. The app edits them; specialist work (drafts,
 * questions, the three-round discussion) is written into the same file by Claude Code
 * following docs/studio-engine.md. Agent output is always a draft until you approve it.
 */

export type StageId = 'brief' | 'define' | 'explore' | 'design' | 'deliver';
export const STAGE_IDS: StageId[] = ['brief', 'define', 'explore', 'design', 'deliver'];

export type SpecialistId = 'maya' | 'kai' | 'arjun' | 'elena' | 'jules' | 'arthur';

/** queued → working → needs_input / needs_review → approved; edits upstream make later stages stale */
export type StageStatus = 'upcoming' | 'working' | 'needs_input' | 'needs_review' | 'approved' | 'stale' | 'failed';

/** fresh product · new module inside an existing system · add-on to an existing screen */
export type RequestType = 'fresh' | 'module' | 'addon';
/** where the requirement came from */
export type InputKind = 'prd' | 'verbal';

export interface StageState {
  status: StageStatus;
  approvedAt?: string;
  /** contextVersion at approval: a later edit to the brief makes this stage stale */
  approvedVersion?: number;
  /** why approval is unavailable or what the stage is waiting on */
  note?: string;
}

export interface Question {
  id: string;
  askedBy: SpecialistId;
  text: string;
  /** why this matters for the design */
  why?: string;
  answer?: string;
  /** open = unanswered · answered = by a person · assumed = the team proceeds on a stated assumption */
  status: 'open' | 'answered' | 'assumed';
}

export interface Finding {
  id: string;
  kind: 'evidence' | 'assumption';
  text: string;
  /** library component id, Seen-in reference url, or a person ("PM, 3 Nov") */
  source?: string;
}

export interface WireBlock {
  label: string;
  /** a Form library component id when the block reuses one */
  component?: string;
}
export interface WireScreen {
  id: string;
  name: string;
  purpose?: string;
  blocks: WireBlock[];
  /** default / empty / loading / error / permission notes for this screen */
  states?: Partial<Record<'empty' | 'loading' | 'error' | 'permission' | 'success', string>>;
}

export interface Direction {
  id: 'A' | 'B';
  title: string;
  summary: string;
  pros: string[];
  cons: string[];
  /** library component ids it is built from */
  components: string[];
  screens: WireScreen[];
}

export interface Concern {
  id: string;
  by: SpecialistId;
  statement: string;
  severity: 'blocker' | 'major' | 'minor';
  evidence?: string;
  disposition: 'open' | 'accepted' | 'change_requested' | 'deferred' | 'resolved';
  /** required for deferred: who owns it and why it can wait */
  reason?: string;
}

export interface Stance {
  /** the message being responded to */
  to: string;
  kind: 'agree' | 'disagree' | 'build';
  reason: string;
}

export interface Message {
  id: string;
  by: SpecialistId | 'you';
  text: string;
  stances?: Stance[];
  concerns?: Concern[];
  /** round 3: the speaker's final vote */
  vote?: 'A' | 'B';
  at: string;
}

export interface Round {
  n: 1 | 2 | 3;
  messages: Message[];
}

export interface Conclusion {
  recommendation: 'A' | 'B';
  why: string;
  agreed: string[];
  /** disagreements that survived round 3 — never hidden */
  minority: { by: SpecialistId; point: string }[];
  openQuestions: string[];
  votes: Partial<Record<SpecialistId, 'A' | 'B'>>;
}

export interface Discussion {
  /** awaiting_you = between rounds, you can add facts or answers before the next round runs */
  status: 'not_started' | 'requested' | 'running' | 'awaiting_you' | 'concluded';
  /** the round the engine should run next when status is requested */
  nextRound?: 1 | 2 | 3;
  rounds: Round[];
  conclusion?: Conclusion;
  /** the project's contextVersion when the discussion ran; a later brief edit makes it stale */
  ranOnVersion?: number;
}

export interface ComponentUse {
  component: string;
  verdict: 'reuse' | 'adapt' | 'new';
  reason: string;
}

export interface Decision {
  id: string;
  stage: StageId;
  question: string;
  choice: string;
  rationale: string;
  at: string;
  /** a later decision replaces an earlier one; history is kept */
  supersedes?: string;
}

/** something you asked Claude Code to do; the engine clears it when done */
export interface EngineRequest {
  id: string;
  kind: 'draft_brief' | 'questions' | 'define' | 'directions' | 'discussion_round' | 'design_map';
  round?: 1 | 2 | 3;
  at: string;
}

export interface Project {
  id: string;
  title: string;
  requestType: RequestType;
  inputKind: InputKind;
  /** Styles kit id whose tokens constrain the work (e.g. moneycontrol) */
  brand?: string;
  /** the raw requirement: pasted PRD text or notes from a conversation */
  request: string;
  existingScreen?: { url?: string; note?: string; image?: string };
  /** 1 = minimal change, ship this sprint … 5 = rethink the flow */
  ambition: number;
  /** bumps on every material brief edit; drives stale detection */
  contextVersion: number;
  brief: {
    problem: string;
    audience: string;
    scope: string;
    exclusions: string;
    success: string;
    acceptance: string[];
  };
  questions: Question[];
  define: { findings: Finding[]; journey: string[]; screens: { id: string; name: string; purpose: string }[] };
  directions: Direction[];
  chosen?: 'A' | 'B';
  rationale?: string;
  design: { components: ComponentUse[]; checks: Record<string, boolean>; notes: string };
  discussion: Discussion;
  decisions: Decision[];
  stages: Record<StageId, StageState>;
  requests: EngineRequest[];
  createdAt: string;
  updatedAt: string;
  /** true for the seeded example project */
  sample?: boolean;
}

export interface Specialist {
  id: SpecialistId;
  name: string;
  role: string;
  stage: StageId;
  /** what they argue for in discussion */
  lens: string;
  /** what they always check */
  checks: string[];
}

export const SPECIALISTS: Specialist[] = [
  { id: 'maya', name: 'Maya', role: 'Requirements lead', stage: 'brief', lens: 'What was actually asked for', checks: ['Who needs this, and what are they trying to achieve?', 'Is this an add-on, a new module or a fresh product?', 'Which constraints are fixed, and what is out of scope?'] },
  { id: 'kai', name: 'Kai', role: 'Research specialist', stage: 'define', lens: 'What is proven in real products', checks: ['What evidence supports the problem?', 'How do comparable products handle it, and why does that apply here?', 'Which assumptions still need validating?'] },
  { id: 'arjun', name: 'Arjun', role: 'Flow architect', stage: 'explore', lens: 'What already exists and what we would break', checks: ['Where does the user enter and where do they finish?', 'Which screens and transitions are necessary?', 'Are empty, permission and failure paths covered?'] },
  { id: 'elena', name: 'Elena', role: 'Interaction designer', stage: 'explore', lens: 'The best experience for the user', checks: ['What happens after every action?', 'Can people recover from an error or undo?', 'Does the flow support the stated goal end to end?'] },
  { id: 'jules', name: 'Jules', role: 'Visual & system designer', stage: 'design', lens: 'Consistency with the design system and effort', checks: ['Can an existing component solve this?', 'Are hierarchy, spacing and states consistent?', 'Have keyboard, contrast and narrow layouts been reviewed?'] },
  { id: 'arthur', name: 'Arthur', role: 'Senior design critic', stage: 'deliver', lens: 'Whether it solves the agreed problem, and at what cost', checks: ['Does this solve the agreed problem?', 'What tradeoff are we accepting, and why?', 'What remains unresolved before handover?'] },
];

export const STAGES: { id: StageId; name: string; title: string; owners: SpecialistId[]; input: string; output: string }[] = [
  { id: 'brief', name: 'Brief', title: 'Start with the problem.', owners: ['maya'], input: 'Your requirement, the current experience and constraints.', output: 'An approved brief with scope, answers and acceptance criteria.' },
  { id: 'define', name: 'Define', title: 'Make the problem precise.', owners: ['kai'], input: 'The approved brief and references.', output: 'Evidence, assumptions, a user journey and a screen inventory.' },
  { id: 'explore', name: 'Explore', title: 'Find the strongest way forward.', owners: ['arjun', 'elena'], input: 'Agreed scope, research, flow and reusable patterns.', output: 'Two directions, a chosen one, and its end-to-end wireframe flow.' },
  { id: 'design', name: 'Design', title: 'Craft with what already works.', owners: ['jules'], input: 'Approved wireframes and the client design system.', output: 'Refined screens, a reuse/adapt/new component map and complete states.' },
  { id: 'deliver', name: 'Deliver', title: 'Decide with confidence.', owners: ['arthur'], input: 'Final design, acceptance criteria and the decision trail.', output: 'Three-round expert review, a decision, and the handover package.' },
];
