/**
 * Iris: a taxonomy of why interface design works. Four operations (what the design makes the eye
 * or mind do), the domain each works through, the named techniques, and real examples.
 * The structure follows the Gestalt-to-semiotics idea of a visual taxonomy; the content is Form's
 * own, written for UI, and every technique points at the law that backs it in Form's Guidelines.
 */

export type OperationId = 'differentiate' | 'group' | 'sequence' | 'infer';
export type DomainId = 'colour' | 'scale' | 'space' | 'time' | 'content' | 'convention';

export const OPERATIONS: { id: OperationId; name: string; question: string; colour: string }[] = [
  { id: 'differentiate', name: 'Differentiate', question: 'What must stand out from everything else?', colour: '#e5484d' },
  { id: 'group', name: 'Group', question: 'What belongs together, and what doesn’t?', colour: '#4f7cff' },
  { id: 'sequence', name: 'Sequence', question: 'In what order should people see and do things?', colour: '#d4a72c' },
  { id: 'infer', name: 'Infer', question: 'What should people understand without being told?', colour: '#a36bf2' },
];

export const DOMAINS: Record<DomainId, string> = {
  colour: 'Colour',
  scale: 'Scale & weight',
  space: 'Space & layout',
  time: 'Motion & time',
  content: 'Content',
  convention: 'Convention',
};

export interface Technique {
  id: string;
  name: string;
  op: OperationId;
  domain: DomainId;
  /** what the move is, in one sentence */
  def: string;
  /** when to reach for it, and the trap */
  use: string;
  /** Form Guidelines "<article>/<section>" that backs it */
  law?: { ref: string; label: string };
  /** library component ids whose verified Seen-in references exemplify it */
  components: string[];
}

