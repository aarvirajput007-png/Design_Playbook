/**
 * Batch 09 — feedback & system states (renderers in src/renderers/b09.tsx, code in codegen-b09.ts).
 * Every product, merchant, person and domain is fictional.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

/* ---------- shared content ---------- */

const NOTIF_WEB =
  'Today::Maya Chen::mentioned you in::Q4 launch plan::“@Rui can we lock the pricing copy by Thursday?”::12 min ago::u::#8b5cf6::AtSign|Today::Jonas Weber::approved::PR #482 · Billing retries::::1 h ago::u::#0ea5e9::GitPullRequest|Today::Priya Nair::commented on::Onboarding v3::“Love the progress ring, can it start at 20%?”::3 h ago::::#f97316::MessageSquare|Yesterday::Leo Martins::invited you to::Design crit · Fri 15:00::::Yesterday::::#10b981::Calendar';
const NOTIF_TABS = 'All::4|Mentions::1';
const NOTIF_STACK =
  'Today::Ledger::Payment received:: £1,240.00 from Northwind Studio::Invoice INV-2041 is now paid.::now::u::#0f9d58::Wallet|Today::Skyline Air::Gate change for LX 318::to B42::Boarding starts 10:05. Allow 12 min to walk.::4m ago::u::#2563eb::Plane|Today::Threadline::Maya Chen::replied in #launch::“Shipping at 4, I’ll post the notes.”::18m ago::u::#8b5cf6::MessageCircle|Today::Pulse::Your ring hit::10,000 steps::That’s 6 days in a row.::1h ago::::#ef4444::Activity|Today::Ledger::Card spend::£18.40 at Fernwood Coffee::::2h ago::::#0f9d58::Wallet';
const NOTIF_SUMMARY = 'Maya confirmed the 4 pm release; your LX 318 gate moved to B42, boarding at 10:05; Northwind paid invoice 2041.';
const NOTIF_M3 =
  'Today::Maya Chen::mentioned you in::#launch::“@Rui are the release notes final?”::10:24::u::#8b5cf6::AtSign|Today::Ana Silva::shared::Lisbon itinerary.pdf::::09:12::u::#f97316::FileText|Today::Ledger::sent your::October statement::::08:00::::#0f9d58::Wallet|This week::Jonas Weber::reacted 🎉 to::your post::“We crossed 10k teams.”::Mon::::#0ea5e9::Heart';

const STATUS_COMPONENTS =
  'API::99.98%::ok::23w,61d|Dashboard::100%::ok::|Webhooks::99.91%::ok::40w,41w,77d|Payments::99.99%::ok::12w';
const STATUS_DEGRADED =
  'API::99.95%::ok::23w|Webhooks::99.62%::degraded::40w,77d,88w,89w|Payments::99.99%::ok::12w|Dashboard::100%::ok::';
const STATUS_INCIDENTS =
  '24 Oct 2026::Delayed webhook deliveries in eu-west::resolved::Deliveries were delayed up to 9 min for 34 min.|11 Oct 2026::Elevated API error rates::resolved::A bad config push raised 5xx to 2.1% for 12 min.|29 Sep 2026::Scheduled database maintenance::resolved::Completed with no downtime.';
const STATUS_ACTIVE =
  'Today, 14:02 GMT::Webhook deliveries delayed in eu-west::monitoring::|24 Oct 2026::Delayed webhook deliveries in eu-west::resolved::Deliveries were delayed up to 9 min.|11 Oct 2026::Elevated API error rates::resolved::5xx peaked at 2.1% for 12 min.';
const STATUS_UPDATES =
  'monitoring::14:41 GMT::A fix is deployed and the backlog is draining. New events arrive in under 30 s.|identified::14:18 GMT::A saturated queue partition in eu-west is delaying deliveries by up to 6 min.|investigating::14:02 GMT::We’re looking into reports of delayed webhook deliveries.';

const RECEIPT_ITEMS = 'Flat white (oat)::2::£7.40|Cardamom bun::1::£3.60|Bag of Kilimanjaro beans 250g::1::£12.00';
const RECEIPT_TOTALS = 'Subtotal::£23.00|VAT (20%)::£3.83|Tip::£2.00';

const UPLOAD_FILES =
  'Brand-guidelines-v4.pdf::18.2 MB::100::done::pdf|Hero-shoot-0412.jpg::6.4 MB::72::uploading::img|Launch-film-final.mp4::412 MB::31::uploading::vid|Q4-budget.xlsx::820 KB::0::queued::sheet';

const UNDO_ROWS = 'Ana Silva::Lisbon itinerary, final::Here’s the day-by-day with the new ferry times…::9:41|Northwind Studio::Invoice INV-2041 paid::Thanks! Payment of £1,240.00 has been…::8:12|Skyline Air::Your LX 318 boarding pass::Gate B42 · Seat 14A · Boarding 10:05::Mon';

