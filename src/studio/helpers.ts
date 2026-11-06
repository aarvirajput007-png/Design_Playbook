/**
 * Pure helpers over the Studio data model (types.ts). Every gate rule lives here so the
 * overview, the workspace footer and the stage panels agree on what is blocked and why.
 */
import { SPECIALISTS, STAGES, STAGE_IDS, type Concern, type Decision, type EngineRequest, type InputKind, type Message, type Project, type RequestType, type SpecialistId, type StageId, type StageStatus } from './types';

export const uid = (p = '') => `${p}${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
export const now = () => new Date().toISOString();

export const specialist = (id: SpecialistId) => SPECIALISTS.find((s) => s.id === id)!;
export const stageMeta = (id: StageId) => STAGES.find((s) => s.id === id)!;
export const stageIndex = (id: StageId) => STAGE_IDS.indexOf(id);
export const ownerNames = (id: StageId) => stageMeta(id).owners.map((o) => specialist(o).name).join(' + ');

export const REQUEST_TYPES: { id: RequestType; label: string; hint: string; tag?: string }[] = [
  { id: 'module', label: 'New module in an existing system', hint: 'A new area inside a product that already has its patterns and components.' },
  { id: 'addon', label: 'Add-on to an existing screen', hint: 'A change or addition to a screen people already use.' },
  { id: 'fresh', label: 'Fresh product', hint: 'Nothing exists yet. The team has no screens to build on.', tag: 'Rare' },
  { id: 'critique', label: 'Critique a design', hint: 'Bring a screenshot or a link. The team reviews it, backs every issue, and proposes a better version.' },
];
export const requestTypeLabel = (t: RequestType) => ({ fresh: 'Fresh product', module: 'New module', addon: 'Add-on', critique: 'Critique' })[t];
export const INPUT_KINDS: { id: InputKind; label: string; hint: string }[] = [
  { id: 'prd', label: 'PRD or doc', hint: 'A written requirement' },
  { id: 'verbal', label: 'Verbal brief', hint: 'Notes from a conversation' },
];
export const inputKindLabel = (k: InputKind) => (k === 'prd' ? 'PRD' : 'Verbal brief');

export const AMBITION = ['Minimal change, ship this sprint', 'Small improvement on what exists', 'Rework the screen, keep the flow', 'Rework the flow, keep the system', 'Rethink the flow'];

export const STATUS_LABEL: Record<StageStatus, string> = {
  upcoming: 'Upcoming',
  working: 'Working',
  needs_input: 'Needs your input',
  needs_review: 'Needs review',
  approved: 'Approved',
  stale: 'Stale',
  failed: 'Failed',
};

/** a short, URL-safe project id: slug + random suffix, matching the server's /^[a-z0-9-]{1,80}$/ */
export function projectId(title: string) {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
  return `${slug || 'project'}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Fill missing brief/define/design fields so a half-written project file cannot crash the UI. */
export function normalizeProject(p: Project): Project {
  const brief = p.brief ?? ({} as Project['brief']);
  const define = p.define ?? ({} as Project['define']);
  const design = p.design ?? ({} as Project['design']);
  const discussion = p.discussion ?? ({} as Project['discussion']);
  return {
    ...p,
    brief: {
      problem: brief.problem ?? '',
      audience: brief.audience ?? '',
      scope: brief.scope ?? '',
      exclusions: brief.exclusions ?? '',
      success: brief.success ?? '',
      acceptance: Array.isArray(brief.acceptance) ? brief.acceptance.map((a) => a ?? '') : [],
    },
    questions: Array.isArray(p.questions) ? p.questions : [],
    define: {
      findings: Array.isArray(define.findings) ? define.findings : [],
      journey: Array.isArray(define.journey) ? define.journey : [],
      screens: Array.isArray(define.screens) ? define.screens : [],
    },
    directions: Array.isArray(p.directions) ? p.directions : [],
    design: {
      components: Array.isArray(design.components) ? design.components : [],
      checks: design.checks && typeof design.checks === 'object' ? design.checks : {},
      notes: design.notes ?? '',
    },
    discussion: {
      status: discussion.status ?? 'not_started',
      nextRound: discussion.nextRound,
      rounds: Array.isArray(discussion.rounds) ? discussion.rounds : [],
      conclusion: discussion.conclusion,
      ranOnVersion: discussion.ranOnVersion,
    },
    decisions: Array.isArray(p.decisions) ? p.decisions : [],
    requests: Array.isArray(p.requests) ? p.requests : [],
  };
}

