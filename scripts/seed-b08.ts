/**
 * Batch 08 — navigation & wayfinding (renderers in src/renderers/b08.tsx, code in codegen-b08.ts).
 * Every product, workspace and person is fictional.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

const ARTICLE = [
  'Most trails above Sóller are marked with yellow-and-white blazes, but the GR 221 switches to red once you cross the ridge. Carry 2 litres of water in summer; the only fountain is at Font de s’Ermita.',
  'The descent into Deià is steep and loose for the first 40 minutes. Poles help. If the light is fading, take the paved Camí de Castelló instead; it adds 25 minutes but has no exposure.',
  'Buses back to Sóller leave from the main road at 17:10 and 18:40. In high season they fill up, so be at the stop ten minutes early.',
].join('|');

const DOC_TOC = '1::Overview|1::Installation|2::Using npm|2::Using a CDN|1::Configuration|2::Environment variables|1::Deploying';
const DOC_PARAS =
  'Install the CLI globally, then run tern init inside your project. It creates tern.config.ts and a .env.example with every variable the runtime reads.|If you deploy from CI, pin the CLI version in package.json so local and remote builds use the same bundler.';

const CMD_LIGHT =
  'Navigate::Go to Inbox::Inbox::G I|Navigate::Go to My issues::CircleUser::G M|Navigate::Go to Cycles::RefreshCw::G C|Actions::Create new issue::SquarePen::C|Actions::Assign to me::UserPlus::I|Actions::Copy issue URL::Link::⌘ ⇧ ,|Recent::FIN-482 Refund webhook retries::FileText::::Issue|Recent::Q4 billing migration::Box::::Project';

export const SEED_B08: LibraryItem[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'breadcrumbs',
    name: 'Breadcrumbs',
    category: 'views',
    description: 'Shows where a page sits in a hierarchy and lets people jump back up. On phones it becomes a back title, a path menu or path chips.',
    useCases: ['navigation', 'files', 'admin', 'settings'],
    variations: variations('breadcrumbs', 'breadcrumbs', {
      web: [
        ['Slash trail with collapsed middle', 'Keep the first and last two crumbs and fold the rest into a 28×24 “…” button that opens a menu (GOV.UK and Atlassian both collapse after 4 levels). Mark the last crumb with aria-current="page" and don’t make it a link.', { kind: 'web-default', items: 'Home|Northwind Cloud|Billing API|Webhooks', hidden: 'Projects|Production|Services', accent: WEB, width: 460 }],
        ['Chevrons above a page header', 'Breadcrumbs sit 14px above the H1 in 14px medium grey, so they read as context and not as a title (Stripe Dashboard pattern). Use 14px chevrons as separators and hide them from screen readers.', { kind: 'web-header', items: 'Home|Customers|Ana Ruiz', title: 'Ana Ruiz', subtitle: 'Customer since March 2023 · ana@ruizstudio.es', tabs: 'Overview|Payments|Invoices|Events', accent: '#635bff', width: 460 }],
        ['Scope switcher trail', 'Trend: monochrome UI with one vivid accent. Each crumb is also a switcher (team / project / branch) with a ⇅ chevron, separated by thin diagonal slashes. This is the Vercel-style “scope” breadcrumb, where the crumbs change context and don’t only navigate up.', { kind: 'web-switcher', items: 'Kite Labs|kite-web|feat/checkout-v2::Preview', rows: 'Building checkout-v2::a41c9e2::32s|Ready preview::7f02b1d::4m|Ready production::e19aa07::2h', accent: '#3291ff', width: 460 }],
      ],
      ios: [
        ['Back title + large title', 'iOS replaces breadcrumbs with the back button, which shows the parent’s title (truncated to “Back” when space runs out). Pair it with a 34pt large title for the current level (Apple HIG: Navigation bars).', { kind: 'ios-back', back: 'Projects', title: 'Harbour Lofts', rows: 'Floor plans::12|Site photos::248|Contracts::6|Snag list::31', footer: 'Shared with 4 people · Updated today at 08:14', accent: IOS, width: 375, height: 520 }],
        ['Back-button history menu', 'Trend: iOS 26 Liquid Glass. The back button is a 44pt glass circle. Long-pressing it opens a menu of every ancestor, which is iOS’s built-in breadcrumb, so deep stacks don’t need a visible trail.', { kind: 'ios-history', back: 'Kitchen', title: 'Cabinet quote', hidden: 'Kitchen|Ground floor|Harbour Lofts|Projects', rows: 'Cabinet quote v3.pdf|Oak sample photos|Fitter notes', accent: IOS, width: 375, height: 520 }],
        ['Title path menu', 'Tapping the navigation title opens the folder path, current level first with a checkmark (the Files app pattern, iOS 16+ title menu). The chevron badge shows the title is tappable.', { kind: 'ios-title-menu', back: 'Browse', title: 'Invoices', hidden: 'Cloud Drive|Studio|Finance|Invoices', rows: '2026 Q3|2026 Q2|Receipts', accent: IOS, width: 375, height: 520 }],
      ],
      android: [
        ['Path chips', 'Files-style path: chevron-separated 32dp chips that scroll horizontally, with the current folder in secondary-container. Scroll to the end on load so the current folder is always visible.', { kind: 'm3-chips', title: 'Files', items: 'Internal storage|Documents|Studio|Invoices', rows: '2026 Q3::18 files::Folder|2026 Q2::24 files::Folder|Receipts::112 files::Folder|Vendor W-9s::6 files::Folder', accent: M3, width: 360, height: 480 }],
        ['Top app bar with path subtitle', 'For deep stacks, put the parent path in a 13sp subtitle under the title. Up goes one level, and tapping the subtitle can open the full hierarchy.', { kind: 'm3-topbar', title: 'Invoices', items: 'Drive|Studio|Finance|Invoices', rows: 'INV-2026-0912.pdf::Modified 12 Oct::FileText|INV-2026-0911.pdf::Modified 4 Oct::FileText|INV-2026-0910.pdf::Modified 28 Sep::FileText|Q3 summary.xlsx::Modified 1 Oct::Sheet', accent: M3, width: 360, height: 480 }],
        ['Expressive path', 'Trend: M3 Expressive shape contrast. Ancestors are 12dp-cornered tonal chips and the current level is a fully rounded 40dp primary pill in larger 16sp type, so “where am I” reads at a glance.', { kind: 'm3-expressive', title: 'Photos', items: 'Drive|Trips|Mallorca', rows: 'Deià walk::86 items::Image|Sóller market::41 items::Image|Boat day::129 items::Image', accent: M3, width: 360, height: 480 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'pagination',
    name: 'Pagination',
    category: 'controls',
    description: 'Splits long result sets into pages or loads them on demand: numbered pages, table footers, “load more” and infinite scroll.',
    useCases: ['search', 'reports', 'admin', 'dashboard'],
    variations: variations('pagination', 'pagination', {
      web: [
        ['Numbered with ellipsis', 'Show the first page, the last page and one sibling on each side of the current page (1 … 5 6 7 … 13). Keep the set at 7 slots so the bar doesn’t change width. Use 36px targets and aria-current="page".', { kind: 'web-numbered', page: 6, pages: 13, range: 'Showing 101–120 of 248 transactions', accent: WEB, width: 480 }],
        ['Table footer, rows per page', 'Data tables want a range (“1–20 of 248”) and first/prev/next/last, not page numbers. Put rows-per-page on the left with options 10/20/50/100. Disable buttons at the edges rather than hiding them.', { kind: 'web-table', page: 1, pages: 13, perPage: 20, range: '1–20 of 248', columns: 'Invoice|Status|Amount', rows: 'INV-0912 · Harbour Lofts::Paid::€4,280.00|INV-0911 · Kite Labs::Open::€1,150.00|INV-0910 · Ruiz Studio::Overdue::€640.00|INV-0909 · Oakline::Paid::€9,900.00', accent: WEB, width: 460 }],
        ['Load more with progress', 'Trend: monochrome UI with one vivid accent. For browsing (commerce, galleries), use a “Load more” pill with “Showing 24 of 120” and a 3px progress line. The footer stays reachable, unlike with infinite scroll (Baymard: load-more beats pagination for product lists).', { kind: 'web-load-more', shown: 24, total: 120, label: 'Load 24 more', rows: 'Oslo lounge chair::€890|Fold table lamp::€145|Brae 3-seat sofa::€2,190', accent: '#ff5a1f', width: 460 }],
      ],
      ios: [
        ['Infinite scroll footer', 'Start fetching about 5 rows before the end and show a small activity indicator with a quiet label in the list footer. Never block scrolling, and replace it with an end-of-list message when you’re done.', { kind: 'ios-infinite', title: 'Messages', label: 'Loading older messages…', rows: 'Maya Chen::Sent the floor plans, let me know…::Tue|Leo Park::Boarding now, see you at 6::Mon|Ana Ruiz::Invoice attached 🙏::Sun|Sam Okafor::Lunch Thursday?::Sat', accent: IOS, width: 375, height: 520 }],
        ['“Show more” row', 'In grouped lists, load the next batch from a centred accent-colour “Show 20 More” row at the end of the section, with the total in the footer. This suits settings-like lists where infinite scroll would hide the rows below.', { kind: 'ios-load-more', title: 'Activity', header: 'October', label: 'Show 20 More', range: 'Showing 4 of 86 transactions', rows: 'Blue Bottle Café::Today, 08:12::€4.80|Metro top-up::Yesterday::€20.00|Fold & Co::Sun 26 Oct::€145.00|Harbour Gym::Sat 25 Oct::€39.00', accent: IOS, width: 375, height: 520 }],
        ['Floating glass pager', 'Trend: iOS 26 Liquid Glass. Paged readers (PDFs, magazines) use a floating 48pt glass capsule with ‹ 12 of 48 › instead of a toolbar. It sits above the home indicator and hides while reading.', { kind: 'ios-glass', page: 12, pages: 48, eyebrow: 'Chapter 3', title: 'The quiet hours', body: 'By the time the ferry reached Sóller the harbour lights were coming on one by one, and Inès realised she hadn’t checked her phone since lunch. The town had a way of doing that.', accent: IOS, width: 375, height: 520 }],
      ],
      android: [
        ['Expressive numbered pager', 'Trend: M3 Expressive shape morphing. The current page widens to a 52×40dp fully rounded pill in 16sp bold, other pages are 12dp-cornered, and Next is a round tonal button. The shape change makes the current page clear without relying on colour.', { kind: 'm3-expressive', page: 4, pages: 18, range: 'Page 4 of 18 · 352 results', accent: M3, width: 360 }],
        ['Data table footer', 'Material data-table footer: “Rows per page” dropdown, range text and two 40dp icon buttons, right-aligned. Grey out Previous on the first page (38% on-surface).', { kind: 'm3-table', page: 1, pages: 9, perPage: 10, range: '1–10 of 86', rows: 'Pixel Watch strap::In stock::€49|Travel adapter::Low::€29|USB-C cable 2 m::In stock::€19|Laptop sleeve 14"::Out::€59', accent: M3, width: 360 }],
        ['Infinite list loader', 'M3 Expressive loading indicator (morphing shape, 38dp) centred under the last row with a short label. Prefetch when 3–5 items remain so it rarely shows.', { kind: 'm3-infinite', title: 'Liked songs', label: 'Loading more songs', rows: 'Salt in the Air::Nadia Roe · 3:41::Added today|Late Ferry::The Lanterns · 4:02::Yesterday|Glasshouse::Mira Vale · 3:18::2 days ago|Northbound::Kite Arcade · 5:10::Last week', accent: M3, width: 360, height: 500 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'command-menu',
    name: 'Command menu',
    category: 'overlays',
    description: 'A keyboard-first palette (⌘K) for jumping anywhere and running actions, with grouped results, shortcuts and recent items.',
    useCases: ['navigation', 'search', 'editing', 'admin'],
    variations: variations('command-menu', 'command-menu', {
      web: [
        ['⌘K palette', 'A 52px input above grouped results (Navigate, Actions, Recent) with 40px rows, shortcut hints on the right and a 3px accent bar on the selected row. ↑↓ moves, ↵ runs, Esc closes. Use role="combobox" with a listbox (Linear and Vercel pattern).', { kind: 'web-default', placeholder: 'Type a command or search…', items: CMD_LIGHT, selected: 3, accent: '#5e6ad2', width: 460 }],
        ['Glassy dark launcher', 'Trend: glassy dark mode. The panel is rgba(30,30,36,0.55) with blur(20px) over an aurora backdrop, and the footer shows the main action (Open ↵) and a secondary actions menu (⌘K), Raycast-style. Tint only the selected row.', { kind: 'web-glass', query: 'dep', brand: 'Kite', items: 'Results::Deploy kite-web to production::Rocket::::Command|Results::Deployments::Layers::G D::Page|Results::Dependency updates::Package::::Project|Results::Departure board::Plane::::Dashboard', selected: 0, accent: '#a5b4fc', width: 460 }],
        ['Nested sub-page', 'Choosing a command that needs input opens a sub-page in the same palette. A scope chip shows the target (“FIN-482 › Change status”) and Backspace on an empty query goes back. Options show their own status colours.', { kind: 'web-nested', query: 'in', scope: 'FIN-482|Change status', items: '::Backlog::empty::1::#98a2b3|::Todo::empty::2::#667085|::In progress::empty::3::#f79009|::In review::empty::4::#12b76a|::Done::done::5::#5e6ad2', selected: 2, accent: '#5e6ad2', width: 460 }],
      ],
      ios: [
        ['Liquid Glass search actions', 'Trend: iOS 26 Liquid Glass. The search field moves to the bottom as a 48pt glass capsule within thumb reach, and results stack above in glass groups. Each action gets a 30pt tinted icon tile, like Spotlight’s app actions.', { kind: 'ios-glass', placeholder: 'Search or run an action', items: 'Actions::New expense::Plus::::#34c759|Actions::Scan receipt::ScanLine::::#007aff|Actions::Send invoice::Send::::#5856d6|Recent::Harbour Lofts invoice::FileText::Yesterday::#8e8e93|Recent::October VAT return::Receipt::Mon::#ff9500', selected: 0, accent: IOS, width: 375, height: 600 }],
        ['iPadOS shortcut menu', 'On iPad, holding ⌘ shows every keyboard shortcut grouped by menu. Generate it from UIKeyCommand / .keyboardShortcut so it stays in sync, and keep titles to 2–3 words.', { kind: 'ios-shortcuts', app: 'Ledger', title: 'October', body: 'Income €18,420 · Expenses €6,912 · 3 invoices overdue', items: 'File::New expense::Plus::⌘N|File::New invoice::FileText::⇧ ⌘N|File::Import CSV::Upload::⌘I|Go::Dashboard::Gauge::⌘1|Go::Invoices::FileText::⌘2|Go::Reports::BarChart3::⌘3|Edit::Find::Search::⌘F|Edit::Duplicate::Copy::⌘D', selected: 0, accent: IOS, width: 380, height: 340 }],
        ['Quick actions sheet', 'A medium-detent sheet with a search field and grouped inset rows works as a touch command menu. Selection uses the system grey highlight, and shortcut text is secondary and right-aligned.', { kind: 'ios-sheet', title: 'Quick actions', placeholder: 'Search actions', items: 'Navigate::Go to Inbox::Inbox|Navigate::Go to Calendar::Calendar|Actions::New task::SquarePen::⌘N|Actions::Start focus timer::Timer|Actions::Share project::Share', selected: 2, accent: IOS, width: 375, height: 600 }],
      ],
      android: [
        ['Search view with groups', 'An M3 full-screen search view: a 72dp header with back and clear, results in 56dp rows, and group labels in primary 14sp. Recent rows end with an “insert” arrow that fills the query.', { kind: 'm3-search', query: 'inv', placeholder: 'Search or type a command', items: 'Actions::New invoice::FilePlus::Action|Actions::Invite teammate::UserPlus::Action|Navigate::Invoices::FileText::Page|Navigate::Inventory::Package::Page|Recent::inv Harbour Lofts::History|Recent::invoice template::History', selected: 0, accent: M3, width: 360, height: 560 }],
        ['Command sheet', 'A modal bottom sheet with a 56dp pill search field and 52dp fully rounded rows. The focused row uses secondary-container. Hardware-keyboard shortcuts are shown when a keyboard is attached.', { kind: 'm3-sheet', placeholder: 'Search commands', items: 'Navigate::Home::House|Navigate::Library::Library|Actions::New playlist::ListPlus::Ctrl+N|Actions::Shuffle all::Shuffle::Ctrl+S|Actions::Sleep timer::Timer', selected: 2, accent: M3, width: 360, height: 560 }],
        ['Expressive action grid', 'Trend: M3 Expressive. Top actions become 88dp tonal tiles and the selected one morphs to a 28dp-radius primary tile. Secondary destinations sit below as outlined chips, which suits touch where shortcuts don’t apply.', { kind: 'm3-expressive', placeholder: 'What do you want to do?', user: 'Ana Ruiz', items: 'Actions::Transfer::ArrowLeftRight|Actions::Pay bill::Receipt|Actions::Freeze card::Snowflake|Actions::Split expense::Users|Navigate::Statements::FileText|Navigate::Savings::PiggyBank|Navigate::Cards::CreditCard', selected: 0, accent: M3, width: 360, height: 580 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'mega-menu',
    name: 'Mega menu',
    category: 'overlays',
    description: 'A large marketing-site navigation panel with columns of icon links and a featured card. On phones it becomes an accordion, drill-down or drawer.',
    useCases: ['navigation', 'marketing'],
    variations: variations('mega-menu', 'mega-menu', {
      web: [
        ['Columns + featured card', 'Two columns of 32px icon + title + one-line description, plus a 140px featured card for a launch or webinar. Open on click (not hover alone) and close on Esc or click outside. Keep it to 8 links or fewer per panel.', { kind: 'web-columns', brand: 'Northwind', nav: 'Product|Solutions|Pricing', open: 0, cta: 'Start free', items: 'Platform::Analytics::Dashboards your whole team reads::BarChart3|Platform::Automations::Trigger workflows on any event::Workflow|Platform::Integrations::150+ connectors, no code::Plug|Developers::API::REST and GraphQL, 99.99% SLA::Code|Developers::CLI::Ship from your terminal::Terminal|Developers::Changelog::What shipped this week::Newspaper', featEyebrow: 'Webinar', featTitle: 'Forecasting with Northwind in 20 minutes', featCta: 'Watch now', footer: 'New: SOC 2 Type II report available', footerCta: 'Trust center', accent: WEB, width: 480 }],
        ['Bento panel', 'Trend: bento grid. One 2×2 gradient hero tile plus 1×1 tiles (92px rows, 8px gaps), with a single solid ink tile for the main product. Bento panels suit products with 5–6 equal pillars.', { kind: 'web-bento', brand: 'Orbit', nav: 'Products|Customers|Pricing', open: 0, cta: 'Get Orbit', items: 'Apps::Orbit Mail::Inbox zero, daily::Mail|Apps::Calendar::Scheduling that adapts::Calendar|Apps::Notes::Linked and searchable::BookOpen|Apps::Tasks::From any message::CircleCheck|Apps::Orbit AI::Drafts in your voice::Sparkles', featEyebrow: 'New in 4.0', featTitle: 'One workspace for mail, time and tasks', featBody: 'Bring your whole day into one calm place.', accent: '#f97316', width: 480 }],
        ['Glassy dark', 'Trend: glassy dark mode with an aurora mesh. The panel is a blur(20px) glass sheet on #0b0b10 and the featured card carries the aurora, so it’s the one colourful element. Icon wells use a 1px 8% white inset border.', { kind: 'web-dark', brand: 'Quanta', nav: 'Platform|Developers|Pricing', open: 1, cta: 'Sign up', items: 'Build::SDKs::TypeScript, Swift, Kotlin::Code|Build::Edge functions::Run code in 40 regions::Zap|Build::Database::Serverless Postgres::Layers|Learn::Docs::Guides and API reference::BookOpen|Learn::Templates::Start from 60 starters::LayoutGrid|Learn::Community::18k builders on Discord::Users', featEyebrow: 'Quanta Conf', featTitle: 'Keynote replay is live', featCta: 'Watch', footer: 'All systems operational', footerCta: 'Status', accent: '#8b5cf6', width: 480 }],
      ],
      ios: [
        ['Full-screen accordion', 'On mobile web, the hamburger opens a full-screen menu with 22pt section headings. Sections expand in place with +/− and the CTAs stay pinned at the bottom as 50pt buttons. Only one section is open at a time.', { kind: 'ios-accordion', brand: 'Northwind', nav: 'Product|Solutions|Pricing|Docs', open: 0, cta: 'Start free', items: 'Platform::Analytics::Dashboards::BarChart3|Platform::Automations::Workflows::Workflow|Platform::Integrations::150+ connectors::Plug', accent: IOS, width: 375, height: 680 }],
        ['Liquid Glass panel', 'Trend: iOS 26 Liquid Glass. A floating 52pt glass capsule header and a 28pt-radius glass panel with a 2×2 product grid. The other sections sit beneath as large type rows, with a black featured row for the launch.', { kind: 'ios-glass', brand: 'Orbit', nav: 'Products|Customers|Pricing|Blog', open: 0, items: 'Apps::Mail::Inbox zero, daily::Mail|Apps::Calendar::Smart scheduling::Calendar|Apps::Notes::Linked notes::BookOpen|Apps::Tasks::From any message::CircleCheck', featEyebrow: 'New', featTitle: 'Orbit 4.0 is here', accent: '#f97316', width: 375, height: 660 }],
        ['Drill-down list', 'For deep sites, drill down instead of expanding: “‹ Menu” returns to the top level and each group is an inset section of 60pt rows with icon, title and subtitle. This mirrors native navigation, so it feels at home on iPhone.', { kind: 'ios-drill', brand: 'Quanta', nav: 'Platform|Developers|Pricing', open: 1, items: 'Build::SDKs::TypeScript, Swift, Kotlin::Code|Build::Edge functions::40 regions::Zap|Build::Database::Serverless Postgres::Layers|Learn::Docs::Guides and reference::BookOpen|Learn::Templates::60 starters::LayoutGrid', accent: IOS, width: 375, height: 620 }],
      ],
      android: [
        ['Accordion menu', 'Material list: 56dp section rows with expand chevrons. Items in the open section are 56dp rows with a 40dp secondary-container icon well. The CTA is a 40dp filled button at the bottom.', { kind: 'm3-accordion', brand: 'Northwind', nav: 'Product|Solutions|Pricing|Docs', open: 0, cta: 'Start free', items: 'Platform::Analytics::Dashboards your team reads::BarChart3|Platform::Automations::Trigger on any event::Workflow|Platform::Integrations::150+ connectors::Plug', accent: M3, width: 360, height: 620 }],
        ['Expressive tonal cards', 'Trend: M3 Expressive. The open section becomes a 28dp-radius surface with a 2×2 grid of tonal cards (primary, tertiary and secondary containers), with 22sp headings and a 56dp fully rounded CTA.', { kind: 'm3-expressive', brand: 'Orbit', nav: 'Products|Customers|Pricing', open: 0, cta: 'Get Orbit', items: 'Apps::Mail::Inbox zero::Mail|Apps::Calendar::Scheduling::Calendar|Apps::Notes::Linked::BookOpen|Apps::Tasks::From any message::CircleCheck', accent: M3, width: 360, height: 620 }],
        ['Navigation drawer', 'A modal navigation drawer (screen width minus 56dp) groups links under 14sp section labels with 56dp fully rounded items. The active one uses secondary-container. Best when there are more than 8 destinations.', { kind: 'm3-drawer', brand: 'Quanta', nav: 'Platform|Developers', open: 0, items: 'Platform::Overview::Overview::LayoutDashboard|Platform::Edge functions::Edge::Zap|Platform::Database::DB::Layers|Developers::Docs::Docs::BookOpen|Developers::Templates::Templates::LayoutGrid|Developers::Status::Status::Activity', accent: M3, width: 360, height: 620 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'back-to-top',
    name: 'Back to top',
    category: 'controls',
    description: 'A shortcut back to the start of a long page, often with a ring that shows how far you have scrolled.',
    useCases: ['navigation', 'media'],
    variations: variations('back-to-top', 'back-to-top', {
      web: [
        ['Progress-ring button', 'A 46px circle bottom-right, shown after about 1.5 viewports of scroll. A 3px ring shows scroll position (strokeDasharray). Label it “Back to top, 64% read” and move focus to the page’s H1 after the jump.', { kind: 'web-ring', progress: 0.64, eyebrow: 'Trail guide', title: 'Sóller to Deià along the GR 221', paras: ARTICLE, accent: WEB, width: 440, height: 320 }],
        ['Reading bar + pill', 'A 3px reading-progress bar pinned to the top plus a centred ink pill “↑ Back to top 64%” that slides up when the reader scrolls back up (Medium-style). It stays out of the way while reading down.', { kind: 'web-pill', progress: 0.64, eyebrow: 'Engineering', title: 'How we cut cold starts by 70%', paras: 'We moved our TypeScript runtime to snapshot-based boot, which removed 410 ms of module evaluation from every cold start.|The trade-off is a 6 MB larger image and a build step that needs to run on the target architecture.', label: 'Back to top', accent: '#7c3aed', width: 440, height: 320 }],
        ['Glass ring on aurora', 'Trend: glass on an aurora mesh. A 52px blur(20px) glass button with the progress ring and a “64% read” glass tag beside it. On colourful pages, glass keeps contrast without a solid blob.', { kind: 'web-glass', progress: 0.64, eyebrow: 'Field notes', title: 'A week of slow travel in Mallorca', paras: ARTICLE, accent: '#7c3aed', width: 440, height: 320 }],
      ],
      ios: [
        ['Status-bar tap', 'iOS has a built-in back-to-top: tapping the status bar scrolls the frontmost scroll view to the top (scrollsToTop). Don’t add a floating button. At most, teach the gesture once with a dismissible tip.', { kind: 'ios-status-tap', label: 'Tap here to jump to the top', title: 'Sóller to Deià', paras: ARTICLE, accent: IOS, width: 375, height: 560 }],
        ['Liquid Glass ring', 'Trend: iOS 26 Liquid Glass. For long readers where status-bar tap isn’t discoverable, use a 50pt glass circle above the tab bar with a 2.5pt progress ring. Fade it in only on upward scroll.', { kind: 'ios-glass', progress: 0.58, title: 'Field notes', paras: ARTICLE, tabs: 'Read::BookOpen|Saved::Bookmark|Search::Search', accent: IOS, width: 375, height: 560 }],
        ['Tap the tab again', 'Trend: Liquid Glass tab bar. Tapping the selected tab again scrolls to the top (and pops to root on a second tap), which is a system convention. A brief glass tip can teach it.', { kind: 'ios-tab-retap', label: 'Tap Home again to go to the top', title: 'For you', paras: ARTICLE, tabs: 'Home::House|Explore::Compass|Saved::Bookmark|Profile::CircleUser', accent: IOS, width: 375, height: 560 }],
      ],
      android: [
        ['Small FAB', 'A 40dp small FAB (12dp corners, surface-container-high, primary icon) 16dp from the edge and above the navigation bar. Show it after the first screen of scroll and hide it at the top.', { kind: 'm3-fab', app: 'Trails', title: 'Sóller to Deià', paras: ARTICLE, tabs: 'Explore::Compass|Saved::Bookmark|Profile::CircleUser', accent: M3, width: 360, height: 560 }],
        ['Expressive extended FAB', 'Trend: M3 Expressive. A centred 56dp extended FAB “↑ Back to top” in primary-container with a fully rounded shape and a springy enter. Use it on feeds where the action is the main way back.', { kind: 'm3-extended', app: 'Trails', label: 'Back to top', title: 'Popular this week', paras: ARTICLE, tabs: 'Explore::Compass|Saved::Bookmark|Profile::CircleUser', accent: M3, width: 360, height: 560 }],
        ['FAB with progress ring', 'A 56dp FAB with a 4dp circular determinate indicator around it showing read progress. Give it a contentDescription such as “Back to top, 72% read”.', { kind: 'm3-progress', app: 'Reader', progress: 0.72, label: 'Back to top', title: 'The quiet hours', paras: ARTICLE, tabs: 'Library::Library|Discover::Compass|You::CircleUser', accent: M3, width: 360, height: 560 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'wizard-footer',
    name: 'Wizard footer',
    category: 'views',
    description: 'The sticky bar at the bottom of a multi-step flow: back, progress (“Step 2 of 4”), continue, and optionally save draft or skip.',
    useCases: ['onboarding', 'signup', 'checkout', 'settings'],
    variations: variations('wizard-footer', 'wizard-footer', {
      web: [
        ['Back · Step 2 of 4 · Continue', 'A 64px sticky footer with a 3px segmented progress line on its top edge. Back is a secondary button on the left, the step count is centred and Continue is primary on the right. Keep Continue enabled and validate on click.', { kind: 'web-default', step: 2, steps: 4, title: 'Company details', subtitle: 'This appears on your invoices.', fields: 'Legal name::Harbour Lofts S.L.|VAT number::ESB12345678', primary: 'Continue', back: 'Back', accent: WEB, width: 460 }],
        ['Save draft + skip', 'Long forms need an escape hatch. “Save draft” on the left shows a green “Saved 2 min ago” confirmation, and on the right are a text “Skip for now”, an icon-only Back and Continue. Only offer Skip on optional steps.', { kind: 'web-draft', step: 3, steps: 5, title: 'Add your team', subtitle: 'Invite people now or later from Settings.', fields: 'Email addresses::maya@harbourlofts.es, leo@harbourlofts.es', primary: 'Send invites', back: 'Back', skip: 'Skip for now', saved: 'Saved 2 min ago', accent: '#0e9384', width: 460 }],
        ['Floating glass capsule', 'Trend: glassy dark capsule on an aurora backdrop. The footer floats 16px in from the edges as a 56px pill, with step dots in the centre and an accent Continue. It suits onboarding more than dense admin forms.', { kind: 'web-floating', step: 2, steps: 4, title: 'Pick a workspace name', subtitle: 'You can change it later.', fields: 'Workspace::Kite Labs|URL::kite.orbit.app', primary: 'Continue', back: 'Back', accent: '#c7d2fe', width: 460 }],
      ],
      ios: [
        ['Pinned Continue', 'A 50pt full-width Continue (14pt radius) pinned above the home indicator, the step count in the nav bar and Back as the nav back button. A secondary text link (“Finish later”) goes under the main button, not beside it.', { kind: 'ios-default', step: 2, steps: 4, title: 'What do you want to track?', subtitle: 'Pick as many as you like.', fields: 'Sleep::on::Moon|Workouts::on::Dumbbell|Meals::::Utensils|Mood::::Smile', primary: 'Continue', back: 'Back', skip: 'Skip', saved: 'Finish later', accent: IOS, width: 375, height: 600 }],
        ['Liquid Glass footer', 'Trend: iOS 26 Liquid Glass. A 52pt glass back circle and a tinted-glass Continue capsule float over the content with no bar background. The step label moves into the header as a small accent caption.', { kind: 'ios-glass', step: 3, steps: 4, title: 'Choose your plan', subtitle: 'Cancel any time in Settings.', fields: 'Monthly::€8.99|Yearly · save 30%::on|Family::€14.99', primary: 'Start free trial', back: 'Back', skip: 'Restore', accent: IOS, width: 375, height: 600 }],
        ['Segmented progress', 'A 4pt segmented progress bar sits in the nav bar. The footer has Back (tinted grey, 1 part) and Continue (filled, 2 parts) side by side, with “Step 2 of 4 · Draft saved” under them.', { kind: 'ios-segments', step: 2, steps: 4, title: 'Delivery address', subtitle: 'We’ll use this for your first box.', fields: 'Street::Carrer de Sa Lluna 14|City::Sóller|Postcode::07100', primary: 'Continue', back: 'Back', saved: 'Draft saved', accent: '#34c759', width: 375, height: 600 }],
      ],
      android: [
        ['Back · 2 of 4 · Next', 'A Material bottom bar on surface-container (80dp): a Back text button, the step count in on-surface-variant and a 40dp filled Next. The system back gesture should also go back a step, not leave the flow.', { kind: 'm3-default', appTitle: 'Set up account', step: 2, steps: 4, title: 'Your interests', subtitle: 'We’ll tailor your feed.', fields: 'Design::on::Palette|Travel::on::Plane|Cooking::::Utensils', primary: 'Next', back: 'Back', accent: M3, width: 360, height: 600 }],
        ['Expressive wavy progress', 'Trend: M3 Expressive. A wavy determinate progress indicator under the top bar, a 32sp heading, selected options as 28dp-radius secondary-container rows, a 56dp square back button and a 56dp fully rounded Continue.', { kind: 'm3-expressive', appTitle: 'Plan your trip', step: 3, steps: 5, title: 'Who’s coming?', subtitle: 'We’ll suggest rooms that fit.', fields: 'Just me::::User|Couple::on::Heart|Family::::Users|Friends::::PartyPopper', primary: 'Continue', back: 'Back', accent: M3, width: 360, height: 600 }],
        ['Dots + Skip + arrow FAB', 'For onboarding carousels: Skip in the top bar, a dot indicator where the current dot stretches to 24dp, and a 56dp primary-container arrow FAB to advance. Back is a text button on the left.', { kind: 'm3-dots', appTitle: 'Welcome', step: 2, steps: 4, title: 'Save money automatically', subtitle: 'Round up every card payment into a savings pot.', fields: 'Round-ups::on::PiggyBank|Weekly saving::€10::CalendarClock', primary: 'Next', back: 'Back', skip: 'Skip', accent: M3, width: 360, height: 600 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'table-of-contents',
    name: 'Table of contents',
    category: 'views',
    description: 'An “On this page” outline that highlights the section in view. It is sticky on desktop and collapses into a bar or sheet on phones.',
    useCases: ['navigation', 'reports'],
    variations: variations('table-of-contents', 'table-of-contents', {
      web: [
        ['Sticky “On this page”', 'A 150px right rail with 12.5px links, H3s indented 10px, and a 2px accent bar on a 1px track marking the section in view (IntersectionObserver with rootMargin “0px 0px -70% 0px”). Use aria-current="location".', { kind: 'web-sticky', eyebrow: 'Docs / Getting started', title: 'Quickstart', items: DOC_TOC, active: 1, paras: DOC_PARAS, code: 'npm i -g @tern/cli && tern init', accent: WEB, width: 480 }],
        ['Dash rail with hover outline', 'Notion-style: a column of short dashes (16px for H2, 10px for H3) on the page edge, with the active one in ink. Hovering expands a 200px outline popover. It works for prose where a full rail would crowd the text.', { kind: 'web-rail', eyebrow: 'Handbook', title: 'Remote working policy', items: '1::Overview|1::Core hours|2::Time zones|1::Equipment|2::Home office budget|1::Travel', active: 2, paras: 'Core hours are 10:00–15:00 in your home time zone. Outside them, async is the default and no one should expect a reply.|If your team spans more than 6 hours, agree a 90-minute overlap window and put it in your team page.', code: 'overlap: 14:00–15:30 CET', accent: '#101828', width: 480 }],
        ['Glassy dark docs', 'Trend: glassy dark mode. The TOC sits in a blur(20px) glass card over an aurora backdrop, and the active bar gets a soft 10px glow in the accent. Keep link contrast at least 4.5:1 on the darkest part of the gradient.', { kind: 'web-glass', eyebrow: 'Docs / Platform', title: 'Edge functions', items: '1::Overview|1::Runtime|2::Limits|2::Cold starts|1::Deploying|1::Pricing', active: 3, paras: 'Functions boot from a snapshot, so a cold start is typically under 40 ms. Keep top-level imports small; anything evaluated at import time runs on every cold start.', code: 'quanta deploy --region all', accent: '#a5b4fc', width: 480 }],
      ],
      ios: [
        ['Collapsed section bar', 'A 44pt bar pinned under the nav bar shows “On this page · Installation ▾” with a 2pt progress line on its bottom edge. Tapping opens the outline. This keeps the article full width on iPhone.', { kind: 'ios-collapsed', back: 'Guides', title: 'Quickstart', items: DOC_TOC, active: 1, paras: DOC_PARAS, accent: IOS, width: 375, height: 580 }],
        ['Expanded outline', 'Expanded, the bar becomes a pull-down menu: 44pt rows, H3s indented 18pt in 15pt type, and a checkmark on the current section. Tapping a row scrolls there and collapses the menu.', { kind: 'ios-expanded', back: 'Guides', title: 'Quickstart', items: DOC_TOC, active: 1, paras: DOC_PARAS, accent: IOS, width: 375, height: 580 }],
        ['Liquid Glass capsule', 'Trend: iOS 26 Liquid Glass. A floating 50pt glass capsule at the bottom shows a progress ring with “3/7” and the current heading, and opens a glass outline popover above it. It stays in thumb reach.', { kind: 'ios-glass', back: 'Guides', title: 'Quickstart', items: DOC_TOC, active: 2, paras: DOC_PARAS, accent: IOS, width: 375, height: 580 }],
      ],
      android: [
        ['Collapsed outline card', 'A 12dp outlined card under the top app bar with the current section and a 4dp linear progress indicator. Tapping it opens the full outline as a sheet.', { kind: 'm3-collapsed', title: 'Quickstart', heading: 'Contents', items: DOC_TOC, active: 1, paras: DOC_PARAS, accent: M3, width: 360, height: 580 }],
        ['Contents sheet', 'A modal bottom sheet with 48dp fully rounded rows. The current section uses secondary-container and H3s are indented to 40dp. Dismiss on selection and scroll to the heading.', { kind: 'm3-sheet', title: 'Quickstart', heading: 'Contents', items: DOC_TOC, active: 4, paras: DOC_PARAS, accent: M3, width: 360, height: 580 }],
        ['Expressive outline', 'Trend: M3 Expressive. A 28dp-radius surface-container card with numbered chapters (01, 02…) and a tertiary “57% read” badge. The current section is a fully rounded primary row, so the shape contrast marks it.', { kind: 'm3-expressive', title: 'Field guide', heading: 'Chapters', items: '1::Before you go|1::The ridge|2::Water stops|1::Descent to Deià|2::Bus times|1::Where to eat|1::Packing list', active: 3, paras: ARTICLE, accent: M3, width: 360, height: 580 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'floating-dock',
    name: 'Floating dock',
    category: 'views',
    description: 'A navigation bar that floats above the content: the macOS magnifying dock, the iPadOS floating tab bar, iOS 26 glass tab bars and floating pill navs.',
    useCases: ['navigation', 'media', 'dashboard'],
    variations: variations('floating-dock', 'floating-dock', {
      web: [
        ['Magnifying dock', 'macOS-style: 44px tiles that scale up to about 1.55× under the pointer, with neighbours falling off over 2 tiles. A glass tooltip names the hovered app and 4px dots mark running apps. Respect prefers-reduced-motion by turning magnification off.', { kind: 'web-mac-dock', items: 'Finder::Smile::#1e88e5|Mail::Mail::#2196f3|Music::Music::#fa2d48|Notes::StickyNote::#f5b400|Calendar::Calendar::#ff3b30|Photos::Image::#ab47bc|Terminal::Terminal::#263238', active: 1, hover: 3, size: 44, separator: 6, accent: WEB, width: 460, height: 260 }],
        ['Floating pill nav', 'Trend: bottom floating pill nav (2026). An ink capsule floats 18px above the bottom edge. The active item expands into an accent pill with its label, and a separate round + button holds the main action. Add bottom padding so content isn’t hidden behind it.', { kind: 'web-pill-nav', title: 'Good morning, Theo', content: 'Balance::€12,480|Spent::€1,206|Saved::€640', items: 'Home::House|Cards::CreditCard|Insights::ChartPie|Profile::CircleUser', active: 0, action: 'New transfer', accent: '#c6f432', width: 460, height: 260 }],
        ['Glassy dark dock', 'Trend: glassy dark mode. The same dock in blur(20px) glass over an aurora backdrop, with no magnification and a 1px divider before utility apps. A fixed 44px size keeps hit targets stable for web launchers.', { kind: 'web-glass-dark', items: 'Orbit::Orbit::#8b5cf6|Mail::Mail::#0ea5e9|Calendar::Calendar::#f43f5e|Notes::BookOpen::#f59e0b|Tasks::CircleCheck::#10b981|Settings::Settings::#64748b', active: 0, hover: -1, separator: 5, size: 44, allRunning: true, accent: '#a5b4fc', width: 460, height: 240 }],
      ],
      ios: [
        ['iPadOS floating tab bar', 'iPadOS 18+: tabs float at the top as a glass capsule of text segments, with the sidebar toggle on the left and search on the right. The selected tab gets a subtle fill. Use it for 3–6 top-level sections (TabView with .sidebarAdaptable).', { kind: 'ios-ipad-tabbar', items: 'Listen Now::Play|Browse::LayoutGrid|Radio::Radio|Library::Library', active: 1, content: 'Late Ferry|Glasshouse|Northbound|Salt in the Air|Saltwater|Coastline', accent: '#fa2d48', width: 380, height: 360 }],
        ['Liquid Glass tab bar', 'Trend: iOS 26 Liquid Glass. The tab bar floats 16pt from the edges as a 62pt glass capsule, the selected tab has a soft lozenge behind it, and search is a separate glass circle on the right (Tab(role: .search)).', { kind: 'ios-glass-tabbar', title: 'Library', items: 'Home::House|New::Sparkles|Radio::Radio|Library::Library', active: 3, content: 'Late Ferry::The Lanterns|Glasshouse::Mira Vale|Northbound::Kite Arcade', accent: '#fa2d48', width: 375, height: 560 }],
        ['Minimized + accessory', 'Trend: iOS 26 tabBarMinimizeBehavior(.onScrollDown). While scrolling, the bar shrinks to a single glass button for the current tab and a bottom accessory (mini-player) takes the remaining width.', { kind: 'ios-minimized', title: 'Library', items: 'Home::House|New::Sparkles|Radio::Radio|Library::Library', active: 3, content: 'Late Ferry::The Lanterns|Glasshouse::Mira Vale|Northbound::Kite Arcade|Saltwater::Nadia Roe', nowPlaying: 'Salt in the Air', nowArtist: 'Nadia Roe', accent: '#fa2d48', width: 375, height: 560 }],
      ],
      android: [
        ['Floating toolbar + FAB', 'Trend: M3 Expressive floating toolbar. A 64dp fully rounded surface-container toolbar of 48dp icon buttons (the selected one morphs to a 16dp square) next to a 64dp FAB. It replaces the bottom app bar.', { kind: 'm3-toolbar', title: 'Notes', items: 'Checklist::ListChecks|Draw::Brush|Voice::Mic|Image::Image', active: 0, content: 'Groceries::Oat milk, lemons, basil|Trip ideas::Deià walk, Sóller tram|Q4 goals::Ship billing v2', fabIcon: 'PenLine', action: 'New note', accent: M3, width: 360, height: 560 }],
        ['Floating pill nav', 'Trend: floating pill navigation. A 64dp detached nav bar where the active destination shows its label in a 48dp secondary-container pill and the others are icon-only. Keep it to 3–4 destinations.', { kind: 'm3-pill-nav', title: 'Trips', items: 'Explore::Compass|Trips::Plane|Saved::Heart|Profile::CircleUser', active: 1, content: 'Mallorca::12–19 Nov · 3 bookings|Lisbon::Feb · Planning|Kyoto::Apr · Wishlist', accent: M3, width: 360, height: 560 }],
        ['Vibrant toolbar', 'M3 Expressive vibrant colour scheme: the toolbar uses primary-container, the selected button is primary with on-primary, and the FAB switches to tertiary-container. Use it on media and creative screens.', { kind: 'm3-vibrant', title: 'Edit photo', items: 'Crop::Crop|Adjust::SlidersHorizontal|Filters::Palette|Markup::PenLine', active: 1, content: 'Brightness::+12|Contrast::+4|Warmth::−6', fabIcon: 'Check', action: 'Save', accent: M3, width: 360, height: 560 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'filter-bar',
    name: 'Filter bar',
    category: 'controls',
    description: 'A horizontal row of filter chips with sort, view toggle, an applied-filter count and Clear, sitting above a list or grid.',
    useCases: ['filters', 'search', 'dashboard', 'admin'],
    variations: variations('filter-bar', 'filter-bar', {
      web: [
        ['Chips + sort + view', 'A “Filters (3)” button, then 32px dropdown chips. Applied ones show “Label: value” tinted in the accent. A second row has the result count, Clear all, sort and a grid/list segmented toggle. Update results live and announce the count with aria-live.', { kind: 'web-default', chips: 'Status::Active::on|Owner::Maya Chen::on|Plan::Pro, Team::on|Region|Created', sort: 'Last updated', view: 'list', results: '128 accounts', accent: WEB, width: 480 }],
        ['Applied filter tokens', 'Linear-style tokens: each applied filter is a segmented chip (field | operator | value | ×), so the operator can be changed in place. “+ Filter”, Clear and “Save view” sit at the end of the row.', { kind: 'web-tokens', chips: 'Status::is any of ~ In progress, In review::on::CircleDot|Assignee::is ~ Me::on::User|Label::includes ~ Billing::on::Tag', sort: 'Priority', results: '14 issues', rows: 'FIN-482::Refund webhook retries::In progress|FIN-479::VAT on credit notes::In review|FIN-471::Stripe payout sync::In progress', accent: '#5e6ad2', width: 480 }],
        ['Commerce chips', 'Trend: monochrome UI with one vivid accent. Pill chips turn solid ink when applied and get an × to remove. Only the count badge and progress use the accent. An 800-weight display title anchors the category (2026 commerce look).', { kind: 'web-commerce', title: 'Sneakers', chips: 'Size::EU 42::on|Colour::White::on|Brand|Price|Sale', sort: 'Featured', view: 'grid', results: '248 products', accent: '#c6f432', width: 480 }],
      ],
      ios: [
        ['Scrolling capsule chips', 'Below the search field, a horizontally scrolling row of 36pt capsules. A filter button with a count badge opens the full filter sheet, and selected chips fill with the accent. Let the row bleed off the edge to show it scrolls.', { kind: 'ios-chips', title: 'Stays', placeholder: 'Search Mallorca', chips: 'Price::Under €150::on|Free cancellation::::on|Pool|Beachfront|Rating 9+', results: '86 stays · Sorted by recommended', rows: 'Ca’n Bonico::Sóller · 9.2 Superb::€138|Hotel Marina::Port de Sóller · 8.8::€146|Finca Sa Vall::Deià · 9.4::€129', accent: IOS, width: 375, height: 520 }],
        ['Liquid Glass chips', 'Trend: iOS 26 Liquid Glass. Over full-bleed media, chips are dark glass capsules and the selected one turns near-white. A glass bar below shows the result count and Clear, so photos stay visible.', { kind: 'ios-glass', chips: 'People::::on|Places::Sóller::on|Videos|Favourites|Screenshots', results: '312 photos', accent: IOS, width: 375, height: 520 }],
        ['Sort pull-down', 'Sort is its own capsule with a chevron that opens a native pull-down menu (Menu with a Picker). The checkmark marks the current order. Keep sort separate from filters so “Clear” never resets it.', { kind: 'ios-sort-menu', title: 'Stays', placeholder: 'Search Mallorca', chips: 'Free cancellation::::on|Pool|Beachfront', sort: 'Price: low to high', sortOptions: 'Recommended|Price: low to high|Price: high to low|Guest rating|Distance', results: '86 stays', rows: 'Finca Sa Vall::Deià · 9.4::€129|Ca’n Bonico::Sóller · 9.2::€138|Hotel Marina::Port de Sóller · 8.8::€146', accent: IOS, width: 375, height: 520 }],
      ],
      android: [
        ['M3 filter chips', 'M3 filter chips are 32dp with 8dp corners. Selected chips get a leading check and secondary-container fill, and a leading tune button carries an error-colour count badge. Sort is a text button on the results row.', { kind: 'm3-chips', placeholder: 'Search flights', chips: 'Nonstop::::on|Under €200::::on|Morning|Airline::menu|Bags', sort: 'Cheapest', results: '42 flights', rows: 'PMI → LIS::07:05 · Nonstop · 2h 05m::€62|PMI → LIS::09:40 · Nonstop · 2h 10m::€79|PMI → LIS::13:15 · Nonstop · 2h 05m::€94', accent: M3, width: 360, height: 540 }],
        ['Expressive chips + button group', 'Trend: M3 Expressive. 40dp chips whose corners morph from 12dp to fully round when selected, filled with primary. The view toggle is a connected button group where the selected segment becomes a full pill.', { kind: 'm3-expressive', placeholder: 'Search recipes', chips: 'Vegetarian::::on|Under 30 min::::on|One pot|Cuisine::menu', view: 'grid', results: '64 recipes', rows: 'Chickpea & spinach stew::25 min · 4 servings::★ 4.8|Lemon orzo::20 min · 2 servings::★ 4.6|Miso aubergine::30 min · 2 servings::★ 4.7', accent: M3, width: 360, height: 540 }],
        ['Filter sheet', 'A modal bottom sheet for multi-facet filtering: wrapped chips per facet, radio sort, “Clear all” at the top right and a 48dp full-width CTA with the live count (“Show 42 flights”).', { kind: 'm3-sheet', placeholder: 'Search flights', groupLabel: 'Stops & time', chips: 'Nonstop::::on|1 stop|Morning::::on|Afternoon|Evening', sort: 'Cheapest', sortOptions: 'Best|Cheapest|Fastest', results: '42 flights', cta: 'Show 42 flights', rows: 'PMI → LIS::07:05 · Nonstop::€62|PMI → LIS::09:40 · Nonstop::€79', accent: M3, width: 360, height: 560 }],
      ],
    }),
  },
  /* ---------------------------------------------------------------- */
  {
    id: 'account-switcher',
    name: 'Account switcher',
    category: 'overlays',
    description: 'A menu or sheet for switching between workspaces or signed-in accounts, with avatars, a check on the current one, add account and sign out.',
    useCases: ['profile', 'settings', 'login', 'collaboration'],
    variations: variations('account-switcher', 'account-switcher', {
      web: [
        ['Workspace menu', 'Opened from the workspace name at the top of the sidebar: the signed-in email, workspaces with 24px square avatars (square means organisation, round means person), a check on the current one and ⌘1–⌘9 shortcuts, then Create, Add account and Log out.', { kind: 'web-workspace', email: 'maya@harbourlofts.es', accounts: 'Harbour Lofts::Pro · 12 members::::on|Kite Labs::Free · 3 members::4|Ruiz Studio::Team · 8 members', create: 'Create workspace', add: 'Add an account', signOut: 'Log out', accent: '#5e6ad2', width: 320 }],
        ['Centred profile card', 'A 24px-radius card: the current account’s email on top, a 72px avatar, “Hi, Maya!”, an outlined “Manage your account”, then other accounts, Add account and “Sign out of all accounts” in a white inset list. This is the familiar consumer-suite pattern.', { kind: 'web-accounts', accounts: 'Maya Chen::maya.chen@orbitmail.com::::on|Maya Chen::maya@harbourlofts.es::Work|Kite Labs Admin::admin@kitelabs.io::2', manage: 'Manage your Orbit account', add: 'Add another account', signOut: 'Sign out of all accounts', accent: '#0b57d0', width: 340 }],
        ['Glassy dark switcher', 'Trend: glassy dark mode. A blur(20px) glass menu on an aurora backdrop, each workspace with a role subtitle and an accent unread badge. Square avatars keep organisations distinct from people.', { kind: 'web-dark', email: 'theo@quanta.dev', accounts: 'Quanta::Owner · Pro::::on|Edge Collective::Member · 6 unread::6|Personal::Hobby', create: 'New team', add: 'Add account', signOut: 'Log out', accent: '#a5b4fc', width: 320 }],
      ],
      ios: [
        ['Accounts sheet', 'A medium-detent sheet: accounts in an inset grouped list with 40pt avatars and a checkmark on the current one, then a separate group with “Add Account” (tint) and “Sign Out” (destructive red). Done goes top right.', { kind: 'ios-sheet', title: 'Accounts', accounts: 'Maya Chen::maya@harbourlofts.es::::on|Maya Chen::maya.chen@orbitmail.com|Harbour Lofts Bookings::bookings@harbourlofts.es', add: 'Add Account', signOut: 'Sign Out', accent: IOS, width: 375, height: 560 }],
        ['Liquid Glass avatar menu', 'Trend: iOS 26 Liquid Glass. Tapping the profile avatar (36pt with an accent ring) opens a 26pt-radius glass menu anchored to it, with 60pt account rows, red unread badges, then Add Account and a destructive Sign Out.', { kind: 'ios-glass', title: 'Inbox', accounts: 'Maya Chen::maya@harbourlofts.es::::on|Maya Chen::maya.chen@orbitmail.com::3|Kite Labs::team@kitelabs.io::12', add: 'Add Account', signOut: 'Sign Out', accent: IOS, width: 375, height: 560 }],
        ['Social profile sheet', 'Social apps switch by tapping the username: a bottom sheet of 52pt avatars (a gradient ring marks new activity), handles in 16pt semibold, a filled check on the current one, and an outlined “+ Add account” row.', { kind: 'ios-profile', title: 'Switch account', accounts: 'Maya Chen::maya.chen::::on|Harbour Lofts::harbourlofts::4 new notifications|Maya Draws::maya.draws::1 new', add: 'Add account', accent: IOS, width: 375, height: 560 }],
      ],
      android: [
        ['Account dialog', 'The familiar Android account dialog: a 28dp surface-container-high dialog, the current account in a 24dp card with an outlined “Manage” button, then other accounts with unread counts, Add another account and Sign out.', { kind: 'm3-dialog', title: 'Orbit', accounts: 'Maya Chen::maya.chen@orbitmail.com::::on|Maya Chen::maya@harbourlofts.es::99+|Kite Labs Admin::admin@kitelabs.io::2', manage: 'Manage your Orbit Account', add: 'Add another account', signOut: 'Sign out of all accounts', accent: '#0b57d0', width: 360, height: 580 }],
        ['Account sheet', 'A modal bottom sheet with 64dp rows, 40dp avatars and radio buttons for the current account, a divider, then Add account and Sign out as 56dp list items with leading icons.', { kind: 'm3-sheet', title: 'Switch account', accounts: 'Maya Chen::maya@harbourlofts.es::::on|Maya Chen::maya.chen@orbitmail.com::3|Studio Ruiz::hola@ruizstudio.es', add: 'Add account', signOut: 'Sign out', accent: M3, width: 360, height: 560 }],
        ['Expressive account cards', 'Trend: M3 Expressive. A 28sp title, the current account as a 28dp-radius primary-container card with a squircle avatar, and other accounts as 16dp tonal cards. Below are a 56dp pill “Add account” and a square sign-out button.', { kind: 'm3-expressive', title: 'Accounts', accounts: 'Maya Chen::Personal · maya.chen@orbitmail.com::::on|Harbour Lofts::Work · maya@harbourlofts.es::5|Kite Labs::Admin · admin@kitelabs.io', add: 'Add account', signOut: 'Sign out', accent: M3, width: 360, height: 560 }],
      ],
    }),
  },
];