export const SEED_B09: LibraryItem[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'notification-center',
    name: 'Notification centre',
    category: 'overlays',
    description: 'A panel or screen that collects activity: tabs for All and Mentions, unread dots, grouping by day and a mark-all-read action.',
    useCases: ['notifications', 'collaboration', 'communication'],
    variations: variations('notification-center', 'notification-center', {
      web: [
        ['Popover with tabs', 'A 388px popover anchored to the bell, with All and Mentions tabs and count pills. Rows are grouped by Today and Yesterday, unread rows get an 8px accent dot and a faint tint, and "Mark all as read" sits in the header (Linear and GitHub pattern).', { kind: 'web-panel', items: NOTIF_WEB, tabs: NOTIF_TABS, accent: '#3b5bdb' }],
        ['AI catch-up digest', 'Trend: AI-native. A "Catch up" summary streams in above the list, with a caret and a sparkle in the label, so people returning from time away read one sentence before the full list. Keep it to two lines and keep the source rows below.', { kind: 'web-ai', items: NOTIF_WEB, tabs: NOTIF_TABS, summary: 'Maya needs pricing copy locked by Thursday, Jonas approved the billing-retries PR, and Priya asked to start onboarding progress at 20%.', accent: '#4f46e5' }],
        ['Glassy dark on aurora', 'Trend: glassy dark mode. The panel is rgba(28,28,32,0.55) with blur(20px) and a 12% white hairline over an aurora mesh. The accent appears only in the unread dots and the active tab count.', { kind: 'web-dark', items: NOTIF_WEB, tabs: NOTIF_TABS, accent: '#8b9dff' }],
      ],
      ios: [
        ['Lock-screen stack', 'Trend: iOS 26 Liquid Glass. Notifications are 22pt-radius glass cards with a 38pt app icon, and older ones from the same app collapse into a stack of two thinner layers behind (Apple HIG: group by app).', { kind: 'ios-stack', items: NOTIF_STACK }],
        ['In-app activity list', 'A large-title "Activity" screen with a segmented All / Mentions control and inset grouped sections per day. A blue dot in the leading margin marks unread rows, and "Mark All Read" sits in the nav bar.', { kind: 'ios-list', items: NOTIF_M3, tabs: 'All|Mentions::1', accent: IOS }],
        ['Summary on a night wallpaper', 'Trend: AI-native plus Liquid Glass. A sparkle "Summary" card condenses the stack into one sentence above the individual notifications, the way iOS notification summaries work. Use dark glass on night wallpapers for contrast.', { kind: 'ios-summary', items: NOTIF_STACK, summary: NOTIF_SUMMARY }],
      ],
      android: [
        ['Notification shade', 'Trend: M3 Expressive. Quick-settings tiles change shape when on (30dp round) versus off (20dp). Notifications sit in one container that has 28dp outer corners and 6dp inner corners, and inline actions are tonal pills. "Clear all" is a filled pill.', { kind: 'm3-shade', items: NOTIF_STACK }],
        ['Inbox with tabs', 'M3 primary tabs with a 3dp indicator and an error-coloured count badge on Mentions. Unread rows get a 6% primary tint and a 10dp dot, and the mark-all-read icon button sits in the top app bar.', { kind: 'm3-inbox', items: NOTIF_M3, tabs: NOTIF_TABS, accent: M3 }],
        ['Expressive grouped cards', 'Trend: M3 Expressive. A 36sp headline with filter chips, where the selected chip is fully round and unselected chips are 10dp. Each day group is a stack of cards with 28dp outer and 8dp inner corners, unread cards use primary-container, and a 56dp extended FAB marks everything read.', { kind: 'm3-expressive', items: NOTIF_M3, tabs: 'All::4|Mentions::1|Unread::2', accent: M3 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'callout',
    name: 'Callout',
    category: 'views',
    description: 'Inline boxes inside docs and content that highlight a tip, note, warning or danger, each with an icon and a tone.',
    useCases: ['onboarding', 'settings', 'feedback', 'editing'],
    variations: variations('callout', 'callout', {
      web: [
        ['Docs callouts (Stripe-style)', 'A tinted 8% background, a 28% border and a deeper title colour per tone, with an 18px icon in a 22px slot. Use role="alert" only for warning and danger so screen readers don’t announce tips (Stripe Docs pattern).', { kind: 'web-stack', heading: 'Verify webhook signatures', lead: 'Every event Relay sends includes a Relay-Signature header. Check it before you trust the payload.', items: 'tip::Use the SDK helper::relay.webhooks.verify() handles timestamp tolerance and constant-time comparison for you.|warning::Don’t parse the body first::Verify against the raw request bytes. A re-serialised JSON body changes the signature.|danger::Never log your signing secret::Rotate it in Dashboard → Webhooks if it has ever been committed to a repo.', action: 'relay.webhooks.verify(rawBody, sigHeader, process.env.RELAY_WHSEC)' }],
        ['Notion block callout', 'A Notion-style callout: a 4px radius, a flat tinted fill from the Notion palette (#f1f1ef grey, #fbf3db yellow) and an icon in place of the emoji, with the bold lead running into the sentence. It suits wikis and long notes.', { kind: 'web-notion', heading: 'Offsite logistics', lead: 'Everything you need for the Lisbon team week, 12–16 May.', items: 'tip::Pack a light jacket.::Evenings by the river drop to 14°C.|note::Flights are booked centrally.::Forward confirmations to travel@northwind.co.|warning::Expenses close 23 May.::Anything after that rolls into June’s cycle.' }],
        ['AI summary with citations', 'Trend: AI-native. A 1px gradient border marks generated content, the source numbers sit inline as chips and also as a source row below, and a "Generated by AI · may be inaccurate" disclosure is always visible.', { kind: 'web-ai', heading: 'Rate limits', items: 'ai::Summary::Standard keys allow 100 requests per second per account, bursts up to 200 are absorbed for 10 s, and 429 responses include a Retry-After header in seconds.|note::Need more?::Enterprise plans can raise limits per endpoint.', sources: 'Rate limits|Errors · 429|Changelog 2026-09' }],
      ],
      ios: [
        ['Inset grouped callouts', 'Settings-style callouts: a 30pt rounded-square tinted glyph, a 17pt semibold title and a 15pt secondary body in a 12pt-radius inset card. An action link in system blue goes below the body, and a footnote sits under the group.', { kind: 'ios-inset', heading: 'Battery', items: 'warning::Battery health is 79%::Your iPhone may need service. Peak performance capabilities may be reduced.|tip::Optimised charging is on::Charging pauses at 80% overnight and finishes before 6:30 when you usually unplug.', action: 'Learn More…', lead: 'Battery health is measured relative to when the battery was new.' }],
        ['Glass over imagery', 'Trend: Liquid Glass. Callouts float over a photo-like hero as 24pt-radius glass cards with blur(20px) saturate(180%), and the round tone glyph keeps them readable on any colour.', { kind: 'ios-glass', heading: 'Ponta da Piedade', lead: 'Day 3 · Coastal walk', items: 'warning::Steep, unfenced cliffs::Stay on the marked boardwalk, especially after rain.|tip::Go at golden hour::The arches glow orange around 19:40 this week.' }],
        ['TipKit-style tip', 'Follows Apple TipKit: a 28pt tinted SF Symbol, title, message and a separated action, with a close button. Show one tip per screen and dismiss it for good once acted on.', { kind: 'ios-tip', heading: 'Weekly plan', lead: 'Draft the menu for the week, then share the shopping list with the house.', items: 'tip::Scan a recipe::Point the camera at any cookbook page to add ingredients to your list.|note::Shared lists sync instantly::Everyone in the household sees changes live.', action: 'Try It' }],
      ],
      android: [
        ['Tonal containers', 'M3 tonal callouts use primary-container for tips, surface-container-high for notes and error-container for danger, with on-container text, 16dp corners and a 24dp icon. The action is a text button in the tone colour.', { kind: 'm3-tonal', heading: 'Backup', lead: 'Your photos and contacts back up to Vault Drive every night on Wi-Fi.', items: 'tip::Back up over mobile data::Turn it on to back up while travelling. Uses about 40 MB a day.|danger::Backup paused::Storage is 98% full. Free up space or upgrade to keep backing up.|note::Last backup::Today at 02:14, 1,204 items.', action: 'Turn on' }],
        ['Expressive stack', 'Trend: M3 Expressive. A 32sp headline sits over grouped callouts with 32dp outer and 10dp inner corners. Each has a 48dp icon whose shape alternates between a circle and a 16dp squircle for rhythm.', { kind: 'm3-expressive', heading: 'Before your first run', lead: 'Three things that make week one easier.', items: 'tip::Start slower than you think::Keep your heart rate in zone 2 so you can talk in full sentences.|ai::Plan adapts to you::Pace targets update after every run from your recovery data.|warning::Pain isn’t progress::Stop if anything feels sharp and log it so the plan backs off.', action: 'Start week one' }],
        ['Inline in an article', 'An outlined 16dp card with a 4dp tone-coloured leading edge sits inside the body text. The title row is the tone colour plus icon, so it reads as part of the article rather than an alert.', { kind: 'm3-inline', app: 'Help centre', heading: 'Transfer your eSIM to a new phone', lead: 'You can move your plan in a few minutes without contacting support.', items: 'note::Keep both phones nearby::Bluetooth must be on and both phones need to be on the same Wi-Fi.|warning::Your old eSIM stops working::Once the transfer finishes, the old phone loses service immediately.' }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'success-state',
    name: 'Success state',
    category: 'views',
    description: 'A confirmation after a completed task: a check, a summary of what happened and the next action, with celebratory variants.',
    useCases: ['checkout', 'onboarding', 'feedback', 'signup'],
    variations: variations('success-state', 'success-state', {
      web: [
        ['Payment confirmed', 'A 60px green check with two soft halo rings (14% and 7%), the amount at 36px, then a summary table so people can screenshot the proof. Pair the main "Done" with a secondary "View receipt".', { kind: 'web-payment', title: 'Paid to Northwind Studio', amount: '£1,240.00', body: 'We’ve emailed a receipt to rui@fernhill.co. The funds arrive by 17:00 today.', rows: 'Reference::INV-2041|From::Ledger Business ••8821|Arrives::Today, by 17:00', primary: 'Done', secondary: 'View receipt', accent: '#101828' }],
        ['Upgrade celebration', 'A confetti burst with a tilted gradient badge suits a moment people chose, like upgrading or a first launch, not a routine save. Keep the copy short and point to the one feature that’s now unlocked.', { kind: 'web-confetti', title: 'Welcome to Canvas Pro', body: 'Unlimited boards, version history and brand kits are now on for the whole Fernhill team.', rows: 'Plan::Pro · annual|Seats::12|Next invoice::27 Oct 2027', primary: 'Explore Pro features', secondary: 'Invite team', accent: '#ea580c' }],
        ['Bento next steps', 'Trend: bento grid and oversized type. A 34px headline, then a 2-column bento where the first tile spans the row and fills with the accent as the primary next step, and the other tiles are quieter options.', { kind: 'web-bento', title: 'You’re all set, Fernhill.', body: 'Your workspace is live. Here’s where most teams go next.', steps: 'Rocket::Create your first project::Start from a template or a blank board|UserPlus::Invite teammates::Up to 5 free|Plug::Connect Slack::Get updates in #design', accent: '#4f46e5' }],
      ],
      ios: [
        ['Apple Pay-style sheet', 'A 38pt-radius floating sheet inset 8pt from the screen edges, with a 64pt green check, the amount at 40pt and a grouped summary. "Done" is the 50pt filled button and the close X is a 30pt grey circle.', { kind: 'ios-sheet', title: 'Payment Sent', amount: '£42.80', body: 'to Ana Silva · Lisbon dinner', rows: 'From::Ledger ••8821|Note::Taberna da Rua|Status::Delivered', primary: 'Done', secondary: 'Split Another Bill' }],
        ['Celebration with confetti', 'Trend: oversized display type. A 48pt heavy headline sits under confetti, with three next-step rows in tinted 36pt glyph tiles, and the main button pinned to the bottom safe area.', { kind: 'ios-confetti', title: 'Your first 5K!', amount: '28:41 · new PB', body: 'You ran 5.02 km at an average 5:43 /km. That’s 2 minutes faster than week one.', steps: 'Trophy::Badge unlocked::Couch to 5K finisher|Share::Share your run::Post to Strava-style feeds|Calendar::Next: 10K plan::8 weeks, 3 runs a week', primary: 'Continue', secondary: 'View Run Details', accent: '#ff375f' }],
        ['Liquid Glass confirmation', 'Trend: iOS 26 Liquid Glass. The confirmation card is a 34pt-radius glass panel over an aurora backdrop, and the main button is a capsule with a specular top highlight.', { kind: 'ios-glass', title: 'Booking Confirmed', body: 'Casa Tejo, 3 nights. We’ve added it to your Wallet and Calendar.', rows: 'Check-in::Thu 12 Nov, 15:00|Guests::2 adults|Confirmation::CT-88214', primary: 'Add to Wallet', secondary: 'Manage Booking' }],
      ],
      android: [
        ['Expressive shape check', 'Trend: M3 Expressive. The check sits in a 9-lobe "cookie" shape (one of the M3 shape-library forms) on success-container green. A 32sp headline and 56dp full-width pill buttons finish the screen.', { kind: 'm3-screen', title: 'Transfer complete', amount: '€2,500.00', body: 'Sent to Ana Silva’s Ledger account. It usually lands in seconds.', rows: 'To::PT50 •••• 4410|Fee::€0.00|Reference::Rent November', primary: 'Done', secondary: 'Share receipt', accent: M3 }],
        ['Celebration on primary-container', 'The whole screen goes tonal (primary-container) and a 12-lobe primary shape holds a trophy. Confetti uses only the theme’s tonal palette, so it feels on-brand rather than rainbow.', { kind: 'm3-confetti', title: '30-day streak!', body: 'You’ve practised Portuguese every day this month. Your streak freeze is saved for later.', primary: 'Keep going', secondary: 'Share streak', accent: M3 }],
        ['Success dialog', 'An M3 basic dialog: 28dp corners, surface-container-high fill, a centred 24dp icon above a 24sp headline, and text buttons aligned to the end. Use it when people should stay in context after the confirmation.', { kind: 'm3-dialog', title: 'Report submitted', body: 'Thanks. Our safety team reviews reports within 24 hours and we’ll notify you of the outcome.', rows: 'Case ID::RPT-55120', primary: 'Done', secondary: 'View report', accent: M3 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'error-page',
    name: 'Error page',
    category: 'views',
    description: 'Full-page errors for missing pages, server failures and missing permissions, with a drawn illustration, status code and ways forward.',
    useCases: ['empty-state', 'navigation', 'security', 'feedback'],
    variations: variations('error-page', 'error-page', {
      web: [
        ['404 with search and links', 'Trend: oversized display type. A 96px gradient "404", a drawn map illustration, a search field with ⌘K and three popular destinations turn a dead end into navigation (Vercel and Stripe docs pattern).', { kind: 'web-404', code: '404', title: 'This page took a wrong turn', body: 'The link may be broken, or the page moved when we reorganised the docs in October.', links: 'BookOpen::Quickstart::Send your first API request|Code::API reference::Every endpoint and object|LifeBuoy::Support::Talk to a human, 24/7', primary: 'Go to docs home', secondary: 'Back', accent: '#4f46e5' }],
        ['500 with error ID', 'Own the failure plainly ("Something broke on our side"). Offer Try again, link to the status page, and show a copyable error ID that support can trace. Never show a stack trace.', { kind: 'web-500', code: '500 · Internal error', title: 'Something broke on our side', body: 'It isn’t you. We’ve been alerted and are looking into it. Your work is saved.', errorId: 'req_8f2a91c4e7', links: 'Activity::System status|LifeBuoy::Contact support', primary: 'Try again', secondary: 'Go to dashboard', accent: '#101828' }],
        ['403 request access', 'Show which account is signed in, with a Switch link, because the wrong account is the most common cause. An optional note goes to the owner, and "Request access" is the main action (Google Docs and Figma pattern).', { kind: 'web-403', code: '403 · No access', title: 'You need access to “FY27 Board Deck”', body: 'Ask the owner, Maya Chen, for access, or switch to an account that already has it.', account: 'rui@fernhill.co', primary: 'Request access', secondary: 'Switch account', accent: '#2563eb' }],
      ],
      ios: [
        ['Content unavailable', 'Mirrors SwiftUI’s ContentUnavailableView: a 56pt SF Symbol in tertiary label colour, a 22pt bold title, a secondary description and one plain blue action. There’s no status code, because people never think in HTTP terms.', { kind: 'ios-404', title: 'Place Not Found', body: 'This spot may have closed or been removed from Wayfare.', icon: 'MapPinOff', primary: 'Search Nearby', back: 'Saved' }],
        ['Server error on glass', 'Trend: Liquid Glass. A floating glass back button over an aurora background, a drawn server illustration and a capsule "Try Again" with a specular highlight. The code and request ID sit small in monospace for support.', { kind: 'ios-500', code: '503', title: 'Couldn’t Load Your Feed', body: 'Our servers are having a moment. Pull to refresh or try again shortly.', errorId: 'req_51c0aa', primary: 'Try Again', secondary: 'Report a Problem' }],
        ['No permission', 'A drawn door-and-padlock illustration, a 25pt-radius capsule button and a secondary "Switch Account". Say who can grant access instead of a bare "Forbidden".', { kind: 'ios-403', code: '403', title: 'Ask to Join This Album', body: 'Only people Ana invited can see “Lisbon ’26”. We’ll let her know you asked.', primary: 'Request Access', secondary: 'Switch Account', back: 'Albums' }],
      ],
      android: [
        ['Expressive 404', 'Trend: M3 Expressive. The code sits inside an 8-lobe primary shape on a 48dp-radius primary-container tile. A 32sp headline, assist chips for common destinations and 56dp pill buttons follow.', { kind: 'm3-404', code: '404', title: 'We can’t find that page', body: 'It may have been moved or deleted. Try one of these instead.', links: 'House::Home|Search::Search|ShoppingBag::Orders', primary: 'Go home', accent: M3 }],
        ['500 with retry', 'An error-container tile with a 20dp radius and a drawn server illustration. The headline is plain language and the error ID is monospace in outline colour. The retry button is a 16dp-radius filled button, which reads as more urgent than the pill.', { kind: 'm3-500', code: '500', title: 'Something went wrong', body: 'We couldn’t load your orders. Check back in a few minutes.', errorId: 'ID 7f3c-22a1-90be', primary: 'Retry', secondary: 'Get help', accent: M3 }],
        ['403 request access', 'A 36dp-radius tile with the padlock illustration, a close (X) top app bar because this is a dead end, and a request-access main action next to an outlined "Switch account".', { kind: 'm3-403', code: '403', title: 'You don’t have access', body: 'This workspace is private. Request access and an admin will review it.', primary: 'Request access', secondary: 'Switch account', accent: M3 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'offline-state',
    name: 'Offline state',
    category: 'views',
    description: 'What people see without a connection: offline banners, cached content notices, retry with countdown and full offline pages.',
    useCases: ['empty-state', 'feedback', 'files', 'media'],
    variations: variations('offline-state', 'offline-state', {
      web: [
        ['Top banner with cached files', 'An amber banner across the app (#fffaeb on #fedf89) says what still works. Files that are available offline get a green pill, and the rest fade to 45% with "Needs connection" (Google Docs offline pattern).', { kind: 'web-banner', app: 'Recent documents', title: 'You’re offline', body: 'Edits save on this device and sync when you reconnect.', primary: 'Retry', updated: 'Last synced 10:42', items: 'FileText::Q4 launch plan::Edited 12 min ago::s|FileSpreadsheet::Hiring tracker::Edited yesterday::s|FileText::Brand voice guide::Not downloaded::|Presentation::Board update Oct::Not downloaded::' }],
        ['Reconnecting toast', 'A dark toast in the bottom-left with a countdown ring for automatic retries (exponential backoff: 2, 4, 8, 15 s) and a "Retry now" button. It doesn’t block the page (Slack and Linear pattern).', { kind: 'web-toast', app: 'Inbox', title: 'Connection lost', body: 'Reconnecting automatically…', primary: 'Retry now', seconds: 8, total: 15, items: 'Mail::Ana Silva::Lisbon itinerary, final::s|Mail::Northwind Studio::Invoice INV-2041 paid::s|Mail::Skyline Air::Your LX 318 boarding pass::s' }],
        ['Full offline page, dark', 'Trend: glassy dark mode with one accent. A drawn cloud-with-slash illustration sits in a 28px-radius glass tile, with an automatic retry ring and the browser error code in small type for power users.', { kind: 'web-page', title: 'No internet connection', body: 'Check your Wi-Fi or Ethernet. We’ll reload this page as soon as you’re back.', primary: 'Try again', secondary: 'Open offline files', seconds: 6, total: 10, accent: '#8b9dff' }],
      ],
      ios: [
        ['Safari-style "Not Connected"', 'The native pattern: a 52pt tertiary-colour symbol, a 22pt bold title and one sentence, with no button chrome. The Liquid Glass toolbar stays usable at the bottom with a reload button.', { kind: 'ios-no-internet', app: 'wayfare.app', title: 'You Are Not Connected to the Internet', body: 'This page can’t be displayed because your iPhone is currently offline.', primary: 'Turn Off Airplane Mode' }],
        ['Glass capsule over downloads', 'Trend: Liquid Glass. A floating dark-glass capsule ("Offline · Showing downloads") sits under the status bar. Downloaded episodes stay at full opacity and the rest fade with a cloud-off glyph (Apple Podcasts pattern).', { kind: 'ios-banner', app: 'Library', title: 'Offline', body: 'Showing downloads', primary: 'Retry', updated: 'Downloaded', items: 'Podcast::The Long Run · Ep. 112::42 min · Downloaded::s|Podcast::Design Notes · Ep. 88::35 min · Downloaded::s|Headphones::Morning Brief · Today::12 min · Not downloaded::|Podcast::Field Recordings · Ep. 9::51 min · Not downloaded::' }],
        ['Cached content notice', 'An inset notice with a grey symbol tile explains that the content is cached. The section header shows when it was last updated, so people can judge whether it’s stale.', { kind: 'ios-cached', app: 'Trips', title: 'No Internet Connection', body: 'You’re seeing details saved on this iPhone. Gates and times may have changed.', primary: 'Try Again', updated: 'Last updated 2 hours ago', items: 'Plane::LX 318 · London → Lisbon::Thu 10:40 · Gate B42::s|Ticket::Casa Tejo booking::3 nights · CT-88214::s|MapPin::Belém walking tour::Fri 09:30::|Car::Airport transfer::Thu 14:10::' }],
      ],
      android: [
        ['Snackbar with retry', 'An M3 snackbar: inverse-surface #322f35, 4dp corners and an inverse-primary "Retry" action. It sits 24dp above the bottom while the downloaded list stays usable (Google Play pattern).', { kind: 'm3-snackbar', app: 'Downloads', title: 'No connection. Showing downloads.', primary: 'Retry', updated: 'Available offline', items: 'Music::Night Drive mix::42 songs · 168 MB::s|Headphones::Deep Focus::28 songs · 112 MB::s|Music::Release Radar::Not downloaded::' }],
        ['Full offline page', 'Trend: M3 Expressive. A 10-lobe secondary-container shape holds a 60dp cloud-off glyph, a 28sp headline sits below, and a 56dp filled "Try again" stacks over a tonal "Network settings".', { kind: 'm3-page', title: 'You’re offline', body: 'Connect to Wi-Fi or mobile data to see the latest from your feed.', primary: 'Try again', secondary: 'Network settings', accent: M3 }],
        ['Inline banner in a feed', 'An M3 banner card on surface-container-high with a 40dp icon, a two-line message and end-aligned text actions. It explains the cached state without covering content, and unavailable items drop to 38% opacity.', { kind: 'm3-banner', app: 'Recipes', title: 'You’re offline', body: 'Saved recipes still work. New ones load when you reconnect.', primary: 'Retry', secondary: 'Dismiss', updated: 'Saved recipes', items: 'Soup::Caldo verde::25 min · Saved::s|Salad::Grilled peach salad::15 min · Saved::s|Pizza::Sourdough margherita::Not saved::', accent: M3 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'undo-bar',
    name: 'Undo bar',
    category: 'overlays',
    description: 'A short-lived bar after a reversible action ("Message archived · Undo") with a countdown, including batch undo for bulk actions.',
    useCases: ['destructive', 'feedback', 'communication', 'editing'],
    variations: variations('undo-bar', 'undo-bar', {
      web: [
        ['Gmail-style pill', 'A dark 48px bar in the bottom-left: the message, an accent "Undo" and a 22px countdown ring showing the remaining seconds. Pause the timer on hover and focus, and keep it at least 5 s (WCAG 2.2.1).', { kind: 'web-toast', app: 'Inbox', message: 'Conversation archived', action: 'Undo', seconds: 5, total: 8, rows: UNDO_ROWS }],
        ['Batch undo with restore list', 'Bulk deletes get an expanded bar: count and scope in the title, per-item Restore links and an "Undo" for the whole batch. A 3px amber bar drains to show when deletion becomes permanent, and Z works as a shortcut.', { kind: 'web-batch', message: '12 files moved to Trash', detail: 'From “Brand assets”', action: 'Undo all', seconds: 9, total: 12, undone: 'FileImage::Hero-shoot-0412.jpg::6.4 MB|FileVideo::Launch-film-v2.mp4::388 MB|FileText::Brand-guidelines-v3.pdf::17.9 MB' }],
        ['Glass floating bar', 'Trend: Liquid Glass and a monochrome UI. A centred 48px glass capsule with a 22px ring and a black "Undo ⌘Z" pill. The removed card stays at 35% opacity behind it so people can see what Undo restores.', { kind: 'web-glass', app: 'Board', message: 'Card deleted', action: 'Undo', seconds: 6, total: 8, accent: '#101828', rows: 'Ana Silva::Ferry times for day 2::::Due Thu|Maya Chen::Finalise pricing copy::::Due Fri|Leo Martins::Book the restaurant::::Due Mon' }],
      ],
      ios: [
        ['Glass capsule in Mail', 'Trend: iOS 26 Liquid Glass. A 56pt dark-glass capsule floats 30pt above the home indicator with a countdown ring and a bright white "Undo" pill. It replaces the old toolbar label.', { kind: 'ios-capsule', app: 'Inbox', message: 'Message Archived', action: 'Undo', seconds: 4, total: 6, rows: UNDO_ROWS }],
        ['Batch with thumbnails', 'For bulk actions, a fanned stack of 3 thumbnails replaces the ring and a second line gives the scope. The glass capsule and the "Undo" pill keep the 44pt minimum touch target.', { kind: 'ios-batch', app: 'Inbox', message: '3 Messages Moved to Trash', detail: 'From Inbox · Undo within 10 s', action: 'Undo', seconds: 8, total: 10, rows: UNDO_ROWS }],
        ['Shake to undo alert', 'The system pattern for undoing text edits: a 270pt alert, "Undo Typing" title, Cancel and a bold Undo. Use UIKit’s UndoManager so shake, three-finger swipe and ⌘Z all work.', { kind: 'ios-shake', app: 'Packing list', message: 'Undo Typing', action: 'Undo', detail: 'Passport, adaptor, sunscreen, light jacket for the river walks…' }],
      ],
      android: [
        ['M3 snackbar', 'An M3 single-line snackbar: inverse-surface #322f35, 4dp corners and an inverse-primary "Undo". The FAB moves up so they don’t overlap. The default duration is 4 s, and it waits for user action when TalkBack is on.', { kind: 'm3-snackbar', app: 'Mail', message: 'Archived', action: 'Undo', seconds: 4, total: 4, rows: UNDO_ROWS }],
        ['Two-line batch snackbar', 'A longer message wraps to two lines with the action dropped below and end-aligned, plus a close icon (M3 "longer action" layout). Use it for bulk changes where the scope matters.', { kind: 'm3-batch', app: 'Tasks', message: '5 tasks marked complete', detail: 'From “Lisbon offsite”', action: 'Undo', seconds: 6, total: 8, rows: 'Ana Silva::Book ferry tickets::Day 2 · Belém::Today|Maya Chen::Confirm dinner for 14::Taberna da Rua::Today|Leo Martins::Print badges::Reception desk::Tue' }],
        ['Expressive floating bar', 'Trend: M3 Expressive. A 64dp fully round floating toolbar with a 40dp countdown ring (4dp stroke) and a big inverse-primary pill "Undo" with an icon. It’s more prominent for higher-stakes actions like deleting a note.', { kind: 'm3-expressive', app: 'Notes', message: 'Note deleted', detail: '“Wedding toast draft”', action: 'Undo', seconds: 5, total: 8, rows: 'Ana Silva::Wedding toast draft::Four lines, warm not cheesy…::Today|Rui Costa::Lisbon packing list::Passport, adaptor…::Mon|Maya Chen::Q4 OKRs::Grow activation to 45%…::Sep' }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'upload-progress',
    name: 'Upload progress',
    category: 'overlays',
    description: 'A persistent panel tracking multiple uploads: per-file progress, pause, resume and cancel, errors and a completed state.',
    useCases: ['files', 'media', 'feedback'],
    variations: variations('upload-progress', 'upload-progress', {
      web: [
        ['Corner panel (Drive-style)', 'A 340px panel docked bottom-right that persists across navigation. It has a grey header with collapse and close, an ETA and "Cancel all" row, and per-file type icon, 4px bar and pause or resume. Done files show a green check.', { kind: 'web-drive', title: 'Uploading 4 items', eta: '2 min left · 14.3 MB/s', folder: 'Brand assets', files: UPLOAD_FILES, accent: '#1a73e8' }],
        ['Completed state', 'When everything finishes, the header turns into a count ("4 uploads complete") and the bars give way to sizes and checks. The footer names the destination and offers "Open folder". Let it auto-collapse after 5 s.', { kind: 'web-done', title: 'Uploads', folder: 'Brand assets', files: 'Brand-guidelines-v4.pdf::18.2 MB::100::done::pdf|Hero-shoot-0412.jpg::6.4 MB::100::done::img|Launch-film-final.mp4::412 MB::100::done::vid|Q4-budget.xlsx::820 KB::100::done::sheet', accent: '#1a73e8' }],
        ['Upload then AI indexing', 'Trend: AI-native. After the bytes land, a second pulsing phase ("Reading and indexing for search…") shows the AI processing, and finished files show "Indexed · summary ready" with a sparkle so people know the file is now searchable in chat.', { kind: 'web-ai', title: 'Adding 3 files to Knowledge', eta: 'Indexing usually takes under a minute', folder: 'Knowledge', files: 'Customer-interviews-Q3.pdf::4.1 MB::100::done::pdf|Support-tickets-Oct.csv::2.6 MB::100::uploading::sheet|Pricing-research.docx::890 KB::46::uploading::doc', accent: '#7a5af8' }],
      ],
      ios: [
        ['Uploads sheet', 'A large-detent sheet with "Pause All" and "Done" in the nav row, an overall 4pt bar with ETA, and inset grouped rows. Each row has a stop-in-ring control (28pt) like the App Store download button.', { kind: 'ios-sheet', title: 'Uploading 4 Items', eta: 'About 2 minutes remaining', folder: 'iCloud Drive › Brand', files: 'Brand-guidelines-v4.pdf::18.2 MB::100::done::pdf|Hero-shoot-0412.jpg::6.4 MB::72::uploading::img|Launch-film-final.mp4::412 MB::31::paused::vid|Q4-budget.xlsx::820 KB::0::error::sheet' }],
        ['Live Activity on Lock Screen', 'Trend: Liquid Glass. A Live Activity shows overall percent at 28pt, the current file and ETA, and a Dynamic Island compact view with a progress ring. Update at most once every few seconds to respect the ActivityKit budget.', { kind: 'ios-live', title: 'Uploading to Vault', eta: '3 min left', files: UPLOAD_FILES }],
        ['All uploaded', 'The done state of the same sheet: a 52pt green check, "4 files uploaded", the destination, and rows with sizes and checkmarks. Keep it on screen so people can confirm before they dismiss it.', { kind: 'ios-done', title: 'Uploads', folder: 'iCloud Drive › Brand', files: 'Brand-guidelines-v4.pdf::18.2 MB::100::done::pdf|Hero-shoot-0412.jpg::6.4 MB::100::done::img|Launch-film-final.mp4::412 MB::100::done::vid|Q4-budget.xlsx::820 KB::100::done::sheet' }],
      ],
      android: [
        ['Uploads list', 'Outlined 16dp cards per file with a 40dp type tile that morphs to a round green check when done. A 4dp linear progress bar and a 40dp icon button cycle through pause, resume, retry and cancel.', { kind: 'm3-panel', title: 'Uploading 4 files', eta: '2 min left', files: 'Brand-guidelines-v4.pdf::18.2 MB::100::done::pdf|Hero-shoot-0412.jpg::6.4 MB::72::uploading::img|Launch-film-final.mp4::412 MB::31::paused::vid|Q4-budget.xlsx::820 KB::0::error::sheet', accent: M3 }],
        ['Progress notification', 'A foreground-service notification with a determinate progress bar and Pause and Cancel actions, grouped with the "Upload complete" notification in one container (28dp outer, 6dp inner corners).', { kind: 'm3-notification', app: 'Vault Drive', eta: '2 min left', files: 'Launch-film-final.mp4::412 MB::31::uploading::vid|Brand-guidelines-v4.pdf::18.2 MB::100::done::pdf' }],
        ['Expressive wavy progress', 'Trend: M3 Expressive. A 57sp display percentage sits over the new wavy linear progress indicator. File rows stack with 24dp outer and 6dp inner corners on surface-container, and "Pause all" is in the app bar.', { kind: 'm3-expressive', title: 'Backing up 4 items', eta: '2 min left', files: UPLOAD_FILES, accent: M3 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'receipt',
    name: 'Receipt',
    category: 'views',
    description: 'A payment receipt with the merchant, line items, totals, payment method and transaction ID, plus share and download actions.',
    useCases: ['checkout', 'reports', 'share'],
    variations: variations('receipt', 'receipt', {
      web: [
        ['Paper receipt, perforated', 'A skeuomorphic paper with dashed rules, a punched bottom edge (radial-gradient semicircles every 14px) and a barcode. Monospace transaction details make it read as a real receipt, and Share and Download sit outside the paper.', { kind: 'web-receipt', merchant: 'Fernwood Coffee', icon: 'Coffee', color: '#9a3412', address: '14 Columbia Rd, London E2', date: '27 Oct, 09:14', items: RECEIPT_ITEMS, totals: RECEIPT_TOTALS, total: '£25.00', method: 'Visa •••• 4242', txn: 'TXN-8F2A-91C4', status: 'Paid' }],
        ['Email receipt', 'An email receipt: sender line, centred merchant mark, amount at 30px, a summary table on #f9fafb and a two-column meta grid. Put the receipt number in monospace and "Download PDF" up top, following Stripe receipt emails.', { kind: 'web-email', merchant: 'Canvas', icon: 'PenLine', color: '#4f46e5', address: 'Canvas Labs Ltd · 2 Kingdom St, London W2 · VAT GB 384 1192 07', date: '27 Oct 2026', items: 'Canvas Pro (annual)::12::£1,152.00|Brand kit add-on::1::£96.00', totals: 'Subtotal::£1,248.00|Discount (LAUNCH10)::−£124.80|VAT (20%)::£224.64', total: '£1,347.84', method: 'Mastercard •••• 8821', txn: 'rcpt_1Q8fZK2041' }],
        ['Dark bento summary', 'Trend: bento grid, monochrome plus one accent. A large total tile spans the row, with the payment method and transaction tiles below (the transaction tile filled with the accent), then line items. It suits dashboards and fintech.', { kind: 'web-dark', merchant: 'Skyline Air', icon: 'Plane', color: '#a3e635', date: '27 Oct · 18:02', items: 'LX 318 London → Lisbon::1::£148.00|Seat 14A (extra legroom)::1::£32.00|Checked bag 23 kg::1::£40.00', totals: 'Taxes & fees::£46.20', total: '£266.20', method: 'Amex •••• 1009', txn: 'SKY-4410-PNR8Q', status: 'Paid', accent: '#a3e635' }],
      ],
      ios: [
        ['Wallet transaction', 'Follows Apple Wallet’s transaction detail: a 64pt round merchant mark, the amount at 44pt, a status row and grouped line items. "Share Receipt" and the destructive "Report an Issue" are plain rows.', { kind: 'ios-wallet', merchant: 'Fernwood Coffee', icon: 'Coffee', color: '#9a3412', date: 'Today, 09:14', items: RECEIPT_ITEMS, totals: RECEIPT_TOTALS, total: '£25.00', method: 'Ledger Card •••• 4242 · Apple Pay', txn: 'Transaction ID 8F2A91C4', status: 'Completed' }],
        ['Paper with tear line', 'Trend: tactile depth and Liquid Glass. A white paper with side notches, a dashed tear line and a punched bottom edge drops a shadow onto #e5e5ea. Share and Save PDF sit in a glass capsule toolbar.', { kind: 'ios-paper', merchant: 'Mercado Verde', icon: 'ShoppingBag', color: '#16a34a', date: 'Sat 24 Oct, 11:32 · Lisbon', items: 'Pastéis de nata (6)::1::€7.20|Queijo da Serra::1::€12.90|Vinho verde::2::€15.00', totals: 'IVA incl.::€6.43', total: '€35.10', method: 'Visa •••• 4242', txn: 'MV-20261024-0381' }],
        ['Glass receipt card', 'Trend: Liquid Glass. The receipt is a 28pt-radius glass panel on an aurora background with hairline rules instead of dashes. It suits in-app purchases, where paper metaphors feel out of place.', { kind: 'ios-glass', merchant: 'Lumen Pro', icon: 'Sparkles', color: '#6366f1', date: '27 Oct 2026 · Renews 27 Nov', items: 'Lumen Pro monthly::1::£18.99', totals: 'VAT included::£3.17', total: '£18.99', method: 'Apple ID balance', txn: 'MK-5520-19A0' }],
      ],
      android: [
        ['Transaction detail', 'A Google Wallet-style screen: a 56dp merchant mark, the amount in 45sp display, a "Paid" assist chip, line items on a surface-container card, and a copyable transaction row. "PDF" and "Get help" buttons finish it.', { kind: 'm3-receipt', merchant: 'Volta Rides', icon: 'Bike', color: '#0891b2', date: '27 Oct, 08:21', items: 'E-bike ride · 24 min::1::€4.80|Unlock fee::1::€1.00', totals: 'Minutes pass discount::−€1.20', total: '€4.60', method: 'Visa •••• 4242', txn: 'VR-77A1-0C3E', status: 'Paid', accent: M3 }],
        ['Paper on surface', 'A paper receipt on surface-container-high, with a tear line and a perforated edge, and a 56dp extended FAB for Share. Download sits in the top app bar as a secondary icon action.', { kind: 'm3-paper', merchant: 'Fernwood Coffee', icon: 'Coffee', color: '#9a3412', date: '27 Oct 2026, 09:14', items: RECEIPT_ITEMS, totals: RECEIPT_TOTALS, total: '£25.00', method: 'Mastercard •••• 8821', txn: 'TXN-8F2A-91C4', accent: M3 }],
        ['Expressive header', 'Trend: M3 Expressive. A 32dp-radius primary-container header holds the merchant icon in an 8-lobe shape, a 57sp amount and a white "Paid" pill. Detail rows sit on a 24dp card below.', { kind: 'm3-expressive', merchant: 'Rail Connect', icon: 'TrainFront', color: '#6750a4', date: 'Mon 26 Oct · Lisboa → Porto', items: 'Alfa Pendular · 1st class::2::€86.40|Seat reservation::2::€0.00', totals: 'Booking fee::€1.50', total: '€87.90', method: 'Visa •••• 4242', txn: 'RC-PNR-K2Q81', status: 'Paid', accent: M3 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'countdown',
    name: 'Countdown',
    category: 'views',
    description: 'Timers that count down to a sale, launch or event, plus resend timers for one-time codes and flip-clock displays.',
    useCases: ['marketing', 'time', 'security', 'login'],
    variations: variations('countdown', 'countdown', {
      web: [
        ['Sale banner', 'A dark gradient banner with 40px tabular digits in translucent tiles, colon separators at 40% opacity and the end time spelled out ("Ends Sun 23:59 GMT") so the urgency is honest. Always use tabular-nums so digits don’t jitter.', { kind: 'web-sale', sub: 'Black Friday', title: 'Up to 40% off everything', days: 2, hours: 14, minutes: 37, seconds: 9, cta: 'Shop the sale' }],
        ['Flip-clock launch', 'Flip cards (78×92px) have a hinge line and side pins, with uppercase unit labels in 11.5px tracking. An email capture next to the timer turns waiting into sign-ups.', { kind: 'web-flip', sub: 'Launching soon', title: 'Nova 2 is almost here', days: 3, hours: 8, minutes: 42, seconds: 17, cta: 'Notify me', accent: '#fbbf24' }],
        ['OTP resend timer', 'Six 48×56px code boxes, where the active box gets a 4px focus halo and a blinking caret. "Resend in 0:42" pairs with a small draining ring, so the wait is visible but quiet. Don’t enable resend before 30 s.', { kind: 'web-otp', title: 'Check your phone', sub: 'We sent a 6-digit code to', phone: '+44 7700 900 418', code: '4821', digits: 6, resend: 42, total: 60, cta: 'Verify', accent: '#101828' }],
      ],
      ios: [
        ['Launch on aurora glass', 'Trend: Liquid Glass and oversized type. A 40pt heavy headline, digits at 44pt in 22pt-radius dark-glass tiles over a dark aurora, and a white "Notify Me" capsule pinned to the bottom.', { kind: 'ios-launch', sub: 'Live in', title: 'Lumen 5 keynote', days: 1, hours: 6, minutes: 12, seconds: 48, cta: 'Notify Me' }],
        ['SMS code with resend', 'Native one-time-code entry: 46×56pt boxes on #f2f2f7, a 2pt accent ring on the active box and the QuickType "From Messages" suggestion (textContentType .oneTimeCode). Resend shows as grey "Resend Code in 0:24".', { kind: 'ios-otp', title: 'Enter Code', sub: 'Sent to', phone: '+44 7700 900 418', code: '48', suggest: '482913', digits: 6, resend: 24, total: 60 }],
        ['Live Activity timer', 'Trend: Liquid Glass. A Lock Screen Live Activity counts down to an event with 44pt orange tabular digits and a progress bar. Use Text(timerInterval:) so the system updates it without push updates.', { kind: 'ios-live', title: 'Doors open', sub: 'Coliseu dos Recreios', cta: 'Lumière · Floor GA', minutes: 12, seconds: 48, total: 45 }],
      ],
      android: [
        ['Sale card', 'A 28dp-radius primary card with digits in primary-container tiles (34sp), a timer assist chip and a white pill "Shop now". The products in the drop sit below so the countdown has context.', { kind: 'm3-sale', app: 'Shop', sub: 'Flash sale', title: 'Audio week: up to 30% off', days: 0, hours: 5, minutes: 21, seconds: 44, cta: 'Shop now', accent: M3 }],
        ['OTP with resend', 'M3 outlined code fields (46×58dp, 12dp corners), where the focused one gets a 2dp primary outline. "Resend in 42s" is a disabled text button at 38% on-surface opacity, and Verify is a 56dp full-width pill.', { kind: 'm3-otp', title: 'Enter verification code', sub: 'We texted a code to', phone: '+351 912 345 678', code: '7302', digits: 6, resend: 42, total: 60, cta: 'Verify', accent: M3 }],
        ['Expressive ring', 'Trend: M3 Expressive. A 248dp 12-lobe white shape holds a 14dp circular progress ring and 57sp digits on a tertiary-container screen, with a 64dp fully round "Claim" button. Built for drops and limited claims.', { kind: 'm3-expressive', sub: 'Limited drop', title: 'Free dessert with any order', minutes: 18, seconds: 5, total: 30, cta: 'Claim offer', accent: M3 }],
      ],
    }),
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'status-page',
    name: 'Status page',
    category: 'views',
    description: 'System status: an overall banner, components with 90-day uptime bars, an active incident timeline and incident history.',
    useCases: ['dashboard', 'reports', 'admin', 'notifications'],
    variations: variations('status-page', 'status-page', {
      web: [
        ['All systems operational', 'A solid green banner, then components with 90 daily bars (1px gaps, amber for degraded and red for outage days) and the uptime percentage between "90 days ago" and "Today". Past incidents come last (Atlassian Statuspage pattern).', { kind: 'web-status', name: 'Relay', overall: 'ok', headline: 'All systems operational', updated: 'Updated 2 min ago', components: STATUS_COMPONENTS, incidents: STATUS_INCIDENTS }],
        ['Active incident', 'During an incident, an amber banner sits above a card with a 3px amber edge. Its timeline (Investigating → Identified → Monitoring) uses timestamps in the reader’s time zone. Components switch to status-only to keep focus on the incident.', { kind: 'web-incident', name: 'Relay', overall: 'degraded', headline: 'Webhooks are delayed', updated: 'Started 14:02 GMT · 39 min ago', components: STATUS_DEGRADED, incidents: STATUS_ACTIVE, updates: STATUS_UPDATES }],
        ['Dark monochrome', 'Trend: glassy dark mode and monochrome plus one accent. A tinted banner (12% fill, 30% border) instead of solid green, with uptime bars as the only strong colour. It suits developer tools.', { kind: 'web-dark', name: 'Forge', overall: 'ok', headline: 'All systems operational', updated: 'Updated just now', components: 'Builds::99.97%::ok::18w,52d|Edge network::100%::ok::|Deployments API::99.99%::ok::71w|Logs::99.93%::ok::33w,34d', incidents: STATUS_INCIDENTS, accent: '#a3e635' }],
      ],
      ios: [
        ['In-app system status', 'A large-title screen with a 44pt round status glyph in an inset card, then a "Services · 90 days" group with coloured dots, percentages and 16pt uptime bars, then recent incidents as disclosure rows.', { kind: 'ios-status', name: 'Ledger', overall: 'ok', headline: 'All Systems Operational', updated: 'Checked 1 min ago', components: 'Card payments::99.99%::ok::12w|Bank transfers::99.96%::ok::40w,61d|App & login::100%::ok::', incidents: STATUS_INCIDENTS }],
        ['Incident detail', 'The incident in an inset card: an uppercase amber state label, a 28pt title, a timeline with 10pt dots on a hairline rail, and an "Affected" group listing only the components that are down.', { kind: 'ios-incident', name: 'Ledger', overall: 'degraded', components: 'Card payments::99.99%::ok::|Bank transfers::99.71%::degraded::88w,89w|App & login::100%::ok::', incidents: 'Today, 14:02::Bank transfers are delayed::monitoring::', updates: 'monitoring::14:41::Transfers are processing again. Some may take up to 2 hours to arrive.|identified::14:18::A partner bank is responding slowly to payment requests.|investigating::14:02::We’re looking into reports of delayed transfers.' }],
        ['Glass widgets', 'Trend: Liquid Glass and bento. Each service is a 22pt-radius dark-glass tile with a glowing state dot, a large uptime percentage and 30-day bars, over a night wallpaper, like a widget stack.', { kind: 'ios-glass', name: 'Homebase', overall: 'ok', headline: 'Everything’s Running', updated: 'All 4 hubs online', components: 'Living room hub::100%::ok::|Cameras::99.8%::ok::74w|Thermostat::99.9%::ok::81w|Door locks::100%::ok::' }],
      ],
      android: [
        ['Status list', 'A tonal banner card (surface-container) with a 40dp status circle, then a "Services" list where each row shows uptime in its state colour and 18dp 90-day bars with outline-variant dividers.', { kind: 'm3-status', name: 'Relay', overall: 'ok', headline: 'All systems operational', updated: 'Updated 2 min ago', components: STATUS_COMPONENTS, accent: M3 }],
        ['Incident timeline', 'An assist chip on an orange container shows the state, followed by a 24sp title and the timeline on a 16dp surface-container card. Affected services are outlined chips with state dots.', { kind: 'm3-incident', name: 'Relay', overall: 'degraded', components: STATUS_DEGRADED, incidents: STATUS_ACTIVE, updates: STATUS_UPDATES, accent: M3 }],
        ['Expressive hero', 'Trend: M3 Expressive. A 32dp-radius success-container hero holds an 8-lobe status shape and a 36sp headline. Services stack with 24dp outer and 6dp inner corners, each with 22dp uptime bars.', { kind: 'm3-expressive', name: 'Volta', overall: 'ok', headline: 'All rides running smoothly', updated: 'Updated 1 min ago', components: 'Unlocking::99.99%::ok::30w|Payments::99.97%::ok::55d|Map & GPS::100%::ok::', accent: M3 }],
      ],
    }),
  },
];