export function newProject(f: { title: string; requestType: RequestType; inputKind: InputKind; request: string; brand?: string; existingScreen?: { url?: string; note?: string; image?: string } }): Project {
  const t = now();
  return normalizeProject({
    id: projectId(f.title),
    title: f.title.trim(),
    requestType: f.requestType,
    inputKind: f.inputKind,
    brand: f.brand || undefined,
    request: f.request,
    existingScreen: (f.requestType === 'addon' || f.requestType === 'critique') && (f.existingScreen?.url || f.existingScreen?.note || f.existingScreen?.image) ? f.existingScreen : undefined,
    ambition: 2,
    contextVersion: 1,
    brief: { problem: '', audience: '', scope: '', exclusions: '', success: '', acceptance: [] },
    questions: [],
    define: { findings: [], journey: [], screens: [] },
    directions: [],
    design: { components: [], checks: {}, notes: '' },
    discussion: { status: 'not_started', rounds: [] },
    decisions: [],
    stages: { brief: { status: 'working' }, define: { status: 'upcoming' }, explore: { status: 'upcoming' }, design: { status: 'upcoming' }, deliver: { status: 'upcoming' } },
    // a critique starts from the design itself: the team reads the screen and drafts brief + issues together
    requests: [{ id: uid('r-'), kind: f.requestType === 'critique' ? 'critique' : 'draft_brief', at: t }],
    createdAt: t,
    updatedAt: t,
  });
}

export const approvedCount = (p: Project) => STAGE_IDS.filter((s) => p.stages[s].status === 'approved').length;

/** the stage the owner should look at now: the first one that is not approved */
export const activeStage = (p: Project): StageId => STAGE_IDS.find((s) => p.stages[s].status !== 'approved') ?? 'deliver';

export const allConcerns = (p: Project): (Concern & { messageId: string })[] =>
  p.discussion.rounds.flatMap((r) => r.messages.flatMap((m) => (m.concerns ?? []).map((c) => ({ ...c, messageId: m.id }))));

export const findMessage = (p: Project, id: string): Message | undefined => p.discussion.rounds.flatMap((r) => r.messages).find((m) => m.id === id);
export const speakerName = (by: Message['by']) => (by === 'you' ? 'You' : specialist(by).name);

export const needsYou = (p: Project) => p.questions.some((q) => q.status === 'open') || p.discussion.status === 'awaiting_you' || STAGE_IDS.some((s) => p.stages[s].status === 'needs_input');

/** why a stage cannot be approved yet, or null when it can */
export function approvalBlock(p: Project, s: StageId): string | null {
  const i = stageIndex(s);
  if (i > 0) {
    const prev = STAGE_IDS[i - 1];
    if (p.stages[prev].status !== 'approved') return `Approve ${stageMeta(prev).name} first.`;
  }
  if (s === 'brief') {
    const b = p.brief;
    const missing = [!(b.problem ?? '').trim() && 'problem', !(b.audience ?? '').trim() && 'audience', !(b.scope ?? '').trim() && 'scope', !(b.acceptance ?? []).some((a) => (a ?? '').trim()) && 'an acceptance criterion'].filter(Boolean) as string[];
    if (missing.length) return `The brief needs ${list(missing)}.`;
    const open = (p.questions ?? []).filter((q) => q.status === 'open').length;
    if (open) return `${open} open question${open > 1 ? 's' : ''} — answer or proceed on a stated assumption.`;
  }
  if (s === 'define') {
    if (!p.define.findings.length) return 'Define needs at least one finding.';
    if (!p.define.screens.length) return 'Define needs at least one screen in the inventory.';
  }
  if (s === 'explore') {
    if (p.directions.length < 2) return 'Explore needs two directions to compare.';
    if (!p.chosen) return 'Choose a direction in Review & decision.';
    if (!p.rationale?.trim()) return 'Record why you chose this direction.';
    const blockers = allConcerns(p).filter((c) => c.severity === 'blocker' && (c.disposition === 'open' || c.disposition === 'change_requested'));
    if (blockers.length) return `${blockers.length} blocker concern${blockers.length > 1 ? 's' : ''} still open.`;
  }
  if (s === 'design' && !p.design.components.length) return 'Design needs a verdict on at least one component.';
  if (s === 'deliver') {
    if (p.discussion.status !== 'concluded') return 'The expert discussion has not concluded.';
    if (!p.decisions.some((d) => d.stage === 'deliver')) return 'Record your decision on the discussion.';
  }
  return null;
}

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** what queueing work for a stage asks the engine for */
export const STAGE_REQUEST: Record<StageId, EngineRequest['kind'] | null> = { brief: 'draft_brief', define: 'define', explore: 'directions', design: 'design_map', deliver: null };
export const REQUEST_LABEL: Record<EngineRequest['kind'], string> = {
  draft_brief: 'Maya drafts the brief',
  questions: 'More clarifying questions',
  define: 'Kai defines the problem',
  directions: 'Arjun and Elena explore two directions',
  discussion_round: 'Discussion round',
  design_map: 'Jules maps the components',
  story: 'The team writes the decision logic',
  critique: 'The team critiques the design you brought',
};
export const requestLabel = (r: EngineRequest) => (r.kind === 'discussion_round' ? `Discussion round ${r.round ?? 1}` : REQUEST_LABEL[r.kind]);
export const engineAsk = (p: Project) => `run the Studio engine for ${p.title}`;

