/**
 * Navigation bars, overlays and imagery: tab bar, toolbar, top navigation bar, action sheet,
 * coach marks, drawer, full-screen overlay, tooltip, logo and photo (renderers in
 * src/renderers/nav2.tsx). Brands in logos and copy are fictional.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

export const NAV2: LibraryItem[] = [
  {
    id: 'tab-bar',
    name: 'Tab bar',
    category: 'views',
    description: 'Persistent bottom navigation between the 3–5 top-level sections of an app.',
    useCases: ['navigation', 'media', 'communication', 'dashboard'],
    variations: variations('tab-bar', 'tab-bar', {
      web: [
        ['Mobile-web bottom bar', 'Fixed 60px bar plus safe-area inset; icon over 11px label, filled icon and accent colour for the current page, aria-current="page" on the link.', { style: 'web', items: 'Home, Search, Saved, Bag, Account', icons: 'House, Search, Heart, ShoppingBag, User', selected: 0, badgeAt: 3, badgeText: '2', accent: '#101828', context: 'shop', width: 375, height: 380 }],
        ['Centre create action', 'Social and creator apps put the primary verb in the middle slot as a raised button; keep it visually distinct from destinations so it doesn’t read as a tab.', { style: 'web', items: 'Home, Discover, Inbox, Profile', icons: 'House, Compass, MessageCircle, User', selected: 1, badgeAt: 2, badgeText: '5', centerAction: 'Plus', centerBg: '#ff3b5c', accent: '#ffffff', dark: true, context: 'listen', width: 375, height: 380 }],
        ['Floating expanding pill', 'PWA-style dark pill floating 20px above the edge; only the active tab shows its label so 4–5 destinations fit in ~300px.', { style: 'web-pill', items: 'Home, Trips, Saved, Inbox', icons: 'House, Ticket, Heart, Inbox', selected: 1, badgeAt: 3, accent: '#3b5bdb', context: 'trips', width: 375, height: 380 }],
      ],
      ios: [
        ['Standard translucent', 'iOS tab bar: 49pt tall plus 34pt home-indicator inset, 3–5 items, 10pt labels, filled SF Symbol and tint for the selected tab. Here with a mini player docked above (Apple Music pattern).', { style: 'ios', items: 'Home, New, Radio, Library, Search', icons: 'House, LayoutGrid, Radio, Library, Search', selected: 0, accent: '#fa2d48', context: 'music', miniPlayer: true, width: 375, height: 420 }],
        ['iOS 26 Liquid Glass', 'In iOS 26 the tab bar floats as a translucent glass capsule over content; Search becomes its own circle (Tab role: .search) and the bar can minimise on scroll.', { style: 'glass', items: 'Explore, Trips, Saved, Profile', icons: 'Compass, Ticket, Heart, User', selected: 0, search: true, accent: IOS, context: 'scene', scene: 'mountains', eyebrow: 'TRENDING THIS WEEK', headline: 'Dolomites hut-to-hut', subline: '7 days · From $1,240 · ★ 4.9', width: 375, height: 480 }],
        ['Badged messaging tabs', 'Badge counts sit on the icon’s top-right in system red; use .badge(n) only for actionable unread items, never for marketing.', { style: 'ios', items: 'Chats, Calls, Contacts, Settings', icons: 'MessageCircle, Phone, Users, Settings', selected: 0, badgeAt: 0, badgeText: '12', accent: IOS, context: 'chats', width: 375, height: 420 }],
      ],
      android: [
        ['M3 navigation bar', 'NavigationBar: 80dp tall, surface-container, 64×32dp secondary-container pill behind the active icon, 12sp labels, 3–5 destinations.', { style: 'm3', items: 'Explore, Saved, Trips, Inbox', icons: 'Compass, Heart, Ticket, Inbox', selected: 0, badgeAt: 3, badgeText: '3', context: 'trips', width: 360, height: 420 }],
        ['Large and small badges', 'Badge: 6dp dot for “something new”, 16dp large badge with a count (cap at 999+). Uses the error colour role.', { style: 'm3', items: 'Mail, Chat, Spaces, Meet', icons: 'Mail, MessageSquare, Users, Video', selected: 0, badgeAt: 0, badgeText: '99+', context: 'chats', width: 360, height: 420 }],
        ['Selected label only (dark)', 'alwaysShowLabel = false: unselected destinations show icons only and centre vertically. Works for 4–5 well-known icons; keep labels when icons are ambiguous.', { style: 'm3', items: 'Home, Search, Library, Premium', icons: 'House, Search, Library, Sparkles', selected: 2, labels: 'selected', dark: true, context: 'listen', width: 360, height: 420 }],
      ],
    }),
  },
  {
    id: 'toolbar',
    name: 'Toolbar',
    category: 'views',
    description: 'A row of contextual actions for the current document, selection or screen.',
    useCases: ['editing', 'files', 'media', 'collaboration'],
    variations: variations('toolbar', 'toolbar', {
      web: [
        ['Docs-style editor toolbar', 'Grouped by job (history · style · inline formatting · insert · lists) with 1px dividers; pressed states use aria-pressed. A single 40px pill row keeps the page calm.', { kind: 'docs', groups: 'Undo2, Redo2, Printer|~Normal text, ~Inter, #11|Bold, Italic, Underline, Baseline|Link, MessageSquarePlus, Image|ListChecks, List, ListOrdered', active: 'Bold', docTitle: 'Q4 Launch Plan', heading: 'Launch timeline', before: 'Beta opens to the first 500 waitlist teams on ', selection: 'Monday, November 3', after: '. Pricing goes live two weeks later, once onboarding completion is above 60% and support volume is stable.', width: 560, height: 300 }],
        ['Floating selection toolbar', 'Notion/Medium pattern: appears 8px above the selection with only inline actions; the AI action gets its own colour so it isn’t mistaken for formatting.', { kind: 'bubble', groups: '~Text|Bold, Italic, Underline, Strikethrough, Code|Link|MessageSquare:Comment|Sparkles:Ask AI', active: 'Italic', heading: 'Design principles', before: 'Every screen should answer one question: ', selection: 'what can I do next?', after: ' If the answer needs a tooltip, the screen is doing too much.', accent: WEB, width: 520, height: 280 }],
        ['Bulk-action bar', 'Appears only when rows are selected, floating 24px above the table with the count first, then 3–4 verbs; destructive last and tinted. Announce the count with aria-live.', { kind: 'bulk', checked: '0, 2, 3', count: '3 selected', actions: 'Download:Export, Send:Send reminder, Archive:Archive, Trash2:Delete', dangerLast: true, width: 560, height: 380 }],
      ],
      ios: [
        ['Mail bottom toolbar', 'Bottom toolbar: 44pt plus home-indicator inset, translucent bar material. Mail puts status text in the middle (ToolbarItem placement .status) between filter and compose.', { kind: 'ios-bottom', context: 'mail', icons: 'ListFilter, SquarePen', centerTitle: 'Updated Just Now', centerSub: '12 Unread', accent: IOS, width: 375, height: 600 }],
        ['Safari-style toolbar', 'Five evenly spaced 44pt targets under a bottom address field; disabled items (Forward) go grey rather than disappearing so the layout never jumps.', { kind: 'ios-bottom', context: 'safari', icons: 'ChevronLeft, ChevronRight, Share, BookOpen, Copy', address: 'lisboa.travel', accent: IOS, width: 375, height: 640 }],
        ['Photo edit toolbar', 'Dark editing chrome: Cancel/Done in the nav bar (Done in yellow), round adjustment tools with the active value inside the ring, a tick dial and mode tabs at the bottom.', { kind: 'ios-photo', tools: 'WandSparkles, Sun, Contrast, SunDim, Aperture', toolLabels: 'Auto, Exposure, Contrast, Brightness, Vignette', toolSelected: 1, value: '+24', tabs: 'SlidersHorizontal, Blend, Crop', scene: 'ocean', accent: '#ffd60a', width: 375, height: 680 }],
      ],
      android: [
        ['Bottom app bar with FAB', 'BottomAppBar: 80dp, surface-container, up to 4 icon actions on the left and the FAB on the right using primary-container with 16dp corners.', { kind: 'm3-bottom', icons: 'SquareCheck, Brush, Mic, Image', fab: 'Plus', width: 360, height: 600 }],
        ['Floating toolbar + FAB', 'M3 Expressive floating toolbar: 64dp pill floating 16dp above content, standard colours over a map; the paired FAB holds the primary action.', { kind: 'm3-floating', icons: 'Layers, Bookmark, Share2, EllipsisVertical', fab: 'Navigation', context: 'map', width: 360, height: 600 }],
        ['Vibrant floating toolbar', 'Vibrant colour scheme (primary-container) when the toolbar must stand out over imagery; the toggled tool gets a filled primary container.', { kind: 'm3-floating', icons: 'Crop, SlidersHorizontal, Sparkles, Pencil', selected: 2, vibrant: true, fab: 'Check', context: 'photo', scene: 'aurora', width: 360, height: 600 }],
      ],
    }),
  },
  {
    id: 'top-nav',
    name: 'Top navigation bar',
    category: 'views',
    description: 'The bar at the top of a screen or site that shows where you are and the main ways out.',
    useCases: ['navigation', 'search', 'dashboard', 'marketing'],
    variations: variations('top-nav', 'top-nav', {
      web: [
        ['App header', '60px header: logo, 3–5 section links with a 2px active underline, a ⌘K search trigger, notifications and avatar. Wrap the links in <nav> and mark the current one aria-current="page".', { kind: 'web-app', brand: 'Atlas', mark: 'kite', links: 'Overview, Trips, Bookings, Reports', active: 1, accent: WEB, width: 560 }],
        ['Marketing nav with CTA', 'Transparent over the hero, 4–5 links (dropdowns marked with a chevron), a quiet “Sign in” and one high-contrast pill CTA.', { kind: 'web-marketing', brand: 'Fernway', mark: 'leaf', links: 'Product ▾, Pricing, Customers', cta: 'Try free', pill: 'Receipts now match themselves', headline: 'Expense reports that write themselves.', sub: 'Snap a receipt, we do the rest — categorised, policy-checked and synced to your books.', accent: '#5b4ef5', dark: true, width: 560 }],
        ['Mobile-web header', '56px: hamburger, centred wordmark, search and bag with count. 44px touch targets; an optional announcement bar sits above, never inside, the header.', { kind: 'web-mobile', brand: 'FERNWAY', cart: '2', announcement: 'Free shipping over $75 · 30-day returns', accent: '#c2410c', width: 375 }],
      ],
      ios: [
        ['Inline title with back', 'Standard 44pt navigation bar: back chevron labelled with the previous screen’s title, 17pt semibold centred title, optional text button on the right.', { kind: 'ios-inline', title: 'Notifications', back: 'Settings', right: '', accent: IOS, width: 375, height: 480 }],
        ['Large title with search', '34pt bold large title that collapses to inline on scroll, with an attached search field (.searchable). Use on top-level screens only.', { kind: 'ios-large', title: 'Messages', left: 'Edit', actions: 'SquarePen', placeholder: 'Search', accent: IOS, width: 375, height: 580 }],
        ['iOS 26 glass buttons', 'iOS 26 bar buttons float as Liquid Glass circles and grouped capsules over edge-to-edge content; the bar itself has no background until content scrolls under it.', { kind: 'ios-glass', title: 'Alfama Rooftop Loft', subtitle: 'Entire loft · 2 guests · 1 bedroom · 1 bath', actions: 'Share, Heart', scene: 'city', accent: IOS, width: 375, height: 620 }],
      ],
      android: [
        ['Small top app bar', 'TopAppBar: 64dp, 22sp title, navigation icon plus up to 3 actions (overflow the rest). Container switches to surface-container when content scrolls beneath.', { kind: 'm3-small', title: 'Trip details', navIcon: 'ArrowLeft', actions: 'Share2, EllipsisVertical', scrolled: true, width: 360, height: 480 }],
        ['Center-aligned', 'CenterAlignedTopAppBar for the app’s home screen: one leading icon, centred title, a single trailing action or avatar.', { kind: 'm3-center', title: 'Wanderlog', navIcon: 'Menu', avatar: true, width: 360, height: 480 }],
        ['Large top app bar', 'LargeTopAppBar: 152dp expanded with a 28sp headline that collapses into the 64dp row on scroll (exitUntilCollapsed). MediumTopAppBar is 112dp / 24sp.', { kind: 'm3-large', size: 'large', title: 'Lisbon, Oct 31 – Nov 5', navIcon: 'ArrowLeft', actions: 'UserPlus, EllipsisVertical', width: 360, height: 520 }],
      ],
    }),
  },
  {
    id: 'action-sheet',
    name: 'Action sheet',
    category: 'overlays',
    description: 'A modal set of choices about the current item, sliding up from the bottom edge.',
    useCases: ['destructive', 'share', 'files', 'media'],
    variations: variations('action-sheet', 'action-sheet', {
      web: [
        ['Mobile-web action sheet', 'Bottom sheet with 18px top corners, 50px rows with 20px icons and a full-width Cancel. role="dialog", focus moves into the sheet and Escape closes it.', { kind: 'web-list', context: 'product', title: 'Linen Overshirt — Sand', message: 'Size M · $89.00', options: 'Save to wishlist|Find in store|Size guide|Report a problem', icons: 'Heart, Store, Ruler, Flag', width: 375, height: 640 }],
        ['Inset confirm (destructive)', 'iOS-inspired inset cards for a destructive choice on mobile web: title and consequence on top, red action first, Cancel separated below.', { kind: 'web-inset', context: 'product', title: 'Remove from bag?', message: 'Linen Overshirt — Sand, size M. You can move it to your wishlist instead.', options: 'Remove item|Move to wishlist', destructive: 0, width: 375, height: 640 }],
        ['Share sheet', 'Use navigator.share() where supported; this is the fallback: 4 share targets plus a copy-link field with an inline Copy button.', { kind: 'web-share', context: 'product', title: 'Share this item', targets: 'MessageCircle:Message:#22c55e, Mail:Email:#3b82f6, QrCode:QR code, Ellipsis:More', url: 'fernway.com/p/linen-overshirt', accent: '#101828', width: 375, height: 640 }],
      ],
      ios: [
        ['Destructive action sheet', '.confirmationDialog: options in a 13pt-radius blurred container, 20pt text, destructive in red, a separate bold Cancel. Explain the consequence in the message.', { kind: 'ios-action', context: 'photo', message: 'This photo will be deleted from iCloud Photos on all your devices.', options: 'Delete Photo', destructive: 0, width: 375, height: 680 }],
        ['Share sheet', 'System share sheet (ShareLink): item preview, AirDrop and people suggestions, the app row, then actions as a grouped list.', { kind: 'ios-share', context: 'chats', title: 'Alfama Rooftop Loft', message: 'fernway.com', scene: 'city', people: 'Maya Chen, Daniel Costa, Arjun Mehta, Priya Nair', apps: 'Messages, Mail, Notes, Reminders', options: 'Copy|Add to Reading List|Add Bookmark', icons: 'Copy, Glasses, Book', width: 375, height: 700 }],
        ['Leave group', 'Title the sheet with the subject, put the destructive option first and keep a safe alternative (Mute) next to it.', { kind: 'ios-action', context: 'chats', title: 'Leave “Lisbon trip 🇵🇹”?', message: 'You won’t get new messages from this group.', options: 'Leave Group|Mute for 8 Hours', destructive: 0, width: 375, height: 680 }],
      ],
      android: [
        ['Modal bottom sheet menu', 'ModalBottomSheet: surface-container-low, 28dp top corners, 32×4dp drag handle, 56dp list items with 24dp icons. Scrim at 32% black.', { kind: 'm3-menu', context: 'files', title: 'Lisbon itinerary.pdf', message: 'PDF · 2.4 MB', headerIcon: 'FileText', options: 'Share|Make available offline|Rename|Move to|Delete', icons: 'Share2, CloudDownload, Pencil, FolderInput, Trash2', destructive: 4, width: 360, height: 680 }],
        ['Android sharesheet', 'System sharesheet: content preview with Copy/Edit chips, Direct Share targets (people + app badge) and the app grid.', { kind: 'm3-share', context: 'files', title: 'Lisbon itinerary.pdf', message: 'PDF · 2.4 MB', people: 'Maya Chen, Daniel Costa, Arjun Mehta, Priya Nair', apps: 'Email, Drive, Quick Share, Chat, Keep, Print, Bluetooth', width: 360, height: 680 }],
        ['Message actions', 'No header when the context is obvious: long-press a conversation and act. Keep to 4–6 items.', { kind: 'm3-menu', context: 'chats', options: 'Pin|Mark as unread|Mute notifications|Archive|Delete conversation', icons: 'Pin, MessageSquareDot, BellOff, Archive, Trash2', destructive: 4, width: 360, height: 640 }],
      ],
    }),
  },
  {
    id: 'coach-marks',
    name: 'Coach marks',
    category: 'overlays',
    description: 'Contextual hints that point at real UI to teach a feature in place.',
    useCases: ['onboarding', 'navigation', 'marketing'],
    variations: variations('coach-marks', 'coach-marks', {
      web: [
        ['Spotlight step', 'Dim everything except the target (a hole via a 9999px spread shadow), anchor a step card with “Step 1 of 3”, Skip and Next. Keep tours to 3–5 steps.', { kind: 'spotlight', title: 'Create your first invoice', body: 'Add a customer and line items — we’ll calculate tax and send a payment link.', step: 1, total: 3, next: 'Next', accent: WEB, width: 560, height: 380 }],
        ['Product-tour popover', 'Intercom/Appcues style: an illustrated popover anchored to the sidebar item it explains, with Back/Next and progress. Only light dimming so the page stays readable.', { kind: 'tour', navItem: 3, title: 'Reports just got smarter', body: 'Revenue, ageing and cash-flow reports now update in real time and export straight to your accountant.', step: 2, total: 4, next: 'Next', accent: '#6941c6', width: 560, height: 380 }],
        ['Hotspot beacon', 'A pulsing dot invites discovery without blocking work; the tip opens on click and is dismissed for good with “Got it”.', { kind: 'beacon', title: 'Select rows for bulk actions', body: 'Tick several invoices to export, send reminders or archive them in one go.', next: 'Got it', accent: WEB, width: 560, height: 380 }],
      ],
      ios: [
        ['TipKit inline tip', 'TipView inline in content: SF Symbol, title, message, optional action and a close button. TipKit handles frequency and never-show-again.', { kind: 'tip-inline', icon: 'Sparkles', title: 'Share trips with friends', body: 'Invite travel buddies to plan together — everyone sees bookings and can add ideas.', action: 'Invite People', accent: IOS, width: 375, height: 600 }],
        ['Popover tip', '.popoverTip anchored to a toolbar button with an arrow; no dimming, dismisses on tap outside. One tip at a time.', { kind: 'tip-popover', icon: 'Plane', title: 'Add a trip from email', body: 'Forward booking confirmations to trips@fernway.app and we’ll build the itinerary.', accent: IOS, width: 375, height: 600 }],
        ['Spotlight onboarding', 'For a first-run walkthrough: 72% dim with a circular cut-out on the control, large white copy and a pill Next. Keep it skippable.', { kind: 'ios-spotlight', title: 'Start a group chat', body: 'Tap here to plan the Lisbon trip with everyone in one place.', step: 1, total: 3, next: 'Next', accent: IOS, width: 375, height: 620 }],
      ],
      android: [
        ['Rich tooltip', 'M3 RichTooltip: surface-container, 12dp corners, title-small subhead, body text and text-button actions. Persistent until dismissed.', { kind: 'm3-rich', anchorIcon: 'UserPlus', title: 'Invite your travel group', body: 'Everyone you add can see bookings, vote on plans and split costs.', action: 'Learn more', next: 'Got it', width: 360, height: 520 }],
        ['Feature discovery', 'Material feature-discovery pattern: a primary-coloured circle expands from the FAB with a white halo around it and two lines of copy.', { kind: 'm3-discovery', fab: 'Plus', title: 'Add a plan in seconds', body: 'Paste a booking link or snap a ticket and it lands on the right day.', accent: M3, width: 360, height: 620 }],
        ['New destination highlight', 'Spotlight a navigation bar item when a new section ships, with a rich tooltip pointing down at it and a “New” badge.', { kind: 'm3-nav', navItem: 2, title: 'Trips has moved', body: 'All your bookings, tickets and shared itineraries now live here.', next: 'Show me', width: 360, height: 580 }],
      ],
    }),
  },
  {
    id: 'drawer',
    name: 'Drawer',
    category: 'overlays',
    description: 'A panel that slides in from an edge for navigation, details or filters without leaving the page.',
    useCases: ['navigation', 'filters', 'settings', 'admin'],
    variations: variations('drawer', 'drawer', {
      web: [
        ['Detail panel (right)', '320–480px panel over a dimmed page: header with status and close, key fields, footer actions pinned to the bottom. Focus-trapped, Escape closes.', { kind: 'web-right', title: 'INV-2040', status: 'Overdue', primary: 'Send reminder', drawerWidth: 340, accent: WEB, width: 560, height: 440 }],
        ['Mobile-web nav drawer', 'Left drawer ~80% of the viewport: top-level categories with chevrons, account links below a divider, locale in the footer.', { kind: 'web-left-mobile', items: 'New In|Women|Men|Linen Shop|Sale', active: 3, drawerWidth: 300, width: 375, height: 640 }],
        ['Filters drawer', 'Right drawer for filters on a results page: grouped checkboxes with counts, size chips, a range slider and one primary “Show N results” button.', { kind: 'web-filters', title: 'Filters', primary: 'Show 42 results', drawerWidth: 320, accent: '#101828', width: 560, height: 460 }],
      ],
      ios: [
        ['Large sheet (form)', 'On iPhone, sheets replace drawers: .sheet with the .large detent, the screen behind scales back, nav bar with Cancel / title / Add.', { kind: 'ios-sheet-large', title: 'New Event', rows: 'Dinner at Taberna da Rua|Rua da Saudade 8, Lisbon|All-day = toggle|Starts = Nov 1, 2026 · 20:30|Ends = Nov 1, 2026 · 22:30|Alert = 30 min before', accent: IOS, width: 375, height: 680 }],
        ['Medium detent (iOS 26)', 'Maps-style place card at a medium detent, inset as a floating glass sheet in iOS 26; the map stays interactive behind it (.presentationBackgroundInteraction).', { kind: 'ios-sheet-medium', title: 'Miradouro da Senhora do Monte', subtitle: 'Viewpoint · Graça · 1.2 km', detentTop: 330, accent: IOS, width: 375, height: 660 }],
        ['iPad sidebar', 'NavigationSplitView sidebar: large title, SF Symbol rows tinted with the accent, selected row filled; sections for secondary locations.', { kind: 'ios-sidebar', title: 'Browse', items: 'Recents|Shared|Favorites|Tags', icons: 'Clock, Users, Star, Tag', sections: 'Locations|iCloud Drive|On My iPad', active: 0, drawerWidth: 220, accent: IOS, width: 560, height: 420 }],
      ],
      android: [
        ['Modal navigation drawer', 'ModalDrawerSheet: up to 360dp wide, 16dp end corners, title-small headline, 56dp items with a full-height secondary-container active pill and trailing counts.', { kind: 'm3-modal-nav', title: 'Mail', items: 'Inbox|Starred|Sent|Drafts|Trash', icons: 'Inbox, Star, Send, File, Trash2', counts: '24|||3|', active: 0, section: 'Labels', labels: 'Travel, Receipts', drawerWidth: 320, width: 400, height: 720 }],
        ['Bottom navigation drawer', 'Bottom sheet holding navigation destinations — reachable one-handed on tall phones. Same item anatomy as the side drawer.', { kind: 'm3-bottom-nav', title: 'Switch account view', items: 'All inboxes|Personal|Work · Northpeak|Spam', icons: 'Inbox, User, Building2, ShieldAlert', counts: '31|24|7|', active: 1, width: 400, height: 680 }],
        ['Modal side sheet', 'Side sheet for filters on tablets/foldables: 16dp start corners, headline + close, filter chips and a range slider, Save/Reset at the bottom.', { kind: 'm3-side-sheet', title: 'Filters', items: 'Wi-Fi|Kitchen|Washer|Air conditioning|Balcony|Pool', selectedCount: 2, drawerWidth: 300, width: 560, height: 460 }],
      ],
    }),
  },
  {
    id: 'fullscreen-overlay',
    name: 'Full-screen overlay',
    category: 'overlays',
    description: 'A focused layer that takes over the whole screen for media, scanning, editing or a big moment.',
    useCases: ['media', 'checkout', 'search', 'feedback'],
    variations: variations('fullscreen-overlay', 'fullscreen-overlay', {
      web: [
        ['Photo lightbox', 'Near-black backdrop, image contained, counter top-left, close top-right, arrows on the edges, caption + credit below. Arrow keys and Escape work.', { kind: 'lightbox', counter: '3 / 12', scene: 'sunset', caption: 'Sunset over the Tagus from Miradouro de Santa Catarina', credit: 'Maya Chen · Oct 31, 2026 · iPhone 17 Pro', width: 560, height: 440 }],
        ['Success celebration', 'Big check with soft halo, plain-language title, the exact amount and recipient, a summary, then one primary Done. Confetti only for genuine wins.', { kind: 'success', title: 'Payment sent', body: '$412.50 is on its way to Arjun Mehta.', rows: 'From = Everyday •••• 4021|Arrives = Instantly|Reference = October rent', primary: 'Done', secondary: 'Share receipt', tone: '#12b76a', width: 375, height: 680 }],
        ['Mobile-web search takeover', 'Search expands to fill the viewport: back arrow, focused field, recents, then highlighted matches and rich suggestions.', { kind: 'search', query: 'lisb', recent: 'Porto, Madeira in March, Sintra day trip', accent: '#e11d48', width: 375, height: 640 }],
      ],
      ios: [
        ['Payment “Done” cover', '.fullScreenCover for a terminal confirmation: card + check, large amount, “Done” title, success haptic, a single prominent button.', { kind: 'ios-done', eyebrow: 'Halvio Card', amount: '$186.00', title: 'Done', body: 'Paid to Alfama Rooftop Loft for Oct 31 – Nov 5.', primary: 'Done', secondary: 'View Receipt', accent: IOS, width: 375, height: 680 }],
        ['QR scanner', 'Camera cover: dimmed preview with a 250pt rounded viewfinder and corner brackets, glass close and torch buttons, one-line hint below.', { kind: 'ios-scan', title: 'Scan QR Code', hint: 'Point at the code on the parking meter', secondary: 'Enter Code Manually', width: 375, height: 680 }],
        ['Photo viewer', 'Immersive black viewer: glass back/Edit, date title, Live badge, filmstrip and glass action buttons (Share, Favourite, Info, Delete).', { kind: 'ios-viewer', title: 'Today', subtitle: '9:41 AM · Dolomites', scene: 'mountains', width: 375, height: 680 }],
      ],
      android: [
        ['Full-screen dialog', 'M3 full-screen dialog for complex input on phones: close X, title, “Save” text button top-right, outlined fields below.', { kind: 'm3-dialog', title: 'New event', primary: 'Save', fields: 'Title = Dinner at Taberna da Rua|Date = Sat, Nov 1 = CalendarDays|Time = 20:30 – 22:30 = Clock|Location = Rua da Saudade 8, Lisbon = MapPin', toggle: 'Notify guests', width: 360, height: 640 }],
        ['Document scanner', 'ML Kit-style capture: edge-detected document with corner handles, auto-capture hint chip, 76dp shutter, gallery import.', { kind: 'm3-scanner', title: 'Scan receipt', hint: 'Hold still — capturing automatically', width: 360, height: 680 }],
        ['Booking confirmed', 'Celebration screen with a 112dp primary-container check in a rounded square, headline-medium title, summary card, full-width filled button.', { kind: 'm3-success', title: 'You’re all set!', body: 'Alfama Rooftop Loft is booked. We emailed your confirmation.', rows: 'Check-in = Fri, Oct 31 · 15:00|Check-out = Wed, Nov 5 · 11:00|Total = €930.00', primary: 'View booking', secondary: 'Back to home', width: 360, height: 680 }],
      ],
    }),
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    category: 'overlays',
    description: 'A small label or explanation that appears next to a control on hover, focus or long-press.',
    useCases: ['editing', 'dashboard', 'maps', 'communication'],
    variations: variations('tooltip', 'tooltip', {
      web: [
        ['Plain tooltip', 'Dark 12–13px label with an arrow, 8px from the trigger, after ~300ms hover or on focus. Linked with aria-describedby; never put essential info only here.', { kind: 'web-plain', icons: 'Link, Image, Paperclip, Smile, AtSign', hover: 1, text: 'Insert image', width: 380 }],
        ['Rich tooltip', 'Light card with title, 2–3 lines of explanation and a link, opened from an info icon. Must stay open while the pointer moves into it.', { kind: 'web-rich', metric: 'Net revenue', value: '$84,210', title: 'How net revenue is calculated', text: 'Gross payments minus refunds, disputes and processing fees, in your account currency.', link: 'Read the docs', accent: WEB, width: 400 }],
        ['Shortcut tooltip', 'Name + keyboard shortcut in <kbd> chips (“Bold ⌘B”) teaches power-user shortcuts at the moment of use.', { kind: 'web-shortcut', icons: 'Bold, Italic, Underline, Strikethrough, Code', hover: 0, text: 'Bold', keys: '⌘, B', width: 380 }],
      ],
      ios: [
        ['Edit menu', 'The system edit menu over a text selection: dark rounded bar with Copy | Look Up | Translate | Share and a chevron for more. Extend via editMenuForTextIn.', { kind: 'ios-edit', items: 'Copy|Look Up|Translate|Share…', width: 375, height: 440 }],
        ['Map callout', 'Annotation callout: title, one line of context, info button; the tail points at the pin.', { kind: 'ios-callout', title: 'Time Out Market', text: 'Food hall · Open until 00:00', pinIcon: 'UtensilsCrossed', scene: 'sunset', accent: IOS, width: 375, height: 460 }],
        ['iPad pointer .help', '.help("…") shows a small light tooltip after hovering with a trackpad or mouse on iPadOS and doubles as an accessibility hint.', { kind: 'ios-help', icons: 'PanelLeft, ChevronLeft, ChevronRight, Glasses', hover: 3, text: 'Add to Reading List', accent: IOS, width: 460, height: 220 }],
      ],
      android: [
        ['Plain tooltip', 'M3 PlainTooltip: inverse-surface container, 4dp corners, 24dp tall, 12sp text. Shown on long-press of icon buttons that have no label.', { kind: 'm3-plain', screenTitle: 'Photo', icons: 'Pencil, Heart, Share2', hover: 2, text: 'Share photo', scene: 'ocean', width: 360, height: 340 }],
        ['Rich tooltip', 'M3 RichTooltip: surface-container, 12dp corners, title-small subhead, supporting text and a text-button action.', { kind: 'm3-rich', chip: '−18% CO₂', title: 'Lower-emission flight', text: 'Estimated 412 kg CO₂ per passenger — 18% below the typical flight on this route.', action: 'How we estimate', width: 360, height: 420 }],
        ['Text selection toolbar', 'The floating selection toolbar: surface pill with Cut, Copy, Paste, Select all and overflow; selection handles in the primary colour.', { kind: 'm3-selection', items: 'Cut|Copy|Paste|Select all', width: 360, height: 360 }],
      ],
    }),
  },
  {
    id: 'logo',
    name: 'Logo',
    category: 'imagery',
    description: 'Brand marks, wordmark lockups and app icons across sizes and platforms.',
    useCases: ['marketing', 'onboarding', 'signup'],
    variations: variations('logo', 'logo', {
      web: [
        ['“Trusted by” logo cloud', 'Monochrome grey logos at a shared cap height (~24px) in an even grid; colour only on hover. Heading states a number, not “leading companies”.', { kind: 'cloud', heading: 'Trusted by 4,000+ finance teams', brands: 'peak:Northpeak|orbit:Orbitly|kite:Kitebase|stack:Tessel|wave:Halvio|cube:Parcelo|tandem:Polyhue|spark:Quillio', mono: true, width: 560 }],
        ['Lockup system', 'Show every approved lockup: horizontal primary, stacked for square spaces, reversed on brand colour, and icon/mark-only. Mark height ≈ cap height × 1.3.', { kind: 'lockup', brand: 'Fernway', mark: 'leaf', color: '#0f9d58', color2: '#0b6b3c', width: 520 }],
        ['Favicon to hero scale', 'Test the mark from 16px to 128px: below 32px drop detail and use a simpler rounded tile. Ship favicon.svg + 32px PNG + 180px apple-touch-icon.', { kind: 'sizes', brand: 'Fernway', mark: 'leaf', color: '#0f9d58', color2: '#0b6b3c', sizes: '16, 32, 48, 64, 96, 128', width: 520 }],
      ],
      ios: [
        ['Home screen icons', 'iOS app icons: 1024px source, system-applied squircle (~22.37% corner radius), full-bleed background, no text, single bold glyph.', { kind: 'app-icons', wallpaper: 'aurora', icons: 'Fernway:leaf:#34d399:#047857|Halvio:wave:#60a5fa:#1d4ed8|Orbitly:orbit:#a78bfa:#6d28d9|Kitebase:kite:#fbbf24:#ea580c|Tessel:stack:#f472b6:#be185d|Atlas:Compass:#22d3ee:#0e7490|Parcelo:cube:#fb923c:#c2410c|Quillio:spark:#1f2937:#000000', width: 375, height: 440 }],
        ['Light, dark, tinted, clear', 'Since iOS 18 provide Dark and Tinted variants (iOS 26 adds Clear glass via Icon Composer). Dark: glyph in brand colour on near-black; Tinted: greyscale the system tints.', { kind: 'appearances', brand: 'Fernway', mark: 'leaf', color: '#34d399', color2: '#047857', width: 360 }],
        ['App Store lockup', 'Icon at 118pt with name, subtitle (30 chars) and Get button; ratings row beneath. The icon must survive next to the name at small sizes.', { kind: 'store', brand: 'Fernway', subtitle: 'Receipts & expenses on autopilot', mark: 'leaf', color: '#34d399', color2: '#047857', width: 360 }],
      ],
      android: [
        ['Adaptive icon masks', 'Adaptive icons: 108dp foreground and background layers, keep the mark inside the 66dp safe zone; OEMs mask to circle, squircle, rounded square or teardrop.', { kind: 'adaptive', mark: 'orbit', color: '#a78bfa', color2: '#6d28d9', width: 360 }],
        ['Themed icons', 'Android 13+ themed icons tint your monochrome layer with wallpaper colours. Provide <monochrome> or you fall back to full colour.', { kind: 'themed', icons: 'Fernway:leaf:#34d399:#047857|Halvio:wave:#60a5fa:#1d4ed8|Orbitly:orbit:#a78bfa:#6d28d9|Kitebase:kite:#fbbf24:#ea580c|Tessel:stack:#f472b6:#be185d|Atlas:Compass:#22d3ee:#0e7490|Parcelo:cube:#fb923c:#c2410c|Quillio:spark:#1f2937:#000000', width: 360, height: 380 }],
        ['Splash screen', 'Android 12+ SplashScreen API: brand-colour background, icon centred (240dp with icon background, mark within 160dp), optional branding image at the bottom.', { kind: 'splash', brand: 'Orbitly', mark: 'orbit', color: '#a78bfa', color2: '#4c1d95', bg: '#4c1d95', width: 320, height: 600 }],
      ],
    }),
  },
  {
    id: 'photo',
    name: 'Photo',
    category: 'imagery',
    description: 'Image treatments: aspect ratios, captions, scrims and platform-specific framing.',
    useCases: ['media', 'marketing', 'maps', 'profile'],
    variations: variations('photo', 'photo', {
      web: [
        ['Aspect-ratio set', 'Pick ratios by job: 16:9 heroes and video, 4:5 portrait feed (max height in most feeds), 1:1 grids. Use aspect-ratio + object-fit: cover to avoid layout shift.', { kind: 'ratios', scenes: 'mountains, desert, ocean', radius: 12, width: 560 }],
        ['Editorial figure', '<figure> with a 16:9 image, credit chip over the corner and a <figcaption> below: bold lead-in, then context.', { kind: 'hero', scenes: 'sunset', radius: 16, title: 'Lisbon at golden hour.', subtitle: 'The view west from Miradouro de Santa Catarina, where locals gather most evenings.', credit: 'Ana Ribeiro', width: 560 }],
        ['Travel card with scrim', 'Bottom-up black gradient (≈80% → 0 over half the height) keeps white text AA-legible on any photo; chips and save button sit on small glass/solid pills.', { kind: 'travel', scenes: 'mountains', radius: 20, location: 'Italy', title: 'Dolomites hut-to-hut', subtitle: '7 days · Small group · Moderate', price: '$1,240', width: 300 }],
      ],
      ios: [
        ['Live Photo', 'Live badge top-left on a blurred chip, filled heart for Favourites, place/date overlay with a soft text shadow. Continuous corners (.rect(cornerRadius:style: .continuous)).', { kind: 'ios-live', scenes: 'ocean', radius: 14, title: 'Comporta', subtitle: 'Nov 2, 2026', width: 340 }],
        ['Memory card', 'Photos memory/collection card: heavy display title over a scrim, eyebrow and date, glass play button.', { kind: 'ios-memory', scenes: 'aurora', radius: 20, eyebrow: 'MEMORY', title: 'Northern Lights', subtitle: 'Tromsø · Jan 2026', width: 340 }],
        ['Library grid', '3-column square grid with 2pt gaps, video durations bottom-right, blue check badges and a light wash on selected photos.', { kind: 'ios-grid', title: 'Lisbon', subtitle: '214 Photos, 12 Videos', cols: 3, selected: '1, 4, 5', width: 360, height: 480 }],
      ],
      android: [
        ['Hero carousel', 'M3 hero carousel: one large item with 28dp (extra-large) corners and a peeking small item; labels on a scrim at bottom-left.', { kind: 'm3-hero', title: 'Weekend escapes', scenes: 'ocean, forest', labels: 'Comporta beaches|', large: 270, itemHeight: 220, radius: 28, width: 360 }],
        ['Multi-browse carousel', 'Large, medium and small items so people see there is more; items morph as they scroll. 28dp corners, 8dp spacing.', { kind: 'm3-multibrowse', title: 'Photos from your trip', scenes: 'sunset, city, mountains', labels: 'Alfama|Baixa|', large: 186, itemHeight: 200, radius: 28, width: 360 }],
        ['Image card with action', 'Full-bleed photo card with extra-large 28dp corners, an assist chip on top and a FAB-style action bottom-right.', { kind: 'm3-card', scenes: 'city', radius: 28, chip: 'Highlight', title: 'Lisbon by night', subtitle: '42 photos · Oct 31', action: 'Share2', width: 340, height: 400 }],
      ],
    }),
  },
];
