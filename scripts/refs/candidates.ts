/**
 * Candidate "Seen in" references per component. Nothing here is trusted: scripts/refs/capture.ts
 * loads every URL in a real browser, keeps it only if the page exists and its heading matches,
 * and screenshots the live page. Unverified candidates never reach data/refs.json.
 *
 * hig    → developer.apple.com/design/human-interface-guidelines/<slug>   (iOS)
 * m3     → m3.material.io/components/<slug>/overview                      (Android)
 * polaris→ shopify.dev/docs/api/app-home/latest/web-components/<path> (web)
 * primer → primer.style/product/components/<slug>                        (web · GitHub)
 * carbon → carbondesignsystem.com/components/<slug>/usage                (web · IBM)
 * atlassian → atlassian.design/components/<slug>                         (web · Atlassian)
 * extra  → [brand, platform, url, title, heading regex]
 */
export type Platform = 'ios' | 'android' | 'web';
export interface Candidate {
  hig?: string;
  m3?: string;
  polaris?: string;
  /** web design systems; their pages are titled with the component name, so the slug is the check */
  primer?: string;
  carbon?: string;
  atlassian?: string;
  extra?: [brand: string, platform: Platform, url: string, title: string, match: string][];
  /** heading keyword the guideline pages must contain (defaults to the slug's first word) */
  match?: string;
}