/** mutators: take a draft (already cloned by the store) and change it in place */
export function queue(d: Project, kind: EngineRequest['kind'], round?: 1 | 2 | 3) {
  if (d.requests.some((r) => r.kind === kind && r.round === round)) return;
  d.requests.push({ id: uid('r-'), kind, ...(round ? { round } : {}), at: now() });
}

export function record(d: Project, dec: Omit<Decision, 'id' | 'at'>) {
  const prior = [...d.decisions].reverse().find((x) => x.stage === dec.stage && x.question === dec.question);
  d.decisions.push({ id: uid('d-'), at: now(), ...dec, ...(prior ? { supersedes: prior.id } : {}) });
}

/** a material brief edit: invalidate approvals made on the current context version */
export function touchBrief(d: Project) {
  const approvedOnCurrent = STAGE_IDS.some((s) => d.stages[s].status === 'approved' && d.stages[s].approvedVersion === d.contextVersion);
  if (!approvedOnCurrent) return;
  d.contextVersion += 1;
  if (d.stages.brief.status === 'approved') d.stages.brief = { ...d.stages.brief, status: 'needs_review', note: 'Edited after approval' };
  for (const s of STAGE_IDS.slice(1)) {
    const st = d.stages[s];
    if (st.status === 'approved' && (st.approvedVersion ?? 0) < d.contextVersion) d.stages[s] = { ...st, status: 'stale', note: 'The brief changed after this was approved' };
  }
}

export function approve(d: Project, s: StageId) {
  d.stages[s] = { status: 'approved', approvedAt: now(), approvedVersion: d.contextVersion };
  record(d, { stage: s, question: `Approve ${stageMeta(s).name}`, choice: 'Approved', rationale: `${stageMeta(s).name} approved on brief version ${d.contextVersion}.` });
  // hand off: the next stage starts, and its owners' work is queued for the engine
  const next = STAGE_IDS[stageIndex(s) + 1];
  if (!next) return;
  const ns = d.stages[next].status;
  const kind = STAGE_REQUEST[next];
  if (ns === 'upcoming' || ns === 'stale' || ns === 'failed') {
    if (kind) {
      d.stages[next] = { status: 'working' };
      queue(d, kind);
    } else d.stages[next] = { status: 'needs_input', note: 'Ask the team to discuss' };
  }
}

export function rerun(d: Project, s: StageId) {
  const kind = STAGE_REQUEST[s];
  if (!kind) return;
  d.stages[s] = { status: 'working', note: 'Re-run requested' };
  queue(d, kind);
}

export const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '');
export const fmtTime = (iso?: string) => (iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
export const isUrl = (s?: string) => !!s && /^https?:\/\//i.test(s);

export const CHECKS: { id: string; label: string; hint: string }[] = [
  { id: 'keyboard', label: 'Keyboard & focus', hint: 'Every action reachable by keyboard, focus visible and in a sensible order.' },
  { id: 'contrast', label: 'Contrast', hint: 'Text and essential UI meet WCAG AA against their background.' },
  { id: 'states', label: 'All states covered', hint: 'Empty, loading, error, permission and success are designed.' },
  { id: 'narrow', label: 'Narrow layouts', hint: 'Works at phone width without horizontal scroll.' },
  { id: 'long', label: 'Long content', hint: 'Long names, numbers and translations wrap or truncate gracefully.' },
];
