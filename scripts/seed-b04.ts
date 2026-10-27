/**
 * Batch 04 — controls: toggle group, inline edit, form section, validation summary, mentions input,
 * rich-text editor, tag input, card input, passcode keypad, emoji picker.
 * Rendered by src/renderers/b04.tsx (switching on spec.kind).
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

const LINEAR = '#5e6ad2';
const STRIPE = '#635bff';
const NOTION = '#2383e2';
const SLACK = '#4a154b';

const PEOPLE = 'Maya Chen / maya / Product design|Marcus Lee / marcus / iOS engineer|Mariana Silva / mariana / Away until Mon|Malik Osei / malik / Data science';

export const SEED_B04: LibraryItem[] = [
  {
    id: 'toggle-group',
    name: 'Toggle button group',
    category: 'controls',
    description: 'A set of related toggle buttons — single-select (view switcher, alignment) or multi-select (text marks, weekdays).',
    useCases: ['editing', 'filters', 'settings', 'dashboard'],
    variations: variations('toggle-group', 'toggle-group', {
      web: [
        ['Formatting marks + alignment', 'Two groups, two behaviours: B/I/U/S are independent (role="group", aria-pressed) while alignment is single-select (radiogroup). 32×30 hit areas on a 3px-inset track, Linear/Figma style.', { kind: 'format', icons: 'Bold,Italic,Underline,Strikethrough', on: '0,2', alignIcons: 'AlignLeft,AlignCenter,AlignRight,AlignJustify', align: 0, boldText: 'Q4 launch recap —', text: 'activation rose 18% after the onboarding checklist shipped to all workspaces.', caption: '⌘B · ⌘I · ⌘U · ⌘⇧X', shadow: 'sm', width: 380 }],
        ['View switcher (Board / List / Timeline)', 'Linear-style view toggle: icon + label, selected view gets a 2px accent underline and bolder weight so it reads without colour. Persist the choice per project.', { kind: 'view', title: 'Mobile app · Q4 roadmap', count: '42 issues', labels: 'Board|List|Calendar|Timeline', icons: 'Columns3,List,CalendarDays,ChartGantt', selected: 1, rows: 'Offline mode for saved trips|Redesign boarding pass widget|Ship passkey sign-in', accent: LINEAR, shadow: 'sm', width: 400 }],
        ['Chart range · glassy dark', 'Trend: glassy dark mode + monochrome UI with one vivid accent. A frosted 32px range toggle (1D–All) sits under the sparkline; the accent fill marks the active range, as in modern trading apps.', { kind: 'range', title: 'Portfolio value', value: '$48,213.90', delta: '+4.2% this month', labels: '1D|1W|1M|3M|1Y|All', selected: 2, accent: '#a3e635', width: 360 }],
      ],
      ios: [
        ['Photos library switcher · Liquid Glass', 'Trend: iOS 26 Liquid Glass — a floating capsule segmented control over content (blur 20 + saturate 180%, specular top edge). The selected segment is a brighter lens; 40pt segments, 17pt labels.', { kind: 'ios-glass', labels: 'Years|Months|Days|All', selected: 3, tiles: '#8ec5fc,#e0c3fc,#f6d365,#fda085,#84fab0,#a1c4fd', width: 360 }],
        ['Notes format panel', 'Notes “Aa” sheet: paragraph styles as a single-select row, B/I/U/S as a multi-select 4-up group, list styles alongside. Selected marks fill with the accent, 44pt cells, 10pt group radius.', { kind: 'ios-format', styles: 'Title|Heading|Subheading|Body', selected: 3, icons: 'Bold,Italic,Underline,Strikethrough', on: '0', listIcons: 'List,ListOrdered,ListChecks', listOn: 0, accent: '#e5a000', shadow: 'lg', width: 360 }],
        ['Repeat on weekdays', 'Multi-select day circles (38pt, Clock/Health sleep schedule pattern). Single-letter labels need accessibility labels (“Monday”); footer restates the result in words.', { kind: 'ios-days', title: 'Sleep Schedule', header: 'Days Active', labels: 'S|M|T|W|T|F|S', on: '1,2,3,4,5', footer: 'Weekdays · alarm rings at 6:45 AM', time: '6:45 AM', sound: 'Early Riser', accent: '#ff9500', width: 360 }],
      ],
      android: [
        ['Connected button group · Expressive', 'Trend: Material 3 Expressive connected button group — 2dp gaps, 8dp inner corners, and the selected button morphs to fully round with a check. 48dp height for the medium size.', { kind: 'm3-connected', title: 'Calendar', labels: 'Day|Week|Month', selected: 1, rows: 'Design crit · 10:00|Lunch with Priya · 12:30|Sprint planning · 15:00', width: 360 }],
        ['Segmented button (single-select)', 'M3 segmented button: 40dp tall, full-pill outline, secondary-container fill and a leading check on the selected segment. Max 5 segments; icons drop on selection to make room for the check.', { kind: 'm3-segmented', title: 'Your library', labels: 'Songs|Albums|Artists', icons: 'Music,Disc3,MicVocal', selected: 0, rows: 'Midnight Static · Lumen Park|Paper Lanterns · Odessa Vale|Coastline · The Northern Kites', width: 360 }],
        ['Icon toggle group · shape morph', 'Trend: M3 Expressive standard button group — toggled icon buttons morph from circle to 30%-radius squircle. Shown at large (56dp) and medium (48dp) sizes; neighbours flex as one is pressed.', { kind: 'm3-icons', title: 'Text style', icons: 'Bold,Italic,Underline,Strikethrough,Highlighter', on: '0,4', rowsShown: 2, caption: 'Toggled buttons change shape as well as colour — not colour alone.', width: 360 }],
      ],
    }),
  },
  {
    id: 'inline-edit',
    name: 'Inline edit',
    category: 'controls',
    description: 'Click-to-edit text in place: a read state that hints editability, and an edit state with clear save / cancel.',
    useCases: ['editing', 'profile', 'settings', 'collaboration'],
    variations: variations('inline-edit', 'inline-edit', {
      web: [
        ['Title: hover → edit', 'Read state shows a 28px pencil on hover over a tinted hit area; edit state keeps the same font metrics so nothing jumps. ↵ saves, Esc cancels — say so in a 12px hint.', { kind: 'title', crumb: 'Fieldwork / Projects / Billing', value: 'Migrate billing to usage-based pricing', draft: 'Migrate billing to usage-based pricing (EU first', accent: WEB, shadow: 'md', width: 440 }],
        ['Property rows (Linear / Notion)', 'Each value is its own edit target: hover tints the 30px cell and reveals a pencil; editing swaps in an input with a focus ring without changing row height. Empty values read “Empty” in placeholder grey.', { kind: 'properties', keys: 'Status|Assignee|Priority|Estimate|Due date|Labels', values: 'In progress|Ana Ruiz|High|5 points|Nov 14, 2026|', icons: 'CircleDot,User,SignalHigh,Hash,CalendarDays,Tag', hover: 1, editing: 3, accent: LINEAR, shadow: 'sm', width: 380 }],
        ['AI rewrite in place', 'Trend: AI-native inline edit — the original is struck through while the suggestion streams in with a caret; quick tone chips refine it. Label output “AI-generated” and require Accept before saving.', { kind: 'ai', label: 'Product description', value: 'Our backpack is good for travel and has lots of pockets.', suggestion: 'A 28L carry-on backpack with a clamshell opening, laptop sleeve and 11 pockets that keep everything findable at security', action: 'Rewrite', chips: 'Shorter|More playful|Add specs', accent: '#7a5af8', shadow: 'lg', width: 420 }],
      ],
      ios: [
        ['Files rename', 'Files/Finder pattern: the name becomes an editable label under the thumbnail with the base name pre-selected and the extension left out of the selection, plus the system edit menu.', { kind: 'ios-rename', value: 'Lisbon itinerary v3', ext: '.pdf', siblings: 'Receipts|Lisbon itinerary v3.pdf|Boarding passes', meta: 'PDF Document · 412 KB', width: 360 }],
        ['Contact card edit rows', 'Contacts-style edit mode: Cancel/Done in the nav bar, labelled 44pt rows that become text fields, a clear button on the focused field and green “add” rows. Done is bold — it commits.', { kind: 'ios-fields', name: 'Priya Natarajan', keys: 'First name|Last name|Company|Job title', values: 'Priya|Natarajan|Northwind Labs|', focus: 2, width: 360 }],
        ['List title · Liquid Glass actions', 'Trend: iOS 26 Liquid Glass — Reminders-style title edited in place at 34pt bold, with floating glass capsules for cancel / options and a solid accent confirm. Controls hover above content instead of a toolbar.', { kind: 'ios-glass', draft: 'Weekend in Porto', meta: '6 reminders', items: 'Book Livraria Lello tickets|Reserve dinner at Cantinho|Pack rain jacket', accent: '#ff9500', width: 360 }],
      ],
      android: [
        ['Row → outlined field', 'Settings row turns into an M3 outlined text field in place, with close and a filled check icon button (40dp). Keep the row’s 72dp rhythm so the list doesn’t reflow.', { kind: 'm3-row', keys: 'Display name|Email|Phone', values: 'Jordan Rivera|jordan@fieldwork.app|+44 7700 900123', draft: 'Jordan R.', icons: 'User,Mail,Phone', editing: 0, support: 'Shown on shared trips and comments', width: 360 }],
        ['Document title in app bar', 'Docs/Keep pattern: the title in the top app bar becomes a filled field with an active indicator; a counter (24/60) warns before the limit. The check replaces the back arrow while editing.', { kind: 'm3-title', label: 'Title', draft: 'Offsite planning — March', max: 60, body: 'Venue shortlist: Lisbon, Valencia, Porto.|Budget per person £850 including flights. Confirm dates with ops by Friday.', width: 360 }],
        ['Expressive title edit', 'Trend: Material 3 Expressive — a 36sp emphasised headline edited inside a 20dp-radius field on a tonal primary-container, with a squarish tonal cancel and a full-pill 56dp Save. Shape contrast signals primary vs secondary.', { kind: 'm3-expressive', icon: 'Plane', label: 'Trip name', draft: 'Kyoto in autumn', meta: 'Nov 8 – 16 · 4 travellers', width: 360 }],
      ],
    }),
  },
  {
    id: 'fieldset',
    name: 'Form section',
    category: 'controls',
    description: 'Grouped related fields with a legend, description and optional footer — the backbone of settings and long forms.',
    useCases: ['settings', 'checkout', 'profile', 'signup'],
    variations: variations('fieldset', 'fieldset', {
      web: [
        ['Legend left, fields right (Stripe)', 'Stripe settings layout: 150px legend + description column, fields on the right, 20px section padding with hairline dividers. A live “statement preview” shows the effect of the field below it.', { kind: 'stripe', legend: 'Public details', description: 'Shown on receipts, invoices and customer bank statements.', labels: 'Business name|Support email|Statement descriptor', values: 'Fieldwork Supply Co.|help@fieldwork.co|FIELDWORK', hints: '||5–22 characters, letters and spaces', focus: 2, preview: 'FIELDWORK* ORDER 4821', accent: STRIPE, width: 480 }],
        ['Settings card with footer', 'Vercel-style card section: title + description, one focused input, and a #fafafa footer bar holding help text and the section’s own Save. Each card saves independently.', { kind: 'card', legend: 'Project domain', description: 'The primary domain visitors use to reach this deployment.', prefix: 'https://', values: 'app.northwind.dev', footer: 'Changes apply within 60 seconds.', accent: '#000000', shadow: 'sm', width: 440 }],
        ['Bento settings', 'Trend: bento grid — settings sections become tiles of different weights: a tall notifications fieldset, a theme picker and a dark security stat tile. 16px tile radius, 10px gutters.', { kind: 'bento', legend: 'Notifications', description: 'Choose what Orbit sends to your inbox.', toggles: 'Mentions|Weekly digest|Product updates|Billing alerts', on: '0,1,3', theme: 2, securityTitle: '2-step verification', securityValue: 'On · Passkey', accent: '#f97316', width: 440 }],
      ],
      ios: [
        ['Form sections with header & footer', 'SwiftUI Form/Section: 13pt uppercase header, 10pt-radius inset group, 44pt rows and a 13pt footer explaining consequences. Use the footer, not an alert, for guidance.', { kind: 'ios-form', title: 'Account', legend: 'Profile', description: 'Your name appears on shared lists and invitations.', labels: 'Name|Email|Phone', values: 'Alex Morgan|alex@hey.com|', hints: '||Optional', legend2: 'Notifications', toggles: 'Shared list activity|Due date reminders', on: '0,1', description2: 'Reminders arrive 15 minutes before the due time.', width: 360 }],
        ['New Event form', 'Calendar’s add sheet: sections group by meaning (what / when / extras). Date and time are compact pills; the edited value turns accent. Pop-up menus use the ↕ chevron.', { kind: 'ios-event', values: 'Design review|Oct 28, 2026|9:00 AM|10:00 AM', labels: 'Repeat|Travel Time|Alert', hints: 'Never|None|15 minutes before', description: 'Invitees will be notified when you add the event.', accent: '#ff3b30', width: 360 }],
        ['Form over aurora · Liquid Glass', 'Trend: iOS 26 Liquid Glass — sections become 22pt-radius frosted groups floating over a soft aurora gradient; toggles take the app accent. Keep text at full contrast inside the glass.', { kind: 'ios-glass', title: 'Focus', legend: 'Deep Work', description: 'Silences notifications except from the people below.', labels: 'Name|Allowed|Schedule', values: 'Deep Work|Maya, Leo|Weekdays 9–12', hints: '||', legend2: 'Options', toggles: 'Share Focus status|Dim Lock Screen', on: '0', description2: 'Apps can see you have notifications silenced.', accent: '#5856d6', width: 360 }],
      ],
      android: [
        ['Grouped outlined fields', 'M3 form group: 14sp primary-coloured section title, outlined fields at 16dp spacing, short fields paired two-up. One focused field shows the 2dp primary outline and floating label.', { kind: 'm3-grouped', legend: 'Shipping address', description: 'We’ll use this for deliveries and returns.', labels: 'Full name|Address line 1|City|Postcode', values: 'Sam Okafor|14 Wharf Road|London|N1 7GR', hints: '|Street and number||', focus: 1, halfFrom: 2, cta: 'Save address', width: 360 }],
        ['Settings sections', 'M3 settings list: primary-tinted 14sp headers, 72dp two-line items, a divider between sections and switches with check icons. One section per concern.', { kind: 'm3-settings', legend: 'Account', labels: 'Name|Email', values: 'Kai Tanaka|kai@lumen.app', legend2: 'Privacy', toggles: 'Show online status|Read receipts|Personalised ads', toggleHints: 'Contacts can see when you’re active|Let people know you’ve read messages|Uses your activity in Lumen', on: '0,1', width: 360 }],
        ['Segmented groups · Expressive', 'Trend: Material 3 Expressive / Android 16 settings — items in a group share one surface with 24dp outer and 4dp inner corners, 2dp gaps, tonal circular icons and a 32sp title.', { kind: 'm3-expressive', title: 'Connected devices', legend: 'Paired', legend2: 'Options', labels: 'Pixel Buds Pro|Galaxy Watch|Bluetooth|Nearby Share', values: 'Connected · 82% battery|Last seen 2h ago|On|Contacts only', hints: '||switch|', icons: 'Headphones,Watch,Bluetooth,Share2', split: 2, width: 360 }],
      ],
    }),
  },
  {
    id: 'validation-summary',
    name: 'Validation summary',
    category: 'controls',
    description: 'Shows what went wrong with a form submission — a summary linking to each field, inline field errors, and the success state.',
    useCases: ['signup', 'checkout', 'feedback', 'settings'],
    variations: variations('validation-summary', 'validation-summary', {
      web: [
        ['Error summary (GOV.UK)', 'GOV.UK Design System pattern: a 4px red-bordered summary at the top, focused on submit (role="alert"), whose links jump to each field. Fields repeat the message with a 5px left border.', { kind: 'govuk', title: 'There is a problem', errors: 'Enter your date of birth|Enter a National Insurance number in the correct format', labels: 'Date of birth|National Insurance number', values: '|QQ 12 34 56', fieldErrors: 'Enter your date of birth|Enter a National Insurance number in the correct format', width: 420 }],
        ['Inline errors + live rules', 'Validate on blur, not on keystroke: errors sit under the field with an icon (not colour alone), valid fields get a green tick, and password rules tick off live. Disable submit until the form can pass.', { kind: 'inline', title: 'Create your account', subtitle: 'Start your 14-day Pro trial.', labels: 'Work email|Password', values: 'jordan@fieldwork|••••••••', fieldErrors: 'Enter a full email address, like name@company.com|', ok: '', rules: 'At least 8 characters|One number|One symbol', met: '0,1', cta: 'Create account', accent: '#7a5af8', shadow: 'md', width: 400 }],
        ['AI pre-submit check', 'Trend: AI-native — an assistant reviews the form before submit, lists issues as numbered citations and offers one-tap fixes. Disclose that it is AI and never block submission on its opinion.', { kind: 'ai', title: 'Atlas found 2 things to check', errors: 'The postcode doesn’t match Manchester — did you mean M1 4BT?|VAT number is missing the GB prefix.', fixes: 'Use M1 4BT|Add “GB”', labels: 'Postcode|VAT number', values: 'M14 BT|123456789', fieldErrors: 'Postcode looks incorrect|', accent: '#7a5af8', shadow: 'lg', width: 420 }],
      ],
      ios: [
        ['Error banner + red footers', 'iOS form validation: a tinted banner summarises at the top, each section footer turns red with the specific fix, and an exclamation glyph sits in the row. Save stays enabled so people can retry.', { kind: 'ios-banner', title: 'New Account', bannerTitle: '2 fields need attention', errors: 'Email|Password', labels: 'Email|Password', values: 'alex@hey|', fieldErrors: 'Enter an email like name@example.com.|Use at least 8 characters.', width: 360 }],
        ['“Can’t Save” alert', 'When a sheet can’t be dismissed without fixing data, a 270pt alert lists what’s missing and offers Discard vs Review (bold, preferred). Keep bullet text to a few words.', { kind: 'ios-alert', title: 'Can’t Save Event', message: 'This event is missing details:', errors: 'A title|An end time after the start', secondary: 'Discard', primary: 'Review', width: 340 }],
        ['Saved · Liquid Glass toast', 'Trend: iOS 26 Liquid Glass — after a successful save, each row shows a green check and a floating glass capsule confirms (“Profile updated”), auto-dismissing in 3s. No modal needed for success.', { kind: 'ios-success', navTitle: 'Profile', title: 'Profile updated', message: 'Changes sync to all devices', labels: 'Name|Email|Phone', values: 'Alex Morgan|alex@hey.com|+1 415 555 0132', accent: IOS, width: 360 }],
      ],
      android: [
        ['Error container summary', 'M3 error summary card on error-container (#f9dedc / #410e0b) with underlined links to each field; fields switch to the 2dp error outline, trailing error icon and supporting text.', { kind: 'm3-summary', title: 'Payment details', bannerTitle: 'Fix 2 errors to continue', errors: 'Card number is incomplete|Expiry date is in the past', labels: 'Card number|Expiry date', values: '4242 4242 4242|04/24', fieldErrors: 'Card number is incomplete|Expiry date is in the past', cta: 'Pay £64.00', width: 360 }],
        ['Field supporting-text errors', 'M3 text field error state: label, outline and supporting text all turn error red; keep the hint text when valid so the layout doesn’t jump. Announce errors with a live region.', { kind: 'm3-fields', title: 'Create username', labels: 'Username|Display name', values: 'kai tanaka|Kai', fieldErrors: 'No spaces — try kai_tanaka|', hints: '|Shown on your profile', cta: 'Continue', width: 360 }],
        ['Success · Expressive shape', 'Trend: Material 3 Expressive — a 112dp “cookie” shape with a bold check, 32sp headline and a segmented summary list (20dp outer / 4dp inner corners) confirm success with personality.', { kind: 'm3-success', title: 'You’re all set', message: 'Your transfer is scheduled and we’ll notify you when it lands.', labels: 'To|Amount|Arrives', values: 'Sofia Marquez|€420.00|Tomorrow', cta: 'Done', width: 360 }],
      ],
    }),
  },
  {
    id: 'mentions-input',
    name: 'Mentions input',
    category: 'controls',
    description: 'A composer that suggests people, channels or agents after “@” or “#”, inserting them as atomic pills.',
    useCases: ['communication', 'collaboration', 'editing', 'notifications'],
    variations: variations('mentions-input', 'mentions-input', {
      web: [
        ['“@ma” people popover (Slack)', 'Slack pattern: typing “@ma” opens a listbox above the caret, matching prefix in bold, presence dots and role as secondary text. ↑↓ moves, Tab/↵ inserts, Esc closes — list them in a footer hint.', { kind: 'slack', before: 'Can you review the onboarding copy before Friday,', query: 'ma', people: PEOPLE, selected: 0, accent: SLACK, width: 420 }],
        ['Inserted mention + #channel pills', 'Mentions become atomic pills (delete removes the whole token) with tinted backgrounds; #channels use a different hue. Tell the author who will be notified before they post.', { kind: 'pills', before: 'Looping in', middle: 'for the spacing tokens — let’s move the thread to', after: 'so ops can follow.', channel: 'design-system', people: PEOPLE, thread: 'The new card padding feels tight on mobile — 12 vs 16?', accent: LINEAR, shadow: 'md', width: 420 }],
        ['@ menu with agents and files', 'Trend: AI-native — “@” mentions now address agents and files as well as people. Agents get a sparkle avatar and a capability hint, grouped above people; files sit last.', { kind: 'ai', before: 'Summarise churn reasons from last quarter and', query: 'ma', agents: 'Atlas Research / Reads docs & cites sources|Ledger / Queries finance data', people: 'Maya Chen / maya / Product design|Marcus Lee / marcus / iOS engineer', files: 'Q3 churn interviews.md|Marketing plan 2027.pdf', selected: -1, accent: '#7a5af8', width: 420 }],
      ],
      ios: [
        ['Suggestion strip above keyboard', 'Messages group chats: “@Pri” fills the QuickType bar with matching people (avatar + first name), so the composer stays uncovered. One tap inserts the mention as a blue token.', { kind: 'ios-bar', before: 'Who’s bringing the speaker?', query: 'Pri', people: 'Priya Natarajan / priya / |Prince Adeyemi / prince / |Priscilla Wong / prisc / ', thread: 'Picnic at Dolores Park Sat 2pm 🌞|I’ll grab drinks', accent: IOS, width: 360 }],
        ['Comment sheet suggestions', 'A comment sheet with a 52pt suggestion list floating above the composer; matched characters bold, handle + role in 13pt secondary. Selected row tinted, send button 36pt.', { kind: 'ios-list', title: 'Comments', before: 'Love this direction —', query: 'Ma', people: PEOPLE, selected: 0, accent: '#ff2d55', width: 360 }],
        ['Glass composer · Liquid Glass', 'Trend: iOS 26 Liquid Glass — the composer is a floating 48pt glass capsule and suggestions appear in a 22pt-radius glass card above it, letting the conversation show through.', { kind: 'ios-glass', before: 'Booking the cabin for', query: 'Le', people: 'Leo Park / leo / Climbing crew|Lena Fischer / lena / Roommate|Levi Turner / levi / Work', selected: 0, accent: '#30b0c7', width: 360 }],
      ],
      android: [
        ['Menu above composer', 'M3 menu (surface-container, 16dp radius, level-2 shadow) anchored above a 56dp pill composer; 56dp two-line items with avatars. Highlight the matching substring.', { kind: 'm3-menu', before: 'Can you check the build,', query: 'Ma', people: PEOPLE, selected: 0, width: 360 }],
        ['Input chips for mentions', 'Recipients and mentions as M3 input chips (32dp, 8dp radius, avatar + close); the #channel chip uses secondary-container. Remaining matches appear below the field.', { kind: 'm3-chips', title: 'Share update', query: 'Ma', inserted: 2, channel: 'android-release', people: 'Maya Chen / maya / Design|Marcus Lee / marcus / Eng|Malik Osei / malik / Data|Mariana Silva / mariana / PM', support: 'Mentioned people get a notification', width: 360 }],
        ['Suggestion chips · Expressive', 'Trend: Material 3 Expressive — suggestions become 40dp chips; the top match morphs from pill to 12dp square in primary. A 64dp, 32dp-radius composer gives the input emphasis.', { kind: 'm3-expressive', title: 'Thread · Launch day', before: 'Shipping at 10 — ping', query: 'Jo', people: 'Jonah Brooks / jonah / |Joanna Lim / joanna / |Jordan Rivera / jordan / ', selected: 0, thread: 'Release notes are final. Store listing goes live at 10:00 BST.', width: 360 }],
      ],
    }),
  },
  {
    id: 'rich-text',
    name: 'Rich text editor',
    category: 'controls',
    description: 'Formatted text editing with toolbars, slash commands, block handles and inline AI assistance.',
    useCases: ['editing', 'collaboration', 'communication', 'files'],
    variations: variations('rich-text', 'rich-text', {
      web: [
        ['Fixed toolbar editor', 'Grouped toolbar (block type · marks · lists · insert) with 28px buttons and hairline separators; active marks get a tinted fill. Autosave status in the footer replaces a Save button.', { kind: 'toolbar', on: 'Bold,List', heading: 'Launch checklist', paragraph: 'Everything we need before the Android 3.2 release goes to 100%. Owners update status by Thursday —', link: 'see the rollout doc', bullets: 'Crash-free sessions ≥ 99.5% for 48h|Store screenshots in 6 locales|Support macros for passkey sign-in', footer: '214 words', accent: '#2e90fa', shadow: 'md', width: 440 }],
        ['Slash menu + block handles (Notion)', 'Notion pattern: “/” opens a filtered command menu (46px rows with icon tile, hint and shortcut) and hovered blocks show + and ⋮⋮ handles in the left gutter for insert and drag.', { kind: 'slash', heading: 'Q1 planning', paragraph: 'Three bets for next quarter, ranked by confidence. Comment inline if you disagree.', query: 'hea', commands: 'Heading 1 / Big section heading / Heading1 / #|Heading 2 / Medium section heading / Heading2 / ##|Heading 3 / Small section heading / Heading3 / ###|Toggle heading / Hide content inside / ChevronRight / >#', selected: 0, shadow: 'md', width: 440 }],
        ['Ask AI bubble + streaming block', 'Trend: AI-native — selecting text shows a bubble menu led by “Ask AI”; the continuation streams into a marked block with a caret, and must be inserted explicitly (⌘↵) or discarded.', { kind: 'ai', heading: 'Why customers churn', selection: 'Most churn happens in week two.', paragraph: 'Teams that never invite a second member rarely see value.', stream: 'Prompting an invite during the first project — not at signup — lifted 30-day retention by 9 points in the March test, so we recommend', accent: '#7a5af8', shadow: 'lg', width: 440 }],
      ],
      ios: [
        ['Notes “Aa” format panel', 'Apple Notes: tapping Aa replaces the keyboard with a format panel — paragraph styles, B/I/U/S and list/indent groups, highlighted in Notes yellow. 40pt cells, 10pt radius.', { kind: 'ios-notes', date: 'October 27, 2026 at 9:14 AM', heading: 'Packing — Iceland', paragraph: 'Ring Road, 9 days. Layers over bulk.', link: '', bullets: 'Merino base layers|Waterproof shell|Microspikes', styles: 'Title|Heading|Subheading|Body|Mono', style: 3, on: '0', width: 360 }],
        ['Keyboard accessory · Liquid Glass', 'Trend: iOS 26 Liquid Glass — the formatting accessory is a floating glass capsule (Aa, checklist, table, attach, markup) with a separate sparkle for Writing Tools. 44×40pt targets.', { kind: 'ios-glass', heading: 'Studio notes', paragraph: 'Mix bus feels crowded around 300 Hz. Try cutting the pads before touching the vocal.', link: '', bullets: 'Bounce stems by Friday|Reference against “Paper Lanterns”', active: 0, accent: '#ff9f0a', width: 360 }],
        ['Selection edit menu → Format', 'The system edit menu exposes B/I/U directly next to Cut/Copy/Look Up; selection handles are 2pt accent bars. Don’t build a custom popover when UIEditMenuInteraction can do it.', { kind: 'ios-menu', heading: 'Trip journal', paragraph: 'Day 3 in Kyoto. Woke early for Fushimi Inari and had the gates almost to ourselves —', selection: 'best decision of the trip.', menu: 'Copy|Look Up', bullets: 'Arashiyama at 7am|Nishiki market lunch', accent: IOS, width: 360 }],
      ],
      android: [
        ['Bottom format sheet (Docs)', 'Google Docs pattern: the Aa button opens a bottom sheet with Text / Paragraph tabs; mark toggles are 48dp, the active one shape-shifts to a 12dp square in primary.', { kind: 'm3-docs', heading: 'Interview guide', paragraph: 'Goal: understand how small teams plan trips together.', link: '', bullets: 'Warm-up: last group trip|Where did planning happen?|What broke down?', width: 360 }],
        ['Floating toolbar · Expressive', 'Trend: Material 3 Expressive floating toolbar — a 60dp pill on secondary-container hovering over content, the active tool morphing to a 14dp squircle, paired with a 56dp FAB-style AI action.', { kind: 'm3-floating', heading: 'Release notes 3.2', paragraph: 'Passkeys arrive on Android, plus faster sync for large boards.', link: '', bullets: 'Sign in with a passkey|Boards with 5k cards load 2× faster|Fixed: widget dark mode', active: 1, width: 360 }],
        ['Note with formatting chips', 'Keep-style: formatting appears as a row of filter chips over the note colour (H1, H2, Normal, B, I, U); the active style shows a check. Chips scroll horizontally on narrow screens.', { kind: 'm3-keep', heading: 'Groceries', paragraph: 'For Saturday’s dinner — 6 people.', link: '', bullets: 'Saffron & arborio rice|Lemons ×4|Parmesan (good one)', chips: 'H1|H2|Normal|Bold|Italic', active: 2, width: 360 }],
      ],
    }),
  },
  {
    id: 'tag-input',
    name: 'Tag input',
    category: 'controls',
    description: 'Type to add tags as removable chips, with suggestions, create-new, colour coding and limits.',
    useCases: ['editing', 'filters', 'profile', 'files'],
    variations: variations('tag-input', 'tag-input', {
      web: [
        ['Type-to-add with suggestions', 'Tags render as 26px chips inside the field; typing filters a listbox with the match in bold and a “Create …” row last. ↵ adds the highlighted suggestion; Backspace on empty input removes the last tag.', { kind: 'suggest', label: 'Topics', tags: 'Onboarding|Activation', query: 'desi', suggestions: 'Design system|Design review|Design debt', selected: 0, accent: WEB, shadow: 'md', width: 400 }],
        ['Colour labels (Linear)', 'Linear labels: pill tags with an 8px colour dot so colour is reinforced by text. Suggestions preview their colour too; creating a label assigns the next palette colour.', { kind: 'color', label: 'Labels', tags: 'Bug|Performance|iOS', colors: '#eb5757,#f2994a,#5e6ad2,#4cb782,#bb87fc', query: 'and', suggestions: 'Android|Android TV', selected: 0, accent: LINEAR, shadow: 'md', width: 400 }],
        ['AI-suggested tags + limit', 'Trend: AI-native — suggested tags appear as dashed sparkle chips under the field (one tap to accept) while a 4/5 counter shows the limit. Suggestions never auto-apply.', { kind: 'ai', label: 'Keywords', tags: 'carry-on|28L|laptop sleeve|waterproof', max: 5, placeholder: 'Add keyword…', suggestions: 'travel backpack|clamshell', hint: 'Buyers search by these. Up to 5 keywords.', accent: '#7a5af8', shadow: 'md', width: 400 }],
      ],
      ios: [
        ['Recipient tokens (Mail)', 'Mail’s To: field: recipients become blue text tokens; a selected token inverts to filled. Suggestions show 36pt avatars with bold name match and address.', { kind: 'ios-tokens', title: 'New Message', label: 'To:', tags: 'Maya Chen|Leo Park', lastSelected: true, query: 'Sa', suggestions: 'Sam Okafor / sam@fieldwork.co|Sarah Lindqvist / sarah.l@icloud.com', accent: IOS, width: 360 }],
        ['Inline #tags (Notes)', 'Notes tags are typed inline (“#trav”) and autocomplete from the QuickType bar; the Tag Browser shows all tags as 32pt capsules below. Tag colour is the Notes accent.', { kind: 'ios-tags', title: 'Lisbon ideas', body: 'Ferry to Cacilhas for sunset, then dinner at Ponto Final.', tags: 'food', query: 'trav', suggestions: 'travel|travel-2026|trains', all: 'food|travel|recipes|work|reading', selected: 1, width: 360 }],
        ['Photo keywords · Liquid Glass', 'Trend: iOS 26 Liquid Glass — a frosted sheet over the photo holds keyword capsules with clear-circle remove buttons and translucent suggestion chips.', { kind: 'ios-glass', label: 'Keywords', tags: 'Sunset|Big Sur|Road trip', query: 'Hwy', suggestions: 'Highway 1|Coast|Golden hour', accent: '#ff9500', width: 360 }],
      ],
      android: [
        ['Input chips + suggestion menu', 'M3 input chips (32dp, 8dp radius, trailing ×) inside an outlined field; matching suggestions appear in a 16dp-radius menu with 48dp items.', { kind: 'm3-chips', label: 'Skills', tags: 'Figma|Prototyping', query: 'Us', suggestions: 'User research|Usability testing|UX writing', support: 'Press Enter to add', selected: 0, max: 0, width: 360 }],
        ['Max limit reached', 'At the cap, the field turns error red, the input disappears and remaining suggestions are disabled (38% opacity) with a supporting text explaining why. Removing a chip re-enables them.', { kind: 'm3-limit', label: 'Interests', tags: 'Hiking|Jazz|Ceramics|Film|Cycling', max: 5, query: '', suggestions: 'Running|Board games|Photography', support: 'You can pick up to 5 interests', width: 360 }],
        ['Tonal chips · Expressive', 'Trend: Material 3 Expressive — 44dp chips alternate full-pill and 14dp shapes across tonal palettes, a 56dp pill input with a filled add button, and a 28sp title.', { kind: 'm3-expressive', title: 'What are you into?', support: 'Pick a few — we’ll tune your feed.', tags: 'Synth-pop|Lo-fi|Afrobeats|Jazz', query: 'Ambi', suggestions: 'Ambient|Ambient techno|City pop', width: 360 }],
      ],
    }),
  },
  {
    id: 'card-input',
    name: 'Card input',
    category: 'controls',
    description: 'Payment card entry with brand detection, expiry, CVC and postal code, alongside express wallets.',
    useCases: ['checkout', 'settings', 'security', 'signup'],
    variations: variations('card-input', 'card-input', {
      web: [
        ['Stacked card element (Stripe)', 'Stripe Elements pattern: express wallets first, an “Or pay with card” divider, then one bordered element (number / expiry / CVC) with network badges that dim to the detected brand.', { kind: 'stripe', number: '4242 4242 4242', expiry: '', cvc: '', postal: '', brand: 'Visa', focus: 'number', country: 'United States', amount: '$129.00', accent: STRIPE, shadow: 'lg', width: 400 }],
        ['Single-line card field', 'Compact single-row input: once the number is valid it collapses to •••• 4242 and focus jumps to MM/YY. The expired date is flagged inline in red with a specific message.', { kind: 'inline', label: 'Card details', number: '5555 5555 5555 4444', expiry: '04/24', cvc: '', postal: '', brand: 'Mastercard', focus: 'cvc', errorField: 'expiry', error: 'Your card’s expiry date is in the past.', hint: '', trust: 'Encrypted and processed by Fieldwork Pay', accent: '#0e9384', shadow: 'md', width: 400 }],
        ['Live card preview · mesh gradient', 'Trend: aurora/mesh gradient + tactile depth — a live card preview fills in as you type above standard fields. Purely decorative: hide it from screen readers and keep the labelled inputs.', { kind: 'preview', issuer: 'Orbit', number: '4111 1111 1111 1111', expiry: '09/29', cvc: '', name: 'Jordan Rivera', brand: 'Visa', focus: 'cvc', accent: '#7c3aed', shadow: 'lg', width: 380 }],
      ],
      ios: [
        ['Apple Pay + card rows', 'Apple Pay first (50pt black button, HIG), then a grouped card section and a Scan Card row using the camera. Number keypad for digits; brand badge appears at the trailing edge.', { kind: 'ios-form', title: 'Checkout', number: '4242 4242 4242 4242', expiry: '12/28', cvc: '', postal: '', brand: 'Visa', focus: 'cvc', amount: '$86.40', accent: IOS, width: 360 }],
        ['Add card with preview', 'Wallet-style add flow: a card preview above labelled 44pt rows (Name, Number, Expiry, Security Code). The footer explains verification with the bank.', { kind: 'ios-add', issuer: 'Lumen Bank', number: '5412 7534 9012 3456', expiry: '08/30', cvc: '', name: 'Alex Morgan', brand: 'Mastercard', focus: 'cvc', footer: 'Your bank may send a code to verify this card.', cardBg: 'radial-gradient(120% 120% at 0% 0%, #0ea5e9 0%, transparent 55%), radial-gradient(100% 100% at 100% 100%, #22c55e 0%, transparent 55%), #0f172a', accent: IOS, width: 360 }],
        ['Checkout sheet · Liquid Glass', 'Trend: iOS 26 Liquid Glass — a frosted checkout sheet with capsule Apple Pay and Pay buttons, card fields in a 22pt glass group, and the error stated in the red footer.', { kind: 'ios-glass', title: 'Pay Nimbus', number: '4000 0000 0000 0002', expiry: '03/27', cvc: '123', postal: '94107', brand: 'Visa', focus: '', errorField: 'number', error: 'Your card was declined. Try another card.', amount: '$14.99', accent: '#5856d6', width: 360 }],
      ],
      android: [
        ['Google Pay + outlined fields', 'Google Pay button first, then M3 outlined fields: card number with a leading card icon and detected-brand badge, MM/YY + CVC paired, postcode last. Numeric keyboard throughout.', { kind: 'm3-form', number: '4242 4242 4242 4242', expiry: '11/28', cvc: '', postal: '', brand: 'Visa', focus: 'cvc', amount: '£42.00', width: 360 }],
        ['Error states', 'M3 error state on the specific field — error outline, trailing icon and a message that says how to fix it. The Pay button stays disabled (12% container, 38% label) until valid.', { kind: 'm3-error', title: 'Card details', number: '4242 4242 4242', expiry: '07/29', cvc: '12', postal: 'SW1A 1AA', brand: 'Visa', focus: '', errorField: 'number', error: 'Card number is incomplete', amount: '£42.00', width: 360 }],
        ['Tonal card · Expressive', 'Trend: Material 3 Expressive — a 28dp tonal card preview with soft mesh, and 60dp fully-round fields with leading icons; the focused field becomes white with a 2dp primary outline.', { kind: 'm3-expressive', title: 'Add a card', issuer: 'Pebble', number: '5555 5555 5555 4444', expiry: '02/31', cvc: '', name: 'Kai Tanaka', brand: 'Mastercard', focus: 'cvc', width: 360 }],
      ],
    }),
  },
  {
    id: 'keypad',
    name: 'Passcode keypad',
    category: 'controls',
    description: 'On-screen numeric keypads for passcodes, PINs and amounts — lock screens, POS terminals and kiosks.',
    useCases: ['security', 'login', 'checkout', 'devices'],
    variations: variations('keypad', 'keypad', {
      web: [
        ['POS amount keypad', 'Square-style register: oversized tabular amount, 56px keys in a 3×4 grid with a decimal key, and a full-width Charge button that restates the total.', { kind: 'pos', title: 'New sale', subtitle: 'Register 2', amount: '$48.50', note: 'Includes tax', pressed: '5', cta: 'Charge $48.50', accent: '#101828', shadow: 'lg', width: 340 }],
        ['Kiosk PIN entry (dark)', 'Self-service kiosk: dark UI for glare, 64px keys with tactile bottom edge, 6 PIN boxes with the active one outlined. A Clear key replaces long-press gestures on touchscreens.', { kind: 'kiosk', title: 'Enter your PIN', subtitle: 'Locker 14 · Fieldwork Lockers', length: 6, filled: 3, pressed: '7', note: 'Need help? Call 0800 123 456', accent: '#2ed3b7', width: 360 }],
        ['Transfer keypad · glassy dark', 'Trend: glassy dark mode over an aurora gradient — frosted 16px keys with a specular edge and one vivid accent for the Send button. Monochrome numerals keep it calm.', { kind: 'glass', title: 'Send to Sofia', to: 'Sofia Marquez', subtitle: 'Balance €2,140.18', amount: '€120', pressed: '2', cta: 'Send €120', accent: '#a3e635', width: 340 }],
      ],
      ios: [
        ['Lock screen · Liquid Glass', 'Trend: iOS 26 Liquid Glass — 78pt circular keys of frosted glass with letter sublabels over the wallpaper, 13pt passcode dots, Emergency / Delete at the bottom. The pressed key brightens.', { kind: 'ios-passcode', title: 'Enter Passcode', length: 6, filled: 2, pressed: '5', width: 360 }],
        ['Set Passcode + number pad', 'Settings → Face ID & Passcode: a light screen with dots and “Passcode Options”, using the system number pad (letters under digits, delete bottom-right). Never draw a custom pad here.', { kind: 'ios-setup', title: 'Enter a new passcode', subtitle: 'Passcode Options', length: 6, filled: 4, pressed: '8', width: 360 }],
        ['Incorrect passcode', 'After a wrong entry the dots fill red and the row shakes (shown offset); the message says what happened and, after repeated tries, how long to wait.', { kind: 'ios-error', title: 'Wrong Passcode', subtitle: 'Try again in 1 minute', length: 6, filled: 6, pressed: '', wallpaper: 'linear-gradient(170deg, #0f2027 0%, #203a43 50%, #2c5364 100%)', width: 360 }],
      ],
      android: [
        ['Lock screen PIN', 'Android lock screen: 72dp circular keys on dark surface, Enter key in primary, and a variable-length PIN shown as dots (the newest one morphs as it appears). Fingerprint hint below.', { kind: 'm3-pin', title: 'Enter PIN', filled: 4, pressed: '3', subtitle: 'Or use fingerprint', width: 360 }],
        ['Shape-morph keys · Expressive', 'Trend: Material 3 Expressive — white 72dp keys on a tonal surface; the pressed key morphs from circle to 20dp squircle in primary, and filled PIN dots rotate into diamonds.', { kind: 'm3-expressive', title: 'Enter app PIN', subtitle: 'Lumen Bank', length: 4, filled: 2, pressed: '6', width: 360 }],
        ['Send-money keypad', 'Payment apps: a 56sp amount with recipient avatar, 64dp pill keys on surface-container with a tonal backspace, and a full-width 56dp Pay button. Decimal key only where the currency uses it.', { kind: 'm3-amount', title: 'Paying Arjun', to: 'Arjun Mehta', subtitle: 'From HDFC ••4421', amount: '₹1,250', pressed: '5', cta: 'Pay ₹1,250', width: 360 }],
      ],
    }),
  },
  {
    id: 'emoji-picker',
    name: 'Emoji picker',
    category: 'controls',
    description: 'Find and insert emoji: categories, search, recents and skin tones — plus quick reaction bars on messages.',
    useCases: ['communication', 'collaboration', 'feedback', 'editing'],
    variations: variations('emoji-picker', 'emoji-picker', {
      web: [
        ['Full picker (Slack)', 'Search first, 9 category tabs, Frequently used row, 34px cells and a preview footer naming the hovered emoji and shortcode. Skin-tone preference sits next to search and applies everywhere.', { kind: 'full', recent: '👍 🎉 🙏 😂 🔥 ✅ 👀 ❤️ 🚀', emojis: '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 😉 😊 😇 🥰 😍 🤩 😘 😋 😛 😜 🤪 😝 🤗 🤭 🤫 🤔 🫡 🤐', categoryName: 'Smileys & people', selected: 14, previewName: 'Star-struck', previewCode: ':star-struck:', category: 1, tone: 0, accent: '#7a5af8', shadow: 'lg', width: 360 }],
        ['Reaction quick bar', 'Hovering a message reveals a 6-emoji quick bar plus “add reaction”; existing reactions show as 26px chips with counts, your own outlined in accent. One click toggles.', { kind: 'reactions', author: 'Leo Park', message: 'v2.4 is live on the App Store 🎉 Thanks everyone who stayed late for QA.', quick: '👍 ❤️ 😂 🎉 👀 🙏', selected: 3, reactions: '🎉 12|🚀 5|❤️ 3', accent: '#1264a3', width: 420 }],
        ['Skin-tone popover · glassy dark', 'Trend: glassy dark mode — a frosted dark picker over an aurora gradient; long-press opens a skin-tone popover with six variants of the emoji. Remember the chosen tone.', { kind: 'dark', recent: '👋 🙌 👏 💪 🤝 ✌️ 🫶 👍 🙏', emojis: '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌', categoryName: 'Hand gestures', selected: 3, category: 1, tone: 3, accent: '#a78bfa', width: 360 }],
      ],
      ios: [
        ['Emoji keyboard', 'The system emoji keyboard: Search Emoji field, Frequently Used first, 8-up grid of 30pt glyphs, category icons and ABC along the bottom. Use the system keyboard, not a custom grid.', { kind: 'ios-keyboard', recent: '😂 ❤️ 🥹 👍 🔥 🙏 😭 ✨', emojis: '😀 😃 😄 😁 😆 🥹 😅 😂 🤣 🥲 ☺️ 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋', category: 1, width: 360 }],
        ['Tapback · Liquid Glass', 'Trend: iOS 26 Liquid Glass — Messages tapback: a floating glass capsule of reactions (plus any-emoji) above the lifted bubble, with a glass action menu below and the chat blurred behind.', { kind: 'ios-tapback', message: 'Landed in Reykjavík! Northern lights forecast is a 6 tonight 🤞', quick: '❤️ 👍 👎 😂 ‼️ ❓', selected: 0, accent: IOS, width: 340 }],
        ['Skin-tone callout', 'Long-pressing a people emoji on the keyboard shows a white callout with all six skin tones; the last choice becomes the default for that emoji.', { kind: 'ios-skin', emojis: '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 🫵 👍 👎 ✊', categoryName: 'Smileys & People', selected: 0, tone: 2, category: 1, accent: IOS, width: 360 }],
      ],
      android: [
        ['Gboard emoji panel', 'Gboard pattern: a pill search field, recents merged into the grid, 8-up 28sp glyphs and category tabs with a secondary-container pill marking the current category.', { kind: 'm3-panel', recent: '😂 ❤️ 👍 🙏 😭 🥰 🔥 ✨', emojis: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦅 🦉 🐺 🐗 🐴', categoryName: 'Animals & nature', category: 2, width: 360 }],
        ['Message reactions bar', 'Google Messages: long-press shows a 54dp reaction bar on surface-container-highest; the chosen reaction morphs to a 14dp squircle in primary-container. Counts sit as chips under the bubble.', { kind: 'm3-reactions', message: 'Dinner at 8? I booked the Thai place on Elm.', quick: '😍 😂 😮 😢 😠 👍', selected: 5, reactions: '👍 2|😍 1', width: 360 }],
        ['Bottom sheet picker · Expressive', 'Trend: Material 3 Expressive — a 28dp sheet with a 56dp pill search, category tabs where the active one widens into a 16dp squircle in primary, and a white recents strip.', { kind: 'm3-expressive', title: 'Add a reaction', recent: '🔥 🎉 👏 💯 🙌 😎 🤯', emojis: '🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🥑 🥦 🌶️ 🌽 🥕 🧄 🥐 🥯 🍞 🧀', category: 3, selected: 4, width: 360 }],
      ],
    }),
  },
];