export const CANDIDATES: Record<string, Candidate> = {
  button: { hig: 'buttons', m3: 'buttons', polaris: 'actions/button', match: 'button' },
  'text-input': { hig: 'text-fields', m3: 'text-fields', polaris: 'forms/text-field', match: 'text field' },
  dropdown: { hig: 'pop-up-buttons', m3: 'menus', polaris: 'forms/select', match: 'pop-up|menu|select' },
  toggle: { hig: 'toggles', m3: 'switch', match: 'toggle|switch' },
  checkbox: { m3: 'checkbox', polaris: 'forms/checkbox', match: 'checkbox' },
  radio: { m3: 'radio-button', polaris: 'forms/choice-list', match: 'radio|choice' },
  table: { hig: 'lists-and-tables', polaris: 'layout-and-structure/table', match: 'table' },
  card: { m3: 'cards', polaris: 'layout-and-structure/section', match: 'card|section' },
  'list-row': { hig: 'lists-and-tables', m3: 'lists', match: 'list' },
  modal: { hig: 'alerts', m3: 'dialogs', polaris: 'overlays/modal', match: 'alert|dialog|modal' },
  toast: { m3: 'snackbar', match: 'snackbar' },
  'bottom-sheet': { hig: 'sheets', m3: 'bottom-sheets', match: 'sheet' },
  avatar: { polaris: 'media-and-visuals/avatar', match: 'avatar' },
  accordion: { hig: 'disclosure-controls', polaris: 'layout-and-structure/details', match: 'disclosure|collapsible|details' },
  progress: { hig: 'progress-indicators', m3: 'progress-indicators', polaris: 'feedback-and-status-indicators/progress', match: 'progress' },
  segmented: { hig: 'segmented-controls', m3: 'segmented-buttons', match: 'segmented' },
  banner: { polaris: 'feedback-and-status-indicators/banner', match: 'banner' },
  search: { hig: 'search-fields', m3: 'search', match: 'search' },
  'empty-state': { polaris: 'layout-and-structure/empty-state', match: 'empty state' },
  'color-picker': { hig: 'color-wells', polaris: 'forms/color-picker', match: 'color' },
  'date-picker': { hig: 'pickers', m3: 'date-pickers', polaris: 'forms/date-picker', match: 'picker' },
  'time-picker': { hig: 'pickers', m3: 'time-pickers', match: 'picker' },
  fab: { m3: 'floating-action-button', match: 'floating action|fab' },
  rating: { hig: 'rating-indicators', match: 'rating' },
  slider: { hig: 'sliders', m3: 'sliders', polaris: 'forms/range-slider', match: 'slider' },
  stepper: { hig: 'steppers', match: 'stepper' },
  tabs: { hig: 'tab-views', m3: 'tabs', polaris: 'navigation/tabs', match: 'tab' },
  badge: { m3: 'badges', polaris: 'feedback-and-status-indicators/badge', match: 'badge' },
  carousel: { m3: 'carousel', match: 'carousel' },
  chip: { m3: 'chips', polaris: 'actions/clickable-chip', match: 'chip|tag' },
  divider: { m3: 'divider', polaris: 'layout-and-structure/divider', match: 'divider' },
  loading: { hig: 'progress-indicators', m3: 'loading-indicator', polaris: 'feedback-and-status-indicators/spinner', match: 'progress|loading|spinner' },
  'side-nav': { hig: 'sidebars', m3: 'navigation-rail', polaris: 'navigation/navigation', match: 'sidebar|navigation' },
  skeleton: { polaris: 'feedback-and-status-indicators/skeleton', match: 'skeleton' },
  'tab-bar': { hig: 'tab-bars', m3: 'navigation-bar', match: 'tab bar|navigation bar' },
  toolbar: { hig: 'toolbars', m3: 'toolbars', match: 'toolbar' },
  'top-nav': { hig: 'toolbars', m3: 'app-bars', polaris: 'navigation/top-bar', match: 'toolbar|navigation bar|app bar|top bar' },
  'action-sheet': { hig: 'action-sheets', match: 'action sheet' },
  'coach-marks': { hig: 'onboarding', match: 'onboarding' },
  drawer: { m3: 'navigation-drawer', match: 'navigation drawer' },
  tooltip: { m3: 'tooltips', polaris: 'overlays/tooltip', match: 'tooltip' },
  photo: { hig: 'image-views', match: 'image' },
  textarea: { hig: 'text-views', match: 'text view|text area|textarea' },
  combobox: { hig: 'combo-boxes', polaris: 'forms/combobox', match: 'combo' },
  'multi-select': { hig: 'token-fields', match: 'token' },
  'file-upload': { polaris: 'forms/drop-zone', match: 'drop zone' },
  'toggle-group': { m3: 'button-groups', polaris: 'actions/button-group', match: 'button group' },
  'tag-input': { hig: 'token-fields', match: 'token' },
  keypad: { hig: 'virtual-keyboards', match: 'keyboard' },
  'line-chart': { hig: 'charts', match: 'chart' },
  'bar-chart': { hig: 'charts', match: 'chart' },
  'donut-chart': { hig: 'charts', match: 'chart' },
  pagination: { polaris: 'navigation/pagination', match: 'pagination' },
  'context-menu': { hig: 'context-menus', match: 'context menu' },
  popover: { hig: 'popovers', polaris: 'overlays/popover', match: 'popover' },
  'notification-center': { hig: 'notifications', match: 'notification' },
  callout: { polaris: 'layout-and-structure/callout', match: 'callout' },
  'permission-prompt': { hig: 'privacy', match: 'privacy' },
  paywall: { hig: 'in-app-purchase', match: 'in-app purchase' },
  'review-prompt': { hig: 'ratings-and-reviews', match: 'rating' },
  'share-menu': { hig: 'activity-views', match: 'activity' },
  'video-player': { hig: 'playing-video', match: 'video' },
  'mini-player': { hig: 'playing-audio', match: 'audio' },
  'now-playing': { hig: 'playing-audio', match: 'audio' },
  'command-menu': {
    extra: [['Linear', 'web', 'https://linear.app/docs/conceptual-model', 'Linear · command menu (⌘K)', 'linear|conceptual']],
  },
  'card-input': {
    extra: [['Stripe', 'web', 'https://docs.stripe.com/payments/elements', 'Stripe Elements · card entry', 'elements']],
  },
  'payment-methods': {
    extra: [['Stripe', 'web', 'https://docs.stripe.com/payments/payment-element', 'Stripe Payment Element', 'payment element']],
  },
  'pricing-table': {
    extra: [
      ['Stripe', 'web', 'https://stripe.com/pricing', 'Stripe · pricing page', 'pricing'],
      ['Linear', 'web', 'https://linear.app/pricing', 'Linear · pricing page', 'pricing|plans'],
    ],
  },
  'order-summary': {
    extra: [['Stripe', 'web', 'https://docs.stripe.com/payments/checkout', 'Stripe Checkout · order summary', 'checkout|payments page']],
  },
  'status-page': {
    extra: [
      ['Stripe', 'web', 'https://status.stripe.com', 'Stripe system status', 'status|stripe'],
      ['Linear', 'web', 'https://linearstatus.com', 'Linear system status', 'status|linear'],
    ],
  },
};

