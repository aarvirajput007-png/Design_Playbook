/**
 * Studio: a design project worked through five stages by six accountable specialists.
 * Projects live as data/projects/<id>.json. The app edits them; specialist work (drafts,
 * questions, the three-round discussion) is written into the same file by Claude Code
 * following docs/studio-engine.md. Agent output is always a draft until you approve it.
 */

export type StageId = 'brief' | 'define' | 'explore' | 'design' | 'deliver';
export const STAGE_IDS: StageId[] = ['brief', 'define', 'explore', 'design', 'deliver'];

export type SpecialistId = 'maya' | 'kai' | 'arjun' | 'elena' | 'jules' | 'arthur' | 'noor';

/** queued → working → needs_input / needs_review → approved; edits upstream make later stages stale */
export type StageStatus = 'upcoming' | 'working' | 'needs_input' | 'needs_review' | 'approved' | 'stale' | 'failed';

/** fresh product · new module inside an existing system · add-on to an existing screen ·
 * critique = an existing design (screenshot or link) the team reviews and improves */
export type RequestType = 'fresh' | 'module' | 'addon' | 'critique';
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
  /** the reference this screen's structure was taken from, shown beside the wireframe */
  inspiredBy?: Backing;
}

/**
 * What a design decision rests on. law / guideline: a Form Guidelines link "<article>/<section>"
 * (e.g. "choice-and-complexity/hick"); product / evidence: an https url, or a finding id (f3).
 */
export interface Backing {
  kind: 'law' | 'guideline' | 'product' | 'evidence';
  ref: string;
  /** "Hick’s law", "Apple HIG · Sheets", "Groww · GR-1" */
  label: string;
  /** how it applies to this decision, in one or two sentences */
  applies: string;
  /** screenshot, e.g. a verified Seen-in image under /refs/ */
  image?: string;
}

/** One design decision, told for the storyboard: who proposed it, the argument, who pushed back, what backs it. */
export interface StoryDecision {
  id: string;
  stage: StageId;
  /** the design question, e.g. "Where does a follow-up answer live?" */
  question: string;
  choice: string;
  /** the alternative that lost, and why */
  rejected?: string;
  /** a specialist, or you (a decision saved from Iris) */
  proposedBy: SpecialistId | 'you';
  argument: string;
  challenges?: { by: SpecialistId; point: string; outcome?: string }[];
  backing: Backing[];
  /** discussion message ids where it was argued (r2-elena …) */
  sources?: string[];
  /** a rough wireframe of the decision, with its inspiration if it has one */
  wireframe?: WireScreen;
}

/** critique projects: what the team found wrong with the design you brought */
export interface CritiqueIssue {
  id: string;
  by: SpecialistId;
  /** where on the screen: "Header", "Price block", "Primary CTA" */
  area: string;
  issue: string;
  severity: 'blocker' | 'major' | 'minor';
  backing: Backing[];
  /** what the better version does instead */
  fix: string;
  /** where on the screenshot, in % of its width and height, for pins */
  box?: { x: number; y: number; w: number; h: number };
  /** what already works, kept in the better version */
  keep?: boolean;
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
  kind: 'draft_brief' | 'questions' | 'define' | 'directions' | 'discussion_round' | 'design_map' | 'story' | 'critique';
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
  /** taste references (data/taste/references.json ids) held up as "this is what I expect" for this project */
  taste?: { refs: string[] };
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
  /** what the experience must do, in Iris operations; written by Maya with the brief */
  intents?: { op: 'differentiate' | 'group' | 'sequence' | 'infer'; text: string }[];
  questions: Question[];
  /** Kai's constellation: the Iris techniques this brief needs and the real references behind them */
  constellation?: {
    focus: string;
    techniques: { tech: string; intent: 'differentiate' | 'group' | 'sequence' | 'infer'; why: string }[];
    refs: { product: string; title: string; url: string; tech: string[]; borrow: string; why: string; fail: string; image?: string }[];
  };
  define: { findings: Finding[]; journey: string[]; screens: { id: string; name: string; purpose: string }[] };
  directions: Direction[];
  chosen?: 'A' | 'B';
  rationale?: string;
  design: { components: ComponentUse[]; checks: Record<string, boolean>; notes: string };
  discussion: Discussion;
  decisions: Decision[];
  stages: Record<StageId, StageState>;
  requests: EngineRequest[];
  /** the decision logic told in the storyboard; written by the engine after the discussion */
  story?: { decisions: StoryDecision[]; writtenOnVersion: number };
  /** critique projects: the issues found in existingScreen */
  critique?: { issues: CritiqueIssue[] };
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
  /** one or two sentences on what they bring */
  bio: string;
  /** their specialities */
  skills: string[];
  /** the laws and guidelines they lean on: Form Guidelines "<article>/<section>" */
  drawsOn: { ref: string; label: string }[];
}

