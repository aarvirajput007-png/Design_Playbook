/**
 * Batch 10 — overlays (renderers in src/renderers/b10.tsx, code in codegen-b10.ts). Every overlay is drawn
 * over the screen it belongs to. Brands, people and domains are fictional.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

const PEOPLE_DOC = 'Maya Chen::maya@northwind.app::Owner|Leo Park::leo@northwind.app::Can edit|Iris Nakamura::iris@northwind.app::Can comment';
const SHARE_CONTACTS = 'Ana Duarte::MessageCircle::#34c759|Leo Park::Mail::#007aff|Iris Nakamura::Send::#5ac8fa|Rafael Ortiz::MessageCircle::#34c759|Maya Chen::Mail::#007aff';
const IOS_APPS = 'Messages::MessageCircle::#34c759|Mail::Mail::#007aff|Notes::NotebookPen::#ffcc00|Reminders::ListChecks::#ff9500|Freeform::PenTool::#5ac8fa';
const M3_APPS = 'Messages::MessageSquare::#1a73e8|Email::Mail::#d93025|Drive::HardDrive::#188038|Notes::StickyNote::#f9ab00|Chat::MessagesSquare::#00897b|Nearby::Radar::#6750a4|Print::Printer::#5f6368|More::Ellipsis::#79747e';

export const SEED_B10: LibraryItem[] = [
  /* ---------------------------------------------------------------- 1 */
  {
    id: 'popover',
    name: 'Popover',
    category: 'overlays',
    description: 'A non-modal panel anchored to the control that opened it, with an arrow pointing back at it. Used for quick filters, sharing and inline edits that shouldn’t take people off the page.',
    useCases: ['filters', 'share', 'editing', 'onboarding', 'settings'],
    variations: variations('popover', 'popover', {
      web: [
        ['Date range filter', 'Presets on the left (fastest path), a single-month calendar on the right, and an explicit Apply so the chart doesn’t re-query on every click. The anchor keeps a 3px focus ring while open (Stripe/Linear pattern).', { kind: 'web-date', items: 'Today|Last 7 days|Month to date|Last 30 days|Last quarter|Custom range', selected: 'Month to date', month: 'October 2026', offset: 3, days: 31, rangeStart: 1, rangeEnd: 27, summary: 'Oct 1 – Oct 27, 2026', accent: WEB, width: 470 }],
        ['Share settings', 'A 340px popover from the Share button instead of a modal: invite field, people with roles, general access and Copy link. Esc and click-outside close it; the arrow sits under the button centre.', { kind: 'web-share', doc: 'Q4 launch brief', people: PEOPLE_DOC, access: 'Anyone at Northwind', accent: '#0f766e', width: 470 }],
        ['Quick edit (glassy dark)', 'Trend: glassy dark mode. A Linear-style status picker on rgba(30,30,34,0.63) with blur(20px) over an aurora tint; type to filter, numbers 1–6 pick directly, and the current value is checked.', { kind: 'web-quick-edit', placeholder: 'Change status…', items: 'Backlog::1|Todo::2|In progress::3|In review::4|Done::5|Canceled::6', selected: 'In progress', accent: '#5e6ad2', width: 470 }],
      ],
      ios: [
        ['iPad popover menu', 'On iPad, a toolbar button opens a 250pt popover with a 16pt arrow instead of a sheet (HIG: popovers are for iPad and Mac). 44pt rows, a checkmark for the current sort, and a view-mode row below a grouped gap.', { kind: 'ios-ipad', title: 'Sort by', items: 'Name::Type|Date Modified::Calendar|Size::HardDrive|Kind::Shapes|Tags::Tag', selected: 'Date Modified', screen: 'Kiln Studio', accent: IOS, width: 380 }],
        ['Liquid Glass menu', 'Trend: iOS 26 Liquid Glass. The menu grows out of the floating capsule control: a 26pt-radius glass panel (white 60%, blur 20 + saturate 180%) with icons trailing and a red destructive row at the end.', { kind: 'ios-glass', items: 'Select::CircleCheck|Add to Album::SquarePlus|Show in Map::Map|-::|Adjust Date & Time::Calendar|Hide::EyeOff|Delete::Trash2::danger', screen: 'Seceda ridge at dusk', meta: 'Dolomites · 14 Sep 2026', accent: IOS, height: 560 }],
        ['TipKit popover', 'A TipKit-style popover tip pointing at the toolbar control it explains: 30pt symbol, 17pt semibold title, one-line message and a single action. Show it once and invalidate the tip after first use.', { kind: 'ios-tip', title: 'Turn lines into a checklist', body: 'Select a few lines and tap here to add a checkbox to each one.', action: 'Try it', icon: 'ListChecks', screen: 'Groceries', accent: '#e6a100', height: 560 }],
      ],
      android: [
        ['Overflow menu', 'An M3 menu from the top app bar overflow: surface-container fill, 48dp rows, leading icons, keyboard shortcuts on the right and a divider before the settings items.', { kind: 'm3-menu', screen: 'Inbox', items: 'Mark all as read::MailOpen::Ctrl+Shift+I|Select all::CheckSquare::Ctrl+A|Snooze::Clock|-::|Labels::Tag::>|Settings::Settings|Help & feedback::CircleHelp', selected: '', accent: M3, height: 560 }],
        ['Expressive grouped menu', 'Trend: M3 Expressive. Groups are separate surfaces with a 2dp gap and 20dp outer corners; the selected item becomes a fully round tertiary-container pill with a check, which reads faster than a radio.', { kind: 'm3-expressive', screen: 'Inbox', items: 'Newest first::ArrowDown|Oldest first::ArrowUp|Unread first::Mail|-::|Sender A–Z::ArrowDownAZ|Largest attachments::Paperclip', selected: 'Unread first', accent: M3, height: 560 }],
        ['Rich tooltip', 'An M3 rich tooltip anchored to an info button: 12dp corners, surface-container, a subhead, two lines of supporting text and text actions. Persistent until dismissed, unlike a plain tooltip.', { kind: 'm3-tooltip', title: 'What Data Saver does', body: 'Apps in the background can’t use mobile data, and images load at lower quality until you’re back on Wi-Fi.', actions: 'Learn more|Got it', accent: M3, height: 520 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 2 */
  {
    id: 'context-menu',
    name: 'Context menu',
    category: 'overlays',
    description: 'Secondary actions for the thing under the pointer or finger: right-click on desktop, long-press with a lifted preview on iOS, long-press on Android.',
    useCases: ['files', 'editing', 'destructive', 'communication', 'media'],
    variations: variations('context-menu', 'context-menu', {
      web: [
        ['File right-click', 'Desktop pattern: 32px rows, icons in a fixed 16px column, shortcuts right-aligned in a muted tone, a submenu chevron and Delete last in red below a divider. The submenu opens on hover with a short delay so diagonal moves don’t close it.', { kind: 'web-files', items: 'Open::ExternalLink::⏎|Open in new tab::SquareArrowOutUpRight::⌘⏎|-::|Rename::PenLine::F2|Duplicate::Copy::⌘D|Move to…::FolderInput::::sub|Copy link::Link::⌘L|-::|Delete::Trash2::⌫::danger', submenu: 'Design reviews::Folder::::check|Research::Folder|Archive 2025::Archive|New folder…::FolderPlus', highlight: 'Move to…', accent: WEB, width: 470 }],
        ['Canvas menu (dark)', 'A design-tool canvas menu: dense 32px rows on #2c2d33, the hovered row fills with the accent, and every action shows its shortcut so people learn it (Figma pattern).', { kind: 'web-canvas', items: 'Copy::Copy::⌘C|Paste here::ClipboardPaste::⌘V|Copy as code::Code::⇧⌘C|-::|Bring to front::BringToFront::]|Send to back::SendToBack::[|-::|Group selection::Group::⌘G|Create component::Component::⌥⌘K|Hide::EyeOff::⇧⌘H|-::|Delete::Trash2::⌫::danger', highlight: 'Create component', accent: '#0d99ff', width: 470 }],
        ['Text selection + AI', 'AI-native trend: AI rewrites sit in their own labelled group at the top with a violet sparkle, kept apart from Cut/Copy/Paste so the familiar edits don’t move.', { kind: 'web-ai', items: 'Ask AI::::::head|Improve writing::Sparkles::⌘J::ai|Make shorter::Sparkles::::ai|Translate to…::Languages::::sub|-::|Cut::Scissors::⌘X|Copy::Copy::⌘C|Paste::ClipboardPaste::⌘V|-::|Comment::MessageSquarePlus::⌘⌥M', highlight: 'Make shorter', accent: '#7c3aed', width: 470, height: 510 }],
      ],
      ios: [
        ['Long-press photo preview', 'UIContextMenu with a lifted preview: the background blurs, the preview scales up with a shadow and the menu sits below it. 44pt rows, SF Symbols trailing, destructive actions in red at the bottom.', { kind: 'ios-preview', items: 'Copy::Copy|Share::Share|Favorite::Heart|-::|Duplicate::CopyPlus|Hide::EyeOff|Add to Album::SquarePlus::::sub|-::|Delete::Trash2::::danger', height: 680 }],
        ['Message tapbacks (Liquid Glass)', 'Trend: iOS 26 Liquid Glass. Long-pressing a bubble lifts it with a glass reaction capsule above and a 22pt-radius glass menu below; the conversation blurs behind.', { kind: 'ios-message', reactions: '❤️|👍|👎|😂|‼️|❓', preview: 'Bringing the new rope 🧗', items: 'Reply::Reply|Copy::Copy|Translate::Languages|Pin::Pin|More…::Ellipsis|-::|Unsend::Undo2::::danger', height: 640 }],
        ['Compact action row', 'Files-style menu where the three most used actions sit as a horizontal icon row on top (Copy, Share, Delete) and the rest are rows below, cutting one scroll on long menus.', { kind: 'ios-compact', preview: 'Lease agreement.pdf', items: 'Copy::Copy|Share::Share|Delete::Trash2::::danger|Rename::PenLine|Move::Folder|Tags::Tag::::sub|Compress::Archive|Get Info::Info', height: 600 }],
      ],
      android: [
        ['Long-press list menu', 'M3 menu anchored to the long-pressed row, which keeps a secondary-container highlight. 48dp rows with leading icons and a divider before the destructive Delete.', { kind: 'm3-longpress', items: 'Reply::Reply|Forward::Forward|Mark as unread::Mail|Snooze::Clock|Move to::FolderInput::::sub|-::|Delete::Trash2::::danger', highlight: '', accent: M3, height: 600 }],
        ['Text selection toolbar', 'Android floating text toolbar: a 48dp pill on surface-container with Cut/Copy/Paste and an AI “Summarize” action shown as a tonal chip. The overflow ⋮ holds Select all and Share.', { kind: 'm3-text', items: 'Cut::::|Copy::::|Paste::::|Summarize::Sparkles::::ai', accent: M3, height: 480 }],
        ['Expressive photo menu', 'Trend: M3 Expressive. The pressed tile morphs from 4dp to 28dp corners and shrinks to 86%, and the menu uses 20dp corners, 14dp item pills and a thick gap divider.', { kind: 'm3-expressive', items: 'Share::Share2|Add to album::SquarePlus|Favourite::Heart|Edit::SlidersHorizontal|-::|Move to trash::Trash2::::danger', highlight: 'Share', accent: M3, height: 600 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 3 */
  {
    id: 'hover-card',
    name: 'Hover card',
    category: 'overlays',
    description: 'A rich preview of a person or link shown on hover (or long-press on touch), so people can check who or what it is without leaving the page.',
    useCases: ['profile', 'collaboration', 'communication', 'share'],
    variations: variations('hover-card', 'hover-card', {
      web: [
        ['Profile on @mention', 'GitHub-style: opens after a ~500ms hover delay and stays while the pointer moves into it. 56px avatar, name and handle, bio, org/location rows and follower counts, with Follow as a quiet secondary button.', { kind: 'web-profile', name: 'Maya Chen', handle: 'mayachen', bio: 'Payments infra at Northwind. Previously retries, queues and other things that fail at 3am.', meta: 'Building2::Northwind|MapPin::Lisbon, Portugal|Clock::14:32 local time', stats: 'followers::1.2k|following::184', cta: 'Follow', accent: '#1f883d', width: 470 }],
        ['Social card (glassy dark)', 'Trend: glassy dark mode on an aurora backdrop. An 18px-radius glass card with a white pill Follow as the only high-contrast element, a verified badge and “Followed by” social proof.', { kind: 'web-social', name: 'Noor Haddad', handle: 'noorbuilds', verified: true, bio: 'Indie maker. 30 tiny apps in 30 days. Writing about calm software.', stats: 'Following::312|Followers::48.9k', followedBy: 'Followed by Leo, Iris and 12 others', cta: 'Follow', accent: '#1d9bf0', width: 460 }],
        ['Link preview + AI summary', 'AI-native trend: the link card adds a two-line AI summary in a violet callout with a “may contain mistakes” disclosure under the usual image, site and title.', { kind: 'web-link', domain: 'meterline.io/blog/usage-pricing-2026', site: 'meterline.io', title: 'The state of usage-based pricing, 2026', bio: '61% of SaaS companies now meter at least one feature. Hybrid seat + usage plans grew fastest, with churn 18% lower than pure usage.', accent: '#0f766e', width: 470 }],
      ],
      ios: [
        ['Contact peek (long-press)', 'Touch has no hover, so the iOS pattern is a long-press preview: the chat blurs, a contact card lifts with quick actions (message, call, video, mail), and a short menu sits below.', { kind: 'ios-peek', name: 'Maya Chen', bio: 'Product design · Northwind', items: 'Send Message::MessageCircle|Mention::AtSign|Copy Username::Copy', accent: IOS, height: 640 }],
        ['iPad pointer card (Liquid Glass)', 'Trend: iOS 26 Liquid Glass. With a trackpad, iPadOS shows a hover card next to the pointer: a 26pt glass panel with 52pt avatar, details and capsule actions.', { kind: 'ios-pointer', name: 'Maya Chen', handle: 'maya', bio: 'Leads the checkout redesign. Ask her about pricing pages.', meta: 'MapPin::Lisbon · 14:32|Calendar::Free until 16:00', cta: 'Message', accent: IOS, width: 380 }],
        ['Link preview (long-press)', 'Long-pressing a link in Messages shows a rich preview: 150pt image, title and domain, with Open, Copy Link and Share below.', { kind: 'ios-link', domain: 'wayfare.travel', title: 'Azores in autumn: 4 nights from €389', items: 'Open Link::Compass|Add to Reading List::Glasses|Copy Link::Link|Share…::Share', accent: IOS, height: 640 }],
      ],
      android: [
        ['Long-press profile card', 'On a phone the hover card becomes a long-press card: a 28dp container on a 32% scrim with a 56dp avatar, counts, a filled Follow and a tonal message button.', { kind: 'm3-peek', name: 'Iris Nakamura', handle: 'irisn', bio: 'Research lead. Runs the Thursday usability sessions. DMs open.', stats: 'Posts::214|Followers::3.4k|Following::402', cta: 'Follow', accent: M3, height: 600 }],
        ['Pointer hover (tablet)', 'With a mouse on a tablet or ChromeOS, M3 shows a 12dp-radius card near the pointer, with no scrim, so it doesn’t block the list.', { kind: 'm3-pointer', name: 'Iris Nakamura', handle: 'irisn', bio: 'Research lead. Runs the Thursday usability sessions.', stats: 'Posts::214|Followers::3.4k', cta: 'Follow', accent: M3, height: 460 }],
        ['Expressive profile', 'Trend: M3 Expressive. A 12-point “cookie” avatar on a primary-container gradient, a 28sp name, tonal stat tiles and a 56dp fully round Follow next to a 16dp-corner square, contrasting the two shapes.', { kind: 'm3-expressive', name: 'Rafael Ortiz', handle: 'rafa.o', bio: 'Brand designer in Mexico City. Type nerd.', stats: 'Posts::88|Followers::12k|Following::310', cta: 'Follow', accent: M3, height: 640 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 4 */
  {
    id: 'inspector',
    name: 'Inspector panel',
    category: 'overlays',
    description: 'A side or sheet panel that shows and edits the properties of the current selection: position, size, layout, fills, and metadata.',
    useCases: ['editing', 'settings', 'admin', 'collaboration'],
    variations: variations('inspector', 'inspector', {
      web: [
        ['Design properties', 'Figma-style 250px panel: sections with a + to add, 28px numeric fields with X/Y/W/H labels inside the box, a segmented auto-layout direction and colour rows (swatch, hex, opacity, visibility).', { kind: 'web-design', title: 'Card / Savings', tabs: 'Design|Prototype|Inspect', fields: 'Frame::X::24::num|Frame::Y::70::num|Frame::W::150::num|Frame::H::168::num|Frame::R::16::num::Square|Frame::°::0::num::RotateCw|Auto layout::Direction::1::seg::ArrowRight,ArrowDown,WrapText|Auto layout::Gap::8::num::Rows3|Auto layout::Pad::14::num::Square|Fill::Fill::#FFFFFF::color::100%|Stroke::Stroke::#E4E7EC::color::100%|Effects::Effect::Drop shadow::select', accent: '#0d99ff', width: 480, height: 540 }],
        ['Dark glass panel', 'Trend: glassy dark mode. A Framer-like inspector as frosted glass over a dark canvas: 12px section titles, an opacity slider with a numeric twin, and toggles for clip and lock.', { kind: 'web-dark', title: 'Card / Savings', tabs: 'Style|Effects|Code', fields: 'Layout::W::150::num|Layout::H::Fit::num|Layout::Position::Relative::select|Style::Fill::#6366F1::color::100%|Style::Opacity::86::slider::%|Style::Radius::16::num::Square|Style::Blur::0::num::Droplet|Behaviour::Clip content::on::toggle|Behaviour::Lock::off::toggle', accent: '#8b5cf6', width: 480, height: 470 }],
        ['Issue properties + AI', 'AI-native trend: a Linear-style properties rail with fields as 34px rows; AI-suggested values carry a violet tint and sparkle, and are only applied after Apply in the suggestion card.', { kind: 'web-issue', title: 'Billing webhooks retry with jitter', aiNote: 'Similar to ORB-377. Set Priority to High and add the “payments” label?', fields: '::Status::In progress::status::CircleDot|::Priority::High::text::ai|::Assignee::Maya Chen::person|::Labels::payments, backend::text::ai|::Cycle::Cycle 42::text::RefreshCw|::Project::Reliability Q4::text::Box|::Due::Nov 2::text::Calendar', accent: '#5e6ad2', width: 480, height: 470 }],
      ],
      ios: [
        ['iPad format sidebar', 'Keynote/Freeform-style: a floating 200pt panel on the right with a Style/Text/Arrange segmented control, colour swatches, steppers and a slider, so the canvas stays fully visible.', { kind: 'ios-ipad', title: 'Card / Savings', tabs: 'Style|Text|Arrange', fields: '::Fill::#007AFF::color::#007AFF,#34C759,#FF9500,#FF2D55,#1C1C1E|::Opacity::86::slider::%|::Radius::16::num|::Shadow::on::toggle|::Border::None::select', accent: IOS, width: 380, height: 500 }],
        ['Format sheet (medium detent)', 'On iPhone the inspector is a sheet at the medium detent so the selection stays visible above. Close button top-right (30pt), segmented style, swatches and a stepper.', { kind: 'ios-sheet', title: 'Card / Savings', sheetTitle: 'Format', fields: '::Style::0::seg::Fill,Outline,Glass|::Colour::#5856D6::color::#5856D6,#007AFF,#34C759,#FF9500,#FF3B30|::Corner radius::16::num|::Opacity::86::slider::%', accent: IOS, height: 680 }],
        ['Liquid Glass adjust panel', 'Trend: iOS 26 Liquid Glass. A floating 32pt-radius glass inspector over a photo, so colour edits stay visible through the panel itself.', { kind: 'ios-glass', sheetTitle: 'Adjust', fields: '::Mode::1::seg::Auto,Light,Colour,B&W|::Exposure::62::slider:: |::Warmth::40::slider:: |::Vignette::25::slider:: |::Live::on::toggle', accent: '#ff9f0a', height: 680 }],
      ],
      android: [
        ['Side sheet (tablet)', 'M3 standard side sheet: 16dp leading corners on surface-container-low, a title with close, and sections labelled in primary. It sits beside the canvas instead of covering it.', { kind: 'm3-side', title: 'Card / Savings', sheetTitle: 'Properties', fields: 'Size::Width::150::num|Size::Height::168::num|Appearance::Fill::#6750A4::color::#6750A4,#7D5260,#386A20,#B3261E|Appearance::Elevation::Level 1::select|Behaviour::Clip::on::toggle', accent: M3, width: 380, height: 520 }],
        ['Modal bottom sheet', 'A phone inspector as an M3 modal bottom sheet (28dp top corners, drag handle, 32% scrim) with a connected button group, swatches and switches, and Reset/Apply at the bottom.', { kind: 'm3-sheet', title: 'Card / Savings', sheetTitle: 'Edit style', fields: '::Style::0::seg::Filled,Tonal,Outlined|::Colour::#6750A4::color::#6750A4,#7D5260,#386A20,#006A6A|::Corner radius::16::num|::Show shadow::on::toggle', accent: M3, height: 680 }],
        ['Expressive sheet', 'Trend: M3 Expressive. An inset 36dp-radius floating sheet, a 28sp title, thick 16dp slider tracks with a bar handle and 56dp buttons that contrast pill vs 16dp square shapes.', { kind: 'm3-expressive', title: 'Card / Savings', sheetTitle: 'Edit style', fields: '::Shape::2::seg::Square,Soft,Round|::Colour::#7D5260::color::#6750A4,#7D5260,#386A20,#006A6A|::Corner radius::64::slider::%|::Shadow::on::toggle', accent: M3, height: 680 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 5 */
  {
    id: 'modal-wizard',
    name: 'Modal wizard',
    category: 'overlays',
    description: 'A multi-step dialog that splits a long setup into short steps with visible progress and Back/Next, such as creating a project or connecting an account.',
    useCases: ['onboarding', 'signup', 'settings', 'admin', 'collaboration'],
    variations: variations('modal-wizard', 'modal-wizard', {
      web: [
        ['Create project (stepper)', 'A horizontal stepper (done = filled check, current = ringed number) above selectable template cards, with “Step 2 of 3” and Back/Next in a fixed footer. Keep it to 3–5 steps; past that use a full page.', { kind: 'web-stepper', title: 'Create project', steps: 'Details|Template|Invite', current: 1, heading: 'Pick a starting template', body: 'You can change views and fields later.', options: 'Kanban::Columns by status, WIP limits::Columns3|Roadmap::Quarters with milestones::GanttChart|Bug tracker::Severity, SLA timers::Bug|Blank::Start from scratch::Square', selected: 'Roadmap', cta: 'Next', accent: WEB, width: 480, height: 500 }],
        ['Vertical step rail', 'Stripe-style left rail lists every step with status, so long setups show what’s left. The first empty field gets focus with a 3px ring; the footer stays fixed.', { kind: 'web-rail', title: 'Connect bank', steps: 'Business|Bank account|Verify|Payouts', current: 1, heading: 'Where should payouts go?', body: 'We’ll send two micro-deposits to verify it.', fields: 'Account holder::Kiln Studio Lda.|IBAN::PT50 0002 0123 1234 5678 9015 4|Bank::::Fills in from IBAN', cta: 'Continue', accent: '#635bff', width: 480, height: 470 }],
        ['AI-assisted setup', 'AI-native trend on an aurora mesh: the person describes the project in one line and the step returns a generated bento of milestones, with a streaming caret on the last tile. Steps collapse to a slim segmented bar.', { kind: 'web-ai', title: 'New project with AI', steps: 'Describe|Review plan|Invite', current: 1, heading: 'Here’s a 6-week plan', body: 'Edit anything before we create it.', prompt: 'A 6-week launch for our budgeting app’s family plan', options: 'Weeks 1–2 · Research::5 parent interviews, pricing survey, competitor teardown::Search|Weeks 3–4 · Build::Shared budgets, kid allowances::Hammer|Weeks 5–6 · Launch::Waitlist email, in-app banner, press kit::Rocket', cta: 'Create project', accent: '#7c3aed', width: 480, height: 470 }],
      ],
      ios: [
        ['Sheet with progress', 'A page sheet with Back/Cancel in the nav bar, a segmented progress bar, a 28pt title and a grouped form; the 52pt Continue button sits above the home indicator (HIG: one primary action per step).', { kind: 'ios-sheet', title: 'New Trip', steps: 'Where|When|Who', current: 0, heading: 'Where are you going?', body: 'We’ll pull in flights and stays from your inbox.', fields: 'Destination::Lisbon, Portugal|Arriving::Fri 31 Oct|Leaving::::Add date', cta: 'Continue', accent: IOS, height: 700 }],
        ['Liquid Glass wizard', 'Trend: iOS 26 Liquid Glass. The floating 34pt-radius glass sheet shows the gradient through it, with capsule back/close controls and a 26pt-radius CTA.', { kind: 'ios-glass', title: 'Set up Focus', steps: 'Mode|People|Apps|Schedule', current: 1, heading: 'Who can reach you?', body: 'Everyone else is silenced while Deep Work is on.', options: 'Favourites only::Maya, Leo and 4 others::Star|Selected people::Choose who::Users|No one::Total silence::BellOff', selected: 'Favourites only', cta: 'Next', accent: '#5856d6', height: 700 }],
        ['Choice list step', 'One question per step with full-width selectable rows (icon, title, hint, radio). Skip in the top-right makes optional steps explicit instead of hiding them.', { kind: 'ios-list', title: 'Personalise', steps: 'Goal|Level|Schedule|Reminders', current: 1, heading: 'How often do you run now?', options: 'Just starting::0–1 runs a week::Footprints|Getting regular::2–3 runs a week::Activity|Training for a race::4+ runs a week::Trophy', selected: 'Getting regular', cta: 'Continue', accent: '#ff9500', height: 700 }],
      ],
      android: [
        ['Full-screen dialog', 'M3 full-screen dialog for a long form: close (X) on the left, the confirm action as a text button on the right, a linear progress bar and outlined text fields.', { kind: 'm3-fullscreen', title: 'New event', steps: 'Basics|Tickets|Publish', current: 0, heading: 'Event basics', body: 'Shown on the public event page.', fields: 'Event name::Lisbon Design Meetup #14|Venue::Casa Tejo, Cais do Sodré|Date & time::::Pick a date', cta: 'Next', accent: M3, height: 700 }],
        ['Stepped basic dialog', 'For 2–3 short choices an M3 basic dialog is enough: an elongated active dot shows the step, radio rows take the decision and text buttons go Back/Next.', { kind: 'm3-dialog', steps: 'Room|Device|Name', current: 1, heading: 'What are you adding?', body: 'Step 2 of 3 · Living room', options: 'Light::Bulbs, strips and lamps|Plug::Smart plugs and switches|Sensor::Motion, door and climate', selected: 'Light', cta: 'Next', accent: M3, height: 640 }],
        ['Expressive wavy progress', 'Trend: M3 Expressive. A wavy progress indicator, a 36sp headline, selectable cards whose icon morphs from circle to 14dp square when chosen, and a 56dp full-width pill.', { kind: 'm3-expressive', steps: 'Goal|Diet|Allergies|Plan', current: 1, heading: 'How do you like to eat?', options: 'Flexitarian::Mostly plants, some meat::Salad|Vegetarian::No meat or fish::Carrot|Vegan::Fully plant-based::Leaf', selected: 'Vegetarian', cta: 'Next', accent: '#386a20', height: 700 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 6 */
  {
    id: 'cookie-consent',
    name: 'Cookie consent',
    category: 'overlays',
    description: 'A GDPR/ePrivacy consent request with equal-weight Accept and Reject, plus per-purpose preferences where strictly necessary storage is locked on.',
    useCases: ['security', 'settings', 'onboarding', 'marketing'],
    variations: variations('cookie-consent', 'cookie-consent', {
      web: [
        ['Bottom banner', 'Equal weight is the rule (EDPB 03/2022, CNIL): Reject all and Accept all use the same filled style and size, with Customise as a secondary between them. It doesn’t block the page, and nothing non-essential loads until people choose.', { kind: 'web-banner', brand: 'Wayfare', title: 'Cookies on Wayfare', body: 'We use necessary cookies to run the site and optional ones to measure traffic and personalise deals.', buttons: 'Reject all|Customise|Accept all', link: 'Cookie policy', accent: '#0e7490', width: 480, height: 420 }],
        ['Preference centre', 'Per-purpose toggles, all optional ones off by default; “Strictly necessary” shows an Always on badge and a locked switch. Reject all, Save choices and Accept all share one row at the same size.', { kind: 'web-prefs', brand: 'Wayfare', title: 'Privacy preferences', body: 'Choose which optional cookies we can use. You can change this any time in Settings.', categories: 'Strictly necessary::Sign-in, basket and security. Can’t be turned off.::locked|Analytics::Anonymous traffic stats to improve pages.::off|Personalisation::Remember destinations to tailor deals.::on|Advertising::Measure ads on partner sites.::off', buttons: 'Reject all|Save choices|Accept all', accent: '#0e7490', width: 480, height: 500 }],
        ['Floating glass card', 'Trend: Liquid Glass on a dark aurora site. A 300px card in the corner with white 50/50 pill buttons for Reject and Accept and Manage below, so the page stays usable.', { kind: 'web-floating', brand: 'Lumen', title: 'Your data, your call', body: 'Optional cookies help us see which features you use. Off unless you say yes.', buttons: 'Reject|Manage preferences|Accept', link: 'Details', accent: '#8b9dff', width: 480, height: 420 }],
      ],
      ios: [
        ['Consent sheet', 'In-app consent as a bottom sheet with two identical tinted buttons (Accept all, Reject all) and a text link for choices, so neither answer is visually pushed. Show it before any tracking SDK starts.', { kind: 'ios-sheet', brand: 'Brief', title: 'Help us improve Brief', body: 'We’d like to collect anonymous usage data and crash reports. You can change this in Settings → Privacy.', buttons: 'Accept All|Reject All|Manage Choices', accent: IOS, height: 680 }],
        ['Privacy choices list', 'A Settings-style grouped list: one switch per purpose with a 13pt explanation, the necessary row on and disabled, and a footer explaining why. Reject/Accept buttons sit side by side at equal width.', { kind: 'ios-prefs', brand: 'Brief', title: 'Privacy Choices', body: 'Choose what Brief can collect. Nothing optional is on until you turn it on.', categories: 'Necessary::Sign-in and sync. Always on.::locked|Analytics::Which features you use, anonymously.::off|Crash reports::Logs when the app crashes.::on|Personalised picks::Tailors your morning brief.::off', buttons: 'Reject All|Accept All', link: 'Privacy Policy', accent: IOS, height: 700 }],
        ['Liquid Glass consent', 'Trend: iOS 26 Liquid Glass. A floating glass card inset 12pt from the edges with 25pt capsule buttons of identical style, keeping the app content visible behind.', { kind: 'ios-glass', brand: 'Brief', title: 'Allow analytics?', body: 'Anonymous usage data helps us decide what to build next. No ads, no selling data.', buttons: 'Allow|Don’t Allow|Choose What to Share', accent: '#5856d6', height: 680 }],
      ],
      android: [
        ['Consent bottom sheet', 'M3 modal bottom sheet: drag handle, 22sp title, body with the policy link and two filled buttons of equal width for Accept and Reject, with Manage as an outlined button below.', { kind: 'm3-sheet', brand: 'Brief', title: 'Help improve Brief', body: 'We use optional analytics to understand which features you use.', buttons: 'Accept all|Reject all|Manage choices', link: 'Privacy policy', accent: M3, height: 680 }],
        ['Preferences screen', 'Full-screen preferences with 52×32dp M3 switches; the necessary switch shows a lock icon in its handle and is disabled at 38% opacity. Tonal Reject all / Accept all at the bottom.', { kind: 'm3-prefs', brand: 'Brief', title: 'Privacy choices', body: 'Optional data stays off until you turn it on.', categories: 'Necessary::Sign-in and sync. Always on.::locked|Analytics::Which features you use.::off|Crash reports::Logs when the app crashes.::on|Personalised picks::Tailors your morning brief.::off', buttons: 'Reject all|Accept all', accent: M3, height: 700 }],
        ['Expressive consent', 'Trend: M3 Expressive. An inset 40dp-radius sheet with a scalloped tertiary shape around the icon, a 32sp headline and 56dp pill buttons of equal weight.', { kind: 'm3-expressive', brand: 'Brief', title: 'Your data, your choice', body: 'Allow anonymous analytics so we can make Brief better?', buttons: 'Allow|Don’t allow|Choose what to share', link: 'Learn more', accent: M3, height: 680 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 7 */
  {
    id: 'paywall',
    name: 'Paywall',
    category: 'overlays',
    description: 'A subscription offer shown at a locked feature or usage limit: plans, benefits, a trial CTA, clear renewal terms and Restore Purchases.',
    useCases: ['checkout', 'marketing', 'onboarding'],
    variations: variations('paywall', 'paywall', {
      web: [
        ['Upgrade modal', 'A focused modal over the dimmed app: billing toggle with the yearly saving in green, two plan cards (selected = 1.5px accent border), four benefits and one CTA. State the renewal price under the button.', { kind: 'web-modal', brand: 'Fieldnote', title: 'Unlock unlimited transcription', subtitle: 'Your free plan includes 3 hours a month. Pro removes the cap.', plans: 'Pro::€8::/mo::::Billed €96 yearly|Team::€14::/user/mo::Popular::From 3 seats', selected: 'Pro', benefits: 'Unlimited hours of transcription::Infinity|Speaker labels and timestamps::Users|Export to Docs, Notion and SRT::FileOutput|Custom vocabulary::BookA', cta: 'Start 14-day free trial', fine: 'Then €96/year. Cancel anytime before Nov 10.', accent: '#4f46e5', width: 480, height: 500 }],
        ['Split aurora', 'Trend: aurora mesh and oversized display type. A 34px headline on a soft mesh gives the offer weight on the left while plans stack as full-width rows on the right.', { kind: 'web-split', brand: 'Fieldnote', title: 'Hear everything.', plans: 'Monthly::€12::/mo|Yearly::€96::/yr::−33%::Just €8 a month|Lifetime::€249::once', selected: 'Yearly', benefits: 'Unlimited transcription::Infinity|Speaker labels::Users|Every export format::FileOutput', cta: 'Continue', fine: 'Secure checkout. Cancel anytime.', accent: '#4f46e5', width: 480, height: 500 }],
        ['AI usage limit', 'AI-native trend: the paywall appears when credits run out, with an iridescent sparkle mark, a full usage meter and the reset date, so free users can also choose to wait.', { kind: 'web-credits', brand: 'Lumen', title: 'You’ve used all your AI credits', subtitle: 'Upgrade for 20× more, or wait until they reset.', usage: 'AI credits this month', used: '50 / 50', resets: 'Resets on Nov 1 · in 5 days', plans: 'Plus::€10::/mo::::1,000 credits|Pro::€25::/mo::Best::Unlimited*', selected: 'Plus', benefits: 'Longer answers and file uploads::FileUp|Deep research mode::Telescope|Priority speed at peak times::Zap', cta: 'Upgrade to Plus', fine: '*Fair-use limits apply.', accent: '#7c3aed', width: 480, height: 530 }],
      ],
      ios: [
        ['Native full-screen paywall', 'App Store guideline 3.1.2 checklist: price and period on each plan, the trial terms beside the CTA, and Restore Purchases, Terms and Privacy links. 54pt CTA, close button top-right with no delay.', { kind: 'ios-full', brand: 'Fieldnote', icon: 'AudioLines', title: 'Fieldnote Pro', subtitle: 'Record, transcribe and search every conversation.', benefits: 'Unlimited transcription::Infinity|Speaker labels::Users|Search across all notes::Search', plans: 'Yearly::€59.99::/yr::Save 44%::7-day free trial|Monthly::€8.99::/mo', selected: 'Yearly', cta: 'Start Free Trial', fine: '7 days free, then €59.99/year. Cancel anytime in Settings.', accent: '#5856d6', height: 740 }],
        ['Liquid Glass paywall', 'Trend: iOS 26 Liquid Glass. The plans are glass capsules over a sunset mesh with the selected one at 2pt white stroke. A white capsule CTA keeps contrast on the vivid background.', { kind: 'ios-glass', brand: 'Sundial', icon: 'Sunrise', title: 'Wake up gently', subtitle: 'Sunrise alarms, sleep sounds and weekly insights.', benefits: 'Sunrise alarm that ramps over 30 min::Sunrise|80+ sleep soundscapes::Music|Weekly sleep report::ChartColumn', plans: 'Annual::€39.99::/yr::Best value::€3.33/month|Monthly::€5.99::/mo', selected: 'Annual', cta: 'Try 1 Week Free', fine: 'Free for 7 days, then €39.99/year. Auto-renews.', accent: '#db2777', height: 740 }],
        ['Store subscription sheet', 'A SubscriptionStoreView-style sheet over the locked screen: app icon and title, plan rows with radios, one CTA, the auto-renew text and Restore. Lighter than a full screen for mid-session upsells.', { kind: 'ios-store', brand: 'Stillwater', icon: 'Wind', title: 'Stillwater Plus', subtitle: 'Unlock sleep stories and offline sessions.', plans: 'Yearly::€49.99::/yr::−40%::1 month free|Monthly::€6.99::/mo', selected: 'Yearly', cta: 'Subscribe', fine: 'Renews automatically unless cancelled at least 24 hours before the end of the period.', accent: '#34c759', height: 680 }],
      ],
      android: [
        ['M3 full-screen paywall', 'M3 full-screen: close and Restore in the top row, a 64dp app icon, 28sp title, benefit rows with 22dp primary icons, radio plan rows (selected = secondary container) and a 56dp pill CTA.', { kind: 'm3-full', brand: 'Fieldnote', icon: 'AudioLines', title: 'Get Fieldnote Pro', subtitle: 'Unlimited transcription across all your devices.', benefits: 'Unlimited transcription::Infinity|Speaker labels::Users|Every export format::FileOutput', plans: 'Yearly::€59.99::/yr::Save 44%|Monthly::€8.99::/mo', selected: 'Yearly', cta: 'Start 7-day free trial', fine: 'Then €59.99/year. Cancel anytime in your store account.', accent: M3, height: 740 }],
        ['Expressive bento paywall', 'Trend: M3 Expressive and bento. A 44sp headline on primary-container, benefits as a bento with mixed 28dp and 16dp corners, and the selected plan filled as a full pill.', { kind: 'm3-expressive', brand: 'Sundial', title: 'Sleep better, every night', subtitle: 'Join 120k people who wake up rested.', benefits: 'Sunrise alarm that ramps over 30 minutes::Sunrise|80+ soundscapes::Music|Weekly report::ChartColumn', plans: 'Annual::€39.99::/yr::−45%|Monthly::€5.99::/mo', selected: 'Annual', cta: 'Try free for 7 days', fine: 'Then €39.99/year. Cancel anytime.', accent: M3, height: 740 }],
        ['Purchase bottom sheet', 'A store-style purchase sheet over the locked content: app tile, plan radio rows with a tertiary badge, a 48dp CTA and the renewal terms. Keep mid-task upsells this small.', { kind: 'm3-sheet', brand: 'Stillwater', icon: 'Wind', title: 'Stillwater Plus', subtitle: 'Sleep stories and offline sessions', plans: 'Yearly::€49.99::/yr::1 month free|Monthly::€6.99::/mo', selected: 'Yearly', cta: 'Subscribe', fine: 'Auto-renews. Cancel anytime in your store subscriptions.', accent: '#386a20', height: 680 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 8 */
  {
    id: 'review-prompt',
    name: 'Review prompt',
    category: 'overlays',
    description: 'Asks for a rating or score at a good moment: system store-review prompts on mobile, NPS/CSAT surveys on the web.',
    useCases: ['feedback', 'marketing'],
    variations: variations('review-prompt', 'review-prompt', {
      web: [
        ['NPS slide-in', 'A non-blocking 316px card in the bottom-right: an 11-point 0–10 scale with end labels, and the follow-up “why” field only appears after a score. Show it after a success moment, at most once per 90 days.', { kind: 'web-nps', title: 'How likely are you to recommend Ledgerly to a colleague?', selected: 9, body: 'What’s the main reason for your score?', cta: 'Send', accent: '#0f766e', width: 480, height: 420 }],
        ['CSAT after a task', 'A short modal right after an export: five face buttons (46px targets), quick-reason chips that pre-fill feedback, and equal Skip/Submit buttons.', { kind: 'web-csat', title: 'How was exporting your report?', body: 'One tap helps us improve exports.', selected: 3, chips: 'Fast|Easy to find|Right format|Needs PDF options', dismiss: 'Skip', cta: 'Submit', accent: '#0f766e', width: 480, height: 420 }],
        ['Glass rating card', 'Trend: glassy dark mode. A frosted 20px-radius card over an aurora-tinted dashboard with amber stars and an inline comment, and a white pill Submit as the only bright element.', { kind: 'web-glass', title: 'Enjoying the new Insights?', body: 'Rate it and tell us what to fix.', stars: 4, comment: 'Love the new filters. Saved views would make it perfect.', dismiss: 'Later', cta: 'Submit', accent: '#fbbf24', width: 480, height: 420 }],
      ],
      ios: [
        ['Store review alert', 'The system SKStoreReview prompt: 270pt alert, app icon, “Enjoying …?”, five tappable stars and Not Now. iOS caps it at 3 shows a year, so call requestReview after a win, never from a button.', { kind: 'ios-alert', app: 'Tidepool', icon: 'Waves', iconColor: '#0ea5e9', title: 'Enjoying Tidepool?', body: 'Tap a star to rate it on the App Store.', stars: 0, dismiss: 'Not Now', screen: 'Accounts', accent: IOS, height: 640 }],
        ['Liquid Glass alert', 'Trend: iOS 26 Liquid Glass. The alert becomes a 34pt-radius glass card with capsule buttons side by side; the stars show the in-progress rating before Submit.', { kind: 'ios-glass', app: 'Tidepool', icon: 'Waves', iconColor: '#0ea5e9', title: 'Enjoying Tidepool?', body: 'Tap a star to rate it on the App Store.', stars: 4, dismiss: 'Not Now', cta: 'Submit', screen: 'Accounts', accent: IOS, height: 640 }],
        ['Sentiment pre-check', 'A custom sheet asks how it’s going first; only “Love it” leads to the system prompt, and “Not really” opens in-app feedback. Keep both options neutral and equal size (Apple allows this as long as the system prompt itself isn’t altered).', { kind: 'ios-prefilter', title: 'How’s Stride working for you?', body: 'You just logged your 10th run. Nice.', negative: 'Not really', positive: 'Love it', dismiss: 'Ask me later', screen: 'Workouts', accent: '#ff9500', height: 640 }],
      ],
      android: [
        ['In-app review sheet', 'The in-app review API sheet: app tile and publisher, a five-star row in store green, an optional comment once a star is set, and Not now / Post. You can’t style it, so time it well.', { kind: 'm3-inapp', app: 'Wayfare', icon: 'Plane', iconColor: '#0e7490', publisher: 'Wayfare Travel', title: 'Rate this app', body: 'Tell others what you think.', stars: 5, comment: 'Describe your experience (optional)', dismiss: 'Not now', cta: 'Post', screen: 'Trips', accent: M3, height: 640 }],
        ['M3 rating dialog', 'An M3 basic dialog (28dp, surface-container-high) with a centred icon, a 24sp title, 32dp stars and text buttons. Use it as a pre-prompt before the system review flow.', { kind: 'm3-dialog', app: 'Wayfare', icon: 'Plane', iconColor: '#0e7490', title: 'Enjoying Wayfare?', body: 'Your rating helps other travellers find us.', stars: 4, dismiss: 'Not now', cta: 'Rate', screen: 'Trips', accent: M3, height: 640 }],
        ['Expressive rating sheet', 'Trend: M3 Expressive. A tilted 24dp-corner tertiary icon, a 30sp headline, 40dp tertiary stars and 56dp pill buttons of equal width in a floating 40dp sheet.', { kind: 'm3-expressive', app: 'Wayfare', icon: 'Heart', title: 'Loving your trips?', body: 'Leave a quick rating, it takes 5 seconds.', stars: 5, dismiss: 'Maybe later', cta: 'Rate now', screen: 'Trips', accent: M3, height: 640 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 9 */
  {
    id: 'permission-prompt',
    name: 'Permission prompt',
    category: 'overlays',
    description: 'Priming screens that explain why an app needs notifications, location or camera before the one-shot system dialog, plus the system dialogs themselves.',
    useCases: ['notifications', 'maps', 'media', 'security', 'onboarding'],
    variations: variations('permission-prompt', 'permission-prompt', {
      web: [
        ['Browser permission bubble', 'The browser’s anchored prompt under the address bar (bell icon in the omnibox). Only call Notification.requestPermission() from a click; a cold prompt on page load is usually blocked or dismissed.', { kind: 'web-browser', domain: 'app.wayfare.travel', points: 'Bell::Show notifications', cta: 'Allow', secondary: 'Block', accent: '#1a73e8', width: 480, height: 420 }],
        ['In-page soft ask', 'A contextual card on the flight page explains the benefit (“gate changes, delays”) before the browser prompt; only Turn on triggers the real request, so a No here doesn’t burn the one-time prompt.', { kind: 'web-soft', domain: 'app.wayfare.travel', title: 'Get gate changes and delays', body: 'We’ll only notify you about this trip: gate, delay and boarding alerts.', cta: 'Turn on alerts', secondary: 'Not now', accent: '#0e7490', width: 480, height: 420 }],
        ['Camera + mic pre-join', 'Trend: glassy dark mode. A frosted card over the pre-join screen explains camera and mic access before the browser asks, with a white pill CTA and “Join without” as the escape.', { kind: 'web-camera', title: 'Allow camera and microphone', body: 'So the team can see and hear you. You can turn either off at any time during the call.', cta: 'Allow access', secondary: 'Join without audio or video', screen: 'Design crit · Checkout v3', accent: '#6366f1', width: 480, height: 420 }],
      ],
      ios: [
        ['Notification priming + alert', 'A priming screen with real example notifications, then the system alert on top. iOS asks only once, so don’t call requestAuthorization until the person taps Continue.', { kind: 'ios-notif', app: 'Wayfare', icon: 'Plane', iconColor: '#0e7490', title: 'Never miss a gate change', body: 'Get alerts for delays, gate changes and boarding, only for trips you’re on.', previews: 'WF 214 · Gate change::Now boarding from B14, not B9.::now|WF 214 · Delay::New departure 07:35 (+30 min).::6m ago|Check-in open::Lisbon → Amsterdam, Fri.::2h ago', primingCta: 'Continue', secondary: 'Not now', systemTitle: '“Wayfare” Would Like to Send You Notifications', systemBody: 'Notifications may include alerts, sounds, and icon badges. These can be configured in Settings.', accent: IOS, height: 700 }],
        ['Location alert with map', 'The system location alert includes a map preview and a “Precise: On” toggle; offer Allow Once / While Using and write the purpose string (NSLocationWhenInUseUsageDescription) as a clear benefit.', { kind: 'ios-location', app: 'Pedal', title: 'Find bikes near you', body: 'See docks and e-bikes within a 5-minute walk.', primingCta: 'Continue', secondary: 'Not now', systemTitle: 'Allow “Pedal” to use your location?', systemBody: 'Your location is used to show nearby bikes and docks.', accent: IOS, height: 700 }],
        ['Liquid Glass camera ask', 'Trend: iOS 26 Liquid Glass. The camera priming card floats over the scanner frame so people see what they’re enabling: a 34pt glass card with three reasons and a capsule CTA.', { kind: 'ios-camera', icon: 'ScanLine', title: 'Scan receipts in a snap', body: 'Ledgerly uses your camera to read totals and dates.', points: 'Zap::Totals filled in for you|Lock::Photos stay on your device|Camera::Only while scanning', cta: 'Allow Camera', secondary: 'Enter manually', accent: '#0f766e', height: 700 }],
      ],
      android: [
        ['POST_NOTIFICATIONS dialog', 'Android 13+ runtime dialog over the app’s priming screen: a centred bell, a 20sp question and stacked full-width tonal buttons with joined corners. After two denials the system stops asking, so prime first.', { kind: 'm3-notif', icon: 'Plane', iconColor: '#0e7490', title: 'Stay on top of your trip', body: 'Gate changes, delays and boarding calls, only for trips you’ve booked.', points: 'DoorOpen::Gate changes|Clock::Delays|Ticket::Boarding passes', systemTitle: 'Allow Wayfare to send you notifications?', accent: M3, height: 700 }],
        ['Location: precise vs approximate', 'Android 12+ location dialog with Precise and Approximate pictograms, and While using / Only this time / Don’t allow. Your UI must work with approximate location too.', { kind: 'm3-location', icon: 'Bike', iconColor: '#386a20', title: 'Find bikes near you', body: 'Docks and e-bikes within a 5-minute walk.', points: 'MapPin::Nearby docks|Navigation::Walking directions', systemTitle: 'Allow Pedal to access this device’s location?', accent: '#386a20', height: 700 }],
        ['Expressive camera priming', 'Trend: M3 Expressive. A tertiary-container screen with a scalloped shape behind a tilted 40dp-corner tile, a 40sp headline and a 64dp pill CTA.', { kind: 'm3-camera', icon: 'ScanLine', title: 'Scan a receipt in a snap', body: 'Ledgerly reads totals and dates for you.', points: 'Zap::Auto-fills amount and date|Lock::Images stay on your phone', cta: 'Allow camera', secondary: 'Skip', accent: M3, height: 700 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- 10 */
  {
    id: 'share-menu',
    name: 'Share menu',
    category: 'overlays',
    description: 'Ways to send or give access to something: web share dialogs with people and link access, and the native iOS/Android share sheets with suggested contacts.',
    useCases: ['share', 'collaboration', 'communication', 'files'],
    variations: variations('share-menu', 'share-menu', {
      web: [
        ['Share dialog', 'People and link access in one modal: a token input for invites, people with role dropdowns (Owner fixed), General access with a plain-language explanation, and Copy link next to Done.', { kind: 'web-dialog', title: 'Q4 launch brief', people: PEOPLE_DOC, access: 'Anyone with the link', accent: WEB, width: 480, height: 470 }],
        ['Copy link popover', 'A lightweight 320px popover for public content: the URL field with an immediate Copied ✓ state, then round targets for other channels.', { kind: 'web-popover', title: 'Nduja rigatoni', url: 'saltandsmoke.co/r/nduja-rigatoni', apps: 'Email::Mail::#ea4335|Message::MessageCircle::#22c55e|Embed::Code::#475467|QR code::QrCode::#111827|More::Ellipsis::#475467', accent: '#e85d04', width: 480, height: 420 }],
        ['Publish to web (glass)', 'Trend: glassy dark mode. A frosted publish popover with a live-status dot on the URL, toggles for indexing and password, and a white pill Publish as the single strong action.', { kind: 'web-publish', title: 'Kiln Studio site', url: 'kiln.studio', actions: 'Show in search engines::Search::on|Password protect::Lock::off|Custom domain::Globe::kiln.studio', cta: 'Publish changes', accent: '#22c55e', width: 480, height: 420 }],
      ],
      ios: [
        ['Native share sheet', 'UIActivityViewController layout: an item header with close, suggested contacts (60pt avatars with an app badge), an app row of 60pt icons, then a grouped action list.', { kind: 'ios-sheet', title: 'Azores in autumn', url: 'wayfare.travel/azores', people: SHARE_CONTACTS, apps: IOS_APPS, actions: 'Copy::Copy|Add to Reading List::Glasses|Add Bookmark::Book|Find on Page::Search', accent: IOS, height: 720 }],
        ['Liquid Glass share sheet', 'Trend: iOS 26 Liquid Glass. The share sheet floats 8pt inset as a 38pt-radius glass panel; separators become spacing and the actions sit in a translucent group.', { kind: 'ios-glass', title: 'Azores in autumn', url: 'wayfare.travel/azores', people: SHARE_CONTACTS, apps: IOS_APPS, actions: 'Copy::Copy|Add to Reading List::Glasses|Save to Files::Folder', accent: IOS, height: 720 }],
        ['Collaborate vs send copy', 'For documents iOS adds a Collaborate / Send Copy switch under the title, with the access summary (“Only invited people can edit”), before choosing a person or app.', { kind: 'ios-collab', title: 'Lisbon trip plan', access: 'Only invited people', permission: 'can make changes', people: 'Ana Duarte::MessageCircle::#34c759|Leo Park::MessageCircle::#34c759|Iris Nakamura::Mail::#007aff|Maya Chen::MessageCircle::#34c759', apps: 'Messages::MessageCircle::#34c759|Mail::Mail::#007aff|Reminders::ListChecks::#ff9500|Freeform::PenTool::#5ac8fa', accent: IOS, height: 700 }],
      ],
      android: [
        ['Android sharesheet', 'The system sharesheet: content preview with a Copy action, a Direct Share row of 4 contacts (56dp avatars with app badges), then the app grid in 4 columns.', { kind: 'm3-sharesheet', title: 'The quiet comeback of trains in Europe', url: 'theslowpost.eu/trains', people: 'Ana Duarte::MessageSquare::#1a73e8|Leo Park::MessagesSquare::#00897b|Iris N.::Mail::#d93025|Rafael O.::MessageSquare::#1a73e8', apps: M3_APPS, accent: M3, height: 720 }],
        ['Nearby device share', 'Device-to-device sharing: a radar of concentric rings while scanning, nearby people with device badges, and an outlined Cancel. Show the visibility setting so people know who can see them.', { kind: 'm3-nearby', heading: 'Nearby share', sub: 'Visible to contacts · 3 photos', people: 'Ana’s Pixel::Smartphone|Leo’s tablet::Tablet|Living room TV::Tv', accent: M3, height: 680 }],
        ['Expressive share sheet', 'Trend: M3 Expressive. A floating 36dp-radius sheet with 20dp-corner contact tiles, round app icons, a tonal Copy pill and two 56dp pill quick actions at the bottom.', { kind: 'm3-expressive', title: 'The quiet comeback of trains in Europe', url: 'theslowpost.eu/trains', people: 'Ana Duarte::MessageSquare::#1a73e8|Leo Park::MessagesSquare::#00897b|Iris N.::Mail::#d93025|Rafael O.::MessageSquare::#1a73e8', apps: 'Messages::MessageSquare::#1a73e8|Email::Mail::#d93025|Drive::HardDrive::#188038|Notes::StickyNote::#f9ab00', actions: 'Nearby::Radar|QR code::QrCode', accent: M3, height: 720 }],
      ],
    }),
  },
];