export const HIG = (slug: string) => `https://developer.apple.com/design/human-interface-guidelines/${slug}`;
export const M3 = (slug: string) => `https://m3.material.io/components/${slug}/overview`;
export const POLARIS = (path: string) => `https://shopify.dev/docs/api/app-home/latest/web-components/${path}`;
export const PRIMER = (slug: string) => `https://primer.style/product/components/${slug}/`;
export const CARBON = (slug: string) => `https://carbondesignsystem.com/components/${slug}/usage/`;
export const ATLASSIAN = (slug: string) => `https://atlassian.design/components/${slug}`;

/** Web design-system pages per component: [primer, carbon, atlassian] slugs ('' = none). */
const WEB: Record<string, [string, string, string]> = {
  button: ['button', 'button', 'button'],
  'text-input': ['text-input', 'text-input', 'textfield'],
  dropdown: ['select', 'dropdown', 'select'],
  toggle: ['toggle-switch', 'toggle', 'toggle'],
  checkbox: ['checkbox', 'checkbox', 'checkbox'],
  radio: ['radio', 'radio-button', 'radio'],
  table: ['data-table', 'data-table', 'dynamic-table'],
  card: ['', 'tile', ''],
  'list-row': ['action-list', 'structured-list', ''],
  modal: ['dialog', 'modal', 'modal-dialog'],
  toast: ['', 'notification', 'flag'],
  avatar: ['avatar', '', 'avatar'],
  accordion: ['', 'accordion', ''],
  progress: ['progress-bar', 'progress-bar', 'progress-bar'],
  'setup-checklist': ['', 'progress-indicator', 'progress-tracker'],
  segmented: ['segmented-control', 'content-switcher', ''],
  banner: ['banner', 'notification', 'banner'],
  search: ['', 'search', ''],
  'empty-state': ['blankslate', '', 'empty-state'],
  'date-picker': ['', 'date-picker', 'datetime-picker'],
  slider: ['', 'slider', 'range'],
  stepper: ['', 'number-input', ''],
  tabs: ['underline-nav', 'tabs', 'tabs'],
  badge: ['label', 'tag', 'lozenge'],
  chip: ['token', 'tag', 'tag'],
  loading: ['spinner', 'loading', 'spinner'],
  'side-nav': ['nav-list', 'ui-shell-left-panel', 'side-navigation'],
  skeleton: ['skeleton-box', '', 'skeleton'],
  'top-nav': ['', 'ui-shell-header', ''],
  'coach-marks': ['', '', 'onboarding'],
  drawer: ['', '', 'drawer'],
  tooltip: ['tooltip', 'tooltip', 'tooltip'],
  textarea: ['textarea', 'text-input', 'textarea'],
  combobox: ['autocomplete', 'combo-box', ''],
  'multi-select': ['select-panel', 'dropdown', ''],
  'file-upload': ['', 'file-uploader', ''],
  'toggle-group': ['button-group', 'content-switcher', 'button'],
  'inline-edit': ['', '', 'inline-edit'],
  'tag-input': ['text-input-with-tokens', 'tag', ''],
  breadcrumbs: ['breadcrumbs', 'breadcrumb', 'breadcrumbs'],
  pagination: ['pagination', 'pagination', 'pagination'],
  'context-menu': ['action-menu', 'overflow-menu', 'dropdown-menu'],
  popover: ['popover', 'popover', 'popup'],
  callout: ['inline-message', 'notification', 'section-message'],
  'comment-thread': ['timeline', '', 'comment'],
  'command-menu': ['', '', ''],
  'error-page': ['', '', 'empty-state'],
  'success-state': ['', '', 'empty-state'],
  'upload-progress': ['', 'file-uploader', ''],
  'filter-bar': ['', 'search', ''],
  'table-of-contents': ['', '', ''],
  'notification-center': ['', 'notification', 'flag'],
  'hover-card': ['popover', 'popover', 'popup'],
  'validation-summary': ['', 'notification', 'section-message'],
  fieldset: ['', 'form', 'form'],
  'mentions-input': ['autocomplete', '', ''],
  'status-dot': ['', 'tag', 'badge'],
  divider: ['', '', ''],
};
for (const [component, [primer, carbon, atlassian]] of Object.entries(WEB)) {
  const c = (CANDIDATES[component] ??= {});
  if (primer) c.primer = primer;
  if (carbon) c.carbon = carbon;
  if (atlassian) c.atlassian = atlassian;
}
