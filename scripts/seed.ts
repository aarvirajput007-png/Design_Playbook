/**
 * Writes the starter library into data/. Existing files are kept unless --force is passed,
 * so running this never wipes variations you have edited in the app. New starter components
 * are appended to an existing library.json.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { DATA_DIR, readJson, writeJson } from '../server/store.ts';
import type { Feed, IconEntry, LibraryItem, UxLaw } from '../src/types.ts';
import { LAWS } from './seed-laws.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';
import { COMPONENTS } from './seed-components.ts';
import { CONTROLS2 } from './seed-controls2.ts';
import { VIEWS2 } from './seed-views2.ts';
import { NAV2 } from './seed-nav2.ts';
import { readdirSync } from 'node:fs';

// component batches (seed-bNN.ts, SEED_BNN) and kit batches (seed-kNN.ts, SEED_KNN) are included automatically
const BATCHES: LibraryItem[] = [];
for (const f of readdirSync(path.dirname(new URL(import.meta.url).pathname)).filter((f) => /^seed-[bk]\d\d\.ts$/.test(f)).sort()) {
  const mod = (await import(`./${f}`)) as Record<string, unknown>;
  for (const [k, v] of Object.entries(mod)) if (/^SEED_[BK]\d/.test(k)) BATCHES.push(...(v as LibraryItem[]));
}

const force = process.argv.includes('--force');

const items: LibraryItem[] = [
  {
    id: 'button',
    name: 'Button',
    category: 'controls',
    description: 'Primary call to action with optional secondary.',
    useCases: ['signup', 'login', 'checkout', 'onboarding', 'settings'],
    variations: variations('button', 'button', {
      web: [
        ['Solid + ghost pair', 'Clear primary/secondary hierarchy; 40px meets the 24px WCAG 2.2 target minimum with room to spare.', { label: 'Create account', secondaryLabel: 'Sign in', height: 40, padX: 16, radius: 8, fontSize: 14, fontWeight: 600, bg: WEB, fg: '#ffffff', shadow: 'sm', groupGap: 12 }],
        ['Full-width with icon', 'Single decisive action for narrow forms; trailing arrow implies forward progress.', { label: 'Continue', icon: 'ArrowRight', iconPosition: 'right', width: 320, height: 44, padX: 20, radius: 10, fontSize: 15, fontWeight: 600, bg: '#101828', fg: '#ffffff', shadow: 'md' }],
        ['Social sign-in', "Google's branding spec: standard-colour G, white fill, #747775 1px stroke, #1F1F1F label. Sits above the email form, at least as prominent as other sign-in options.", { label: 'Continue with Google', icon: 'Google', width: 320, height: 40, padX: 12, iconGap: 10, iconSize: 20, radius: 4, fontSize: 14, fontWeight: 500, bg: '#ffffff', fg: '#1f1f1f', border: '#747775', borderWidth: 1 }],
      ],
      ios: [
        ['Filled large (HIG)', 'Matches .borderedProminent + .controlSize(.large): 50pt tall, 17pt semibold, continuous corners.', { label: 'Create Account', width: 340, height: 50, padX: 20, radius: 12, fontSize: 17, fontWeight: 600, bg: IOS, fg: '#ffffff' }],
        ['Filled + plain stack', 'Common onboarding footer: prominent primary over a plain text secondary.', { label: 'Get Started', secondaryLabel: 'I already have an account', stacked: true, groupGap: 8, width: 340, height: 50, padX: 20, radius: 14, fontSize: 17, fontWeight: 600, bg: '#000000', fg: '#ffffff', secondaryBorderWidth: 0, secondaryFg: IOS }],
        ['Tinted capsule', 'Secondary emphasis (.bordered); good for inline actions like "Add".', { label: 'Add to Cart', icon: 'Plus', height: 44, padX: 20, radius: 22, fontSize: 17, fontWeight: 600, bg: '#e5f1ff', fg: IOS }],
      ],
      android: [
        ['M3 filled', 'Material 3 filled button: 40dp tall, fully rounded, 14sp medium with 0.1 tracking.', { label: 'Create account', secondaryLabel: 'Sign in', height: 40, padX: 24, radius: 20, fontSize: 14, fontWeight: 500, tracking: 0.1, bg: M3, fg: '#ffffff', secondaryBorder: '#79747e', secondaryFg: M3, groupGap: 8 }],
        ['M3 filled tonal', 'Lower emphasis than filled, higher than outlined; uses secondary container colour.', { label: 'Save draft', icon: 'Save', height: 40, padX: 24, iconGap: 8, radius: 20, fontSize: 14, fontWeight: 500, iconSize: 18, bg: '#e8def8', fg: '#1d192b' }],
        ['Extended FAB', 'Primary screen action that floats; 56dp, 16dp corners.', { label: 'Compose', icon: 'Pencil', height: 56, padX: 20, iconGap: 12, radius: 16, fontSize: 14, fontWeight: 500, bg: '#eaddff', fg: '#21005d', shadow: 'md' }],
      ],
    }),
  },
  {
    id: 'text-input',
    name: 'Text field',
    category: 'controls',
    description: 'Single-line field with label, helper and error states.',
    useCases: ['signup', 'login', 'checkout', 'settings', 'search'],
    variations: variations('input', 'text-input', {
      web: [
        ['Label on top', 'Top-aligned labels are the fastest to scan (Baymard / Penzo eye-tracking).', { label: 'Work email', placeholder: 'you@company.com', helper: "We'll send a verification link.", width: 320, height: 40, padX: 12, radius: 8, fontSize: 14, border: '#d0d5dd', accent: WEB, labelGap: 6 }],
        ['Focused with icon', 'Shows focus ring and leading icon; the ring must have 3:1 contrast against background.', { label: 'Email', value: 'maya@fieldnote.app', icon: 'Mail', focused: true, width: 320, height: 44, padX: 14, radius: 10, fontSize: 14, accent: WEB, labelGap: 6 }],
        ['Error state', 'Inline, specific error under the field; never only colour (icon or text too).', { label: 'Password', value: 'abc', error: 'Use at least 8 characters.', width: 320, height: 40, padX: 12, radius: 8, fontSize: 14, labelGap: 6 }],
      ],
      ios: [
        ['Grouped inset field', 'Native Form style: no visible border, filled background, 17pt body text.', { label: 'Email', labelPosition: 'none', placeholder: 'Email', style: 'outlined', border: '#f2f2f7', bg: '#f2f2f7', width: 340, height: 44, padX: 16, radius: 10, fontSize: 17 }],
        ['Floating label', 'Saves vertical space while keeping the label visible after typing.', { label: 'Email address', labelPosition: 'floating', value: 'maya@fieldnote.app', focused: true, accent: IOS, width: 340, height: 56, padX: 16, radius: 12, fontSize: 17 }],
        ['Underline minimal', 'Lightweight onboarding style; keep the label so it is not placeholder-only.', { label: 'Full name', style: 'underline', placeholder: 'Jane Appleseed', width: 340, height: 44, padX: 0, fontSize: 17, labelGap: 4, labelSize: 13, labelColor: '#8e8e93' }],
      ],
      android: [
        ['M3 outlined', 'Material outlined text field: 56dp, 4dp corners, label sits in the outline.', { label: 'Email', labelPosition: 'floating', value: 'maya@fieldnote.app', border: '#79747e', width: 320, height: 56, padX: 16, radius: 4, fontSize: 16 }],
        ['M3 filled', 'Filled field with active indicator; higher emphasis in dense forms.', { label: 'Email', labelPosition: 'floating', style: 'filled', value: 'maya@fieldnote.app', focused: true, accent: M3, bg: '#e6e0e9', width: 320, height: 56, padX: 16, radius: 4, fontSize: 16, helper: 'Supporting text' }],
        ['Outlined + error', 'Error colour on outline, label and supporting text.', { label: 'Password', labelPosition: 'floating', value: '••••', icon: 'Lock', error: 'Must be at least 8 characters', width: 320, height: 56, padX: 16, radius: 4, fontSize: 16 }],
      ],
    }),
  },
  {
    id: 'dropdown',
    name: 'Dropdown menu',
    category: 'overlays',
    description: 'Pick one option from a short list.',
    useCases: ['signup', 'checkout', 'settings', 'filters'],
    variations: variations('dropdown', 'dropdown', {
      web: [
        ['Menu with check', 'Selected row tinted and checked; 4px inset menu padding keeps hover shapes concentric.', { label: 'Team size', options: '1–10, 11–50, 51–200, 200+', value: '11–50', width: 280, height: 40, padX: 12, radius: 8, menuRadius: 10, menuPad: 4, rowHeight: 36, menuShadow: 'lg', accent: WEB }],
        ['Compact filter', 'Dense 32px trigger for toolbars and table filters.', { options: 'Last 7 days, Last 30 days, This quarter', value: 'Last 30 days', width: 200, height: 32, padX: 10, radius: 6, menuRadius: 8, rowHeight: 32, fontSize: 13, menuShadow: 'md', accent: '#101828' }],
        ['Closed state', 'Resting state for forms; chevron communicates affordance.', { label: 'Country', options: 'India, United States, United Kingdom', value: 'India', open: false, width: 280, height: 40, padX: 12, radius: 8 }],
      ],
      ios: [
        ['Pull-down menu', 'UIMenu style: 13pt corner menu, 44pt rows, checkmark on selection.', { label: 'Sort by', options: 'Newest, Oldest, Price: low to high', value: 'Newest', width: 300, height: 44, padX: 16, radius: 10, bg: '#f2f2f7', border: '#f2f2f7', menuRadius: 13, menuPad: 0, rowHeight: 44, itemPadX: 16, fontSize: 17, menuShadow: 'xl', accent: IOS }],
        ['Inline picker row', 'Form row with value on the trailing edge, opens a menu.', { label: 'Country', options: 'India, United States, Japan', value: 'India', open: false, width: 300, height: 44, padX: 16, radius: 10, bg: '#ffffff', border: '#e5e5ea', fontSize: 17 }],
        ['Compact menu', 'Smaller trigger in toolbars.', { options: 'All, Unread, Flagged', value: 'All', width: 180, height: 36, padX: 12, radius: 18, bg: '#e5f1ff', border: '#e5f1ff', menuRadius: 13, menuPad: 0, rowHeight: 44, itemPadX: 16, fontSize: 15, menuShadow: 'xl', accent: IOS }],
      ],
      android: [
        ['Exposed dropdown', 'M3 exposed dropdown menu on an outlined field; 4dp menu corners, 48dp items.', { label: 'Plan', options: 'Free, Pro, Business', value: 'Pro', width: 280, height: 56, padX: 16, radius: 4, border: '#79747e', menuRadius: 4, menuPad: 0, rowHeight: 48, itemPadX: 12, fontSize: 16, menuShadow: 'md', accent: M3 }],
        ['Filled menu', 'Filled field variant for dense forms.', { label: 'Language', options: 'English, Hindi, Spanish', value: 'English', width: 280, height: 56, padX: 16, radius: 4, bg: '#e6e0e9', border: '#e6e0e9', menuRadius: 4, menuPad: 0, rowHeight: 48, itemPadX: 12, fontSize: 16, menuShadow: 'md', accent: M3 }],
        ['Chip-style filter', 'Assist/filter chip opening a menu, 32dp tall, 8dp corners.', { options: 'Any time, Past week, Past month', value: 'Past week', width: 180, height: 32, padX: 12, radius: 8, border: '#79747e', menuRadius: 4, menuPad: 0, rowHeight: 48, itemPadX: 12, fontSize: 14, menuShadow: 'md', accent: M3 }],
      ],
    }),
  },
  {
    id: 'toggle',
    name: 'Switch',
    category: 'controls',
    description: 'Instant on/off setting, no save button needed.',
    useCases: ['settings', 'onboarding', 'notifications'],
    variations: variations('toggle', 'toggle', {
      web: [
        ['Label + description', 'Description explains consequence; switch applies immediately.', { labels: 'Product updates, Weekly digest', states: 'on, off', description: 'News about features and improvements.', width: 320, trackW: 36, trackH: 20, thumbInset: 2, onColor: WEB, rowGap: 16 }],
        ['Large settings list', 'Bigger 44×24 track for settings pages.', { labels: 'Email alerts, Push notifications, SMS', states: 'on, on, off', width: 320, trackW: 44, trackH: 24, thumbInset: 2, onColor: '#12b76a', rowGap: 20 }],
        ['Compact', 'Dense tables and toolbars.', { labels: 'Show archived', states: 'off', width: 220, trackW: 28, trackH: 16, thumbInset: 2, onColor: '#101828', fontSize: 13 }],
      ],
      ios: [
        ['UISwitch', 'Native 51×31pt switch, green by default.', { labels: 'Airplane Mode, Wi-Fi', states: 'off, on', width: 340, trackW: 51, trackH: 31, thumbInset: 2, onColor: '#34c759', offColor: '#e9e9eb', fontSize: 17, rowGap: 20 }],
        ['Tinted switch', 'Brand-tinted with .tint(); keep green for system-like settings.', { labels: 'Face ID', states: 'on', description: 'Unlock with your face.', width: 340, trackW: 51, trackH: 31, thumbInset: 2, onColor: IOS, fontSize: 17 }],
        ['Settings stack', 'Multiple rows with 44pt minimum height.', { labels: 'Notifications, Sounds, Badges', states: 'on, off, on', width: 340, trackW: 51, trackH: 31, thumbInset: 2, onColor: '#34c759', offColor: '#e9e9eb', fontSize: 17, rowGap: 14 }],
      ],
      android: [
        ['M3 switch', '52×32dp track; thumb grows when on; outlined when off.', { labels: 'Wi-Fi, Bluetooth', states: 'on, off', width: 320, trackW: 52, trackH: 32, thumbInset: 4, onColor: M3, offColor: '#e6e0e9', thumbOff: '#79747e', offBorder: 2, fontSize: 16, rowGap: 20 }],
        ['With check icon', 'M3 optional icon in thumb improves clarity of state.', { labels: 'Dark theme', states: 'on', thumbIcon: true, width: 320, trackW: 52, trackH: 32, thumbInset: 4, onColor: M3, fontSize: 16 }],
        ['Settings list', 'Stacked rows like Android Settings.', { labels: 'Battery saver, Adaptive brightness, Auto-rotate', states: 'off, on, on', width: 320, trackW: 52, trackH: 32, thumbInset: 4, onColor: '#006a6a', offColor: '#e6e0e9', thumbOff: '#79747e', offBorder: 2, fontSize: 16, rowGap: 18 }],
      ],
    }),
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    category: 'controls',
    description: 'Multi-select and consent.',
    useCases: ['signup', 'checkout', 'settings', 'filters'],
    variations: variations('checkbox', 'checkbox', {
      web: [
        ['Consent group', 'Unchecked by default for consent (GDPR); terms separate from marketing.', { labels: 'I agree to the Terms and Privacy Policy, Send me product tips (optional)', states: 'on, off', width: 340, size: 18, radius: 5, accent: WEB, gap: 10, rowGap: 12 }],
        ['Filter list', 'Compact multi-select for sidebars.', { labels: 'Design, Engineering, Marketing, Sales', states: 'on, on, off, off', width: 220, size: 16, radius: 4, accent: '#101828', gap: 8, rowGap: 10, fontSize: 13 }],
        ['Remember me', 'Single checkbox below login form.', { labels: 'Remember me for 30 days', states: 'off', width: 300, size: 16, radius: 4, accent: WEB, gap: 8, fontSize: 14 }],
      ],
      ios: [
        ['Circle check', 'iOS has no native checkbox; circular checks (Reminders/Mail) read as native.', { labels: 'Buy groceries, Call the bank, Book flights', states: 'on, off, off', circle: true, width: 340, size: 22, accent: IOS, gap: 12, rowGap: 14, fontSize: 17, borderWidth: 1.5, border: '#c7c7cc' }],
        ['Consent', 'Use for agreements during signup.', { labels: 'I agree to the Terms of Service', states: 'on', circle: true, width: 340, size: 22, accent: IOS, gap: 10, fontSize: 15, border: '#c7c7cc' }],
        ['Square check', 'When platform parity with web matters more than native feel.', { labels: 'Email receipts, Order updates', states: 'on, off', width: 340, size: 20, radius: 6, accent: IOS, gap: 12, rowGap: 14, fontSize: 17 }],
      ],
      android: [
        ['M3 checkbox', '18dp box, 2dp corners, 2dp stroke; 48dp touch target.', { labels: 'Accept terms, Subscribe to newsletter', states: 'on, off', width: 320, size: 18, radius: 2, borderWidth: 2, border: '#49454f', accent: M3, gap: 16, rowGap: 20, fontSize: 16 }],
        ['Filters', 'Search filter multi-select.', { labels: 'Free shipping, In stock, On sale', states: 'on, on, off', width: 320, size: 18, radius: 2, borderWidth: 2, border: '#49454f', accent: '#006a6a', gap: 16, rowGap: 20, fontSize: 16 }],
        ['Single opt-in', 'Remember-me on login.', { labels: 'Keep me signed in', states: 'off', width: 320, size: 18, radius: 2, borderWidth: 2, border: '#49454f', accent: M3, gap: 16, fontSize: 16 }],
      ],
    }),
  },
  {
    id: 'table',
    name: 'Table',
    category: 'views',
    description: 'Tabular data with header, status and numeric alignment.',
    useCases: ['dashboard', 'admin', 'reports'],
    variations: variations('table', 'table', {
      web: [
        ['Bordered with pills', 'Right-aligned numbers, status pills, 48px rows for comfortable density.', { columns: 'Name, Status, Team, Spend', rows: 4, width: 560, rowHeight: 48, headerHeight: 44, cellPadX: 16, radius: 12, headerBg: '#f9fafb', borderColor: '#eaecf0', statusPills: true }],
        ['Dense zebra', 'Zebra striping helps track wide rows; 36px rows for ops-heavy screens.', { columns: 'Name, Status, Team, Spend', rows: 5, width: 560, rowHeight: 36, headerHeight: 36, cellPadX: 12, radius: 8, zebra: true, dividers: false, headerCaps: true, headerSize: 11, headerWeight: 600, fontSize: 12.5, statusPills: false, checkbox: true }],
        ['Borderless minimal', 'Clean reporting table inside a card.', { columns: 'Name, Status, Team, Spend', rows: 4, width: 560, rowHeight: 52, headerHeight: 40, cellPadX: 20, radius: 0, outerBorder: false, headerBg: '#ffffff', statusPills: true }],
      ],
      ios: [
        ['Compact list table', 'On iPhone, tables collapse to rows; keep 2–3 columns max.', { columns: 'Name, Status, Team, Spend', rows: 4, width: 360, rowHeight: 44, headerHeight: 32, cellPadX: 12, radius: 10, headerBg: '#f2f2f7', fontSize: 15, headerSize: 13, statusPills: false }],
        ['iPad table', 'SwiftUI Table on regular width; sortable headers.', { columns: 'Name, Status, Team, Spend', rows: 5, width: 560, rowHeight: 44, headerHeight: 36, cellPadX: 16, radius: 10, zebra: true, dividers: false, zebraBg: '#f2f2f7', fontSize: 15, statusPills: true }],
        ['Inset grouped', 'Grouped style with rounded section.', { columns: 'Name, Status, Team, Spend', rows: 3, width: 360, rowHeight: 48, headerHeight: 36, cellPadX: 16, radius: 12, headerBg: '#ffffff', fontSize: 15, statusPills: true }],
      ],
      android: [
        ['M3 data table', '52dp rows, 56dp header, 16dp cell padding.', { columns: 'Name, Status, Team, Spend', rows: 4, width: 560, rowHeight: 52, headerHeight: 56, cellPadX: 16, radius: 12, headerBg: '#f7f2fa', borderColor: '#cac4d0', fontSize: 14, headerSize: 14, statusPills: true }],
        ['Dense with selection', 'Checkbox selection for bulk actions.', { columns: 'Name, Status, Team, Spend', rows: 5, width: 560, rowHeight: 40, headerHeight: 44, cellPadX: 12, radius: 8, checkbox: true, borderColor: '#cac4d0', fontSize: 13, statusPills: false }],
        ['Compact mobile', 'Two-column mobile layout.', { columns: 'Name, Status, Team, Spend', rows: 4, width: 360, rowHeight: 48, headerHeight: 40, cellPadX: 12, radius: 12, headerBg: '#f7f2fa', borderColor: '#cac4d0', fontSize: 14, statusPills: true }],
      ],
    }),
  },
  {
    id: 'card',
    name: 'Card',
    category: 'views',
    description: 'Grouped content with media, title, body and action.',
    useCases: ['dashboard', 'onboarding', 'empty-state', 'marketing'],
    variations: variations('card', 'card', {
      web: [
        ['Media top', 'Full-bleed media, 16px body padding, single link CTA.', { title: 'Design tokens 101', body: 'Build a shared language between design and code.', eyebrow: 'Guide', cta: 'Read more', width: 300, imageHeight: 140, padding: 16, gap: 12, radius: 12, borderWidth: 1, shadow: 'sm', accent: WEB }],
        ['Inset media', 'Inner radius = outer radius − padding / 2 keeps corners concentric.', { title: 'Weekly report', body: 'Spend is up 12% vs last week.', imageInset: true, width: 300, imageHeight: 120, padding: 12, gap: 12, radius: 16, borderWidth: 0, shadow: 'md', mediaFrom: '#bae6fd', mediaTo: '#ddd6fe' }],
        ['Text only stat', 'No media; for KPI and settings summaries.', { title: '$48,920', body: 'Total spend this month, across 14 campaigns.', eyebrow: 'Spend', imageHeight: 0, width: 260, padding: 20, gap: 8, radius: 12, borderWidth: 1, titleSize: 28 }],
      ],
      ios: [
        ['App Store card', 'Large 20pt continuous corners, bold title, no border.', { title: 'Meet the new widgets', body: 'Glanceable info right on your Home Screen.', eyebrow: 'NEW', width: 340, imageHeight: 180, padding: 16, gap: 8, radius: 20, borderWidth: 0, shadow: 'lg', titleSize: 22, accent: IOS }],
        ['Inset grouped', 'Settings-like card on system grouped background.', { title: 'iCloud storage', body: '42 GB of 200 GB used', imageHeight: 0, width: 340, padding: 16, gap: 4, radius: 12, borderWidth: 0, titleSize: 17, bodySize: 15 }],
        ['Inset media', 'Media with 4pt inset, used in Health/Fitness summaries.', { title: 'Activity', body: 'Move 420/500 kcal', imageInset: true, width: 340, imageHeight: 120, padding: 12, gap: 10, radius: 20, borderWidth: 0, shadow: 'sm', titleSize: 17, mediaFrom: '#fda4af', mediaTo: '#fdba74' }],
      ],
      android: [
        ['M3 elevated', 'Elevated card, 12dp corners, 16dp padding.', { title: 'Plan your trip', body: 'Find stays and experiences for your dates.', cta: 'Explore', width: 320, imageHeight: 160, padding: 16, gap: 12, radius: 12, borderWidth: 0, shadow: 'sm', bg: '#f7f2fa', accent: M3 }],
        ['M3 outlined', 'Outlined card for lists of equal-weight items.', { title: 'Storage', body: '12.4 GB of 64 GB used', imageHeight: 0, width: 320, padding: 16, gap: 8, radius: 12, borderWidth: 1, border: '#cac4d0' }],
        ['M3 filled', 'Filled card on surface-variant; lowest emphasis.', { title: 'Tips', body: 'Swipe left on a message to archive it.', imageInset: true, width: 320, imageHeight: 100, padding: 12, gap: 12, radius: 12, borderWidth: 0, bg: '#e6e0e9', mediaFrom: '#c4b5fd', mediaTo: '#a5f3fc' }],
      ],
    }),
  },
  {
    id: 'list-row',
    name: 'Stacked list',
    category: 'views',
    description: 'Navigable row for settings, menus and contacts.',
    useCases: ['settings', 'profile', 'navigation'],
    variations: variations('list-row', 'list-row', {
      web: [
        ['Icon + chevron', 'Tinted icon tiles aid scanning; 56px rows.', { titles: 'Notifications, Security, Billing', subtitles: 'Email and push, 2FA and sessions, Plan and invoices', icons: 'Bell, Shield, CreditCard', leading: 'icon', trailing: 'chevron', width: 360, height: 60, padX: 16, gap: 12, leadingSize: 36, leadingRadius: 8, accent: WEB }],
        ['People list', 'Avatar leading, overflow menu trailing.', { titles: 'Olivia Rhye, Phoenix Baker, Lana Steiner', subtitles: 'Owner, Editor, Viewer', leading: 'avatar', trailing: 'more', width: 360, height: 60, padX: 16, gap: 12, leadingSize: 40 }],
        ['Text only', 'Dense menu, no leading.', { titles: 'Profile, Preferences, Sign out', leading: 'none', trailing: 'chevron', width: 300, height: 44, padX: 16, gap: 12, padY: 0, fontSize: 14 }],
      ],
      ios: [
        ['Settings row', 'iOS Settings: 29pt rounded-square icons, 44pt rows, inset grouped.', { titles: 'Wi-Fi, Bluetooth, Notifications', icons: 'Wifi, Bluetooth, Bell', leading: 'icon', trailing: 'value', insetGroup: true, width: 360, height: 44, padX: 16, gap: 12, padY: 0, leadingSize: 29, leadingRadius: 7, iconBg: IOS, iconFg: '#ffffff', fontSize: 17, titleWeight: 400 }],
        ['Contacts', 'Avatar rows with subtitle.', { titles: 'Anna Haro, Daniel Higgins, John Appleseed', subtitles: 'Mobile, Work, Home', leading: 'avatar', trailing: 'chevron', insetGroup: true, width: 360, height: 60, padX: 16, gap: 12, leadingSize: 40, fontSize: 17, titleWeight: 400 }],
        ['Switch rows', 'Inline toggles in a grouped list.', { titles: 'Allow Notifications, Show Previews', leading: 'none', trailing: 'switch', insetGroup: true, width: 360, height: 44, padX: 16, padY: 0, fontSize: 17, titleWeight: 400, accent: '#34c759' }],
      ],
      android: [
        ['M3 two-line', '72dp two-line list item with leading icon.', { titles: 'Network & internet, Connected devices, Apps', subtitles: 'Wi-Fi, mobile, data usage, Bluetooth, pairing, Recent apps, default apps', icons: 'Wifi, Bluetooth, LayoutGrid', leading: 'icon', trailing: 'none', divider: false, width: 360, height: 72, padX: 16, gap: 16, leadingSize: 40, leadingRadius: 20, accent: M3, fontSize: 16, titleWeight: 400 }],
        ['M3 one-line', '56dp one-line with trailing chevron.', { titles: 'Display, Sound, Storage', icons: 'Sun, Volume2, HardDrive', leading: 'icon', trailing: 'chevron', divider: false, width: 360, height: 56, padX: 16, gap: 16, padY: 0, leadingSize: 24, leadingRadius: 0, iconBg: 'transparent', iconFg: '#49454f', fontSize: 16, titleWeight: 400 }],
        ['Switch list', 'Trailing switches for quick settings.', { titles: 'Wi-Fi, Airplane mode', leading: 'none', trailing: 'switch', divider: false, width: 360, height: 56, padX: 16, padY: 0, fontSize: 16, titleWeight: 400, accent: M3 }],
      ],
    }),
  },
  {
    id: 'modal',
    name: 'Dialog',
    category: 'overlays',
    description: 'Blocking confirmation or short task.',
    useCases: ['signup', 'checkout', 'settings', 'destructive'],
    variations: variations('modal', 'modal', {
      web: [
        ['Confirm, right actions', 'Primary on the right; title states the action, body states the consequence.', { title: 'Publish campaign?', body: 'It will start spending immediately on 3 ad sets.', primary: 'Publish', secondary: 'Cancel', width: 400, padding: 24, gap: 20, radius: 12, shadow: 'xl', accent: WEB, close: true }],
        ['Destructive centred', 'Icon + red primary; name the thing being deleted.', { title: 'Delete project', body: 'This removes "Q4 launch" and its 12 tasks. This can\'t be undone.', primary: 'Delete', secondary: 'Cancel', icon: 'Trash', danger: true, align: 'center', width: 360, padding: 24, gap: 16, radius: 16, shadow: 'xl' }],
        ['Stacked actions', 'Full-width stacked buttons for narrow dialogs.', { title: 'Verify your email', body: 'We sent a code to maya@fieldnote.app.', primary: 'Open email app', secondary: 'Resend code', icon: 'Mail', stackedActions: true, width: 340, padding: 24, gap: 20, radius: 14, shadow: 'xl', accent: WEB }],
      ],
      ios: [
        ['UIAlert', '270pt alert, centred text; destructive button in red.', { title: 'Delete Photo?', body: 'This photo will be deleted from all your devices.', primary: 'Delete', secondary: 'Cancel', danger: true, align: 'center', width: 270, padding: 20, gap: 16, radius: 14, buttonRadius: 10, buttonHeight: 44, bg: '#f2f2f7', scrim: '0.3' }],
        ['Centred with icon', 'Custom sheet-like modal for onboarding permission priming.', { title: 'Turn on notifications', body: 'Get alerts when your campaigns need attention.', primary: 'Allow', secondary: 'Not now', icon: 'Bell', align: 'center', stackedActions: true, width: 300, padding: 24, gap: 18, radius: 20, buttonRadius: 12, buttonHeight: 50, accent: IOS, scrim: '0.3' }],
        ['Two-button alert', 'Side-by-side for neutral choices.', { title: 'Sign Out?', body: 'You can sign back in anytime.', primary: 'Sign Out', secondary: 'Cancel', align: 'center', width: 270, padding: 20, gap: 16, radius: 14, buttonRadius: 10, buttonHeight: 44, accent: IOS, bg: '#f2f2f7', scrim: '0.3' }],
      ],
      android: [
        ['M3 basic dialog', '28dp corners, 24dp padding, text buttons bottom-right.', { title: 'Discard draft?', body: 'Your changes will not be saved.', primary: 'Discard', secondary: 'Cancel', width: 312, padding: 24, gap: 16, radius: 28, buttonRadius: 20, accent: M3, bg: '#ece6f0', scrim: '0.32' }],
        ['M3 with hero icon', 'Centred icon and headline.', { title: 'Reset settings?', body: 'This will reset your app preferences to their default settings.', primary: 'Reset', secondary: 'Cancel', icon: 'RotateCcw', align: 'center', width: 312, padding: 24, gap: 16, radius: 28, buttonRadius: 20, accent: M3, bg: '#ece6f0', scrim: '0.32' }],
        ['Full-width actions', 'Stacked actions when labels are long.', { title: 'Allow location access?', body: 'Used to show nearby stores.', primary: 'While using the app', secondary: "Don't allow", icon: 'MapPin', stackedActions: true, align: 'center', width: 312, padding: 24, gap: 16, radius: 28, buttonRadius: 20, accent: M3, bg: '#ece6f0', scrim: '0.32' }],
      ],
    }),
  },
  {
    id: 'toast',
    name: 'Toast',
    category: 'overlays',
    description: 'Brief, non-blocking feedback.',
    useCases: ['signup', 'checkout', 'settings', 'feedback'],
    variations: variations('toast', 'toast', {
      web: [
        ['Dark with undo', 'Dark toast is visible on any background; offer Undo instead of confirm dialogs.', { text: 'Campaign archived', action: 'Undo', icon: 'CircleCheck', bg: '#101828', fg: '#ffffff', accent: '#32d583', actionColor: '#ffffff', radius: 10, padX: 16, padY: 12, gap: 12, width: 340, shadow: 'lg' }],
        ['Light with description', 'Two-line toast for richer feedback.', { text: 'Account created', subtext: 'Check your inbox to verify.', icon: 'MailCheck', bg: '#ffffff', fg: '#101828', accent: WEB, borderWidth: 1, radius: 12, padX: 16, padY: 14, gap: 12, width: 360, shadow: 'lg' }],
        ['Error, top', 'Errors at top near the cause; keep until dismissed.', { text: "Payment failed. Try another card.", icon: 'CircleAlert', position: 'top', bg: '#fef3f2', fg: '#b42318', accent: '#d92d20', borderWidth: 1, border: '#fecdca', radius: 10, padX: 16, padY: 12, gap: 10, width: 380 }],
      ],
      ios: [
        ['Capsule HUD', 'Top capsule like AirPods/Copy banners.', { text: 'Copied to clipboard', icon: 'Copy', position: 'top', bg: '#ffffff', fg: '#000000', accent: IOS, radius: 24, padX: 18, padY: 12, gap: 10, shadow: 'lg', edgeInset: 20 }],
        ['Material banner', 'Bottom material with action.', { text: 'Message sent', action: 'Undo', icon: 'Send', bg: '#2c2c2e', fg: '#ffffff', accent: '#0a84ff', actionColor: '#0a84ff', radius: 14, padX: 16, padY: 14, gap: 12, width: 328, shadow: 'lg' }],
        ['Success inline', 'Lightweight success after checkout.', { text: 'Order placed', subtext: 'Arrives Thursday', icon: 'CircleCheck', bg: '#ffffff', fg: '#000000', accent: '#34c759', radius: 16, padX: 16, padY: 14, gap: 12, width: 328, shadow: 'xl' }],
      ],
      android: [
        ['M3 snackbar', 'Inverse surface, 4dp corners, single action.', { text: 'Photo deleted', action: 'Undo', icon: '', bg: '#322f35', fg: '#f5eff7', actionColor: '#d0bcff', radius: 4, padX: 16, padY: 14, gap: 12, width: 328, shadow: 'md' }],
        ['Two-line snackbar', 'Longer message with action below baseline.', { text: 'Connection lost', subtext: 'Changes will sync when you are back online.', action: 'Retry', icon: '', bg: '#322f35', fg: '#f5eff7', actionColor: '#d0bcff', radius: 4, padX: 16, padY: 14, gap: 12, width: 328, shadow: 'md' }],
        ['Toast', 'System Toast: pill, no action, short text only.', { text: 'Saved to Downloads', icon: '', bg: '#e6e0e9', fg: '#1d1b20', radius: 24, padX: 16, padY: 10, gap: 8, edgeInset: 40 }],
      ],
    }),
  },
  {
    id: 'bottom-sheet',
    name: 'Bottom sheet',
    category: 'overlays',
    description: 'Contextual actions or detail anchored to the bottom.',
    useCases: ['checkout', 'settings', 'share', 'filters'],
    variations: variations('bottom-sheet', 'bottom-sheet', {
      web: [
        ['Action sheet (mobile web)', 'Use on small viewports; on desktop prefer a popover.', { title: 'Share report', items: 'Copy link, Email, Download PDF', icons: 'Link, Mail, Download', width: 360, padding: 16, padTop: 8, gap: 4, radius: 16, rowHeight: 48, shadow: 'xl', accent: WEB }],
        ['Floating sheet', 'Detached with 8px inset; feels lighter.', { title: 'Payment method', items: 'Card ending 4242, UPI, Add new card', icons: 'CreditCard, Smartphone, Plus', floating: true, padding: 16, padTop: 8, gap: 8, radius: 20, rowHeight: 52, itemRadius: 12, itemPadX: 14, itemGap: 8, shadow: 'xl', accent: WEB }],
        ['Destructive last', 'Danger action separated at the end.', { title: 'Campaign', items: 'Duplicate, Pause, Delete', icons: 'Copy, Pause, Trash', lastDanger: true, padding: 16, padTop: 8, gap: 4, radius: 16, rowHeight: 48, shadow: 'xl', accent: '#475467' }],
      ],
      ios: [
        ['Sheet .medium detent', 'Grabber, 10pt corners at medium detent, inset grouped rows.', { title: 'Options', items: 'Share, Add to Favourites, Delete', icons: 'Share, Heart, Trash', lastDanger: true, centerTitle: true, padding: 16, padTop: 6, gap: 8, radius: 10, rowHeight: 50, itemRadius: 10, itemPadX: 16, itemGap: 1, safeArea: 18, accent: IOS }],
        ['Share-style', 'Large 38pt corners on modern iPhones.', { title: 'Share', items: 'AirDrop, Messages, Copy Link', icons: 'Radio, MessageCircle, Link', padding: 20, padTop: 6, gap: 10, radius: 38, rowHeight: 52, itemRadius: 12, itemPadX: 16, itemGap: 8, safeArea: 18, accent: IOS }],
        ['Floating card sheet', 'Detached card style (Apple Pay-like).', { title: 'Confirm purchase', items: 'Pay with Apple Pay, Use card ending 4242', icons: 'Wallet, CreditCard', floating: true, centerTitle: true, padding: 20, padTop: 6, gap: 12, radius: 28, rowHeight: 52, itemRadius: 14, itemPadX: 16, itemGap: 8, accent: '#000000' }],
      ],
      android: [
        ['M3 modal sheet', '28dp top corners, drag handle, 56dp items.', { title: 'Share with', items: 'Gmail, Messages, Copy link, Nearby Share', icons: 'Mail, MessageSquare, Link, Radio', padding: 16, padTop: 16, gap: 8, radius: 28, rowHeight: 56, bg: '#f7f2fa', accent: M3 }],
        ['List actions', 'Simple action list, no title.', { items: 'Rename, Move to folder, Delete', icons: 'Pencil, FolderInput, Trash', lastDanger: true, padding: 16, padTop: 16, gap: 8, radius: 28, rowHeight: 56, bg: '#f7f2fa', iconColor: '#49454f' }],
        ['Filter sheet', 'Title + chips-like rows.', { title: 'Sort by', items: 'Relevance, Price: low to high, Newest', icons: 'Sparkles, ArrowUpNarrowWide, Clock', padding: 16, padTop: 16, gap: 8, radius: 28, rowHeight: 48, itemRadius: 8, itemPadX: 12, itemGap: 8, bg: '#f7f2fa', accent: M3 }],
      ],
    }),
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'imagery',
    description: 'User identity: single, with status, or grouped.',
    useCases: ['signup', 'profile', 'settings', 'collaboration'],
    variations: variations('avatar', 'avatar', {
      web: [
        ['Avatar + name', '40px circle with name/role; status dot with white ring.', { names: 'Kapil Singh', size: 40, status: true, showName: true, gap: 12, subtitle: 'Product designer' }],
        ['Stacked group', '2px white ring separates overlapping avatars; cap at 4 and show +N.', { names: 'Olivia Rhye, Phoenix Baker, Lana Steiner, Demi Wilkinson, Candice Wu, Drew Cano', size: 32, overlap: 8, ring: 2, max: 4 }],
        ['Rounded square', 'Squircle for workspaces/teams vs circles for people.', { names: 'Adsparkx Team', size: 48, shape: 'rounded', radius: 12, fill: 'solid', bg: '#e0e7ff', fg: '#3730a3', showName: true, subtitle: '24 members' }],
      ],
      ios: [
        ['Contact avatar', 'Gray gradient initials like Contacts.', { names: 'John Appleseed', size: 60, fill: 'solid', bg: '#d1d1d6', fg: '#ffffff', showName: true, subtitle: 'iPhone' }],
        ['Group (Messages)', 'Small overlapping cluster.', { names: 'Anna Haro, Daniel Higgins, Kate Bell', size: 36, overlap: 10, ring: 2 }],
        ['Large profile', 'Profile header with status.', { names: 'Kapil Singh', size: 88, status: true }],
      ],
      android: [
        ['M3 avatar', '40dp, tonal background with initials.', { names: 'Kapil Singh', size: 40, fill: 'solid', bg: '#eaddff', fg: '#21005d', showName: true, subtitle: 'maya@fieldnote.app' }],
        ['Account switcher', 'Stacked accounts.', { names: 'Kapil Singh, Work Account, Test User', size: 32, overlap: 6, ring: 2, fill: 'solid', bg: '#d0bcff', fg: '#21005d' }],
        ['Large with status', 'Profile screen hero.', { names: 'Kapil Singh', size: 96, status: true, fill: 'solid', bg: '#eaddff', fg: '#21005d' }],
      ],
    }),
  },
];

const icons: IconEntry[] = [
  ['UserPlus', 'person.badge.plus', 'PersonAdd', ['signup', 'profile']],
  ['User', 'person', 'Person', ['signup', 'login', 'profile']],
  ['Mail', 'envelope', 'Mail', ['signup', 'login', 'notifications']],
  ['MailCheck', 'envelope.badge', 'MarkEmailRead', ['signup', 'feedback']],
  ['Lock', 'lock', 'Lock', ['signup', 'login', 'security']],
  ['KeyRound', 'key', 'Key', ['login', 'security']],
  ['Eye', 'eye', 'Visibility', ['signup', 'login']],
  ['EyeOff', 'eye.slash', 'VisibilityOff', ['signup', 'login']],
  ['FingerprintPattern', 'touchid', 'Fingerprint', ['login', 'security']],
  ['ScanFace', 'faceid', 'Face', ['login', 'security']],
  ['ShieldCheck', 'checkmark.shield', 'VerifiedUser', ['security', 'signup']],
  ['LogIn', 'rectangle.portrait.and.arrow.right', 'Login', ['login']],
  ['LogOut', 'rectangle.portrait.and.arrow.forward', 'Logout', ['login', 'settings']],
  ['Phone', 'phone', 'Phone', ['signup', 'login']],
  ['AtSign', 'at', 'AlternateEmail', ['signup']],
  ['ShoppingCart', 'cart', 'ShoppingCart', ['checkout']],
  ['ShoppingBag', 'bag', 'ShoppingBag', ['checkout']],
  ['CreditCard', 'creditcard', 'CreditCard', ['checkout']],
  ['Wallet', 'wallet.pass', 'AccountBalanceWallet', ['checkout']],
  ['Tag', 'tag', 'Sell', ['checkout']],
  ['Truck', 'shippingbox', 'LocalShipping', ['checkout']],
  ['Receipt', 'doc.text', 'Receipt', ['checkout']],
  ['Settings', 'gearshape', 'Settings', ['settings']],
  ['Bell', 'bell', 'Notifications', ['settings', 'notifications']],
  ['Globe', 'globe', 'Language', ['settings']],
  ['Moon', 'moon', 'DarkMode', ['settings']],
  ['Sparkles', 'sparkles', 'AutoAwesome', ['onboarding', 'empty-state']],
  ['Rocket', 'paperplane', 'RocketLaunch', ['onboarding']],
  ['Gift', 'gift', 'Redeem', ['onboarding', 'checkout']],
  ['PartyPopper', 'party.popper', 'Celebration', ['onboarding', 'feedback']],
  ['Inbox', 'tray', 'Inbox', ['empty-state']],
  ['Search', 'magnifyingglass', 'Search', ['search', 'empty-state']],
  ['SlidersHorizontal', 'slider.horizontal.3', 'Tune', ['filters', 'search']],
  ['Funnel', 'line.3.horizontal.decrease', 'FilterList', ['filters']],
  ['Plus', 'plus', 'Add', ['dashboard', 'empty-state']],
  ['Trash', 'trash', 'Delete', ['destructive']],
  ['CircleCheck', 'checkmark.circle', 'CheckCircle', ['feedback', 'checkout']],
  ['CircleAlert', 'exclamationmark.circle', 'Error', ['feedback']],
  ['Info', 'info.circle', 'Info', ['feedback']],
  ['Share', 'square.and.arrow.up', 'Share', ['share']],
  ['Link', 'link', 'Link', ['share']],
  ['Copy', 'doc.on.doc', 'ContentCopy', ['share']],
  ['House', 'house', 'Home', ['navigation']],
  ['LayoutDashboard', 'square.grid.2x2', 'Dashboard', ['dashboard', 'navigation']],
  ['ChartColumn', 'chart.bar', 'BarChart', ['dashboard', 'reports']],
  ['Calendar', 'calendar', 'CalendarMonth', ['dashboard']],
].map(([name, sf, material, useCases]) => ({ name, sf, material, useCases })) as IconEntry[];

const feeds: Feed[] = [
  { id: 'smashing', name: 'Smashing Magazine', url: 'https://www.smashingmagazine.com/feed/', site: 'https://www.smashingmagazine.com' },
  { id: 'nng', name: 'Nielsen Norman Group', url: 'https://www.nngroup.com/feed/rss/', site: 'https://www.nngroup.com' },
  { id: 'figma', name: 'Figma Blog', url: 'https://www.figma.com/blog/feed/atom.xml', site: 'https://www.figma.com/blog/' },
  { id: 'uxcollective', name: 'UX Collective', url: 'https://uxdesign.cc/feed', site: 'https://uxdesign.cc' },
  { id: 'sidebar', name: 'Sidebar', url: 'https://sidebar.io/feed.xml', site: 'https://sidebar.io' },
  { id: 'creativebloq', name: 'Creative Bloq', url: 'https://www.creativebloq.com/feeds/all', site: 'https://www.creativebloq.com' },
  { id: 'apple', name: 'Apple Developer News', url: 'https://developer.apple.com/news/rss/news.rss', site: 'https://developer.apple.com/news/' },
  { id: 'android', name: 'Android Developers Blog', url: 'https://android-developers.googleblog.com/atom.xml', site: 'https://android-developers.googleblog.com' },
  { id: 'abduzeedo', name: 'Abduzeedo', url: 'https://abduzeedo.com/rss.xml', site: 'https://abduzeedo.com' },
];

async function write(file: string, value: unknown) {
  if (!force && existsSync(path.join(DATA_DIR, file))) {
    console.log(`skip  data/${file} (exists; use --force to overwrite)`);
    return;
  }
  await writeJson(file, value);
  console.log(`wrote data/${file}`);
}

// The library is user-edited, so instead of skipping it, add any starter components it doesn't have yet.
const starter = [...items, ...COMPONENTS, ...CONTROLS2, ...VIEWS2, ...NAV2, ...BATCHES];
if (!force && existsSync(path.join(DATA_DIR, 'library.json'))) {
  let current = await readJson<LibraryItem[]>('library.json', []);
  // --refresh-batches: replace batch components with their latest seed (batches are generated, not hand-edited)
  if (process.argv.includes('--refresh-batches')) {
    const fresh = new Map(BATCHES.map((b) => [b.id, b]));
    let n = 0;
    current = current.map((i) => (fresh.has(i.id) ? (n++, fresh.get(i.id)!) : i));
    console.log(`refreshed ${n} batch component(s)`);
    await writeJson('library.json', current);
  }
  const have = new Set(current.map((i) => i.id));
  const added = starter.filter((i) => !have.has(i.id));
  if (added.length) {
    await writeJson('library.json', [...current, ...added]);
    console.log(`added ${added.length} component(s) to data/library.json: ${added.map((i) => i.name).join(', ')}`);
  } else console.log('skip  data/library.json (all starter components present)');
} else await write('library.json', starter);
await write('icons.json', icons);
await write('ux-laws.json', LAWS satisfies UxLaw[]);
await write('feeds.json', feeds);
await write('discover-saved.json', []);
