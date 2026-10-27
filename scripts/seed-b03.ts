/**
 * Batch 03 — input controls: OTP, password, phone, address, combobox, multi-select, file upload,
 * text area, amount and signature. Rendered by src/renderers/b03.tsx (switching on spec.kind).
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

const LINEAR = '#5e6ad2';
const MINT = '#84cc16';

export const SEED_B03: LibraryItem[] = [
  {
    id: 'otp-input',
    name: 'OTP input',
    category: 'controls',
    description: 'Enter a one-time verification code in segmented boxes or a single field, with resend timer, error state and SMS autofill.',
    useCases: ['signup', 'login', 'security', 'onboarding'],
    variations: variations('otp-input', 'otp-input', {
      web: [
        ['Six boxes · email code', '50×58px cells with hairline + inset shadow, 26px tabular digits; the active cell gets a 1px accent border + 4px ring and a caret. Verify stays disabled until all 6 are in; a ⌘V paste hint and a footer “Resend in 0:42” stop people spamming resend.', { kind: 'card', code: '4829', length: 6, title: 'Check your email', subtitle: 'We sent a 6-digit code to maya@fieldnote.app. It expires in 10 minutes.', timer: '0:42', cta: 'Verify email', icon: 'Mail', accent: WEB, shadow: 'lg', width: 420 }],
        ['3 + 3 split · error', 'Stripe-style grouping (3–dash–3) halves the memory load. On a wrong code every cell turns red with a soft ring and the message states attempts left — clear the cells and refocus the first.', { kind: 'split', code: '771046', length: 6, error: true, errorText: 'That code didn’t work. 2 attempts left.', title: 'Two-step verification', subtitle: 'Enter the code from your authenticator app.', cta: 'Continue', icon: 'ShieldCheck', accent: '#635bff', shadow: 'lg', width: 420 }],
        ['Aurora glass, single field', 'Trend: aurora mesh + glassy card. One input with letter-spaced monospace slots — autocomplete="one-time-code" and paste work for free, and a “From Messages · Autofill” row fills the rest in one click.', { kind: 'glass', code: '58', length: 6, brand: 'Halo', title: 'Confirm it’s you', subtitle: 'Enter the code we texted to •• 0132', timer: '0:27', width: 440 }],
      ],
      ios: [
        ['SMS AutoFill on the keyboard', '.textContentType(.oneTimeCode) makes iOS offer “From Messages 482 913” in the QuickType bar — one tap fills every box. 47×58pt cells in tertiary fill with 14pt corners; the active cell gets a 2pt tint stroke + soft ring.', { kind: 'ios-sms', code: '', length: 6, title: 'Enter code', subtitle: 'Sent to +1 (415) 555-0132', timer: '0:30', sms: '482 913', accent: IOS }],
        ['Apple Account style', 'Two groups of three underlined slots, centred in a 22pt bold title layout. Underlines (not boxes) keep it calm; the active slot’s underline takes the tint.', { kind: 'ios-apple', code: '9', length: 6, title: 'Two-Factor Authentication', subtitle: 'A message with a verification code has been sent to your devices.', accent: IOS }],
        ['Liquid Glass sign-in', 'Trend: iOS 26 Liquid Glass — translucent cells and a floating capsule “Paste Code” over a vivid wallpaper, keyboard in dark glass. Keep contrast ≥ 4.5:1 for the digits.', { kind: 'ios-glass', code: '3071', length: 6, title: 'Check your messages', subtitle: 'We sent a code to ana@orbit.fm', timer: '0:18', sms: '307 152', accent: IOS }],
      ],
      android: [
        ['Outlined boxes + Gboard chip', 'M3 outlined 46×56dp cells, 12dp corners; Gboard surfaces the incoming code as a suggestion chip. Pair with SMS Retriever so the code fills with zero taps.', { kind: 'm3-boxes', code: '61', length: 6, title: 'Enter the 6-digit code', subtitle: 'We texted it to +44 7700 900123', timer: '0:45', sms: '614 207', accent: M3 }],
        ['SMS User Consent sheet', 'When you can’t use the Retriever hash, the SMS User Consent API shows this system sheet; one tap on Allow pastes the code. Error state uses the M3 error role with an icon.', { kind: 'm3-consent', code: '', length: 6, title: 'Verify your number', subtitle: 'Code sent to +1 (628) 555-0199', timer: '0:52', sms: '904 118', brand: 'Lumen', sender: 'Lumen', accent: M3 }],
        ['M3 Expressive shapes', 'Trend: M3 Expressive shape contrast — empty cells are pills (24dp), filled cells morph to 16dp squircles in primary-container. 36sp headline and a 56dp pill CTA.', { kind: 'm3-expressive', code: '27', length: 6, title: 'Almost there', subtitle: 'Enter the code we sent to your email.', timer: '0:21', cta: 'Verify', accent: '#00687a' }],
      ],
    }),
  },
  {
    id: 'password-field',
    name: 'Password field',
    category: 'controls',
    description: 'Secure entry with show/hide toggle, strength meter, live requirement checklist and caps-lock warning.',
    useCases: ['signup', 'login', 'security', 'settings'],
    variations: variations('password-field', 'password-field', {
      web: [
        ['Strength meter + checklist', '4-segment meter recoloured by score (zxcvbn 0–4) plus live requirement checks that tick as you type; tell people what’s missing instead of rejecting on submit.', { kind: 'signup', value: 'trailmix-Kettle', show: false, strength: 3, reqs: 'At least 12 characters|One uppercase letter|One number or symbol|Not a common password', met: '0,1,3', accent: WEB, shadow: 'md', width: 380 }],
        ['Sign-in with caps-lock warning', 'Detect getModifierState("CapsLock") on keydown and warn inline (amber, icon + text). A labelled “Show” toggle beats an icon-only eye for discoverability.', { kind: 'caps', value: 'NORTHWIND2026', show: false, caps: true, title: 'Welcome back', subtitle: 'Sign in to Fieldnote', email: 'maya@fieldnote.app', accent: '#0e9384', shadow: 'lg', width: 380 }],
        ['Vault password · glassy dark', 'Trend: glassy dark mode, monochrome + one vivid accent. 12-tick meter, crack-time estimate and requirement pills; shown in mono so l/1/I are distinguishable.', { kind: 'dark', value: 'oxbow-ferry-plinth-42', show: true, strength: 4, reqs: '16+ characters|Mixed case|Number|Not in a breach', met: '0,2,3', crack: 'Est. crack time: centuries', accent: MINT, width: 400 }],
      ],
      ios: [
        ['Automatic Strong Password', 'Set .textContentType(.newPassword) and iOS fills a yellow Strong Password and offers the system sheet — don’t fight it with your own rules (publish them via passwordrules).', { kind: 'ios-strong', email: 'leo@trailhead.co', suggested: 'hoqnyb-6wuxko-Dyvcah', title: 'Create Account', accent: IOS }],
        ['Change Password form', 'Grouped 44pt rows (Current / New / Verify) with an eye toggle on the focused row; strength bar and requirement ticks live in the section footer.', { kind: 'ios-form', value: 'Sunrise-Ferry-9', show: true, strength: 3, reqs: '8 or more characters|Upper and lower case|At least one number', met: '0,1,2', confirm: 'Sunris', accent: IOS }],
        ['Liquid Glass unlock', 'Trend: iOS 26 Liquid Glass — capsule field, round glass eye button, Caps Lock pill and a Face ID fallback beside the primary Unlock.', { kind: 'ios-glass', value: 'notes-locked', show: false, caps: true, title: 'Unlock Notes', subtitle: 'Enter the password for “Travel docs”.', accent: IOS }],
      ],
      android: [
        ['Outlined + strength', 'M3 outlined field with trailing visibility toggle (48dp target), a linear indicator for strength and a check list using primary for met rules.', { kind: 'm3-outlined', value: 'pebble.Orchard7', show: true, strength: 2, strengthLabels: 'Weak|Medium|Good|Strong', reqs: 'At least 8 characters|Upper and lower case|A number|A symbol', met: '0,1,2', accent: M3 }],
        ['Confirm mismatch · error', 'Error lives on the confirm field only: 2dp error outline, trailing error icon and supporting text that names the fix. Caps Lock note helps tablet/Chromebook keyboards.', { kind: 'm3-error', value: 'Harbour-Lights-7', confirm: 'HARBOUR-LIG', caps: true, errorText: 'Passwords don’t match', title: 'Reset password', confirmLabel: 'Confirm password', accent: M3 }],
        ['Expressive requirement chips', 'Trend: M3 Expressive — 64dp pill field, 12dp-thick strength bar, and requirement chips that morph from 10dp outlined to full-pill tonal with a check when met.', { kind: 'm3-expressive', value: 'Glacier-Moth-88', show: false, strength: 3, reqs: '12+ characters|Uppercase|Number|Symbol', met: '0,1,2', title: 'Make it strong', accent: '#006a6a' }],
      ],
    }),
  },
  {
    id: 'phone-input',
    name: 'Phone input',
    category: 'controls',
    description: 'International phone entry with country flag and dial-code selector, as-you-type formatting and searchable country list.',
    useCases: ['signup', 'login', 'checkout', 'profile', 'security'],
    variations: variations('phone-input', 'phone-input', {
      web: [
        ['Inline country + formatted', 'Flag + dial code is a separate 44px segment; the number formats as typed (libphonenumber AsYouType) and gets a green check once valid. Offer SMS or call.', { kind: 'inline', flag: '🇺🇸', dial: '+1', number: '(415) 555-0132', valid: true, helper: 'We’ll send a one-time code. Message and data rates may apply.', accent: WEB, width: 380 }],
        ['Country dropdown with search', 'Type-to-filter country list: matches bolded, dial code right-aligned in tabular figures, current selection checked. Put likely countries (from IP/locale) first.', { kind: 'dropdown', flag: '🇬🇧', dial: '+44', number: '7700 900123', query: 'uni', flags: '🇬🇧|🇺🇸|🇦🇪|🇺🇾|🇹🇿', names: 'United Kingdom|United States|United Arab Emirates|Uruguay|Tanzania, United Republic', dials: '+44|+1|+971|+598|+255', selected: 0, highlight: 1, accent: WEB, width: 380 }],
        ['Oversized onboarding', 'Trend: oversized display type, monochrome UI + one vivid accent. One question per screen, 30px number on a 2px accent underline, round 56px next button.', { kind: 'mono', flag: '🇩🇪', dial: '+49', number: '151 2345 6789', title: 'What’s your number?', subtitle: 'Friends on Kinfolk can find you by it. You choose who sees it.', step: 'Step 2 of 3', helper: 'We’ll text a code to verify.', accent: '#ff4f00', width: 420 }],
      ],
      ios: [
        ['Country row + number (Settings style)', 'Classic grouped pattern: a tinted Country/Region row that pushes a list, then dial code | number in one 44pt row, number pad below.', { kind: 'ios-row', country: 'United States', dial: '+1', number: '415 555 0132', subtitle: 'Please confirm your country code and enter your phone number.', helper: 'You’ll get an SMS with a confirmation code.', accent: IOS }],
        ['Searchable country sheet', 'Sheet with .searchable: matches bolded, dial codes in secondary label, checkmark on the current country. Use a sectioned A–Z index when not searching.', { kind: 'ios-picker', query: 'por', flags: '🇵🇹|🇵🇷|🇧🇷', names: 'Portugal|Puerto Rico|Brazil (Português)', dials: '+351|+1|+55', selected: 0, title: 'Country/Region', accent: IOS }],
        ['Liquid Glass capsule', 'Trend: iOS 26 Liquid Glass — a floating glass capsule with a nested country pill, over a soft gradient; system number pad below.', { kind: 'ios-glass', flag: '🇯🇵', dial: '+81', number: '90-1234-5678', title: 'Your number', subtitle: 'Used to sign in and find friends.', helper: 'Standard SMS rates may apply.', accent: IOS }],
      ],
      android: [
        ['Outlined country + number', 'Two M3 outlined fields side by side: a 112dp country selector and the number. Supporting text explains why you need it.', { kind: 'm3-outlined', flag: '🇮🇳', dial: '+91', number: '98765 43210', title: 'Add phone number', subtitle: 'For delivery updates and account recovery.', helper: 'We’ll send a 6-digit code', accent: M3 }],
        ['Exposed dropdown with search', 'Country menu opens under its anchor with a pill search field at the top; highlighted row uses an 8% on-surface state layer.', { kind: 'm3-menu', flag: '🇨🇦', dial: '+1', number: '604 555 0177', query: 'ca', flags: '🇨🇦|🇰🇭|🇨🇲|🇨🇻|🇸🇨', names: 'Canada|Cambodia|Cameroon|Cape Verde|Seychelles', dials: '+1|+855|+237|+238|+248', highlight: 0, title: 'Phone number', accent: M3 }],
        ['Expressive onboarding', 'Trend: M3 Expressive — 36sp headline, tonal 20dp country tile beside a 64dp pill field, 56dp “Next” pill; Gboard number pad with rounder 14dp keys.', { kind: 'm3-expressive', flag: '🇧🇷', dial: '+55', number: '11 91234-5678', title: 'What’s your number?', subtitle: 'We’ll text you a code to confirm it’s you.', helper: 'Your number stays private.', accent: '#006c4c' }],
      ],
    }),
  },
  {
    id: 'address-input',
    name: 'Address autocomplete',
    category: 'controls',
    description: 'Type-ahead address search with bolded matches, map pin confirmation and a manual entry escape hatch.',
    useCases: ['checkout', 'signup', 'profile', 'maps'],
    variations: variations('address-input', 'address-input', {
      web: [
        ['Suggestions with bold match', 'Two-line options (street / locality) with the typed part bolded; ↵ hint on the active row. Always offer “Enter address manually” — autocomplete misses new builds and rural addresses.', { kind: 'suggest', query: '350 Miss', sugg: '350 Mission Street|350 Mission Bay Boulevard North|350 Mississippi Street', subs: 'San Francisco, CA 94105|San Francisco, CA 94158|San Francisco, CA 94107', highlight: 0, label: 'Shipping address', poweredBy: 'Powered by Waypoint', accent: WEB, width: 400 }],
        ['Selected + map preview', 'After picking, collapse to a summary with Change, show a 150px map with a draggable pin to confirm, and ask for unit/notes separately (most APIs drop them).', { kind: 'map', address: '350 Mission Street', city: 'San Francisco, CA 94105', label: 'Delivery address', unit: 'Floor 4', notes: 'Ring Ops desk', accent: '#e8590c', shadow: 'md', width: 400 }],
        ['Bento delivery picker', 'Trend: bento grid — query + top matches, a live map tile with ETA, a vivid “Use current location” tile and saved places, all one click away.', { kind: 'bento', query: 'Calle de Alca', sugg: 'Calle de Alcalá 42|Calle de Alcántara 9', subs: 'Madrid 28014|Madrid 28006', saved: 'Home · Lavapiés|Work · Castellana 81', label: 'Deliver to', eta: '14 min · 2.3 km', accent: '#ff5a1f', width: 460 }],
      ],
      ios: [
        ['Search sheet (Maps style)', 'Current Location first, then MKLocalSearchCompleter results with highlighted ranges in bold. “Set Location on Map” handles places without an address.', { kind: 'ios-search', query: 'Ferry Bu', sugg: 'Ferry Building|Ferry Building Farmers Market|Ferry Plaza', subs: '1 Ferry Building, San Francisco|Embarcadero, San Francisco|The Embarcadero, San Francisco', accent: IOS }],
        ['Confirm on map · Liquid Glass', 'Trend: iOS 26 Liquid Glass — glass search capsule and a floating glass card over the full-bleed map; the pin stays centred while the map moves under it.', { kind: 'ios-map', address: '1 Ferry Building', city: 'San Francisco, CA 94111', label: 'Pickup', unit: 'Gate, suite or floor', accent: IOS }],
        ['Inline in a grouped form', 'Suggestions expand inside the section right under the Street row so City/ZIP stay visible; picking one fills all three fields.', { kind: 'ios-form', query: '221 King', sugg: '221 King Street West|221 Kingsway', subs: 'Toronto, ON M5H 1K5|Vancouver, BC V5T 3J4', label: 'Billing Address', manual: 'Enter it manually', accent: IOS }],
      ],
      android: [
        ['M3 search view', 'Full-screen search view: back arrow, query and clear; 64dp two-line results, recents with a history icon, and the ↖ “fill query” affordance.', { kind: 'm3-search', query: 'Prenzlauer', sugg: 'Prenzlauer Allee 12|Prenzlauer Berg|Prenzlauer Promenade 49', subs: '10405 Berlin|Berlin, Germany|13089 Berlin', recent: '1', highlight: 0, accent: M3 }],
        ['Map + expressive sheet', 'Trend: M3 Expressive — 28sp address in a tonal bottom sheet over the map, a 56dp locate FAB, gate-code chips and a full-width pill confirm.', { kind: 'm3-map', address: 'Prenzlauer Allee 12', city: '10405 Berlin', label: 'Delivery address', chips: 'Leave at door|Gate code|Call on arrival', accent: '#8b5000' }],
        ['Outlined field + menu', 'Exposed dropdown under an outlined field with a leading pin; two-line items, and a divider before “Enter address manually”.', { kind: 'm3-outlined', query: '10 Down', sugg: '10 Downing Street|10 Downshire Hill|10 Downs Road', subs: 'London SW1A 2AA|London NW3 1NR|Epsom KT18 5JZ', highlight: 0, label: 'Address', title: 'Where should we deliver?', accent: M3 }],
      ],
    }),
  },
  {
    id: 'combobox',
    name: 'Combobox',
    category: 'controls',
    description: 'A searchable select: type to filter, highlighted matches, keyboard navigation and a “Create” option when nothing fits.',
    useCases: ['search', 'filters', 'editing', 'collaboration', 'admin'],
    variations: variations('combobox', 'combobox', {
      web: [
        ['Label picker (Linear style)', 'Command-menu feel: query on top, colour dots, checkboxes for multi-assign and a keyboard shortcut hint; “Create new label” always sits last.', { kind: 'linear', query: 'des', options: 'Design|Design review|Design system|Destructive', subs: 'In 42 issues|In 8 issues|In 17 issues|In 3 issues', colors: '#bb87fc,#f2994a,#26b5ce,#eb5757', highlight: 1, selected: '0', create: 'Create new label', accent: LINEAR, width: 320 }],
        ['Form combobox', 'role="combobox" + aria-activedescendant; 44px two-line options with tinted icons and a single check. A primary-coloured “Create” row ends the list.', { kind: 'field', label: 'Project', query: 'onbo', options: 'Onboarding revamp|Onboarding emails|Partner onboarding', subs: 'Growth · 14 open tasks|Lifecycle · 6 open tasks|Partnerships · 3 open tasks', icons: 'Rocket,Mail,Users', colors: '#7a5af8,#0ba5ec,#16b364', highlight: 0, selected: '0', create: 'Create project', accent: '#7a5af8', width: 380 }],
        ['No results + Ask AI', 'Trend: AI-native fallback used sparingly. The empty state echoes the query, makes Create the ↵ default, and offers “Ask AI” as a secondary row with its shortcut.', { kind: 'empty', query: 'kubernetes runbook', noun: 'docs', hint: 'Nothing in “Platform” matches yet.', create: 'Create doc', ai: true, aiText: 'Ask AI to draft “kubernetes runbook”', accent: '#7f56d9', width: 360 }],
      ],
      ios: [
        ['Searchable list + Create', 'A sheet with .searchable filters the list; bold match ranges, checkmark on the current pick, and a tinted plus.circle row to create from the query.', { kind: 'ios-list', label: 'Tags', query: 'tr', options: 'Travel|Trips 2026|Training', icons: 'Plane,Map,Dumbbell', colors: '#ff9500,#34c759,#ff2d55', selected: '0', create: 'New Tag', accent: IOS }],
        ['Liquid Glass picker', 'Trend: iOS 26 Liquid Glass — glass search capsule and a glass results panel floating over content; keep the list short (≤6) so the glass stays legible.', { kind: 'ios-glass', label: 'Move to', query: 'ar', options: 'Archive|Art direction|Arrivals', icons: 'Archive,Palette,Plane', colors: '#8e8e93,#af52de,#007aff', selected: '', create: 'New Mailbox', accent: IOS }],
        ['ContentUnavailableView', 'ContentUnavailableView.search(text:) gives the standard “No Results for …” layout; add a tinted capsule to create the missing item.', { kind: 'ios-empty', label: 'Add Ingredient', query: 'yuzu kosho', hint: 'It’s not in your pantry yet.', create: 'Add', accent: '#ff9500' }],
      ],
      android: [
        ['Editable exposed dropdown', 'ExposedDropdownMenuBox with an editable outlined field; options filter as you type with the match bolded, selected item in secondary-container.', { kind: 'm3-exposed', label: 'Assignee', query: 'pri', options: 'Priya Raman|Priscilla Owusu|Adrián Prieto', subs: 'Design|Support|Engineering', icons: 'User,User,User', highlight: 0, selected: '0', accent: M3 }],
        ['Filled field + Add option', 'Filled variant inside dense forms; a divider separates matches from “Add …” so creation never looks like an existing option.', { kind: 'm3-create', label: 'Category', query: 'Gro', options: 'Groceries|Gross income', icons: 'ShoppingCart,Landmark', highlight: 0, create: 'Add', accent: '#386a20' }],
        ['Expressive empty state', 'Trend: M3 Expressive — pill search field and a tonal 28dp empty card with a tilted shape icon and a 48dp pill to create from the query.', { kind: 'm3-empty', query: 'sourdough', noun: 'collections', hint: 'Start one and we’ll keep similar recipes here.', create: 'Create', accent: '#9a4521' }],
      ],
    }),
  },
  {
    id: 'multi-select',
    name: 'Multi-select',
    category: 'controls',
    description: 'Pick several values: selections show as removable tags in the field while an open, grouped list shows checkmarks.',
    useCases: ['filters', 'editing', 'collaboration', 'settings', 'admin'],
    variations: variations('multi-select', 'multi-select', {
      web: [
        ['Tags in field + grouped list', 'Selected values are 28px removable tags; the input keeps filtering after them. Group headers and checkboxes make state scannable; Backspace removes the last tag.', { kind: 'tags', label: 'Skills', tags: 'Figma|Prototyping', query: 'res', options: '#Research|User research — 34 people|Research ops — 6 people|#Design|Responsive design — 51 people|Figma — 88 people|Prototyping — 47 people', highlight: 'User research', accent: WEB, width: 380 }],
        ['Notion-style coloured pills', 'Coloured option pills double as tags; drag handles reorder and ⋯ edits colour. “Select an option or create one” teaches the model in one line.', { kind: 'notion', tags: 'Q4 launch|Mobile', query: '', options: 'Q4 launch|Mobile|Web|Needs review|Blocked', colors: '#d3e5ef,#dbeddb,#e8deee,#fadec9,#ffe2dd', highlight: 'Web', width: 300 }],
        ['People picker + AI suggestions', 'Trend: AI-native — a sparkle “Suggested” group (based on file activity) above the directory. Avatar tags keep who’s-in obvious at a glance.', { kind: 'people', label: 'Reviewers', tags: 'Noor Haddad|Kenji Watanabe', query: '', options: '#✦ Suggested|Lucía Fernández — Edited this doc yesterday|Omar Siddiqui — Owns Billing API|#Team|Noor Haddad — Design lead|Kenji Watanabe — Staff engineer', highlight: 'Lucía Fernández', accent: '#7f56d9', width: 380 }],
      ],
      ios: [
        ['Grouped list with checkmarks', 'List(selection:) in edit-free mode: tap toggles a trailing checkmark; selected items echo as tinted capsules above so you see choices without scrolling.', { kind: 'ios-list', label: 'Dietary', tags: 'Vegetarian|Gluten-free', options: '#Diet|Vegetarian|Vegan|Pescatarian|#Allergies|Gluten-free|Nut allergy|Dairy-free', accent: IOS }],
        ['Recipient tokens (Mail)', 'Tokenised To: field — each recipient is a tinted token, the caret continues after them, contacts suggest below with bold matches. Tap + for the contact picker.', { kind: 'ios-tokens', label: 'New Message', tags: 'Ava Chen|Marco Rossi', query: 'Ju', options: 'Julia Novak — julia@harbor.studio|Juan Pablo Ortiz — jp@ortiz.mx|Jules Laurent — jules@atelier.fr', accent: IOS }],
        ['Liquid Glass chips', 'Trend: iOS 26 Liquid Glass — glass capsule tokens and glass grouped sections over a soft gradient; round glass close and tinted confirm in the toolbar.', { kind: 'ios-glass', label: 'Interests', tags: 'Jazz|Film photography|Hiking', options: '#Music|Jazz|Indie|Classical|#Outdoors|Hiking|Climbing', accent: IOS }],
      ],
      android: [
        ['Input chips + checkbox menu', 'Outlined field holds M3 input chips (32dp, trailing ×); the menu below groups options under primary-coloured headers with checkboxes.', { kind: 'm3-chips', label: 'Amenities', tags: 'Wi-Fi|Pool', query: 'pa', options: '#Popular|Wi-Fi|Pool|Free parking|#Accessibility|Step-free path|Parking bay', highlight: 'Free parking', accent: M3 }],
        ['Full-screen dialog', 'For long lists on phones: full-screen dialog with Save, selected chips pinned at the top and trailing checkboxes in 56dp rows.', { kind: 'm3-dialog', label: 'Notify me about', tags: 'Price drops|Back in stock', options: '#Shopping|Price drops|Back in stock|Order updates|#Account|Security alerts|Newsletter', accent: M3 }],
        ['Expressive chip grid', 'Trend: M3 Expressive shape morphing — unselected chips are 14dp squircles, selected morph to full pills with tonal fill and a check; 32sp title.', { kind: 'm3-expressive', label: 'Pick your topics', tags: 'Design|Climate|Space', options: 'Design|Climate|Startups|Space|Food|Architecture|AI|Cycling', subtitle: '3 selected · choose at least 3', cta: 'Continue', accent: '#3a6a00' }],
      ],
    }),
  },
  {
    id: 'file-upload',
    name: 'File upload',
    category: 'controls',
    description: 'Add files by drop, click or picker, then track each upload with progress, success and retryable error rows.',
    useCases: ['files', 'media', 'editing', 'collaboration'],
    variations: variations('file-upload', 'file-upload', {
      web: [
        ['Dropzone + progress list', 'Dashed dropzone with formats and size limit up front; each file row shows type icon, size · %, a 6px bar, then a green check. Errors keep the row with “Try again”.', { kind: 'dropzone', title: 'Upload receipts', subtitle: 'Attach receipts for your Lisbon offsite expense report.', hint: 'PDF, PNG or JPG · up to 25 MB', files: 'Hotel invoice.pdf — 1.2 MB|Dinner receipt.jpg — 3.4 MB|Taxi.heic — 32.8 MB', progress: '100,64,-1', errorText: 'File is over 25 MB', accent: WEB, shadow: 'md', width: 420 }],
        ['Drag-over state', 'While dragging, the zone thickens to a 2px accent border with a tint, the copy names the destination, and a tilted ghost shows the count. Dim existing rows.', { kind: 'drag', title: 'Q4 board deck', subtitle: 'Drop source files for the design team.', hint: 'Figma, PDF or ZIP · up to 2 GB', folder: '“Board deck / Sources”', dragCount: '3 files', files: 'Revenue model.xlsx — 840 KB|Brand assets.zip — 128 MB', progress: '100,100', accent: '#0ba5ec', shadow: 'lg', width: 420 }],
        ['Image gallery bento', 'Trend: bento — the cover photo spans 2×2, the rest are square thumbs with ring progress overlays and a tinted error tile; an “Add” tile ends the grid.', { kind: 'gallery', title: 'Listing photos', hint: 'JPG or HEIC · at least 1024px wide · up to 20 photos', files: 'Living room.jpg|Kitchen.jpg|Balcony.jpg|Bedroom.jpg|Bathroom.jpg', progress: '100,100,72,-1,100', accent: '#ff385c', shadow: 'md', width: 420 }],
      ],
      ios: [
        ['Attachment menu · Liquid Glass', 'Trend: iOS 26 Liquid Glass menu — Photo Library, Camera, Files and Scan Documents (PHPicker, UIImagePicker, fileImporter, VisionKit). Rows show thumb + size with a red remove.', { kind: 'ios-attach', title: 'New Claim', files: 'Damage front.jpg — 2.1 MB|Police report.pdf — 480 KB', menu: 'Photo Library|Take Photo or Video|Choose File|Scan Documents', accent: IOS }],
        ['Upload progress rows', 'Each 64pt row ends with a determinate ring (with stop square), a green checkmark when done, or a red alert to retry — the same vocabulary as Files and Photos.', { kind: 'ios-progress', title: 'Uploads', folder: 'Shared · Wedding album', files: 'First dance.mov — 412 MB|Vows.mov — 268 MB|Guest book.pdf — 3 MB|Cake.heic — 4.2 MB', progress: '100,58,100,-1', errorText: 'Couldn’t upload · Tap to retry', hint: 'Uploads continue in the background over Wi‑Fi.', accent: IOS }],
        ['Photos picker + glass status', 'Trend: iOS 26 Liquid Glass — numbered selection order on the grid, glass toolbar capsules and a floating glass progress bar (“Uploading 3 of 5”) with Pause.', { kind: 'ios-photos', files: 'a|b|c|d|e', progress: '100,100,40,0,0', selected: '1,4,6,9,14', folder: 'to “Kyoto 2026” shared album', accent: IOS }],
      ],
      android: [
        ['Card list with retry', 'Tonal 12dp cards per file: M3 linear indicator with a 4dp gap to the track, error cards in error-container with a text Retry.', { kind: 'm3-list', title: 'Attach documents', hint: 'PDF or image · max 10 MB each', files: 'Passport scan.pdf — 2.3 MB|Proof of address.jpg — 1.1 MB|Payslip Sept.pdf — 14.2 MB', progress: '100,46,-1', errorText: 'Too large · max 10 MB', accent: M3 }],
        ['Photo picker sheet', 'Android Photo Picker: numbered selection, selected tiles shrink inside a tonal frame and round to 16dp; Photos/Albums segmented control and an Add pill.', { kind: 'm3-picker', selected: '0,3,4', folder: 'Uploads to Drive · 4.2 GB free', accent: '#0b57d0' }],
        ['Expressive dropzone + list', 'Trend: M3 Expressive — blob-shaped icon in a primary-container dropzone, a connected list with 20dp outer / 6dp inner corners, and 8dp progress bars.', { kind: 'm3-expressive', title: 'Add your portfolio', hint: 'PDF, images or video · up to 100 MB', files: 'Case study.pdf — 8.4 MB|Hero shot.jpg — 2.2 MB|Reel.mp4 — 96 MB', progress: '100,70,-1', errorText: 'Upload paused · No connection', accent: '#8f4a00' }],
      ],
    }),
  },
  {
    id: 'textarea',
    name: 'Text area',
    category: 'controls',
    description: 'Multi-line entry with character counter, auto-grow, helper and error text, used for feedback, reviews and comments.',
    useCases: ['feedback', 'editing', 'communication', 'collaboration'],
    variations: variations('textarea', 'textarea', {
      web: [
        ['Feedback with counter', 'Counter turns amber at 90% and red past the limit; a min-height of ~5 lines that auto-grows (field-sizing: content) beats a scrollbar. Topic chips pre-categorise.', { kind: 'feedback', title: 'Send feedback to Ledger', chips: 'Bug|Idea|Billing', label: 'What happened?', value: 'When I export the March report to CSV the currency column is empty for EUR transactions. Happens in Chrome and Safari.', helper: 'Include steps so we can reproduce it.', max: 500, minHeight: 110, cta: 'Send feedback', accent: WEB, shadow: 'md', width: 420 }],
        ['Comment composer', 'Trend: AI-native “Improve” chip (sparingly, opt-in) in a Markdown toolbar; inline code and @mentions render live, ⌘↵ submits. GitHub/Linear pattern.', { kind: 'comment', author: 'Ines Duarte', value: 'Looks good! One nit: `retryCount` should reset after a successful sync. @kenji can you double-check the backoff?', helper: 'Markdown supported', ai: true, cta: 'Comment', minHeight: 84, accent: LINEAR, width: 440 }],
        ['Over the limit · error', 'Don’t truncate silently: keep the text, show a red “524/500” and a message naming the fix, and disable submit until it’s back under.', { kind: 'error', title: 'Review your stay', label: 'Your review', value: 'Casa Alfama was the highlight of our trip. The rooftop terrace at sunset, the pastéis delivered every morning, and Joana’s tips for tascas in Mouraria made it feel like staying with a friend. Only downside: the stairs are steep, so pack light. The walk to Miradouro da Graça takes five minutes and the tram stop is right outside, though it gets busy after ten. We would absolutely come back in spring and would book the same room again in a heartbeat — five stars without a doubt.', count: 524, max: 500, errorText: 'Reviews can be up to 500 characters', minHeight: 140, cta: 'Post review', accent: '#e31c5f', shadow: 'md', width: 420 }],
      ],
      ios: [
        ['Form section with remaining count', 'TextField(axis: .vertical) with lineLimit(5...) grows inside a grouped section; the footer shows remaining characters like Messages and Twitter.', { kind: 'ios-form', title: 'Report a Problem', label: 'Describe the Issue', value: 'Widgets stopped refreshing after updating to 4.2. The lock-screen one shows yesterday’s steps until I open the app.', helper: 'Don’t include passwords or card numbers.', max: 300, minHeight: 120, accent: IOS }],
        ['Write a Review', 'App Store compose pattern: stars, a single-line title, then a full-height body with placeholder and a quiet counter at the bottom.', { kind: 'ios-review', rating: 4, reviewTitle: 'Best running app I’ve used', value: 'Audio cues are perfectly timed and the interval builder is genius. Wish the Apple Watch app could start a run without my phone.', max: 4000, accent: '#ff9500' }],
        ['Liquid Glass message composer', 'Trend: iOS 26 Liquid Glass — the composer floats as a glass capsule that auto-grows to ~6 lines, with a glass + button and tinted send.', { kind: 'ios-glass', incoming: 'How was the tasting menu? Thinking of booking for Friday.', value: 'Honestly the best meal this year. Get the counter seats, skip the wine pairing and add the extra uni course — trust me.', helper: '', accent: IOS }],
      ],
      android: [
        ['Outlined multi-line + counter', 'M3 outlined text field in multi-line mode: label notches into the 2dp border, supporting text left, counter right (“0 / 300”).', { kind: 'm3-outlined', title: 'Leave a note for the driver', label: 'Delivery instructions', value: 'Blue door next to the bakery. Buzz 4B — the intercom is broken so please call when you arrive.', helper: 'Visible to your courier only', max: 200, minHeight: 112, accent: M3 }],
        ['Filled · error', 'Filled variant with error: 2dp error indicator, trailing error icon, error-coloured label, supporting text and counter.', { kind: 'm3-error', label: 'Bio', value: 'Product designer in Lisbon. Previously at three fintech startups, now building accessible tools for small clinics. Runner, amateur ceramicist and enthusiastic cook. Ask me about design systems, cats or the best pastel de nata in town.', count: 168, max: 160, errorText: 'Bio must be 160 characters or fewer', minHeight: 120, accent: M3 }],
        ['Expressive feedback sheet', 'Trend: M3 Expressive — 28sp question, tonal topic chips that morph to pills when chosen, a 24dp-radius field and a 56dp pill send.', { kind: 'm3-expressive', title: 'What could be better?', chips: 'Route accuracy|Battery use|Offline maps|Other', value: 'Re-routing takes too long in tunnels. Could it predict the exit instead of waiting for GPS?', helper: 'Optional', max: 500, minHeight: 110, cta: 'Send feedback', accent: '#0061a4' }],
      ],
    }),
  },
  {
    id: 'amount-input',
    name: 'Amount input',
    category: 'controls',
    description: 'Large-format money entry with currency switcher, quick amounts, balance hint and a numeric keypad on mobile.',
    useCases: ['checkout', 'dashboard', 'settings', 'share'],
    variations: variations('amount-input', 'amount-input', {
      web: [
        ['Send money card', '64px tabular amount with a smaller currency symbol, a currency pill, balance hint and quick-amount chips. Over-balance turns the number red and disables Review.', { kind: 'send', recipient: 'Maya Chen', amount: '120', symbol: '$', code: 'USD', flag: '🇺🇸', balance: 'Balance $2,480.16 · Arrives instantly', quick: '$20|$50|$100|$250', quickActive: 2, note: 'For Saturday’s climbing gym 🧗', cta: 'Review', accent: '#0e9384', shadow: 'lg', width: 400 }],
        ['Convert with live rate', 'Wise-style breakdown: You send → fee → converted → guaranteed rate → Recipient gets. Both rows are editable; the focused one gets the 2px accent border.', { kind: 'convert', amount: '1,200.00', code: 'USD', flag: '🇺🇸', toAmount: '1,103.92', toCode: 'EUR', toFlag: '🇪🇺', fee: '1.84 USD', net: '1,198.16 USD', rate: '0.92134', balance: 'Should arrive in seconds', accent: '#163300', shadow: 'md', width: 400 }],
        ['Aurora savings top-up', 'Trend: aurora mesh gradient + oversized 80px display number + glass chips. One white CTA keeps the vivid background from competing with the action.', { kind: 'aurora', title: 'Add to Savings Vault', amount: '250', symbol: '€', code: 'EUR', flag: '🇪🇺', balance: '4.1% AER · €3,912 saved so far', quick: '+€50|+€100|+€250|Max', quickActive: 2, cta: 'Add money', width: 400 }],
      ],
      ios: [
        ['Full-bleed big number (Cash App style)', 'Oversized 96pt amount on a brand-colour screen with a custom keypad (no key caps) and Request / Pay. Digits enter from the right; the leading $ stays fixed.', { kind: 'ios-cash', amount: '42', symbol: '$', code: 'USD', me: 'Jo Rivera', balance: '', bg: '#00c244' }],
        ['Exchange · Liquid Glass', 'Trend: iOS 26 Liquid Glass — glass currency capsule and quick-amount chips on an aurora backdrop, dark glass keypad with decimal. Over-balance turns the number red.', { kind: 'ios-glass', title: 'Exchange', amount: '850', symbol: '£', code: 'GBP', flag: '🇬🇧', balance: 'Balance £1,204.55', quick: '£100|£500|Max', quickActive: -1, cta: 'Review Exchange', accent: IOS }],
        ['Add Money with keypad', '72pt amount, quick-amount capsules, a funding source row and the system decimal pad (.keyboardType(.decimalPad)). Keep the CTA above the keyboard.', { kind: 'ios-light', title: 'Add Money', amount: '75', symbol: '$', balance: 'Wallet balance · $18.40', quick: '$25|$50|$75|$100', quickActive: 2, source: 'Debit •• 4412', cta: 'Add Money', accent: IOS }],
      ],
      android: [
        ['Pay contact', 'Payee avatar and name above a 64sp amount, “Add a note” pill and a tonal next FAB; Gboard decimal pad underneath.', { kind: 'm3-pay', recipient: 'Arjun Mehta', amount: '1,500', symbol: '₹', note: 'Goa trip – villa share', balance: 'From Kestrel Bank •• 2210', accent: '#0b57d0' }],
        ['Expressive amount tile', 'Trend: M3 Expressive — the amount lives in a 36dp-radius primary-container tile at 80sp; quick chips morph from 12dp to pills when chosen, rounder 20dp keys.', { kind: 'm3-expressive', title: 'Send money', amount: '60', symbol: '€', code: 'EUR', flag: '🇪🇺', balance: 'Available €842.10', quick: '€20|€60|€100|€200', quickActive: 1, accent: M3 }],
        ['Outlined currency field', 'For forms: outlined field with symbol prefix and currency suffix-dropdown; supporting text shows balance and becomes the error when exceeded.', { kind: 'm3-field', title: 'Transfer to savings', label: 'Amount', amount: '3,200.00', symbol: '€', code: 'EUR', balance: 'Available €2,914.30', error: true, errorText: 'Exceeds available balance by €285.70', quick: '25%|50%|Max', quickActive: -1, accent: M3 }],
      ],
    }),
  },
  {
    id: 'signature-pad',
    name: 'Signature pad',
    category: 'controls',
    description: 'Capture a legally binding e-signature by drawing or typing, with clear/undo, a signing line and consent text.',
    useCases: ['checkout', 'onboarding', 'files', 'security'],
    variations: variations('signature-pad', 'signature-pad', {
      web: [
        ['Adopt and Sign modal', 'DocuSign-style: Draw / Type / Upload tabs, a 170px pad with × baseline, Undo + Clear in the corner, and the ESIGN consent line right above the primary action.', { kind: 'adopt', name: 'Amara Okafor', doc: 'Lease agreement · 14 Rua das Flores, Lisbon', ink: '#1d3a8a', accent: '#4c3cdd', width: 460 }],
        ['Type instead', 'Typed signatures are just as valid and far more accessible: name field plus three script previews as a radio group; the selected style gets a 2px accent border.', { kind: 'typed', name: 'Amara Okafor', doc: 'Lease agreement · 14 Rua das Flores, Lisbon', selectedFont: 0, ink: '#1d3a8a', accent: '#4c3cdd', width: 460 }],
        ['Monochrome + one accent', 'Trend: monochrome UI with one vivid accent and oversized heading. Empty state teaches input methods; the consent checkbox gates the round CTA.', { kind: 'mono', empty: true, doc: 'Freelance agreement with Northwind Studio · 4 pages', step: '3 / 3', consent: 'I agree to sign this document electronically and that my e-signature is legally binding.', accent: '#ff4f00', width: 440 }],
      ],
      ios: [
        ['Signature sheet', 'Sheet with Cancel / Done (disabled until there’s ink), a 220pt white pad with × baseline, Clear and Type Instead below, and the consent footnote.', { kind: 'ios-sheet', ink: '#1c1c1e', consent: 'By tapping Done, you agree this signature is the electronic equivalent of your handwritten signature.', accent: IOS }],
        ['Liquid Glass ink toolbar', 'Trend: iOS 26 Liquid Glass — floating glass capsule with undo/redo, ink colours and Type, round glass close and tinted confirm; ruled paper keeps strokes level.', { kind: 'ios-glass', name: 'Daniel Okoro', ink: '#0040dd', title: 'Sign Agreement', consent: 'Signing electronically has the same legal effect as signing on paper.', accent: IOS }],
        ['Markup signatures popover', 'Preview/Markup pattern: saved signatures in a blurred popover anchored to the toolbar, plus Add or Remove and Type Signature; the target field is outlined in tint.', { kind: 'ios-markup', saved: 2, doc: 'Residential lease', ink: '#1d3a8a', accent: IOS }],
      ],
      android: [
        ['Full-screen sign dialog', 'Full-screen dialog with Draw/Type segmented button, a tonal 16dp pad, “Type instead” text button, undo/clear icon buttons and a consent checkbox.', { kind: 'm3-dialog', doc: 'Vehicle rental · Pickup at Lisbon Airport', ink: '#1d1b20', consent: 'I agree to use an electronic signature and accept the rental terms.', accent: M3 }],
        ['Expressive pad', 'Trend: M3 Expressive — 28dp primary-container pad, shape-contrasting round undo + squircle clear, 32sp title and a full pill “Sign & submit”.', { kind: 'm3-expressive', doc: 'Offer letter · Kinfolk Labs', ink: '#21005d', consent: 'Your signature is legally binding and will be added to all 3 pages.', accent: M3 }],
        ['Typed with style chips', 'Type mode: outlined name field, a large script preview on a tonal surface and filter chips to choose the style — accessible alternative to drawing.', { kind: 'm3-typed', name: 'Lucía Fernández', doc: 'NDA · Halcyon Robotics', selectedFont: 1, ink: '#0b57d0', consent: 'I consent to sign this document electronically.', accent: '#0b57d0' }],
      ],
    }),
  },
];