export const TECHNIQUES: Technique[] = [
  // Differentiate
  { id: 'loud-accent', name: 'Loud accent', op: 'differentiate', domain: 'colour', def: 'One saturated colour, used for one job, on a page of quiet colours.', use: 'The primary action or the one word that matters. It stops working the moment it appears twice.', law: { ref: 'perception/von-restorff', label: 'Von Restorff effect' }, components: ['badge', 'button'] },
  { id: 'colour-blocking', name: 'Colour blocking', op: 'differentiate', domain: 'colour', def: 'Large flat fields of colour that separate regions without lines.', use: 'Plans, hero sections, feature bands. Keep text contrast per block, not per page.', law: { ref: 'visual-design/colour', label: 'Colour roles' }, components: ['pricing-table', 'card'] },
  { id: 'status-colour', name: 'Status colour + icon', op: 'differentiate', domain: 'content', def: 'Success, warning and error told apart by colour and by an icon or word.', use: 'Any state change. Colour alone fails for 1 in 12 men and carries no meaning on its own.', law: { ref: 'visual-design/colour', label: 'Colour roles' }, components: ['toast', 'notification-center', 'badge'] },
  { id: 'scale-contrast', name: 'Scale contrast', op: 'differentiate', domain: 'scale', def: 'One element made dramatically larger than its neighbours.', use: 'Hero numbers, prices, the key metric. Works only if the jump is big (2× or more), not a nudge.', law: { ref: 'visual-design/type-scale', label: 'Type scale' }, components: ['pricing-table', 'line-chart'] },
  { id: 'isolation', name: 'Isolation in whitespace', op: 'differentiate', domain: 'space', def: 'Giving one element empty space around it so nothing competes.', use: 'Empty states, confirmations, a single decision. The space is the emphasis.', law: { ref: 'perception/von-restorff', label: 'Von Restorff effect' }, components: ['empty-state', 'modal'] },
  { id: 'elevation', name: 'Elevation', op: 'differentiate', domain: 'space', def: 'Shadow and layering that lift a surface above the page.', use: 'Things that are temporarily on top: menus, sheets, dialogs. Not for decoration.', law: { ref: 'visual-design/elevation', label: 'Elevation' }, components: ['popover', 'bottom-sheet', 'modal', 'context-menu'] },
  { id: 'motion-signal', name: 'Motion as a signal', op: 'differentiate', domain: 'time', def: 'A brief movement that draws the eye to what just changed.', use: 'New items, progress, attention. Respect reduced-motion; never loop it.', law: { ref: 'accessibility/motion', label: 'Motion' }, components: ['loading', 'progress'] },

  // Group
  { id: 'proximity', name: 'Proximity', op: 'group', domain: 'space', def: 'Things close together read as one group; space between groups separates them.', use: 'Labels with fields, actions with what they act on. Inside-gap clearly smaller than between-gap.', law: { ref: 'perception/proximity', label: 'Law of proximity' }, components: ['list-row', 'text-input'] },
  { id: 'common-region', name: 'Common region', op: 'group', domain: 'space', def: 'A shared container (card, panel, tinted area) makes its contents one unit.', use: 'Cards, settings groups, accordions. One level of boxes; boxes in boxes stop meaning anything.', law: { ref: 'perception/common-region', label: 'Common region' }, components: ['card', 'accordion'] },
  { id: 'similarity', name: 'Similarity', op: 'group', domain: 'colour', def: 'Things that look alike are read as alike and expected to behave alike.', use: 'Tabs, chips, segmented controls. Anything that looks like a link must be one.', law: { ref: 'perception/similarity', label: 'Law of similarity' }, components: ['chip', 'tabs', 'segmented'] },
  { id: 'alignment', name: 'Alignment & grid', op: 'group', domain: 'space', def: 'Shared edges and columns tie elements together across distance.', use: 'Tables, forms, dashboards. Numbers right-aligned, text left-aligned.', law: { ref: 'layout/spacing', label: 'Spacing' }, components: ['table'] },
  { id: 'dividers', name: 'Dividers & rules', op: 'group', domain: 'space', def: 'A thin line that separates groups when space alone isn’t enough.', use: 'Dense lists and menus. If spacing already separates, the line is noise.', law: { ref: 'perception/common-region', label: 'Common region' }, components: ['divider', 'list-row'] },
  { id: 'chunking', name: 'Chunking', op: 'group', domain: 'content', def: 'Breaking long input or content into small, memorable pieces.', use: 'Phone numbers, codes, long forms split into steps. Short-term memory holds a handful, not twenty.', law: { ref: 'choice-and-complexity/miller', label: 'Miller’s law' }, components: ['keypad', 'stepper', 'date-picker'] },

  // Sequence
  { id: 'size-hierarchy', name: 'Size hierarchy', op: 'sequence', domain: 'scale', def: 'Bigger and bolder first, smaller and lighter later: size sets the reading order.', use: 'Every screen. Three levels are usually enough; more and nothing leads.', law: { ref: 'visual-design/type-scale', label: 'Type scale' }, components: ['card', 'pricing-table'] },
  { id: 'one-primary', name: 'One primary action', op: 'sequence', domain: 'convention', def: 'One filled button per view; everything else is secondary or a link.', use: 'Forms, dialogs, paywalls. Two primaries means people stop and compare instead of acting.', law: { ref: 'actions/hierarchy', label: 'Action hierarchy' }, components: ['button', 'paywall', 'modal'] },
  { id: 'reading-path', name: 'Reading path', op: 'sequence', domain: 'space', def: 'Layout that follows how eyes scan: down the left edge, across the top (F and Z patterns).', use: 'Landing pages, settings, comparison tables. Put the decision where the path ends.', law: { ref: 'layout/layout-options', label: 'Layout options' }, components: ['pricing-table', 'search'] },
  { id: 'progressive-disclosure', name: 'Progressive disclosure', op: 'sequence', domain: 'time', def: 'Show the few things most people need; reveal the rest on request.', use: 'Advanced settings, filters, details. Fewer visible options means faster choices.', law: { ref: 'choice-and-complexity/hick', label: 'Hick’s law' }, components: ['accordion', 'bottom-sheet', 'dropdown'] },
  { id: 'step-indicator', name: 'Step indicator', op: 'sequence', domain: 'time', def: 'Showing where you are and how much is left in a multi-step task.', use: 'Checkout, onboarding, setup. Progress that’s visibly advancing keeps people going.', law: { ref: 'memory-and-motivation/goal-gradient', label: 'Goal-gradient effect' }, components: ['stepper', 'progress'] },
  { id: 'first-last', name: 'First and last', op: 'sequence', domain: 'space', def: 'People remember the first and last items of a list best.', use: 'Navigation, tab bars, menus: most important at the ends, least important in the middle.', law: { ref: 'memory-and-motivation/serial-position', label: 'Serial position effect' }, components: ['tabs', 'context-menu'] },
  { id: 'peak-end', name: 'Designed ending', op: 'sequence', domain: 'time', def: 'The end of a flow is what people remember, so it gets as much design as the start.', use: 'Success screens, errors, refusals. Always a next step, never a dead end.', law: { ref: 'memory-and-motivation/peak-end', label: 'Peak–end rule' }, components: ['toast', 'empty-state'] },

  // Infer
  { id: 'familiar-convention', name: 'Familiar convention', op: 'infer', domain: 'convention', def: 'Using the pattern people already know from other products.', use: 'Search, carts, date pickers, sign-in. Innovate on what the product does, not on how a control behaves.', law: { ref: 'mental-models/jakob', label: 'Jakob’s law' }, components: ['search', 'date-picker', 'time-picker'] },
  { id: 'signifier', name: 'Signifiers', op: 'infer', domain: 'convention', def: 'Visual cues that say how something is used: a thumb to drag, a chevron to open, a field to type.', use: 'Every interactive element. If people have to guess it’s clickable, it isn’t clear.', law: { ref: 'actions/states', label: 'Button states' }, components: ['slider', 'toggle', 'dropdown'] },
  { id: 'peek', name: 'Peek & continuation', op: 'infer', domain: 'space', def: 'Showing part of the next item so people infer there’s more.', use: 'Carousels, horizontal lists, sheets with a handle.', components: ['carousel', 'bottom-sheet'] },
  { id: 'smart-default', name: 'Smart defaults', op: 'infer', domain: 'content', def: 'Pre-filling the most likely answer so most people do nothing.', use: 'Dates, quantities, country, time zones. The system absorbs complexity so the user doesn’t.', law: { ref: 'choice-and-complexity/tesler', label: 'Tesler’s law' }, components: ['dropdown', 'time-picker', 'date-picker'] },
  { id: 'instant-feedback', name: 'Instant feedback', op: 'infer', domain: 'time', def: 'A response within ~400 ms tells people the action worked.', use: 'Taps, saves, toggles. Show something immediately, even if the work continues.', law: { ref: 'speed-and-effort/doherty', label: 'Doherty threshold' }, components: ['toast', 'loading', 'toggle'] },
  { id: 'empty-guidance', name: 'Empty state as guidance', op: 'infer', domain: 'content', def: 'An empty screen that explains what goes here and offers the first action.', use: 'First run, no results, cleared lists. Blank is a missed instruction.', law: { ref: 'empty-states/anatomy', label: 'Empty state anatomy' }, components: ['empty-state'] },
  { id: 'visual-association', name: 'Visual association', op: 'infer', domain: 'content', def: 'A form that borrows the shape of something familiar so people read a second meaning into it.', use: 'Illustrations, empty states, onboarding art. The association must be one most of your audience shares.', components: ['empty-state'] },
  { id: 'aesthetic-trust', name: 'Polish as trust', op: 'infer', domain: 'colour', def: 'People judge attractive interfaces as easier to use and more trustworthy.', use: 'Payments, onboarding, first impressions. It buys patience, not a pass on usability.', law: { ref: 'mental-models/aesthetic-usability', label: 'Aesthetic–usability effect' }, components: ['paywall', 'pricing-table'] },
];

export const techniquesFor = (op: OperationId) => TECHNIQUES.filter((t) => t.op === op);
