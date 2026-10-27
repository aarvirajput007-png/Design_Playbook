/**
 * View elements, batch 2: badge, carousel, chip, divider, gallery, loading indicator, map pin,
 * side navigation, skeleton and status dot. Modelled on Stripe, Polaris, Airbnb, Linear, Slack,
 * Statuspage, Apple's own apps and Google's Material 3 apps.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

export const VIEWS2: LibraryItem[] = [
  {
    id: 'badge',
    name: 'Badge',
    category: 'views',
    description: 'Small labels and counters that flag status, unread items or something new.',
    useCases: ['notifications', 'dashboard', 'navigation', 'communication'],
    variations: variations('badge', 'badge', {
      web: [
        ['Status badges', 'Stripe/Polaris style: tinted pill + 6px dot, 12px medium text, colour paired with a word so status never relies on colour alone.', { style: 'status', title: 'Invoices', meta: 'Last 30 days', ids: 'INV-2041|INV-2040|INV-2039|INV-2038', names: 'Northwind Traders|Lumen Studio|Harbor & Co.|Atlas Robotics', amounts: '$1,250.00|$480.00|$3,920.00|$720.00', statuses: 'paid, pending, failed, draft', dot: true, radius: 999, height: 22, width: 400 }],
        ['Notification counts', 'Count badges sit on the icon’s top-right corner with a 2px ring in the surface colour; cap at 99+ and use a dot when the number doesn’t matter.', { style: 'counts', brand: 'Wayfare', brandIcon: 'Plane', icons: 'Bell, MessageCircle, ShoppingBag', counts: '3, dot, 12', max: 99, badgeColor: '#f04438', accent: WEB, user: 'Maya Patel', width: 400, shadow: 'sm' }],
        ['Inline “New” labels', 'Feature labels in menus: uppercase 11px bold in a tinted 6px-radius box; neutral counts stay grey so they don’t compete with the label.', { style: 'inline', title: 'Workspace', items: 'Inbox|Automations|AI summaries|Insights|Integrations', icons: 'Inbox, Zap, Sparkles, ChartColumn, Boxes', tags: '24||New|Beta|', active: 0, accent: '#7a5af8', width: 300, shadow: 'lg' }],
      ],
      ios: [
        ['App icon badges', 'Home Screen badges: red #ff3b30 capsule at the icon’s top-right, SF 15–17pt numerals, no outline. Use for counts people act on, not marketing.', { style: 'appicons', apps: 'Mail, Messages, Wallet, Calendar, App Store, Slack, Revolut, Photos', icons: 'Mail, MessageCircle, Wallet, Calendar, Store, Hash, Landmark, Image', colors: '#1a8cff, #34c759, #1c1c1e, #ff3b30, #0a84ff, #4a154b, #0666eb, #ff9500', counts: '12, 3, 0, 0, 5, 27, 1, 0', iconSize: 60, width: 340 }],
        ['Tab bar badge', '.badge(3) on a TabView item: the system draws an 18pt red capsule offset to the icon’s top-right. Show only unread counts.', { style: 'tabbar', tabs: 'Chats, Calls, Updates, Settings', icons: 'MessageCircle, Phone, CircleDashed, Settings', counts: '3, 0, dot, 0', selected: 0, rows: 'Ana Ribeiro·Flights are booked ✈️|Tom Becker·Can you share the deck?|Priya Shah·See you at 6', accent: IOS, width: 340 }],
        ['Settings row badges', 'iOS Settings pattern: a red count before the chevron for pending actions, and a blue “NEW” capsule for features people haven’t opened yet.', { style: 'settings', title: 'Settings', rows: 'Software Update|Apple Intelligence|Screen Time|Passwords|Wallet & Apple Pay', icons: 'Settings, Sparkles, Timer, KeyRound, Wallet', colors: '#8e8e93, #af52de, #5856d6, #8e8e93, #1c1c1e', tags: '1|New|||2', tagColor: IOS, width: 340 }],
      ],
      android: [
        ['Navigation bar badges', 'M3 badges: small 6dp dot for “something new”, large 16dp with up to 4 characters for counts; placed at the icon’s top-end, colour error.', { style: 'm3nav', title: 'Chats', items: 'Chats, Calls, Updates, Settings', icons: 'MessageCircle, Phone, CircleDashed, Settings', counts: '8, 0, dot, 0', selected: 0, rows: 'Lisbon offsite·Ana: Hotel is confirmed|Design crit·Tom: New mocks are up', badgeColor: '#b3261e', width: 340 }],
        ['Top app bar badges', 'Badges on action icons in a 64dp top app bar. Over 999 becomes “999+”; keep the badge inside the 48dp touch target.', { style: 'm3top', title: 'Inbox', icons: 'Search, Bell, ShoppingCart', counts: '0, 1200, dot', max: 999, rows: 'Zara·Your order has shipped|Booking.com·Confirm your stay in Porto|Spotify·Your 2026 Wrapped is here', badgeColor: '#b3261e', width: 340 }],
        ['Unread count badges', 'Google Messages style: large 16dp badges in primary colour on the trailing side, with bold sender and timestamp reinforcing unread state.', { style: 'm3list', title: 'Messages', rows: 'Ana Ribeiro·Boarding now — gate 14|Revolut·Your card was used at Pingo Doce|Tom Becker·Sending the contract tonight|Mum·Call me when you land', counts: '2, 1, 0, 0', times: '9:24 am, 8:51 am, Yesterday, Mon', badgeColor: M3, width: 340 }],
      ],
    }),
  },
  {
    id: 'carousel',
    name: 'Carousel',
    category: 'views',
    description: 'A horizontally scrolling set of cards or images, one or several in view at a time.',
    useCases: ['marketing', 'media', 'onboarding', 'search'],
    variations: variations('carousel', 'carousel', {
      web: [
        ['Hero with arrows + dots', 'One slide at a time with 36px arrow buttons and dots; elongate the active dot. Pause autoplay on hover and expose prev/next to keyboard and screen readers.', { style: 'hero', scenes: 'sunset, mountains, city, beach', titles: 'Golden hour in the Algarve|Hike the Dolomites|Tokyo after dark|Islands of the Azores', subtitles: '7 nights from $1,240 · flights included|Guided treks, July–September|Neon, ramen and rooftop bars|Whale watching season opens in May', active: 0, eyebrow: 'Summer escapes', cta: 'Explore trips', radius: 16, height: 240, width: 420, elongate: true }],
        ['Product shelf', 'Arrows in the section header (disabled at the start), 2.5 cards in view so the cut-off card signals more. 12px gutter.', { style: 'products', title: 'Trending sneakers', scenes: 'sneaker, headphones, sneaker, headphones', titles: 'Pacer Runner 2|Studio Pro Wireless|Court Low Retro|Air Buds Max', subtitles: 'New|-20%||Bestseller', prices: '$129|$279|$95|$349', cardWidth: 168, radius: 12, width: 420 }],
        ['Product gallery + thumbnails', 'Shopify product pages: large image with counter, thumbnails below with a 2px ring on the active one.', { style: 'thumbs', scenes: 'headphones, art:#f6d5f7:#c9b6ff, art:#d7f0e4:#8fd3c1, art:#fbe9d7:#f7b89c', titles: 'Studio Pro Wireless', subtitles: '$279.00', active: 0, height: 260, radius: 14, accent: '#101828', width: 400 }],
      ],
      ios: [
        ['App Store Today cards', 'Full-width 20pt-radius cards with the next card peeking 12pt; title over imagery with a material footer holding the app and GET button.', { style: 'today', date: 'Tuesday 27 October', scenes: 'aurora, lake', eyebrows: 'App of the day|Meet the developer', titles: 'Chase the northern lights|Calm mornings, by design', subtitles: 'Aurora Now·Forecasts & alerts|Stillwater·Meditation & sleep', height: 300, accent: '#30d158', width: 340 }],
        ['Square shelf', 'Apple Music shelves: 150pt square artwork, 10pt spacing, title + secondary line, header with chevron to “See All”. Use .scrollTargetBehavior(.viewAligned).', { style: 'shelf', title: 'New Releases', scenes: 'concert, art:#ff5f6d:#ffc371, art:#2193b0:#6dd5ed', titles: 'Midnight Static|Coastline|Blue Hour Sessions', subtitles: 'The Lanterns|Mara Vale|Joon & The Tides', cardWidth: 150, width: 340 }],
        ['Paged photos', 'Listing photos paged one at a time with a white page control over the image; keep the favourite button reachable in the top corner.', { style: 'paged', scenes: 'beach, sunset, lake, desert, city', titles: 'Casa do Mar, Comporta', subtitles: '1.2 km to Praia do Carvalhal', price: '€214', rating: '4.92', active: 1, height: 230, radius: 14, width: 340 }],
      ],
      android: [
        ['Multi-browse', 'M3 HorizontalMultiBrowseCarousel: large + medium + small items, 28dp corners, 8dp spacing; text only on the large item. Small items 40–56dp.', { style: 'multibrowse', title: 'Explore Lisbon', scenes: 'city, sunset, beach', titles: 'Alfama at dusk', subtitles: 'Viewpoints · 12 spots', medium: 84, small: 40, height: 220, radius: 28, width: 340 }],
        ['Hero', 'M3 hero carousel: one large item plus a small peek; good for featured content in a detail screen.', { style: 'm3hero', title: 'For you', scenes: 'aurora, mountains', titles: 'Northern lights, Tromsø', subtitles: '4 nights · from €890', small: 48, height: 240, radius: 28, caption: 'Swipe for more trips picked for you', width: 340 }],
        ['Uncontained', 'HorizontalUncontainedCarousel: same-size items that scroll past the edge; for galleries where every item should look equal.', { style: 'uncontained', title: 'Recipes', scenes: 'food, forest, food, lavender', titles: 'Pasta al pomodoro|Forest mushroom risotto|Caprese bowl|Lavender panna cotta', itemWidth: 150, height: 190, radius: 28, width: 340 }],
      ],
    }),
  },
  {
    id: 'chip',
    name: 'Chip',
    category: 'views',
    description: 'Compact elements that filter content, represent entered values or suggest actions.',
    useCases: ['filters', 'search', 'communication', 'editing'],
    variations: variations('chip', 'chip', {
      web: [
        ['Filter chips with icons', 'Airbnb filters: 36px pills, 16px icon + label, selected state gets a 2px dark border and tinted fill rather than a colour swap. Show the live result count.', { style: 'filters', title: 'Popular filters', items: 'Wifi|Pool|Free parking|Kitchen|Pets allowed|Self check-in|Beachfront', icons: 'Wifi, Waves, Car, Utensils, PawPrint, KeyRound, Sun', selected: '0, 1', accent: '#222222', height: 36, radius: 18, caption: '312 stays match your filters', width: 400 }],
        ['Recipient input chips', 'Email recipients: avatar + name + ×, 28px tall. Invalid entries stay in place in red with an inline error so they can be fixed.', { style: 'input', items: 'ana.ribeiro@wayfare.io|tom.becker@wayfare.io|priya@@gmail', invalid: 2, subject: 'Q4 launch plan — final review', caret: WEB, width: 400, shadow: 'sm' }],
        ['Suggestion chips', 'Assistant prompts below the composer: outlined chips with a coloured icon that send the text on click. Keep to 3–4 and under 30 characters.', { style: 'suggest', placeholder: 'Ask anything about your trip…', items: 'Plan 3 days in Lisbon|Find flights under €200|Best pastéis de nata|Pack for rain', icons: 'Map, Plane, Croissant, Umbrella', iconColor: '#7a5af8', accent: '#101828', height: 36, radius: 18, width: 400 }],
      ],
      ios: [
        ['Search tokens', '.searchable(text:tokens:): tokens are tinted capsules inside the field; the most recent one is selected (filled) so Delete removes it.', { style: 'tokens', items: 'Ana Ribeiro|Attachments', icons: 'User, Paperclip', query: 'inv', suggestions: 'Invoices from Ana|Invitation: Lisbon offsite|Invoice #2041.pdf', suggestIcons: 'Mail, Calendar, Paperclip', suggestTitle: 'Suggested', accent: IOS, width: 340 }],
        ['Tag capsules', 'Tinted capsule tags at 14% of the tag colour, 15pt text; a dashed or outlined “Add Tag” follows the last one.', { style: 'tags', scene: 'food', title: 'Roasted tomato rigatoni', subtitle: '25 min · Serves 4 · 520 kcal', items: 'Vegetarian|Weeknight|Italian|Freezer friendly', icons: 'Leaf, Clock, Utensils, Snowflake', colors: '#34c759, #ff9500, #ff3b30, #007aff', width: 340 }],
        ['Filter capsules', 'Apple Music library filters: 34pt capsules in a horizontal row; the active filter fills with the tint and gains an × to clear.', { style: 'capsules', title: 'Library', items: 'Albums|Downloaded|Artists|Playlists|Songs', selected: '0', rows: 'Midnight Static·The Lanterns|Coastline·Mara Vale|Blue Hour Sessions·Joon & The Tides', scenes: 'concert, art:#ff5f6d:#ffc371, art:#2193b0:#6dd5ed', accent: '#fa2d48', width: 340 }],
      ],
      android: [
        ['Filter chips', 'M3 FilterChip: 32dp tall, 8dp corners, outline-variant border; selected = secondary-container fill with a leading check replacing the icon.', { style: 'm3filter', query: 'Hotels in Lisbon', items: 'Under €150|Free cancellation|4.5+|Pool', icons: '|||Waves', selected: '0, 1', rows: 'Memmo Alfama·Alfama · 4.7·€189|Lumiares Hotel·Bairro Alto · 4.8·€142|The Lumiares·Chiado · 4.6·€128', scenes: 'city, sunset, lake', width: 340 }],
        ['Input chips', 'M3 InputChip with a 24dp avatar and trailing ×; chips wrap inside the field and the caret follows the last one.', { style: 'm3input', items: 'Ana Ribeiro|Tom Becker|Priya Shah', subject: 'Lisbon offsite — flights', body: 'Hi all, sharing the TAP options for the 12 Nov departure…', width: 340 }],
        ['Assist + suggestion chips', 'Assist chips (leading icon in primary, outline) act on the message; suggestion chips are smart replies aligned to the reply side.', { style: 'm3assist', from: 'Ana Ribeiro', message: 'Dinner at Taberna da Rua das Flores on Friday at 8pm?', assistTitle: 'Suggested actions', items: 'Add to calendar|Directions|Call', icons: 'Calendar, Navigation, Phone', suggestions: 'Sounds great!|Can we do 8:30?|I’m in 🙌', width: 340 }],
      ],
    }),
  },
  {
    id: 'divider',
    name: 'Divider',
    category: 'views',
    description: 'Thin lines that group or separate content in lists and layouts.',
    useCases: ['settings', 'login', 'communication', 'profile'],
    variations: variations('divider', 'divider', {
      web: [
        ['Inset vs full-bleed', 'Inset dividers (start at the text, here 64px) separate items within a group; a full-bleed divider ends the group. 1px #eaecf0.', { style: 'list', groups: 'Admins|Members', rows: 'Olivia Rhye·Owner·Online|Phoenix Baker·Admin·2h ago|Lana Steiner·Designer·Online|Demi Wilkinson·Engineer·Yesterday', fullAfter: '1', inset: 64, color: '#eaecf0', thickness: 1, width: 400 }],
        ['“or” text divider', 'Auth screens: two hairlines with a lowercase “or” between social and email sign-in. 13px secondary text, 12px gap each side.', { style: 'or', title: 'Log in to Ledger', subtitle: 'Welcome back. Pick how you’d like to sign in.', label: 'or', caps: false, color: '#eaecf0', thickness: 1, accent: '#101828', width: 380, shadow: 'md' }],
        ['Labelled section divider', 'Slack-style: a date pill divider for days and a red “New” line marking where unread messages begin.', { style: 'label', date: 'Today', label: 'New', unreadAt: 2, accent: '#e01e5a', rows: 'Ana Ribeiro·9:12 AM·Booked the venue for the offsite 🎉|Tom Becker·9:20 AM·Nice! Sharing the budget sheet now.|Priya Shah·10:04 AM·Flights are up — can everyone confirm by Friday?|Ana Ribeiro·10:06 AM·Confirmed for me.', width: 400 }],
      ],
      ios: [
        ['Inset grouped separators', 'UITableView separators: 0.5pt rgba(60,60,67,0.18) inset to the label (59pt with a 29pt icon), never under the icon. No separator after the last row.', { style: 'iosInset', header: 'Connectivity', rows: 'Wi-Fi·Home_5G|Bluetooth·On|Cellular·|Personal Hotspot·Off', icons: 'Wifi, Bluetooth, Signal, Link', colors: '#007aff, #007aff, #34c759, #34c759', inset: 59, thickness: 0.5, footer: 'Separators start at the label, so each icon reads as part of its row.', width: 340 }],
        ['Plain list separators', 'Mail: separators inset 32pt to align with the text column after the unread dot; full-width separators would cut the list into boxes.', { style: 'iosPlain', title: 'Inbox', unread: 2, rows: 'TAP Air Portugal·9:41·Your boarding pass for TP 1351·Lisbon → Porto, seat 14A. Gate opens at 10:20.|Revolut·8:02·Your October statement is ready·Spending was 12% lower than last month.|Ana Ribeiro·Yesterday·Offsite agenda·Draft agenda attached — comments welcome.', inset: 32, thickness: 0.5, width: 340 }],
        ['Menu group separators', 'UIMenu: hairlines between actions, thicker 8pt gaps between groups; destructive actions sit in their own last group.', { style: 'iosMenu', rows: 'Reply|Forward|Copy|Pin|Mark as Unread|Delete', icons: 'Reply, Forward, Copy, Pin, MailOpen, Trash2', groupAfter: '1, 4', destructive: 5, groupGap: 8, thickness: 0.5, width: 340 }],
      ],
      android: [
        ['Full-width dividers', 'M3 HorizontalDivider: 1dp outline-variant across the whole list to separate distinct settings.', { style: 'm3list', mode: 'full', title: 'Settings', rows: 'Network & internet·Wi-Fi, mobile, hotspot|Connected devices·Bluetooth, pairing|Notifications·History, conversations|Battery·82% · About 1 day left', icons: 'Wifi, Bluetooth, Bell, BatteryFull', color: '#cac4d0', thickness: 1, width: 340 }],
        ['Inset dividers', 'Inset dividers start at the text (72dp after a 40dp avatar) so avatars form a clean column.', { style: 'm3list', mode: 'inset', title: 'Contacts', rows: 'Ana Ribeiro·Mobile · +351 912 345 678|Tom Becker·Work · +49 30 1234567|Priya Shah·Mobile · +44 7700 900123|Mateo García·Home · +34 912 34 56 78', inset: 72, color: '#cac4d0', thickness: 1, width: 340 }],
        ['Middle-inset divider', 'Inside cards use middle-inset dividers (16dp both sides) so the line doesn’t touch the container edge.', { style: 'm3card', scene: 'beach', sections: 'Check-in·Fri 12 Nov · after 3:00 pm|Address·Rua da Praia 14, Comporta|Wi-Fi·CasaDoMar_Guest · password on fridge', icons: 'CalendarDays, MapPin, Wifi', inset: 16, endInset: 16, color: '#cac4d0', thickness: 1, width: 340 }],
      ],
    }),
  },
  {
    id: 'gallery',
    name: 'Gallery',
    category: 'views',
    description: 'Grids of photos or media for browsing, selecting and opening items.',
    useCases: ['media', 'files', 'marketing', 'search'],
    variations: variations('gallery', 'gallery', {
      web: [
        ['Masonry with hover', 'Pinterest/Unsplash: 3 columns of natural-height images, 8px gap, 12px radius. Hover reveals gradient scrims with save, like and download.', { style: 'masonry', columns: 3, scenes: 'mountains, aurora, beach, lavender, city, desert, forest, sunset, lake', heights: '150, 190, 120, 170, 140, 190, 130, 160, 120', hover: 1, titles: 'Elena Kowalski', saveButton: true, accent: '#e60023', gap: 8, radius: 12, width: 420 }],
        ['Listing hero grid', 'Airbnb: one large image + 4 small in a 2fr/1fr/1fr grid with 8px gaps and outer radius only; “Show all photos” sits bottom-right.', { style: 'airbnb', title: 'Clifftop casa with ocean views', scenes: 'beach, sunset, food, lake, cabin', action: 'Show all photos', height: 240, gap: 6, radius: 14, width: 420 }],
        ['Shot grid', 'Dribbble-style 4:3 tiles with author and likes below; hover shows the title over a bottom scrim.', { style: 'shots', columns: 3, scenes: 'art:#667eea:#764ba2, art:#f093fb:#f5576c, art:#4facfe:#00f2fe, art:#43e97b:#38f9d7, art:#fa709a:#fee140, art:#30cfd0:#330867', titles: '|Banking app onboarding||||', subtitles: 'Nova Studio|Ruth Ito|Kuro|Flux|Mira Lab|Halo', meta: '842|1.2k|615|390|977|2.4k', hover: 1, gap: 10, radius: 10, accent: '#ea4c89', width: 420 }],
      ],
      ios: [
        ['Photos select mode', '3-column square grid with 2pt gaps; selected items get a blue check at bottom-right and the toolbar shows the count.', { style: 'iosSelect', title: 'Recents', columns: 3, scenes: 'sunset, beach, city, food, lake, mountains, forest, aurora, desert', selected: '1, 4, 5', durations: '||0:42||||1:08||', gap: 2, accent: IOS, width: 340 }],
        ['Library grid', 'iOS Photos library: edge-to-edge grid under a scrim title, floating Years/Months/All control.', { style: 'iosLibrary', title: 'Library', subtitle: '24–27 Oct · Lisbon', columns: 3, scenes: 'city, sunset, food, beach, lake, lavender, mountains, forest, desert, aurora, cabin, concert', gap: 2, width: 340 }],
        ['Albums', 'Two-column album covers with 8pt radius, title in 15pt and count in secondary text.', { style: 'iosAlbums', title: 'My Albums', columns: 2, titles: 'Lisbon 2026|Favourites|Food|Hikes', subtitles: '284|1,062|97|143', scenes: 'city, sunset, food, mountains', gap: 12, radius: 8, accent: IOS, width: 340 }],
      ],
      android: [
        ['Date-grouped grid', 'Google Photos: 4 columns with 2dp gaps, date headers in 14sp medium and a location on the right.', { style: 'gphotos', title: 'Photos', columns: 4, groups: 'Today·Lisbon|Sat, 24 Oct·Sintra', counts: '4, 8', scenes: 'city, sunset, food, beach, forest, mountains, lake, cabin, lavender, desert, aurora, concert', gap: 2, width: 340 }],
        ['Album cards', 'Two-column albums with 16dp corners; title in title-small and count in body-small.', { style: 'm3albums', title: 'Albums', columns: 2, titles: 'Camera|Screenshots|Trips|WhatsApp', subtitles: '4,812 items|362 items|1,209 items|2,031 items', scenes: 'lake, art:#cfd9df:#e2ebf0, mountains, beach', gap: 12, radius: 16, accent: M3, width: 340 }],
        ['Photo picker', 'Android photo picker sheet: selected items shrink to 88% with rounded corners and a numbered badge showing order.', { style: 'picker', section: 'Today', columns: 3, scenes: 'sunset, beach, city, food, lake, mountains', selected: '0, 3, 4', gap: 2, accent: M3, width: 340 }],
      ],
    }),
  },
  {
    id: 'loading',
    name: 'Loading indicator',
    category: 'views',
    description: 'Shows that something is in progress when the wait is short or of unknown length.',
    useCases: ['checkout', 'feedback', 'dashboard', 'files'],
    variations: variations('loading', 'loading', {
      web: [
        ['Button + inline spinner', 'Keep the button width, swap the label for spinner + “Processing…”, set aria-busy and disable it. Inline spinners pair with a specific message.', { style: 'button', item: 'Pro plan · annual', amount: '$192.00', label: 'Processing payment…', message: 'Verifying with your bank…', accent: '#3b5bdb', size: 18, stroke: 2.5, width: 380, shadow: 'sm' }],
        ['Full-page loader', 'Centre a 48px spinner with the product mark and say what’s happening; switch to a skeleton if it takes more than ~1s.', { style: 'page', label: 'Preparing your dashboard', message: 'Syncing 3 bank accounts. This usually takes a few seconds.', icon: 'Wallet', size: 56, stroke: 3, accent: '#0e9384', bg: '#f9fafb', height: 300, width: 400 }],
        ['Per-row upload state', 'Each file shows its own state: spinner while uploading, check when done, retry on error, “Queued” for waiting items.', { style: 'rows', label: 'Uploading 4 files', message: '2 of 4', rows: 'Q3-financials.xlsx·2.4 MB · Done|Brand-guidelines.pdf·18.2 MB · Uploading 64%|Offsite-photos.zip·240 MB · Waiting|contract-final.docx·Upload failed · Retry', icons: 'Sheet, FileText, Archive, FileText', states: 'done, 0.64, queued, error', size: 20, stroke: 2.5, accent: '#3b5bdb', width: 400 }],
      ],
      ios: [
        ['Activity indicator', 'UIActivityIndicatorView .large (37pt), 8 spokes in secondary label colour, with a short label beneath.', { style: 'iosSpinner', title: 'Boarding Pass', label: 'Loading boarding pass…', size: 37, spokes: 8, accent: '#8e8e93', height: 340, width: 340 }],
        ['Pull to refresh', 'UIRefreshControl: the spinner appears above the large title while the list is pulled; add .refreshable to List.', { style: 'iosPull', title: 'Inbox', message: 'Checking for mail…', rows: 'TAP Air Portugal·9:41·Your boarding pass for TP 1351|Revolut·8:02·Your October statement is ready|Ana Ribeiro·Yesterday·Offsite agenda', size: 28, spokes: 8, accent: '#8e8e93', width: 340 }],
        ['Inline status', 'Settings › Software Update: medium indicator (20pt) beside the status text, centred below the controls.', { style: 'iosInline', title: 'Software Update', label: 'Checking for Update…', size: 20, spokes: 8, accent: '#8e8e93', width: 340 }],
      ],
      android: [
        ['Circular indicator', 'M3 CircularProgressIndicator: 48dp, 4dp stroke, rounded caps, primary colour; indeterminate arc rotates and grows.', { style: 'm3circular', title: 'Choose a ride', label: 'Finding drivers near you', message: 'Usually under a minute', size: 48, stroke: 4, value: 0.7, track: false, accent: M3, height: 360, width: 340 }],
        ['Linear indicators', 'M3 LinearProgressIndicator: 4dp, indeterminate under the top app bar; determinate uses a 4dp gap and a stop indicator at the end.', { style: 'm3linear', title: 'Offline maps', message: 'Checking for updates…', label: 'Lisbon & surroundings', detail: '142 of 228 MB', value: 0.62, thickness: 4, track: '#e8def8', accent: M3, width: 340 }],
        ['Expressive loading indicator', 'M3 Expressive LoadingIndicator: a 48dp shape morphing between rounded polygons, optionally in a primary-container circle; for waits under 5s.', { style: 'm3expressive', title: 'Feed', label: 'Refreshing your feed', size: 48, contained: true, container: '#eaddff', indicator: M3, lobes: 9, rows: 'Weekend in Sintra·Saved by Ana · 2h|Best bakeries in Porto·12 places', scenes: 'forest, food', width: 340 }],
      ],
    }),
  },
  {
    id: 'map-pin',
    name: 'Map pin',
    category: 'views',
    description: 'Markers that place places, prices or people on a map.',
    useCases: ['maps', 'search', 'filters', 'communication'],
    variations: variations('map-pin', 'map-pin', {
      web: [
        ['Price pins', 'Airbnb: white 28px price capsules; the selected pin turns dark and scales to 112% and opens a card. Viewed pins go grey.', { style: 'price', theme: 'airbnb', labels: '€189|€142|€214|€96', selected: 2, visited: '3', favourite: 1, places: 'Jardim da Estrela|Rio Tejo|Av. da Liberdade|Rua Augusta', cardTitle: 'Casa do Mar · Chiado', cardSub: 'Entire flat · 2 beds', cardScene: 'beach', height: 300, radius: 16, width: 420 }],
        ['Teardrop + place card', 'Google Maps: red teardrop with a dark core and label, category dots for nearby places, details in a card below.', { style: 'teardrop', theme: 'google', labels: 'Fábrica Coffee Roasters|Coffee shop', accent: '#ea4335', pinSize: 44, places: 'Jardim do Príncipe Real|Rio Tejo|Rua da Rosa|Rua Augusta', height: 240, radius: 16, width: 400, shadow: 'md' }],
        ['Numbered store locator', 'Numbered pins match a list below; the selected store fills with the brand colour in both the pin and the row.', { style: 'numbered', theme: 'google', labels: 'Baixa·Rua Augusta 120·0.4 km|Chiado·Largo do Chiado 8·0.9 km|Saldanha·Av. da República 21·2.1 km|Belém·Rua de Belém 84·5.6 km', selected: 0, accent: '#00704a', places: 'Jardim da Estrela|Rio Tejo|Av. da Liberdade|Rua Augusta', height: 220, radius: 16, width: 400 }],
      ],
      ios: [
        ['Marker balloon', 'MapKit Marker: 42pt circle with a glyph, white stroke and tail; unselected markers collapse to 22pt dots with coloured labels.', { style: 'iosBalloon', theme: 'apple', labels: 'Time Out Market|Café A Brasileira|Castelo de São Jorge|LX Factory', glyphs: 'Utensils, Coffee, Landmark, Store', colors: '#ff9500, #a2845e, #8e8e93, #ff2d55', selected: 0, detail: 'Food hall · Open until midnight · 0.4 km', places: 'Jardim da Estrela|Rio Tejo|Av. 24 de Julho|Rua do Alecrim', height: 300, width: 340 }],
        ['User location', 'Blue 22pt dot with a 3.5pt white ring, translucent accuracy halo scaled to GPS accuracy, and a heading cone when compass is available.', { style: 'iosUser', theme: 'apple', dotColor: IOS, halo: 96, heading: true, places: 'Parque Eduardo VII|Rio Tejo|Av. da Liberdade|Rua Augusta', height: 300, width: 340 }],
        ['People pins', 'Find My: avatar pins with a white ring and tail, labels in a soft capsule; devices use a grey glyph.', { style: 'iosFindMy', theme: 'apple', labels: 'Ana Ribeiro|Tom Becker|device:AirPods Pro|Priya Shah', colors: '#ff9500, #5856d6, #8e8e93, #34c759', deviceIcons: 'Headphones', selected: 0, detail: 'Alfama · Now', distance: '1.2 km', places: 'Jardim da Estrela|Rio Tejo|Av. da Liberdade|Rua Augusta', height: 300, width: 340 }],
      ],
      android: [
        ['Cluster pins', 'maps-compose Clustering: circles sized by count (36/44/52dp) with a halo ring; single items fall back to the standard marker.', { style: 'cluster', theme: 'google', counts: '24, 1, 136, 8, 1, 3', clusterColor: '#1a73e8', accent: '#ea4335', chip: 'EV charging', chipIcon: 'Zap', places: 'Parque Florestal|Rio Tejo|Av. da Índia|Rua Augusta', height: 320, width: 340 }],
        ['Selected marker + sheet', 'Selected marker grows to 46dp; details open in a standard bottom sheet with filled + tonal buttons.', { style: 'gmarker', theme: 'google', labels: 'Cervejaria Ramiro|4.7 ★ (12,840) · Seafood · €€', selected: 2, accent: '#ea4335', places: 'Jardim do Torel|Rio Tejo|Av. Almirante Reis|Rua Augusta', height: 260, width: 340 }],
        ['Route with destination', 'Route polyline in #1a73e8 with a darker casing, an origin dot and a destination teardrop; ETA chip on the line.', { style: 'route', theme: 'google', labels: 'Fastest route, despite usual traffic', eta: '14 min', distance: '6.2 km', routeColor: '#1a73e8', accent: '#ea4335', places: 'Parque Eduardo VII|Rio Tejo|Av. da Liberdade|Rua Augusta', height: 260, width: 340 }],
      ],
    }),
  },
  {
    id: 'side-nav',
    name: 'Side navigation',
    category: 'views',
    description: 'A vertical list of destinations on the side of an app, often grouped into sections.',
    useCases: ['navigation', 'dashboard', 'admin', 'collaboration'],
    variations: variations('side-nav', 'side-nav', {
      web: [
        ['Workspace sidebar', 'Linear-style: 28px rows at 13px/500, 15px icons in a muted tone, and the active row as a raised white pill (1px hairline + 1px shadow) instead of a grey wash. The hovered row reveals its shortcut (G V), teams get tinted 18px squircles, the open team shows its pages on a 1px indent guide, and projects carry progress rings.', { style: 'linear', workspace: 'Wayfare', items: 'Inbox|My issues|Views|#Favorites|Checkout redesign|Design QA board|#Your teams|Design|Engineering|Growth|#Projects|Q4 launch|Mobile app 3.0', icons: 'Inbox|CircleDot|Layers||FileText|LayoutGrid||team:#f79009:🎨|team:#2e90fa:⚙️|team:#12b76a:📈||ring:68:#5e6ad2|ring:32:#12b76a', counts: '4|12|||||||||||', selected: 1, hover: 2, shortcut: 'G V', expanded: 7, sub: 'Issues::CircleDot|Cycles::RefreshCw::Cycle 24|Projects::Box', user: 'Maya Chen', accent: '#5e6ad2', bg: '#fbfbfa', width: 280 }],
        ['Collapsed icon rail', '60px rail of 40px icon buttons; every icon gets a tooltip with its label and shortcut since there’s no visible text.', { style: 'rail', items: 'Home|Inbox|Projects|Calendar|Reports|Settings', icons: 'House|Inbox|Folder|Calendar|ChartColumn|Settings', counts: '|3||||', selected: 2, tooltip: 1, shortcut: 'G I', brandIcon: 'Layers', user: 'Kapil Singh', rows: 'Mobile app 3.0·Due 14 Nov|Brand refresh·In review|Q4 launch·On track', bg: '#101828', accent: '#7a5af8', height: 360, width: 320 }],
        ['Dashboard sidebar', 'Stripe-style: the account card carries the mode as an amber badge so test data is never mistaken for live, search is a framed field with a / shortcut, and the active section expands in place to its sub-pages (Disputes shows a red count). Developers and the test-mode switch sit pinned in the footer.', { style: 'stripe', workspace: 'Northwind', mode: 'Test mode', brandIcon: 'Store', items: 'Home|Balances|Transactions|Customers|Product catalog|#Products|Connect|Payments|Billing|Reporting', icons: 'House|Wallet|ArrowLeftRight|Users|Package||Network|CreditCard|Receipt|ChartColumn', counts: '||||||||New|', selected: 2, sub: 'All transactions|Disputes::2|Payouts|Collected fees', subSelected: 0, accent: '#635bff', width: 280 }],
      ],
      ios: [
        ['Mail sidebar', 'iPadOS sidebar list (NavigationSplitView + .listStyle(.sidebar)): 44pt rows, tinted SF Symbols, the selected row fills with the accent and turns white.', { style: 'iosSidebar', title: 'Mailboxes', items: 'All Inboxes|VIP|Flagged|Drafts|#iCloud|Sent|Junk|Archive', icons: 'Inbox|Star|Flag|FileText||Send|Archive|Archive', counts: '12|2|5|1||||', selected: 0, selStyle: 'filled', accent: IOS, width: 320 }],
        ['Music library sidebar', 'Apple Music: a tinted (not filled) selected row in the brand colour, with library and playlists as collapsible sections.', { style: 'iosSidebar', title: 'Music', action: 'Edit', items: 'Home|New|Radio|#Library|Recently Added|Artists|Albums|Songs|#Playlists|Lisbon Nights', icons: 'House|Sparkles|Radio||Clock|MicVocal|Album|Music||ListMusic', counts: '', selected: 5, selStyle: 'tint', accent: '#fa2d48', width: 320 }],
        ['Files sidebar with tags', 'Files: Locations and Favourites with SF Symbols, then colour tags drawn as dots — the same row anatomy throughout.', { style: 'iosSidebar', title: 'Browse', action: 'Edit', items: 'Recents|Shared|#Locations|iCloud Drive|On My iPad|#Tags|Work|Travel|Personal', icons: 'Clock|FolderOpen||Cloud|Smartphone||dot:#ff3b30|dot:#007aff|dot:#34c759', counts: '', selected: 3, selStyle: 'filled', accent: IOS, width: 320 }],
      ],
      android: [
        ['Modal navigation drawer', 'M3 ModalNavigationDrawer: up to 360dp, 56dp items with a full-height rounded indicator (secondary-container), section headers after a divider, scrim 32%.', { style: 'm3drawer', title: 'Mail', items: 'Inbox|Starred|Snoozed|Sent|#Labels|Travel|Receipts|Family', icons: 'Inbox|Star|Clock|Send||Tag|Tag|Tag', counts: '24|||||3||', selected: 0, drawerWidth: 300, height: 520, width: 360 }],
        ['Navigation rail', 'M3 NavigationRail: 80dp wide, menu + FAB at the top, 56×32dp active indicator pill with label below; badges on icons.', { style: 'm3rail', items: 'Inbox|Chat|Meet|Spaces', icons: 'Inbox|MessageCircle|Video|Users', counts: '8||||', selected: 0, fabIcon: 'Pencil', railWidth: 80, rows: 'TAP Air Portugal·Boarding pass for TP 1351|Revolut·October statement ready|Ana Ribeiro·Offsite agenda', height: 440, width: 340 }],
        ['Drawer with sections', 'Photos-style drawer: grouped destinations with section headers; counts in label-large on the trailing side.', { style: 'm3drawer', title: 'Photos', items: 'Photos|Collections|Shared|#Library|Favourites|Archive|Trash|#Utilities|Free up space', icons: 'Image|Album|Users||Star|Archive|Trash2||HardDrive', counts: '||2||||14||', selected: 1, drawerWidth: 300, height: 560, width: 360 }],
      ],
    }),
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    category: 'views',
    description: 'Placeholder shapes that mirror the real layout while content loads.',
    useCases: ['dashboard', 'media', 'communication', 'empty-state'],
    variations: variations('skeleton', 'skeleton', {
      web: [
        ['Card list', 'Match the real row: 40px avatar, two lines at different widths, 56px thumbnail. Keep real chrome (title, header) visible; shimmer 1.5s left→right.', { style: 'cards', title: 'Activity', meta: 'Updating…', rows: 4, base: '#eaecf0', radius: 6, shimmer: true, width: 400 }],
        ['Table rows', 'Keep the real column headers and fill cells with bones matching their content type (avatar + name, status pill, right-aligned amount).', { style: 'table', columns: 'Customer|Status|Amount', rows: 5, base: '#eaecf0', radius: 6, shimmer: true, width: 400 }],
        ['Dashboard', 'Stat tiles keep their labels; values and chart bars are bones. Avoids layout shift when numbers arrive.', { style: 'dashboard', title: 'Overview', labels: 'Revenue|Orders|Refunds', chartTitle: 'Revenue, last 30 days', base: '#eef0f3', radius: 6, shimmer: true, width: 420 }],
      ],
      ios: [
        ['Feed with shimmer', 'SwiftUI .redacted(reason: .placeholder) with a shimmer band; bones use systemGray5 (#e5e5ea) and keep the real title.', { style: 'iosFeed', title: 'Following', rows: 2, base: '#e5e5ea', radius: 6, shimmer: true, width: 340 }],
        ['Messages list', '50pt circular avatar + two lines per row with inset separators, matching the loaded list exactly.', { style: 'iosList', title: 'Messages', rows: 5, base: '#e5e5ea', radius: 5, shimmer: true, width: 340 }],
        ['Profile', 'Avatar, name and stat tiles as bones; stat labels stay readable so the layout explains itself.', { style: 'iosProfile', labels: 'Trips|Reviews|Photos', rows: 3, base: '#e5e5ea', radius: 6, shimmer: true, width: 340 }],
      ],
      android: [
        ['List', 'M3 list items (72dp) with 40dp avatar bones and fully rounded lines in surface-container-highest (#e6e0e9).', { style: 'm3list', title: 'Search in mail', rows: 5, base: '#e6e0e9', radius: 8, shimmer: true, width: 340 }],
        ['Media cards', 'Two-column cards with 12dp image bones inside surface-container cards.', { style: 'm3grid', title: 'Recipes', rows: 2, base: '#e6e0e9', radius: 8, shimmer: true, width: 340 }],
        ['Detail page', 'Hero image, title, chips and paragraph lines; keep the top app bar real so back navigation works while loading.', { style: 'm3detail', title: 'Order details', rows: 4, base: '#e6e0e9', radius: 8, shimmer: false, width: 340 }],
      ],
    }),
  },
  {
    id: 'status-dot',
    name: 'Status dot',
    category: 'views',
    description: 'A small coloured dot that signals presence, health or live state.',
    useCases: ['communication', 'dashboard', 'admin', 'devices'],
    variations: variations('status-dot', 'status-dot', {
      web: [
        ['Presence on avatars', 'Slack: 10px dot at the avatar’s bottom-right with a 2px ring in the background colour. Away is hollow, DND red with a bar, offline grey hollow.', { style: 'presence', title: '# design-system', rows: 'Ana Ribeiro·Reviewing the new tokens|Tom Becker·|Priya Shah·In a meeting until 3pm|Mateo García·', states: 'online, away, busy, offline', dotSize: 11, width: 380, shadow: 'sm' }],
        ['Service status', 'Statuspage: a dot + word per component, the worst state drives the banner, and a 30-day uptime bar gives history.', { style: 'service', rows: 'API|Dashboard|Payments|Webhooks|Email delivery', states: 'operational, operational, degraded, operational, operational', incident: 'Payments are slower than usual', uptime: true, dotSize: 10, width: 400 }],
        ['Deployment status', 'Vercel-style: 8px dot + label in a fixed-width column; a glow ring on in-progress states.', { style: 'deploys', title: 'Deployments', meta: 'web-app · production', rows: 'Fix checkout rounding·main·2m ago|Add Apple Pay·feat/apple-pay·14m ago|Upgrade to React 19·chore/react19·1h ago|Copy tweaks on pricing·main·3h ago', states: 'building, ready, error, ready', dotSize: 8, width: 400 }],
      ],
      ios: [
        ['Active now', 'Green #34c759 dot with a 3pt white ring on avatars of people active now; nothing for offline — absence is the signal.', { style: 'iosActive', title: 'Chats', people: 'Ana Ribeiro|Tom Becker|Priya Shah|Mateo García', rows: 'Ana Ribeiro·Boarding now — gate 14·9:24|Tom Becker·Sending the contract tonight·Yesterday', states: 'online, offline, online, online', dotSize: 14, width: 340 }],
        ['Recording indicator', 'Voice Memos: red dot with a soft ring next to REC; the system’s orange mic privacy dot appears in the status bar while recording.', { style: 'iosRecording', title: 'Lisbon kickoff', label: 'REC', time: '00:42,18', color: '#ff3b30', privacyColor: '#ff9500', dotSize: 10, width: 340 }],
        ['Device connection', 'Bluetooth list: an 8pt dot plus “Connected” / “Not Connected” text before the info button.', { style: 'iosDevices', title: 'Bluetooth', header: 'My Devices', rows: 'AirPods Pro|Magic Keyboard|Apple Watch|HomePod mini', icons: 'Headphones, Keyboard, Watch, Speaker', states: 'connected, idle, connected, idle', dotSize: 8, width: 340 }],
      ],
      android: [
        ['Order status', 'M3 list items: dot + coloured status word in supporting text; the colour is never the only cue.', { style: 'm3list', title: 'Orders', rows: 'Running shoes·Arrives today|Studio headphones·Lisbon hub|Coffee grinder·Address issue|Yoga mat·Returned 12 Oct', icons: 'Footprints, Headphones, Coffee, Package', labels: 'Out for delivery|In transit|Delayed|Refunded', colors: '#188038, #1a73e8, #b3261e, #79747e', dotSize: 8, width: 340 }],
        ['Chat presence', 'Google Chat: presence badge at the avatar’s bottom-end with a ring in the surface colour.', { style: 'm3chat', title: 'Chat', rows: 'Ana Ribeiro·Shared “Offsite agenda”|Tom Becker·You: see you there|Priya Shah·Out of office until Mon|Mateo García·Thanks!', states: 'online, away, busy, offline', dotSize: 12, width: 340 }],
        ['Device health', 'Google Home: rounded-square device icons with an online/offline dot and status text.', { style: 'm3devices', title: 'Devices', rows: 'Living room speaker·Playing Fado|Front door camera·Last seen 2h ago|Thermostat·21°C · Heating|Kitchen lights·3 of 3 on', icons: 'Speaker, Camera, Thermometer, Lightbulb', labels: 'Online|Offline|Online|Online', colors: '#188038, #b3261e, #188038, #188038', dotSize: 8, width: 340 }],
      ],
    }),
  },
];