/** Your edits to a specialist, stored in data/team.json and merged over the defaults below. */
export interface TeamProfile {
  bio?: string;
  lens?: string;
  skills?: string[];
  checks?: string[];
  drawsOn?: { ref: string; label: string }[];
  /** how they should reason: principles, preferences, references to favour; the engine gives it to their agent */
  thinking?: string;
  updatedAt?: string;
}

export const SPECIALISTS: Specialist[] = [
  { id: 'maya', name: 'Maya', role: 'Requirements lead', stage: 'brief', lens: 'What was actually asked for', checks: ['Who needs this, and what are they trying to achieve?', 'Is this an add-on, a new module or a fresh product?', 'Which constraints are fixed, and what is out of scope?'], bio: "Turns a PRD, or one sentence from a meeting, into a brief nobody can misread. She asks the question everyone assumed somebody else had answered.", skills: ["Requirement analysis", "Clarifying questions for the PM", "Scope and exclusions", "Acceptance criteria", "Labelling assumptions", "Typing the request: add-on, module or fresh"], drawsOn: [{ ref: 'choice-and-complexity/tesler', label: "Tesler’s law" }, { ref: 'choice-and-complexity/miller', label: "Miller’s law" }] },
  { id: 'kai', name: 'Kai', role: 'Research specialist', stage: 'define', lens: 'What is proven in real products', checks: ['What evidence supports the problem?', 'How do comparable products handle it, and why does that apply here?', 'Which assumptions still need validating?'], bio: "Separates what is proven from what is believed. Every claim gets a source or an ‘assumption’ label, and comparable products are checked, not remembered.", skills: ["Comparable and competitor research", "Evidence vs assumption", "Source verification", "Regulatory and policy scan", "User journey mapping", "Screen inventory"], drawsOn: [{ ref: 'mental-models/jakob', label: "Jakob’s law" }, { ref: 'mental-models/aesthetic-usability', label: "Aesthetic–usability effect" }] },
  { id: 'arjun', name: 'Arjun', role: 'Flow architect', stage: 'explore', lens: 'What already exists and what we would break', checks: ['Which Iris techniques carry each intent, and which real example are we following?', 'Where does the user enter and where do they finish?', 'Which screens and transitions are necessary?', 'Are empty, permission and failure paths covered?'], bio: "Maps where people enter, where they finish and everything in between, and counts what a change would break on screens that already exist.", skills: ["Information architecture", "User flows, entry and exit points", "Empty, permission and failure paths", "Impact on existing screens", "Navigation", "Hand-offs between surfaces"], drawsOn: [{ ref: 'choice-and-complexity/hick', label: "Hick’s law" }, { ref: 'navigation/structure', label: "Navigation structure" }] },
  { id: 'elena', name: 'Elena', role: 'Interaction designer', stage: 'explore', lens: 'The best experience for the user', checks: ['Which Iris techniques make each interaction obvious, and which real example proves it?', 'What happens after every action?', 'Can the design be clicked through end to end — every control wired, every screen reachable and leavable (the prototype gate passes)?', 'Is the motion calm and purposeful, on one scale, and does nothing jump between screens?', 'Can people recover from an error or undo?', 'Does the flow support the stated goal end to end?'], bio: "Designs what happens after every tap: feedback, recovery and undo, so no action ends in a dead end and the flow supports the goal from start to finish.", skills: ["Interaction design", "Prototyping: flows, triggers, smart animate, overlays", "Motion: timing, easing, choreography", "Feedback, errors and undo", "Screen states and microinteractions", "Progressive disclosure", "End-to-end journey continuity", "Consent and control"], drawsOn: [{ ref: 'memory-and-motivation/peak-end', label: "Peak–end rule" }, { ref: 'speed-and-effort/doherty', label: "Doherty threshold" }, { ref: 'feedback/toasts', label: "Toasts and feedback" }] },
  { id: 'jules', name: 'Jules', role: 'Visual & system designer', stage: 'design', lens: 'Consistency with the design system and effort', checks: ['Is every technique in the Iris plan applied and pinned where it shows?', 'Can an existing component solve this?', 'Are hierarchy, spacing and states consistent?', 'Have keyboard, contrast and narrow layouts been reviewed?'], bio: "Keeps the work inside the design system: reuses what exists, documents what’s new, and checks hierarchy, spacing, contrast and keyboard use before anything ships.", skills: ["Design systems and component reuse", "Visual hierarchy", "Spacing and layout", "Accessibility: contrast, focus, keyboard", "Responsive and narrow layouts", "Reuse / adapt / new component maps"], drawsOn: [{ ref: 'perception/proximity', label: "Law of proximity" }, { ref: 'perception/similarity', label: "Law of similarity" }, { ref: 'visual-design/contrast', label: "Contrast" }, { ref: 'accessibility/focus', label: "Focus" }] },
  { id: 'arthur', name: 'Arthur', role: 'Senior design critic', stage: 'deliver', lens: 'Whether it solves the agreed problem, and at what cost', checks: ['Does this solve the agreed problem?', 'What tradeoff are we accepting, and why?', 'What remains unresolved before handover?'], bio: "Runs the three-round discussion and asks whether the design solves the agreed problem, at what cost. He keeps the minority report honest and never calls a majority consensus.", skills: ["Design critique", "Trade-off analysis", "Running a structured debate", "Blockers and risk", "Decision records", "Handover readiness"], drawsOn: [{ ref: 'choice-and-complexity/tesler', label: "Tesler’s law" }, { ref: 'mental-models/postel', label: "Postel’s law" }] },
  { id: 'noor', name: 'Noor', role: 'Art director', stage: 'design', lens: 'Inspects every design before the owner sees it — taste, system, spacing, visual language and UX', checks: ['Is every planned Iris technique applied well, against its study and real examples — and was a better one missed?', 'Has any lesson the owner taught the team been repeated? (data/studio-lessons.json — a repeat fails the set)', 'Does the basics gate pass, run by me after the last change?', 'Taste: would this pass as premium, distinctive product UI next to the owner’s references?', 'Design system: kit tokens only, one component per job, the same component the same everywhere?', 'Spacing and alignment: on the grid, the same gap for the same job, edges lined up across screens and states?', 'Visual language: colour roles, type scale, icons, imagery and logos consistent?', 'UX: does the flow do the job, are states complete, is nothing the user needs covered, moved or hidden?'], bio: "The team's inspector. Noor never draws screens; her job is that design quality is never compromised. She sets the visual direction at the start, then inspects everything Jules makes against the owner's lessons, the measured basics gate and her own eye — taste, design system, spacing, visual language and UX — comparing every state and screen side by side. Nothing reaches the owner until it passes.", skills: ["Design inspection and critique", "Visual direction and mood boards", "Visual language: colour, type, iconography, imagery, motion", "Design-system consistency", "Measured quality gates", "Precise change requests"], drawsOn: [{ ref: 'visual-design/contrast', label: "Contrast" }, { ref: 'perception/similarity', label: "Law of similarity" }, { ref: 'mental-models/aesthetic-usability', label: "Aesthetic–usability effect" }] },
];

export const STAGES: { id: StageId; name: string; title: string; owners: SpecialistId[]; input: string; output: string }[] = [
  { id: 'brief', name: 'Brief', title: 'Start with the problem.', owners: ['maya'], input: 'Your requirement, the current experience and constraints.', output: 'An approved brief with scope, answers and acceptance criteria.' },
  { id: 'define', name: 'Define', title: 'Make the problem precise.', owners: ['kai'], input: 'The approved brief and references.', output: 'Evidence, assumptions, a user journey and a screen inventory.' },
  { id: 'explore', name: 'Explore', title: 'Find the strongest way forward.', owners: ['arjun', 'elena'], input: 'Agreed scope, research, flow and reusable patterns.', output: 'Two directions, a chosen one, and its end-to-end wireframe flow.' },
  { id: 'design', name: 'Design', title: 'Craft with what already works.', owners: ['jules'], input: 'Approved wireframes and the client design system.', output: 'Refined screens, a reuse/adapt/new component map and complete states.' },
  { id: 'deliver', name: 'Deliver', title: 'Decide with confidence.', owners: ['arthur'], input: 'Final design, acceptance criteria and the decision trail.', output: 'Three-round expert review, a decision, and the handover package.' },
];
