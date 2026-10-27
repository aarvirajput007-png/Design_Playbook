/**
 * Pattern components: accordion, progress, setup checklist, option cards, segmented control,
 * banner, search and empty state. Modelled on onboarding and setup flows from Peloton, Coinbase,
 * Gemini, Klima and the platform design kits.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

const RED = '#e5484d';

export const COMPONENTS: LibraryItem[] = [
  {
    id: 'accordion',
    name: 'Accordion',
    category: 'controls',
    description: 'Expandable rows that reveal detail and an action one at a time.',
    useCases: ['onboarding', 'settings', 'checkout', 'marketing'],
    variations: variations('accordion', 'accordion', {
      web: [
        ['Checklist accordion', 'One task open at a time; the open row explains why it matters and offers a single action, as in Peloton’s getting-started checklist.', { titles: 'Complete your profile, Set class preferences, Try the class filter, Bookmark a class, Take your first class', bodies: 'Review your leaderboard name and add a photo so we can celebrate your wins.|Pick the instructors and music you like and we’ll tune recommendations.|Filter by length, type and difficulty to find the right class fast.|Save a class to take later from your schedule.|Start with a 20-minute beginner ride.', open: 0, done: 0, style: 'plain', leading: 'circle', action: 'Edit profile', actionCaps: true, actionTracking: 0.6, accent: RED, padX: 0, width: 360, rowHeight: 58 }],
        ['FAQ with plus / minus', 'Pricing and help pages: plus/minus signals “more text” rather than navigation. Keep answers to two or three sentences.', { titles: 'Can I change plans later?, How does billing work?, Do you offer refunds?', bodies: 'Yes. Upgrade or downgrade any time and we prorate the difference.|You’re billed monthly or yearly per active seat. Seats added mid-cycle are charged for the remaining days.|Annual plans are refundable within 30 days, no questions asked.', open: 1, style: 'grouped', marker: 'plus', width: 420, padX: 20, accent: WEB }],
        ['Separated cards', 'Each section in its own card with an icon; good for checkout policies and settings groups.', { titles: 'Payment methods, Shipping, Returns', bodies: 'Cards, UPI and bank transfer are accepted. Saved cards are encrypted and tokenised.|Free standard shipping over $50. Express arrives in 1–2 business days.|Return within 30 days for a full refund, no restocking fee.', icons: 'CreditCard, Truck, RotateCcw', open: 0, style: 'separated', leading: 'icon', shadow: 'sm', width: 380, accent: WEB }],
      ],
      ios: [
        ['Inset grouped disclosure', 'DisclosureGroup inside an inset grouped list: 44pt rows, 17pt body, system chevron.', { titles: 'Notifications, Privacy, Storage', bodies: 'Choose which alerts appear on the Lock Screen and in Notification Centre.|Control which apps can access your location, photos and contacts.|42 GB of 128 GB used. Photos take up the most space.', open: 0, style: 'grouped', border: false, radius: 10, fontSize: 17, titleWeight: 400, rowHeight: 44, width: 340, accent: IOS }],
        ['Getting started list', 'Completed steps stay visible but quiet; the next step is expanded with one filled action.', { titles: 'Create your account, Turn on Face ID, Allow notifications, Add a widget', bodies: '|Unlock the app and approve payments with a glance.|Get notified when payments arrive.|See your balance from the Home Screen.', open: 1, done: 1, strike: true, style: 'plain', leading: 'circle', action: 'Set Up Face ID', actionRadius: 12, accent: IOS, padX: 0, width: 340, fontSize: 17 }],
        ['Expandable FAQ', 'Tinted separated rows that read as tappable; works well inside a sheet.', { titles: 'How do refunds work?, When will I be charged?, Can I pause my plan?', bodies: 'Refunds go back to the original payment method within 5–10 days.|On the same date each month, starting after your trial.|Yes, pause for up to 3 months from Account → Subscription.', open: 0, style: 'separated', itemBg: '#f2f2f7', radius: 12, fontSize: 16, width: 340, accent: IOS }],
      ],
      android: [
        ['M3 expandable list', 'List items with leading icon containers; expanding pushes content down rather than overlaying it.', { titles: 'Backup, Security, Storage', bodies: 'Last backup 2 hours ago over Wi-Fi.|Screen lock and Find My Device are on.|23.4 GB used of 64 GB.', icons: 'CloudUpload, ShieldCheck, HardDrive', open: 0, style: 'grouped', leading: 'icon', border: false, bg: '#f3edf7', radius: 16, width: 340, accent: M3 }],
        ['Setup checklist', 'Material setup flow: completed steps checked, the current one expanded with a filled button.', { titles: 'Sign in, Turn on backup, Choose a wallpaper, Set up fingerprint', bodies: '|Keep photos, contacts and settings safe if you change phones.|Pick a style and colours for your home screen.|Unlock faster and keep your data private.', open: 1, done: 1, style: 'plain', leading: 'circle', action: 'Turn on backup', actionRadius: 20, accent: M3, padX: 0, width: 340 }],
        ['FAQ cards', 'Separated surface-container cards with 16dp corners.', { titles: 'How is my data used?, Can I export my notes?, Is there a family plan?', bodies: 'Only to sync across your devices. We never sell it.|Yes, as Markdown or PDF from Settings → Export.|Share with up to 5 people on Premium Family.', open: 0, style: 'separated', itemBg: '#f3edf7', radius: 16, width: 340, accent: M3 }],
      ],
    }),
  },
  {
    id: 'progress',
    name: 'Progress indicator',
    category: 'views',
    description: 'Shows where people are in a multi-step flow and how much is left.',
    useCases: ['onboarding', 'signup', 'checkout'],
    variations: variations('progress', 'progress', {
      web: [
        ['Segmented steps', 'One segment per step: people count what’s left at a glance. Partial fill shows progress within the current step.', { kind: 'segments', total: 5, current: 0, partial: 0.15, height: 6, gap: 4, accent: RED, width: 360 }],
        ['Bar with steps remaining', 'Coinbase-style: a chunky bar plus “2 steps remaining” is more motivating than a percentage.', { kind: 'bar', value: 0.45, height: 12, caption: '2 steps remaining', accent: '#2b50ed', width: 360 }],
        ['Numbered stepper', 'For 3–5 named steps where people may go back. Completed steps show a check; the current step has a focus halo.', { kind: 'stepper', total: 4, current: 2, labels: 'Account, Workspace, Invite team, Done', accent: WEB, width: 440 }],
      ],
      ios: [
        ['Top progress line', 'A 4pt line under the navigation bar; quiet enough for every step of onboarding.', { kind: 'bar', value: 0.35, height: 4, accent: '#ff2d55', track: '#e5e5ea', width: 340 }],
        ['Step label', '“Step 2 of 3” above a thin line (Gemini). The label carries the information; the line reinforces it.', { kind: 'labelled', total: 3, current: 2, value: 0.5, height: 2, accent: '#000000', track: '#e5e5ea', width: 340 }],
        ['Page dots', 'Paged onboarding carousels: elongated active dot, 8pt dots, 8pt spacing.', { kind: 'dots', total: 4, current: 2, accent: IOS, track: '#d1d1d6' }],
      ],
      android: [
        ['M3 linear indicator', 'LinearProgressIndicator: 4dp track using the primary/secondary-container pair.', { kind: 'bar', value: 0.6, height: 4, accent: M3, track: '#e8def8', width: 340 }],
        ['Segmented', 'Stories-style segments for short sequences.', { kind: 'segments', total: 4, current: 2, height: 4, gap: 4, accent: M3, track: '#e8def8', width: 340 }],
        ['Stepper', 'Three named steps for checkout.', { kind: 'stepper', total: 3, current: 2, labels: 'Details, Payment, Review', accent: M3, track: '#e7e0ec', width: 340 }],
      ],
    }),
  },
  {
    id: 'setup-checklist',
    name: 'Setup checklist',
    category: 'views',
    description: 'Task cards that guide people through account setup, one action at a time.',
    useCases: ['onboarding', 'signup', 'dashboard'],
    variations: variations('checklist', 'checklist', {
      web: [
        ['Task cards', 'Gemini-style tinted cards: done tasks recede, only the current task shows its reason and action.', { titles: 'Verify your identity, Add payment method, Verify your email address', descs: '|Link payment now so you’re ready to buy in 1 click.|Confirm the address we sent a link to.', icons: 'ShieldCheck, Landmark, Mail', done: 1, style: 'cards', action: 'Add payment method', accent: '#000000', width: 380 }],
        ['Outlined with progress', 'Coinbase-style remaining steps: green checks make finished work feel rewarding.', { title: 'Remaining steps', titles: 'Account created, Verify your info, Fund your account, Turn on price alerts', descs: '||Add a payment method to buy your first crypto.|', icons: 'User, IdCard, Wallet, Bell', done: 2, style: 'outlined', action: 'Add payment method', accent: '#2b50ed', success: '#12b76a', width: 380 }],
        ['Compact list', 'Dashboard widget: a header with progress, then one row per task.', { title: 'Set up your store', titles: 'Add your first product, Choose a theme, Set up payments, Launch your store', descs: '|Pick a look; you can customise colours and fonts later.||', icons: 'Package, Palette, CreditCard, Rocket', done: 1, style: 'compact', action: 'Choose theme', accent: '#1a1a1a', width: 380, gap: 0 }],
      ],
      ios: [
        ['Inset cards', 'System grouped-background cards with an iOS filled button.', { titles: 'Create your account, Turn on Face ID, Add a card', descs: '|Approve payments with a glance.|', icons: 'User, ScanFace, CreditCard', done: 1, style: 'cards', cardBg: '#f2f2f7', action: 'Turn On', accent: IOS, width: 340 }],
        ['Outlined', 'White rows with green checks on a grouped background.', { title: 'Finish setup', titles: 'Profile, Notifications, Health data', descs: '|Get reminders for your daily goal.|', icons: 'User, Bell, Heart', done: 1, style: 'outlined', action: 'Allow', accent: IOS, success: '#34c759', width: 340 }],
        ['Compact', 'Minimal list with dividers; fits under a large title.', { titles: 'Add a widget, Invite a friend, Rate the app', descs: 'See your streak from the Home Screen.||', icons: 'LayoutGrid, UserPlus, Star', done: 0, style: 'compact', action: 'Add Widget', accent: IOS, width: 340, gap: 0 }],
      ],
      android: [
        ['M3 task cards', 'Surface-container cards; the filled button uses the primary colour.', { titles: 'Sign in, Back up your photos, Set up fingerprint', descs: '|Keep memories safe if you lose your phone.|', icons: 'User, CloudUpload, Fingerprint', done: 1, style: 'cards', cardBg: '#f3edf7', action: 'Turn on backup', accent: M3, width: 340 }],
        ['Outlined', 'Outlined cards for a lighter look on surface backgrounds.', { titles: 'Account, Payment, Delivery address', descs: '|Add a card or UPI to check out faster.|', icons: 'User, CreditCard, MapPin', done: 1, style: 'outlined', action: 'Add payment', accent: M3, success: '#386a20', width: 340 }],
        ['Compact', 'Two-line list items with a single expanded step.', { title: 'Get started', titles: 'Choose a plan, Invite your team, Connect calendar', descs: 'Start free; upgrade when you need more.||', icons: 'Sparkles, Users, Calendar', done: 0, style: 'compact', action: 'See plans', accent: M3, width: 340, gap: 0 }],
      ],
    }),
  },
  {
    id: 'option-cards',
    name: 'Option cards',
    category: 'controls',
    description: 'Single-choice answers with room for an explanation, in place of radio buttons or a dropdown.',
    useCases: ['onboarding', 'checkout', 'signup', 'settings'],
    variations: variations('options', 'options', {
      web: [
        ['Radio rows with detail', 'Klima-style: only the selected option shows its explanation, so the list stays scannable.', { titles: 'I fly rarely or never, Occasionally, Regularly, Enter custom amount', descs: 'This assumes 1 short-range round trip per year.|About 3 short-haul and 1 long-haul flight a year.|Monthly business travel or more.|Use your own estimate in hours per year.', icons: 'Plane, PlaneTakeoff, Globe, PenLine', selected: 0, indicator: 'check', chevrons: true, accent: '#22c55e', width: 380 }],
        ['Plan cards', 'Pricing choice: price on the right, a “Popular” badge, descriptions always visible to compare.', { titles: 'Starter, Team, Business', descs: 'For individuals getting started.|For small teams that collaborate daily.|Advanced controls, SSO and audit logs.', meta: '$0|$16|$32', selected: 1, style: 'cards', allDesc: true, badge: 'Popular', badgeIndex: 1, accent: WEB, width: 400 }],
        ['Icon tiles', 'Onboarding “What will you use it for?”: tiles for 4–6 options with icons.', { titles: 'Personal, Team, Enterprise, Education', descs: 'Plan your own work|Collaborate with others|Security and scale|Teach and learn', icons: 'User, Users, Building2, GraduationCap', selected: 1, style: 'tiles', accent: WEB, width: 400 }],
      ],
      ios: [
        ['Shipping speed', 'Inset grouped rows with checkmarks and prices, as in Apple Store checkout.', { titles: 'Standard, Express, Overnight', descs: 'Arrives Thu, Oct 30|Arrives tomorrow|Arrives by 10 am tomorrow', meta: 'Free|$9|$24', selected: 1, indicator: 'check', allDesc: true, accent: IOS, radius: 10, width: 340 }],
        ['Goal picker', 'Two-column tiles for onboarding goals.', { titles: 'Lose weight, Build strength, Sleep better, Reduce stress', icons: 'Flame, Dumbbell, Moon, Leaf', selected: 2, style: 'tiles', accent: IOS, width: 340 }],
        ['Subscription cards', 'Separated cards with the saving called out.', { titles: 'Monthly, Yearly', descs: 'Cancel any time.|Save 40% compared with monthly.', meta: '$9.99|$69.99', selected: 1, style: 'cards', allDesc: true, badge: 'Save 40%', badgeIndex: 1, accent: IOS, radius: 14, width: 340 }],
      ],
      android: [
        ['M3 radio list', 'RadioButton rows in a selectable group; the whole row is the target.', { titles: 'Wi-Fi only, Wi-Fi and mobile data, Never', descs: 'Back up when connected to Wi-Fi.|May use your data allowance.|Turn off automatic backup.', selected: 0, indicator: 'radio', accent: M3, radius: 16, width: 340 }],
        ['Plan cards', 'Outlined cards; the selected card gets a 2dp primary border.', { titles: 'Basic, Premium, Family', descs: '100 GB storage|2 TB and VPN|2 TB shared with 5 people', meta: '₹130|₹650|₹975', selected: 1, style: 'cards', allDesc: true, accent: M3, radius: 16, width: 340 }],
        ['Interest tiles', 'Tiles with tonal icon containers.', { titles: 'News, Sports, Tech, Music', icons: 'Newspaper, Trophy, Cpu, Music', selected: 2, style: 'tiles', accent: M3, radius: 16, width: 340 }],
      ],
    }),
  },
  {
    id: 'segmented',
    name: 'Segmented control',
    category: 'controls',
    description: 'Switch between peer views of the same content.',
    useCases: ['filters', 'dashboard', 'navigation'],
    variations: variations('segmented', 'segmented', {
      web: [
        ["Underline tabs with counts", "Shopify/Linear index header: 13.5px tabs with a 2px ink indicator on a 1px hairline, tinted count pills (10% accent on the active tab) so people see where the work is before clicking.", { frame: "page", width: 460, title: "Orders", items: "All, Unfulfilled, Unpaid, Archived", counts: "128, 12, 3, 4", selected: 1, style: "tabs", height: 40, gap: 20, accent: "#0f1115", rows: "#1042::Lumen Labs · 3 items::$420.00::Unfulfilled|#1039::Orbit Health · 1 item::$86.00::Unfulfilled" }],
        ["Segmented control", "Analytics range switcher (Vercel/Stripe): 30px recessed track with a 1px inner hairline, the selected segment raised white with ring + 1px shadow; sits on the card header opposite the metric.", { frame: "card", width: 460, title: "Revenue", subtitle: "$48,210", delta: "+12.4%", bars: "32, 41, 38, 52, 47, 58, 54, 66, 61, 72, 69, 84", items: "Day, Week, Month, Year", selected: 2, style: "segmented", height: 30, radius: 8, track: "#f1f1f3", accent: "#4f46e5" }],
        ["Filter pills", "Single-select category pills with counts: selected = ink fill with top highlight, others raised white; a dashed ‘Add filter’ pill ends the row. Scroll horizontally on narrow screens.", { frame: "toolbar", width: 480, title: "Templates", subtitle: "86 results", items: "All, Design, Product, Marketing", counts: "86, 24, 31, 18", selected: 0, style: "pills", height: 30, addLabel: "Filter" }],
      ],
      ios: [
        ["Segmented picker", "Picker(.segmented) under a large title: 32pt, 13pt semibold selection on a white knob with the system 8pt shadow; thin separators only between unselected segments.", { frame: "ios-nav", width: 360, title: "Activity", items: "Today, Week, Month, Year", selected: 1, style: "segmented", height: 32, radius: 9, rows: "Move::2,140 kcal::#ff2d55|Steps::58,302::#34c759|Stand::74 hrs::#007aff" }],
        ["Full-width tabs", "Profile sub-sections that fill the width: 15pt labels, 2pt label-colour indicator on a hairline; content (a photo grid) starts immediately below the tab bar.", { frame: "ios-profile", width: 360, title: "Mira Sol", subtitle: "@mirasol · Lisbon", rows: "1,284::followers|312::following", items: "Posts, Replies, Media", icons: "Grid3x3, MessageCircle, Image", selected: 2, style: "tabs", fill: true, height: 44, accent: "#000000" }],
        ["Scope pills (iOS 26)", "iOS 26 search scopes as capsules under the field: selected = label-colour fill with white 15pt semibold text, others on a 12% fill; results update live below.", { frame: "ios-search", width: 360, title: "maya", items: "All, People, Photos, Places", selected: 1, style: "glass-pills", height: 34, rows: "Maya Chen::Fennel Studio · Mutual friend|Maya Okafor::Lisbon · Follows you|Mayan Ruins Tour::Tulum · Saved place" }],
      ],
      android: [
        ["M3 segmented buttons", "SingleChoiceSegmentedButtonRow: 40dp, fully rounded outer corners, 1dp outline dividers, secondary-container fill and a check icon on the selection.", { frame: "m3-card", width: 360, title: "Calendar", items: "Day, Week, Month", selected: 1, style: "outlined", height: 40, rows: "Design crit::10:00 – 11:00 · Room 4::Now|Lunch with Ana::12:30 – 13:30 · Tasca::In 2h|Sprint planning::15:00 – 16:00 · Meet::Thu" }],
        ["Primary tabs", "PrimaryTabRow with icons + labels: 3dp indicator with rounded top corners sized to the label, primary colour on the active tab and an error badge for unread updates.", { frame: "m3-appbar", width: 360, title: "Pebble", items: "Chats, Updates, Calls", icons: "MessageSquare, CircleDot, Phone", selected: 0, badgeIndex: 1, badge: "3", style: "m3-tabs", fill: true, accent: "#6750a4", rows: "Ana Ruiz::See you at 7 at the usual place?::9:41|Marco Bianchi::Flights booked ✈︎::9:12|Priya Nair::Voice message (0:42)::Tue" }],
        ["Filter chips", "M3 filter chips (32dp, 8dp corners) under a search bar: selected chip swaps the outline for secondary-container fill and a leading check; results in an Expressive grouped list.", { frame: "m3-search", width: 360, title: "coffee near me", items: "Open now, Top rated, Under ₹500", selected: 0, style: "chips", height: 32, rows: "Fennel Roasters::4.8 ★ · 350 m · Open till 9 PM::₹₹|Slow Bloom Café::4.6 ★ · 600 m · Open till 11 PM::₹|Paper Planes::4.5 ★ · 1.1 km · Open 24h::₹₹" }],
      ],
    }),
  },
  {
    id: 'banner',
    name: 'Banner',
    category: 'views',
    description: 'Persistent page- or section-level message with the action that resolves it.',
    useCases: ['feedback', 'notifications', 'checkout', 'settings'],
    variations: variations('banner', 'banner', {
      web: [
        ['Info with actions', 'Announces something new; dismissible because nothing is wrong.', { tone: 'info', style: 'subtle', title: 'Scheduled reports are here', body: 'Send a weekly summary to your team every Monday morning.', action: 'Set up report', secondary: 'Not now', dismiss: true, width: 420 }],
        ['Warning with accent bar', 'Needs attention soon; the leading bar keeps it calm on white surfaces.', { tone: 'warning', style: 'outline', title: 'Payouts paused', body: 'Verify your bank account to resume payouts. This takes about 2 minutes.', action: 'Verify account', width: 420 }],
        ['Critical, solid', 'Something is broken now; reserve solid fills for this.', { tone: 'critical', style: 'solid', title: 'Payment failed', body: 'Your card ending 4242 was declined. Update it to keep your workspace active.', action: 'Update card', width: 420 }],
      ],
      ios: [
        ['Success', 'Tinted, rounded 12pt; confirm and move on.', { tone: 'success', style: 'subtle', title: 'Backup complete', body: 'All 1,248 photos are safe in iCloud.', width: 340, radius: 12 }],
        ['Inline warning', 'No container: sits under a section header in a grouped list.', { tone: 'warning', style: 'inline', title: 'iPhone storage almost full', body: 'You can free up 4.2 GB by offloading unused apps.', action: 'Review', width: 340 }],
        ['Info card', 'Explains a setting’s consequence before people change it.', { tone: 'info', style: 'subtle', body: 'Turning this off stops location-based reminders on all your devices.', width: 340, radius: 12 }],
      ],
      android: [
        ['Tonal info', 'Surface-tinted message with a text button.', { tone: 'info', style: 'subtle', title: 'Update available', body: 'Version 4.2 adds offline mode and faster sync.', action: 'Update', secondary: 'Later', width: 340, radius: 16 }],
        ['Outlined error', 'Inline error for a failed sync.', { tone: 'critical', style: 'outline', title: 'Couldn’t sync', body: 'Check your connection and try again.', action: 'Retry', width: 340, radius: 16 }],
        ['Success', 'Confirms a completed setup step.', { tone: 'success', style: 'subtle', body: 'Fingerprint added. You can now unlock with your fingerprint.', width: 340, radius: 16 }],
      ],
    }),
  },
  {
    id: 'search',
    name: 'Search bar',
    category: 'controls',
    description: 'Find content or jump anywhere, with recent and suggested results.',
    useCases: ['search', 'filters', 'navigation'],
    variations: variations('search', 'search', {
      web: [
        ["Command palette (⌘K)", "Raycast/Linear-style ⌘K palette: 52px input with live caret, grouped results, an AI-native ‘Ask Lumen’ row with a gradient sparkle tile, the highlighted row shows its shortcut, and a hint footer.", { style: "command", width: 480, title: "Orbit", value: "inv", shortcut: "esc", suggestions: "@Ask AI|Ask Lumen: “which invoices are overdue?”::Sparkles::Tab|@Jump to|Invoices::Receipt::G I|Invoice FEN-2041 — Lumen Labs::FileText::|@Actions|Create invoice::Plus::C|Invite member::UserPlus::", highlight: 1, accent: "#4f46e5" }],
        ["With suggestions", "Focused field (1px accent + 4px ring) with grouped results: recent queries then entities; the matched text stays regular and the rest bolds, the first row is pre-selected with ↵ so Enter works.", { style: "field", width: 420, value: "invoice", suggestions: "@Recent|invoice overdue::Clock|@Invoices|Invoice FEN-2041 — Lumen Labs · Due Oct 30::Receipt::$4,200|Invoice FEN-2038 — Northwind Co. · Paid::Receipt::$1,180|@Actions|Create invoice::Plus", highlight: 1, height: 40, radius: 10, accent: "#4f46e5" }],
        ["Search + filter", "Index toolbar: 36px field with ⌘F hint beside a same-height Filter button carrying a count badge; active filters render as removable tinted chips with ‘Clear all’, results below.", { style: "field", filter: true, filterCount: "2", width: 460, title: "Invoices", resultCount: "3 of 128", placeholder: "Search invoices", shortcut: "⌘F", chips: "Status: Overdue|Amount > $500", rows: "FEN-2041::Lumen Labs::$4,200.00::Overdue|FEN-2033::Orbit Health::$860.00::Overdue|FEN-2017::Northwind Co.::$1,180.00::Overdue", height: 36, radius: 8, accent: "#4f46e5" }],
      ],
      ios: [
        ["Bottom search (iOS 26)", "iOS 26 moves .searchable to the bottom toolbar on iPhone: a 48pt Liquid Glass capsule with mic, beside a separate glass compose button, floating over the list.", { style: "ios26", width: 360, frameHeight: 440, title: "Notes", placeholder: "Search", rows: "Lisbon offsite::Flights booked, need hotel near Alfama::9:41|Q4 launch checklist::Copy review, App Store screenshots::Yesterday|Book list::Tomorrow and Tomorrow and Tomorrow…::Mon|Recipes::Shakshuka for 4, more cumin::Sun|Ideas::Pebble widgets for the lock screen::Sat", accent: "#ff9500" }],
        ["Active with Cancel", "While typing, Cancel appears and a Top Hit card leads, then completions with the typed text de-emphasised and the completion in label colour; ↖ fills the field without searching.", { style: "ios", width: 360, value: "coffee", topHit: "Fennel Roasters::Coffee shop · 350 m · Open", suggestions: "@Suggestions|coffee shops nearby::Search|coffee grinder::Search|coffee table books::Search", accent: "#007aff" }],
        ["Scoped search", "Mail-style: focused empty field with mic, a segmented scope bar (All Mailboxes / Current Mailbox) and recent searches as capsules with a Clear action.", { style: "ios", width: 360, placeholder: "Search in Mail", focused: true, scopes: "All Mailboxes, Inbox", scope: 0, recent: "invoice|Lisbon flights|Priya|receipts October", accent: "#007aff" }],
      ],
      android: [
        ["M3 search bar", "Gmail-style M3 search bar: 56dp full pill on surface-container-high with leading menu and trailing 32dp avatar; it is the top app bar, content scrolls beneath.", { style: "m3", width: 360, placeholder: "Search in mail", avatar: "AR", title: "Primary", rows: "Priya Nair::Contract v3 — final comments before Friday::10:42|Fennel Studio::Your invoice FEN-2041 is ready::9:15|Marco Bianchi::Lisbon offsite — flights booked::Tue" }],
        ["Search view", "Expanded M3 SearchView: back arrow, live caret and clear, a divider, then history rows (24dp icons, 56dp) with the query in regular and the completion emphasised; ↖ inserts the suggestion.", { style: "m3-view", width: 360, value: "pharm", suggestions: "@Recent|pharmacy open now::History|pharmacy near Indiranagar::History|@Suggestions|Pharmacy — Apollo, 12th Main::MapPin::1.2 km · Open 24 hours|pharmacist jobs::Search", accent: "#6750a4" }],
        ["Docked field + filter", "In-screen docked search (56dp pill) with a tonal 16dp-corner filter button carrying an error badge; filter chips and results sit directly under it.", { style: "docked", filter: true, filterCount: "2", width: 360, placeholder: "Search contacts", chips: "Favourites|Work|Family", rows: "Ana Ruiz::Mobile · +91 98450 12345::Phone|Marco Bianchi::Work · Fennel Studio::Mail|Priya Nair::Mobile · +91 99001 22334::Phone", height: 56, radius: 28, accent: "#6750a4" }],
      ],
    }),
  },
  {
    id: 'empty-state',
    name: 'Empty state',
    category: 'views',
    description: 'What belongs here, why it matters and the one action that fills it.',
    useCases: ['empty-state', 'onboarding', 'search'],
    variations: variations('empty', 'empty', {
      web: [
        ['Centred with actions', 'First-use state: name the content, give the value, one primary and one secondary action.', { style: 'centered', icon: 'Inbox', rings: true, title: 'No orders yet', body: 'Orders appear here as soon as customers check out. Share your store to get the first one.', action: 'Share store', secondary: 'Import orders', accent: WEB, width: 380 }],
        ['Upload drop zone', 'Dashed border signals a drop target.', { style: 'card', dashed: true, icon: 'CloudUpload', title: 'Upload your first file', body: 'Drag and drop files here, or browse. PDF, PNG or JPG up to 20 MB.', action: 'Browse files', actionIcon: 'Upload', accent: WEB, width: 380 }],
        ['No results', 'Echo the query and give a way out; never just “No data”.', { style: 'inline', icon: 'SearchX', title: 'No results for “cliamte report”', body: 'Check the spelling or clear filters to see more results.', secondary: 'Clear filters', accent: '#667085', width: 380 }],
      ],
      ios: [
        ['ContentUnavailableView', 'Apple’s built-in empty view: symbol, title, description, one action.', { style: 'centered', icon: 'Inbox', title: 'No Messages', body: 'Messages from your team will appear here.', action: 'Start a Chat', actionRadius: 12, actionHeight: 44, accent: IOS, width: 320 }],
        ['No search results', 'Search-specific empty view.', { style: 'centered', icon: 'Search', title: 'No Results for “Lisbon”', body: 'Check the spelling or try a new search.', accent: '#8e8e93', width: 320 }],
        ['Offline', 'Explains the cause and offers retry.', { style: 'centered', icon: 'WifiOff', title: 'You’re Offline', body: 'Connect to the internet to see your latest trips.', action: 'Try Again', actionRadius: 12, actionHeight: 44, accent: IOS, width: 320 }],
      ],
      android: [
        ['M3 empty list', 'Tonal icon, title-medium, filled pill button.', { style: 'centered', icon: 'Inbox', title: 'No files yet', body: 'Files you upload or share will show up here.', action: 'Upload', actionIcon: 'Plus', actionRadius: 20, accent: M3, width: 320 }],
        ['Card', 'Empty section inside a dashboard card.', { style: 'card', icon: 'CalendarX', title: 'No upcoming events', body: 'Events from your connected calendars appear here.', action: 'Connect calendar', actionRadius: 20, accent: M3, radius: 16, width: 320 }],
        ['Inline', 'Compact empty row for a section list.', { style: 'inline', icon: 'Bell', title: 'You’re all caught up', body: 'New notifications will appear here.', accent: M3, width: 320 }],
      ],
    }),
  },
];
