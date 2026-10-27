/**
 * Control elements, batch 2: colour picker, date picker, FAB, radio, rating, slider, stepper,
 * tabs, tile and time picker. Rendered by src/renderers/controls2.tsx (switching on spec.kind).
 */
import type { LibraryItem } from '../src/types.ts';
import { variations } from './seed-helpers.ts';

export const CONTROLS2: LibraryItem[] = [
  {
    id: 'color-picker',
    name: 'Color picker',
    category: 'controls',
    description: 'Choose a colour from curated swatches, a spectrum or a hex value, with optional opacity.',
    useCases: ['editing', 'settings', 'collaboration', 'profile'],
    variations: variations('color-picker', 'color-picker', {
      web: [
        ["Label colour swatches + hex", "Linear label editor: 16 swatches at 22px on an 8-col flex-wrap, a live label-chip preview, mono hex field in focus (1px accent + 4px 16% ring) with an AA contrast tick, and an esc/↵ footer.", {"kind":"swatches","title":"Label colour","chip":"Bug","colors":"#5e6ad2,#26b5ce,#4cb782,#f2c94c,#f2994a,#eb5757,#bb87fc,#95a2b3,#3b82f6,#0ea5e9,#14b8a6,#84cc16,#eab308,#f97316,#ec4899,#64748b","selected":5,"value":"#eb5757","accent":"#5e6ad2","shadow":"lg","width":300,"recent":"#eb5757,#5e6ad2,#4cb782,#f2c94c","contrast":"Readable on light and dark · AA 4.6:1"}],
        ["Figma colour panel", "Figma UI3 fill panel at 11px: Custom/Libraries header, fill-type row (solid, gradient, image, video), SV square, hue + opacity rails, focused hex field and wrapping 18px document swatches.", {"kind":"figma","hue":228,"sat":0.73,"val":0.86,"value":"#3b5bdb","opacity":100,"colors":"#3b5bdb,#101828,#f04438,#12b76a,#f79009,#7a5af8,#ee46bc,#f2f4f7","docTitle":"On this page","shadow":"xl","width":260}],
        ["Notion text / background menu", "Notion colour menu: 28px rows at 14px, a search field, Last used, then text vs background “A” previews; selection is a 6% ink tint plus a check, never a heavy outline.", {"kind":"menu","names":"Default|Gray|Brown|Orange|Blue|Purple","colors":"#37352f,#787774,#9f6b53,#d9730d,#337ea9,#9065b0","bgs":"#ffffff,#f1f1ef,#f4eeee,#fbecdd,#e7f3f8,#f6f3f9","selected":4,"selectedBg":-1,"width":260,"lastUsed":3,"hover":1}],
      ],
      ios: [
        ["UIColorPickerViewController · Grid", "iOS 26 UIColorPickerViewController sheet: Liquid Glass circular buttons, capsule segmented control, 12×10 grid with a white rounded selection, opacity rail + value pill and saved swatches.", {"kind":"ios-grid","title":"Colours","cell":64,"value":"#ff6a00","opacity":100,"saved":"#ff3b30,#007aff,#34c759,#af52de","width":340,"shadow":"lg"}],
        ["Spectrum tab", "Spectrum tab of the same sheet: hue across, white-to-black down with a 30pt loupe; the preview tile splits solid vs current opacity over a checkerboard.", {"kind":"ios-spectrum","title":"Colours","x":0.6,"y":0.42,"value":"#1e88e5","opacity":80,"saved":"#ff9500,#5856d6,#ff2d55","width":340,"shadow":"lg"}],
        ["ColorPicker rows in Settings", "SwiftUI ColorPicker wells (28pt rainbow ring) at the trailing edge of 44pt rows, with a live event preview tinted in the first calendar colour and glass nav buttons.", {"kind":"ios-well","header":"Calendars","names":"Work|Family|Fitness","colors":"#007aff,#ff9500,#34c759","icons":"Briefcase,House,Activity","iconColors":"#007aff,#ff9500,#34c759","footer":"Events and widgets use each calendar’s colour.","width":360,"navTitle":"Calendars","counts":"42|18|9","eventTitle":"Sprint planning","eventMeta":"10:00 – 11:00 · Studio 3"}],
      ],
      android: [
        ["Wallpaper colours (Pixel style)", "Pixel Wallpaper & style: lock/home previews re-tint live from the selected Material You chip, which morphs from a circle into a 22dp rounded square with a check (M3 Expressive shape contrast).", {"kind":"m3-styles","chips":"#6750a4,#e8def8,#7d5260|#386a20,#bcebb0,#386666|#8c4a60,#ffd9e2,#7b5733|#00639b,#cfe5ff,#6b5778|#984061,#ffd9df,#74565f|#5b5f00,#e1e6a3,#3a665b|#a43c12,#ffdbcf,#6d5e0f|#4a5c92,#dbe1ff,#715573","selected":0,"width":340}],
        ["Calendar colour dialog", "M3 basic dialog with supporting text; the selected swatch morphs circle→squircle with a 2dp outline ring, and an event preview shows the colour in place before OK.", {"kind":"m3-basic","title":"Calendar colour","colors":"#d50000,#e67c73,#f4511e,#f6bf26,#33b679,#0b8043,#039be5,#3f51b5,#7986cb,#8e24aa","names":"Tomato|Flamingo|Tangerine|Banana|Sage|Basil|Peacock|Blueberry|Lavender|Grape","selected":6,"width":312,"shadow":"lg","supporting":"Applies to every event in “Work”, on all your devices.","eventTitle":"Design crit","eventMeta":"2:00 – 3:00 PM"}],
        ["Note colour sheet (Keep)", "Google Keep: the whole note takes the colour live while a tonal bottom sheet offers 44dp colour circles and illustrated backgrounds; selection is a 2dp on-container ring + check.", {"kind":"m3-sheet","colors":"none,#faafa8,#f39f76,#fff8b8,#e2f6d3,#b4ddd3,#d4e4ed,#aeccdc","names":"None|Coral|Peach|Sand|Mint|Sage|Fog|Storm","selected":4,"noteTitle":"Lisbon weekend","noteBody":"Book the Alfama walking tour, pastéis at Manteigaria, sunset at Miradouro da Graça.","width":360,"labels":"Travel|Weekend","backgrounds":"linear-gradient(160deg,#fde68a,#fca5a5)|linear-gradient(160deg,#a7f3d0,#60a5fa)|linear-gradient(160deg,#ddd6fe,#f9a8d4)|linear-gradient(160deg,#fed7aa,#fdba74)"}],
      ],
    }),
  },
  {
    id: 'date-picker',
    name: 'Date picker',
    category: 'controls',
    description: 'Select a single date or a range from a calendar grid, inline or in a popover/dialog.',
    useCases: ['time', 'checkout', 'filters', 'reports'],
    variations: variations('date-picker', 'date-picker', {
      web: [
        ["Stay range (Airbnb)", "Airbnb stay picker: check-in/checkout split field with the active side raised (2px ink ring + shadow), struck-through past days, 44px day dots on a #f2f2f2 range band and the Rausch gradient Reserve CTA.", {"kind":"range","year":2026,"month":9,"start":24,"end":29,"today":20,"place":"Lisbon","accent":"#222222","shadow":"xl","cta":"Reserve"}],
        ["Due date field + popover", "Linear due-date popover: focused field (1px accent + 4px 16% ring) with relative hint, an AI natural-language row (“next Fri”) with a D shortcut, quick chips, 32px day cells with workload dots and a context footer.", {"kind":"popover","year":2026,"month":9,"selected":30,"today":27,"label":"Due date","accent":"#3b5bdb","shadow":"lg","quick":"Today|Tomorrow|Next week","quickOn":-1,"dots":"23,29,30","relative":"in 3 days","placeholder":"Try “next Fri” or “end of month”","footer":"2 other issues due that week","hint":"Optional"}],
        ["Range with presets", "Analytics range popover (Stripe/Vercel): preset rail on a #f9fafb surface with a raised selected preset, 36px cells on a 10% accent band, Start/End fields with the active one focused, and a Compare toggle + day count footer.", {"kind":"presets","year":2026,"month":9,"start":21,"end":27,"today":27,"presets":"Today|Last 7 days|Last 30 days|This month|Last quarter|Custom","preset":1,"weekStart":1,"accent":"#7a5af8","shadow":"lg"}],
      ],
      ios: [
        ["Inline graphical in Details", "Reminders Details: the Date row (toggle on, blue date subtitle) expands an inline UIDatePicker .graphical with a 12% tinted selection, today in accent text and event dots, then the Time row.", {"kind":"ios-graphical","year":2026,"month":9,"selected":30,"today":27,"accent":"#007aff","navTitle":"Details","dots":"23,28"}],
        ["Compact rows (Calendar)", "Calendar New Event: iOS 26 glass circular X / ✓ nav buttons, compact date/time pills (34pt, 8pt radius) with the active time tinted, plus Repeat/Alert pop-up menus.", {"kind":"ios-compact","eventTitle":"Design review","location":"Studio 3 · 4th floor","startDate":"Oct 27, 2026","startTime":"9:00 AM","endDate":"Oct 27, 2026","endTime":"10:00 AM","activeRow":1,"accent":"#ff3b30","width":350,"footer":"Invitees will see times in their own time zone."}],
        ["Glass popover with time (dark)", "Dark iOS 26 Liquid Glass popover: the compact date pill expands into a 26pt-radius blurred glass card with today filled in system red and a Time pill — reads well over rich dark content.", {"kind":"ios-graphical","year":2026,"month":9,"selected":27,"today":27,"time":true,"timeValue":"7:30 PM","accent":"#ff3b30","dark":true,"context":"Dinner at Taberna · 4 guests"}],
      ],
      android: [
        ["M3 date picker dialog", "M3 modal date picker on surface-container-high: 32sp headline, 40dp day targets on 48dp cells, today as a 1dp primary ring, 28dp corner dialog with text buttons.", {"kind":"m3-dialog","year":2026,"month":9,"selected":27,"today":27,"shadow":"lg"}],
        ["M3 date range (full screen)", "M3 full-screen range picker: filled Save, 30sp headline, sticky weekday header between outline-variant hairlines, secondary-container band with half-cell caps under the start/end dots.", {"kind":"m3-range","year":2026,"month":9,"start":24,"end":29,"today":20}],
        ["Docked picker", "M3 docked picker under an outlined field (2dp primary, floating label, MM/DD/YYYY supporting text) with month and year steppers that open dropdown menus.", {"kind":"m3-docked","year":1994,"month":5,"selected":14,"today":0,"label":"Date of birth","helper":"MM/DD/YYYY"}],
      ],
    }),
  },
  {
    id: 'fab',
    name: 'Floating action button',
    category: 'controls',
    description: 'A persistent, prominent button for the screen’s single most important action.',
    useCases: ['communication', 'editing', 'files', 'maps'],
    variations: variations('fab', 'fab', {
      web: [
        ["Chat launcher (Intercom)", "Intercom/Fin-style launcher: 56px gradient FAB with an inner highlight and unread badge, a 296px preview with presence dot, an AI-agent sparkle status and quick-reply chips — sitting over the product, not on white.", {"kind":"chat","agent":"Maya from Ledger","initials":"MR","message":"Hi Kapil, want a 2-minute tour of the new invoice reminders?","accent":"#286efa","shadow":"xl","width":360,"replies":"Show me|Maybe later","status":"AI agent · replies instantly"}],
        ["Speed dial", "Speed dial over a blurred 72% white scrim: 40px secondary actions with labelled pills carrying N / U / ⇧N shortcuts, and a squircle 56px FAB rotated to ×.", {"kind":"speeddial","labels":"New document|Upload file|New folder","icons":"FileText,Upload,FolderPlus","accent":"#7a5af8","width":360,"keys":"N|U|⇧N","files":"Launch brief.docx|Pricing model.xlsx|Hero shots|Press kit","title":"Q4 launch"}],
        ["Extended compose (Gmail web)", "Gmail web: the 56px extended Compose FAB (16px radius, #c2e7ff tonal container) heads a nav rail of 32px pill rows with bold unread counts and coloured labels.", {"kind":"compose","label":"Compose","bg":"#c2e7ff","labels":"Inbox|Starred|Snoozed|Sent|Drafts","icons":"Inbox,Star,Clock,Send,FileText","counts":"1,284||||3","width":256,"tags":"Clients|Receipts|Travel","app":"Mail"}],
      ],
      ios: [
        ["Toolbar compose (Mail)", "iOS 26 Mail: compose moves into a floating Liquid Glass toolbar — 48pt glass circles for Filter and Compose flanking a search capsule — while unread dots and chevrons stay in the list.", {"kind":"ios-toolbar","title":"Inbox","rows":"Monzo~Your October statement is ready~Spending was down 12% on last month.|Ana Ferreira~Re: Lisbon offsite~Booked the Alfama walking tour for Friday.|Figma~Kapil, you were mentioned~“Can we try the tabs with counts?”","metas":"9:41 AM|8:12 AM|Yesterday","unread":2,"status":"3 Unread","width":360}],
        ["Floating capsule (Maps)", "Maps place card as a 32pt-radius glass sheet: the 58pt Directions button is the primary action (filled, ETA inside) next to tonal Call/Website/More; map controls are a glass stack.", {"kind":"ios-capsule","place":"Blue Bottle Coffee","meta":"Café · 0.4 mi · Open until 6 PM","eta":"12 min","accent":"#007aff","width":350}],
        ["New Reminder button", "Reminders on iOS 26: New Reminder becomes a glass capsule with a filled accent plus, floating above the list; the count of open items sits beside the 34pt title.", {"kind":"ios-reminders","title":"Groceries","rows":"Oat milk~2 cartons|Sourdough loaf|Avocados~Ripe, for Saturday|Coffee beans~Ethiopia, filter","done":1,"accent":"#ff9500","width":360}],
      ],
      android: [
        ["Small + Large FAB on notes", "M3 FAB sizes in use: a 96dp Large FAB (28dp corners, primary container) anchors a Keep-style staggered grid, with a 40dp Small FAB (12dp corners, secondary container) for the camera shortcut.", {"kind":"m3-sizes","icon":"Pencil","container":"#eaddff","onContainer":"#21005d","width":360,"notes":"Lisbon weekend~Alfama walking tour, pastéis at Manteigaria|Groceries~Oat milk, sourdough, avocados|Gift ideas~Film camera for Ana|Reading~Piranesi · Klara and the Sun|Wi-Fi~Studio 5G · guest pass on fridge|Run plan~Tue 6k easy, Thu tempo"}],
        ["Extended FAB over a list", "Gmail Android: the 56dp extended Compose FAB sits above the bottom nav (secondary-container active pill, 99+ badge) and collapses to an icon on scroll.", {"kind":"m3-extended","label":"Compose","rows":"Priya Nair~Q4 roadmap review~Agenda attached, can we move to 3pm?|Google Pay~You paid ₹1,240 to Blue Tokai~Transaction ID 82731|Arjun Mehta~Flight confirmation~IndiGo 6E 2134 BLR → GOA, Fri 6:40 AM","metas":"10:24|09:02|Mon","width":340}],
        ["FAB menu (M3 expressive)", "M3 Expressive FAB menu: the FAB turns into a 56dp close button while 56dp primary-container pills fan upward over a 32% scrim of the notes list.", {"kind":"m3-menu","labels":"Checklist|Voice note|Photo|Drawing","icons":"ListChecks,Mic,Camera,Paintbrush","container":"#eaddff","onContainer":"#21005d","accent":"#6750a4","width":360,"notes":"Lisbon weekend~Alfama tour, pastéis, sunset|Groceries~Oat milk, sourdough, avocados|Reading list~Piranesi, Klara and the Sun","title":"Notes"}],
      ],
    }),
  },
  {
    id: 'radio',
    name: 'Radio button',
    category: 'controls',
    description: 'Pick exactly one option from a short, visible list.',
    useCases: ['checkout', 'settings', 'signup', 'filters'],
    variations: variations('radio', 'radio', {
      web: [
        ["Shipping method cards", "Checkout step (Shopify/Stripe): 10px-radius option cards, selected = 4% accent fill + 1px accent + 4px 16% ring, tabular prices with Free in green, a “Fastest” badge, an amber cut-off countdown and a sticky total + CTA footer.", {"kind":"list","title":"Shipping method","titles":"Standard|Express|Next-day","descs":"Arrives Mon, Nov 2 · USPS Ground|Arrives Thu, Oct 29 · UPS 2nd Day|Arrives Wed, Oct 28 · UPS Next Day","meta":"Free|$9.00|$19.00","selected":1,"accent":"#3b5bdb","width":420,"badges":"|Popular|Fastest","notes":"||Order within 3h 12m","total":"$174.00","shipTo":"To 221 Mission St, SF"}],
        ["Billing period", "Billing interval as two radio cards (Linear/Vercel): 26px tabular prices at −0.03em, a green Save 25% pill, a feature checklist on a #f9fafb inset and the charge disclosed next to the CTA.", {"kind":"plans","title":"Billing","titles":"Monthly|Annual","meta":"$12|$9","descs":"Billed monthly|Billed $108 yearly","badge":"Save 25%","badgeIndex":1,"selected":1,"accent":"#7a5af8","width":420,"subtitle":"Pro plan · 1 seat","features":"Unlimited projects and guests|Priority support, 4h response|SAML SSO and audit log","charge":"Charged $108 today · renews Oct 27, 2027"}],
        ["Classic radio group", "GitHub-style visibility fieldset in a settings card: 18px radios with a keyboard focus ring on the active option, leading icons, a Recommended pill and a hint + Save footer.", {"kind":"simple","title":"Who can see your profile?","subtitle":"You can change this at any time.","titles":"Everyone|People you follow|Only me","descs":"Anyone on the web can see your name, photo and activity.|Only accounts you follow can see your activity.|Your profile is hidden from search and other members.","selected":0,"accent":"#0969da","width":420,"icons":"Globe,Users,Lock","badges":"|Recommended|","focus":0,"footnote":"Applies to your profile, posts and stars."}],
      ],
      ios: [
        ["Checkmark list", "Settings › Auto-Lock: a single checkmark (17pt, accent) marks the choice in an inset grouped list; iOS 26 glass back capsule, footer explains the effect.", {"kind":"ios-check","back":"Display","navTitle":"Auto-Lock","titles":"30 Seconds|1 Minute|2 Minutes|5 Minutes|Never","selected":1,"footer":"Your iPhone locks automatically after this period of inactivity.","accent":"#007aff","extra":"Raise to Wake"}],
        ["Checkmark list with icons", "Maps › Transport: 29pt rounded-square glyph tiles, subtitles for options with sub-settings and a trailing checkmark — rows inset to the text, not the icon.", {"kind":"ios-icons","back":"Maps","navTitle":"Transport","header":"Preferred transport","titles":"Driving|Walking|Transit|Cycling","descs":"Avoid tolls on|||Prefer bike lanes","icons":"Car,Footprints,TramFront,Bike","iconColors":"#007aff,#34c759,#ff9500,#30b0c7","selected":2,"accent":"#007aff"}],
        ["Pull-down menu", "iOS 26 Files: Sort pull-down as a 26pt Liquid Glass menu over a dimmed grid — a ‘Sort By’ caption, leading checkmarks for the single choice and a separate order group with glyphs.", {"kind":"ios-menu","button":"Sort","titles":"Name|Kind|Date|Size|Tags","icons":"Type,Shapes,CalendarDays,HardDrive,Tag","selected":2,"groups":"Ascending|Descending","selected2":1,"accent":"#007aff","navTitle":"Recents","files":"Brief.pdf|Moodboard.png|Teaser.mov|Budget.numbers|Assets|Archive.zip"}],
      ],
      android: [
        ["M3 radio rows", "M3 Display settings: live theme previews (3dp primary ring on the chosen one) above radio rows; the selected row gets an 8% primary pill and the radio a 40dp state halo.", {"kind":"m3-list","title":"Theme","titles":"System default|Light|Dark","selected":0,"halo":true,"accent":"#6750a4","navTitle":"Display","descs":"Follows your device schedule||Easier on the eyes at night"}],
        ["Confirmation dialog", "M3 confirmation dialog over a 32% scrim: hero icon, centred 24sp headline, supporting text, a scrolling 56dp radio list between outline-variant dividers and Cancel/OK.", {"kind":"m3-dialog","title":"Phone ringtone","titles":"Pixel Sounds|Callisto|Dione|Ganymede|Luna","selected":2,"accent":"#6750a4","shadow":"lg","width":312,"supporting":"Plays for calls from everyone except favourites."}],
        ["Trailing radios with detail", "YouTube quality bottom sheet: 72dp rows with leading glyphs, two-line supporting text and trailing radios; the chosen glyph takes primary, plus an info footnote on a tonal surface.", {"kind":"m3-trailing","titles":"Auto (recommended)|Higher picture quality|Data saver","descs":"Adjusts to give you the best experience for your conditions|Uses more data|Lower picture quality","icons":"Sparkles,Tv,Leaf","selected":0,"accent":"#6750a4","title":"Video quality","subtitle":"Current video · 1080p60"}],
      ],
    }),
  },
  {
    id: 'rating',
    name: 'Rating control',
    category: 'controls',
    description: 'Capture or display satisfaction with stars, thumbs, faces or a 0–10 scale.',
    useCases: ['feedback', 'media', 'marketing'],
    variations: variations('rating', 'rating', {
      web: [
        ["NPS 0–10", "In-app NPS (Delighted/Sprig): 11 equal 36px keys with the score filled in accent, a focused follow-up with live caret and 64/500 counter, and a progress + Skip/Submit footer.", {"kind":"nps","title":"How likely are you to recommend Ledger to a colleague?","value":9,"labels":"Not likely|Extremely likely","answer":"Bank reconciliation now takes me minutes instead of an afternoon.","accent":"#3b5bdb","shadow":"md","width":440,"followUp":"What’s the main reason for your score?","progress":"Question 1 of 2"}],
        ["CSAT faces", "Post-chat CSAT inside the messenger: five 44px outline faces, the pick grows to 48px with a tinted fill + coloured ring, then multi-select ‘What went well?’ chips appear before Send.", {"kind":"emoji","title":"How was your chat with Priya?","subtitle":"Your answer helps us coach our team.","value":4,"labels":"Terrible|Bad|Okay|Good|Great","shadow":"md","width":400,"chips":"Fast reply|Friendly|Solved my issue|Clear steps","chipsOn":"0,2","agent":"Priya · Support"}],
        ["Stars with sub-ratings", "Airbnb-style review: listing thumb + stay dates, 30px overall stars with a word label, 16px category stars, and a draft with an AI ‘Polish wording’ affordance and counter.", {"kind":"stars","title":"Rate your stay at Casa Alfama","value":4,"labels":"Terrible|Poor|Okay|Very good|Exceptional","subs":"Cleanliness|Location|Value for money","subValues":"5,5,4","starColor":"#f59e0b","shadow":"md","width":420,"review":"Spotless flat with a view over the Alfama rooftops. Inês left pastéis and a hand-drawn map — we used it every day.","stay":"Oct 24 – 29 · Hosted by Inês"}],
      ],
      ios: [
        ["Tap to Rate (App Store)", "App Store Ratings & Reviews: 60pt rounded average, 3pt histogram bars, outline Tap to Rate stars, a review card on grouped fill and tonal capsule actions (iOS 26 shape).", {"kind":"ios-tap","average":"4.8","count":"12.4K Ratings","dist":"86,9,3,1,1","value":0,"accent":"#007aff","reviewTitle":"Replaced three apps for me","reviewer":"mira.k"}],
        ["Write a Review sheet", "Write a Review sheet: glass ✕ and filled Send capsule, 34pt stars with the verbal label, title counter, live caret in the body and QuickType bar peeking — the sheet sits on top of the keyboard.", {"kind":"ios-sheet","value":5,"labels":"Hate it|Dislike it|It’s OK|Like it|Love it","reviewTitle":"Finally a calendar that gets it","review":"Natural-language event entry is spot on and the widget is beautiful. Would love a dark app icon.","accent":"#007aff","nickname":"kapil.s"}],
        ["Thumbs (Netflix)", "Two-thumbs rating on a glassy dark surface: three choices in a blurred capsule, the chosen one becomes a solid white pill with filled glyphs; poster art and confirmation line give context.", {"kind":"ios-thumbs","title":"Rate this title","subtitle":"Season 2 · 8 episodes","showTitle":"The Night Shift","value":3,"labels":"Not for me|I like this|Love this!"}],
      ],
      android: [
        ["Play Store “Rate this app”", "Play Store rate flow: app identity row, 34dp outline stars that fill in Play green with a 48dp state halo on the pick, then an outlined review field (focused) with counter and filled Post.", {"kind":"m3-play","value":4,"accent":"#01875f","draft":"Widgets are great, sync is fast"}],
        ["Rating summary", "Play ratings summary: device filter chips (selected = tonal with check), a 56sp average with partial stars, 10dp rounded histogram bars and review topic chips.", {"kind":"m3-summary","average":"4.6","avgValue":4.6,"count":"2.14M reviews","dist":"78,12,4,2,4","accent":"#01875f","tags":"Easy to use|Widgets|Sync"}],
        ["Helpful? thumbs", "Help article ‘Was this helpful?’: an M3 Expressive connected button group whose chosen half morphs to a 12dp filled shape, with an inline confirmation instead of a toast.", {"kind":"m3-thumbs","title":"Was this helpful?","context":"To turn on Battery Saver automatically, go to Settings › Battery › Battery Saver › Set a schedule.","value":1,"thanks":"Thanks for the feedback","article":"Use Battery Saver","navTitle":"Help"}],
      ],
    }),
  },
  {
    id: 'slider',
    name: 'Slider',
    category: 'controls',
    description: 'Adjust a value or range along a track by dragging a thumb.',
    useCases: ['filters', 'settings', 'media', 'devices'],
    variations: variations('slider', 'slider', {
      web: [
        ["Price range + histogram (Airbnb)", "Airbnb Filters modal: Rausch histogram highlights the in-range bars, 32px white thumbs with hairline + the dragged one ringed, Minimum/Maximum fields with the active one at 2px ink, and a Clear all / Show 312 places footer.", {"kind":"range","title":"Price range","subtitle":"Trip price, includes all fees","low":0.18,"high":0.62,"labels":"$85|$420","accent":"#ff385c","shadow":"lg","width":400,"cta":"Show 312 places"}],
        ["Value tooltip", "Revolut-style savings goal: 32px tabular amount, 6px track with a 22px thumb and 5px 16% halo, a percentage tooltip, tick labels, an AI suggestion row and the projection it drives.", {"kind":"tooltip","title":"Monthly savings goal","hint":"25% of income","value":0.25,"valueLabel":"$1,250","labels":"$0|$5,000","accent":"#12b76a","shadow":"md","width":400,"tip":"25% of income","ticks":"$0|$1,250|$2,500|$3,750|$5,000","suggestion":"$1,400/mo reaches Lisbon 2 months sooner","projection":"$15,000","projectionLabel":"Projected by Oct 2027"}],
        ["Discrete steps", "Pricing calculator: discrete 5-stop slider with 8px stops ringed in white, the live tier and price side by side (tabular), and a confirmation line + Continue.", {"kind":"steps","title":"Team size","valueLabel":"51–200 people","labels":"1–10|11–50|51–200|201–1k|1k+","step":2,"caption":"Billed annually · cancel anytime","accent":"#3b5bdb","shadow":"md","width":400,"prices":"$0|$120|$480|$1,600|Custom","plan":"Business"}],
      ],
      ios: [
        ["Now Playing volume", "iOS Now Playing: artwork-tinted gradient, 7pt scrubber with no thumb that thickens on drag, a Lossless badge, glyph transport and a thumbless volume rail — the Music pattern.", {"kind":"ios-player","title":"Midnight Drive","artist":"The Night Owls","progress":0.42,"labels":"1:24|-2:07","value":0.6,"width":360}],
        ["Control Center pills", "iOS 26 Control Center: Liquid Glass modules (30pt corners, inner highlight) — tall brightness/volume pills that fill white from the bottom, a now-playing tile and Focus/Flashlight/Timer toggles.", {"kind":"ios-cc","brightness":0.7,"volume":0.45,"width":360}],
        ["Settings brightness + text size", "Display & Brightness: continuous slider with sun glyphs at both ends, True Tone toggle, and a 7-detent Text Size slider whose live preview row resizes with it.", {"kind":"ios-settings","value":0.62,"ticks":7,"step":3,"accent":"#007aff","preview":"Preview: Lunch with Ana moved to 1:30 PM at Taberna."}],
      ],
      android: [
        ["M3 Expressive slider", "M3 Expressive slider: 16dp track split by a 4dp handle with a 6dp gap, value label bubble on drag and an end stop dot; Adaptive brightness toggle below in the same Display screen.", {"kind":"m3","title":"Brightness","icon":"SunDim","value":0.72,"labels":"72","valueText":"72%","navTitle":"Display","extra":"Adaptive brightness","extraSub":"Learns your preferred levels"}],
        ["Range slider", "M3 range slider in a filters bottom sheet: two value-label bubbles, 4dp handles with gaps, min/max captions, property-type filter chips and a full-width Show stays button.", {"kind":"m3-range","title":"Price per night","low":0.25,"high":0.68,"labels":"₹4,500|₹12,000","valueText":"₹4,500 – ₹12,000","min":"₹1,000","max":"₹20,000+","sheetTitle":"Filters","chips":"Entire home|Hotel|Guesthouse|Apartment","chipsTitle":"Property type","cta":"Show 248 stays"}],
        ["Discrete with stops", "M3 discrete slider for text-to-speech rate: stop indicators on both active and inactive track, handle snapped to Normal, with a ‘Play sample’ action in the same Speech settings screen.", {"kind":"m3-discrete","title":"Speech rate","icon":"Volume2","value":0.5,"steps":4,"labels":"1.0×","valueText":"Normal","min":"Slow","max":"Fast","showLabel":false,"navTitle":"Text-to-speech","extra":"Speak notifications","extraSub":"Read out new messages aloud"}],
      ],
    }),
  },
  {
    id: 'stepper',
    name: 'Stepper',
    category: 'controls',
    description: 'Increment or decrement a small number with − and + buttons.',
    useCases: ['checkout', 'filters', 'settings'],
    variations: variations('stepper', 'stepper', {
      web: [
        ["Cart drawer quantity", "Shopify-style cart drawer: 30px hairline steppers (minus becomes a trash at 1), per-unit hints, a free-shipping progress bar and a tabular subtotal above a lock-icon Checkout.", {"kind":"cart","titles":"Stagg EKG kettle|Ceramic pour-over set","descs":"Matte black · 0.9 L|Speckled white","meta":"$165.00|$48.00","values":"1,2","icons":"Coffee,Package","tints":"#101828,#c4320a","subtotal":"$261.00","shadow":"sm","width":420,"lineTotals":"$165.00|$96.00","shipNote":"You’re $39 away from free shipping","shipProgress":0.87}],
        ["Guests (Airbnb)", "Airbnb guests popover: 32px outline circle buttons, disabled at min/max (#ebebeb), tabular counts, the underlined service-animal link and a house-rules footnote.", {"kind":"guests","titles":"Adults|Children|Infants|Pets","descs":"Ages 13 or above|Ages 2–12|Under 2|Bringing a service animal?","values":"2,1,0,0","max":"16,15,5,5","linkLast":true,"shadow":"xl","width":380,"footnote":"This place has a maximum of 6 guests, not including infants."}],
        ["Seats field in billing", "Seat count as a focused 40px spinbutton (1px accent + 4px 16% ring) inside a plan card: seat-usage avatars, helper + live total, and the prorated charge next to Update seats.", {"kind":"field","title":"Seats","value":8,"unit":"seats","icons":"Users","helper":"$12 per seat / month","total":"$96 / month","accent":"#7a5af8","width":360,"card":"Team plan","used":6,"prorate":"+$24 prorated today"}],
      ],
      ios: [
        ["UIStepper (Print Options)", "Print Options sheet: UIStepper (94×32, 8pt) drives the ‘2 Copies’ label; page thumbnails above, glass ✕ and filled Print capsule in the iOS 26 nav bar.", {"kind":"ios-print","values":"2","printer":"HP LaserJet M209","range":"All Pages","bw":true}],
        ["Recipe servings", "Recipe scaling: the servings stepper sits on an 8% accent tint and every quantity re-computes in tabular accent figures as you tap.", {"kind":"ios-servings","title":"Shakshuka","kicker":"Ingredients","value":4,"titles":"eggs|olive oil|crushed tomatoes|feta, crumbled","qty":"6|2 tbsp|800 g|100 g","accent":"#ff6b00","meta":"35 min · Easy"}],
        ["Capsule stepper (food cart)", "Food-order capsule steppers (36pt, 3pt inset): the minus turns into a red trash at 1; delivery line and a shadowed 52pt checkout capsule close the sheet.", {"kind":"ios-capsule","titles":"Spicy salmon roll|Miso soup","meta":"$14.50|$4.00","values":"2,1","icons":"Fish,Soup","tints":"#ff6b00,#a2845e","cta":"Go to Checkout · $33.00","accent":"#000000","title":"Your order","restaurant":"Umami Kitchen","eta":"Delivery in 25–35 min"}],
      ],
      android: [
        ["Passengers dialog (Flights)", "Google Flights passengers dialog: 40dp outlined icon buttons, the primary row’s plus is a filled 12dp squircle (M3 Expressive shape contrast), disabled at limits.", {"kind":"m3-passengers","titles":"Adults|Children|Infants|Infants","descs":"|Aged 2–11|In seat|On lap","values":"2,1,0,1","max":"9,8,4,2","accent":"#0b57d0","shadow":"lg","width":320,"dialogTitle":"Passengers"}],
        ["Tonal capsule in cart", "Google Store cart: 40dp secondary-container capsule steppers with trash at 1, 64dp tonal product tiles and a surface-container summary with a pill Checkout.", {"kind":"m3-tonal","titles":"Pixel Buds Pro 2|Pixel 10 Pro case","meta":"₹22,900 · Hazel|₹3,999 · Moonstone","values":"1,2","icons":"Headphones,Smartphone","tints":"#6750a4,#7d5260","subtotal":"₹30,898"}],
        ["ADD → stepper (quick commerce)", "Quick-commerce grid (Blinkit/Zepto): outlined ADD morphs into a filled green 72×34 stepper; ETA tags on every card and a sticky ‘View cart’ bar with item count.", {"kind":"m3-add","titles":"Amul Taaza toned milk|Brown bread|Bananas (Robusta)|Free-range eggs","descs":"500 ml|400 g|6 pcs|6 pcs","meta":"₹27|₹45|₹52|₹84","values":"2,0,1,0","icons":"Milk,Croissant,Banana,Egg","tints":"#1e88e5,#a1662f,#eab308,#f97316","accent":"#0c831f","title":"Dairy & breakfast","subtitle":"Delivery in 9 minutes","total":"₹106"}],
      ],
    }),
  },
  {
    id: 'tabs',
    name: 'Tabs',
    category: 'controls',
    description: 'Switch between related views at the same level without leaving the page.',
    useCases: ['navigation', 'dashboard', 'reports', 'media'],
    variations: variations('tabs', 'tabs', {
      web: [
        ["Repo tabs with icons + counts", "GitHub repo nav: 14px tabs with 15px octicon-style glyphs, neutral count pills and a 2px #fd8c73 underline that overlaps the 1px border — shown above the Issues list it switches.", {"kind":"underline","items":"Code|Issues|Pull requests|Actions","icons":"Code,CircleDot,GitPullRequest,CirclePlay","counts":"|24|6|","selected":1,"accent":"#fd8c73","width":460,"owner":"fieldwork","repo":"ledger-web","rows":"Export fails for CSV over 10k rows~#482 opened 2 hours ago by mira-k~bug|Add dark mode to invoice PDFs~#479 opened yesterday by ana-r~enhancement"}],
        ["Pill tabs in a card", "Stripe/Vercel KPI card: 24px segmented range tabs (raised white pill on a 2px-inset track), a 30px tabular metric with delta badge, bar chart with the current bar in solid accent and a value tooltip.", {"kind":"pills-card","title":"Revenue","items":"7D|30D|90D|12M","selected":1,"value":"$48,920","delta":"+12.4%","bars":"22,28,25,31,35,30,38,41,37,44,46,52","chart":"#3b5bdb","shadow":"sm","width":420,"axis":"Sep 28|Oct 12|Oct 27","tip":"$5,210 · Oct 27","compare":"vs previous 30 days"}],
        ["Vertical settings tabs + panel", "Linear settings: 30px vertical tabs on a #f9fafb rail, the active one raised (white + hairline + 1px shadow), section captions, and the panel it controls on the right.", {"kind":"vertical","sections":"Account|Workspace","items":"Profile|Preferences|Notifications|Security & access|General|Members|Billing","icons":"UserRound,SlidersHorizontal,Bell,Lock,Settings,Users,CreditCard","counts":"|||||12|","split":4,"selected":2,"width":520,"prefs":"Mentions~When someone @mentions you~1|Assigned issues~When an issue is assigned to you~1|Weekly digest~Monday summary of your team~0","panelSub":"Choose what reaches you, and where."}],
      ],
      ios: [
        ["Chips as tabs (Music)", "Apple Music Library: capsule chips as filters-tabs — the active one fills with the app accent and gains an ✕ to clear; sort control and 56pt artwork rows below.", {"kind":"ios-chips","title":"Library","items":"Playlists|Artists|Albums|Songs|Made for You","selected":0,"rows":"Sunday Slow Down~Playlist · 48 songs|Deep Focus~Playlist · Apple Music|Road Trip ’26~Playlist · 112 songs","accent":"#fa2d48"}],
        ["Feed tabs (For you / Following)", "Threads-style top tabs: two equal tabs with a 64pt 3pt accent indicator under the bold label, hairline divider and the feed they switch.", {"kind":"ios-underline","title":"Threadline","items":"For you|Following","selected":0,"accent":"#1d9bf0","posts":"mira.k~2h~Shipped the new onboarding today. 31% fewer drop-offs in the first week 🎉~24 replies|ana.ruiz~5h~Hot take: segmented controls are tabs when the content below changes.~118 replies"}],
        ["Segmented control as tabs", "Health range picker: D/W/M/6M/Y segmented control (iOS 26 capsule) switching the chart below — 34pt tabular average, weekday bars with today emphasised.", {"kind":"ios-segmented","back":"Summary","title":"Steps","items":"D|W|M|6M|Y","selected":1,"kicker":"DAILY AVERAGE","value":"8,412","caption":"Oct 21 – 27, 2026","bars":"7200,9100,6400,8800,10300,7900,9200"}],
      ],
      android: [
        ["Primary tabs with icons", "M3 primary tabs: icon over label, 3dp rounded indicator matching label width, error badge on Hotels, with flight result cards using surface-container tones.", {"kind":"m3-primary","title":"Travel","items":"Flights|Hotels|Explore","icons":"Plane,Hotel,Compass","badges":"|2|","selected":0,"accent":"#6750a4","cards":"BLR → GOA~Fri 6:40 – 7:55 · Nonstop~₹3,412~Cheapest|BLR → GOI~Fri 9:15 – 10:30 · Nonstop~₹3,980~"}],
        ["Secondary tabs", "M3 secondary tabs: full-width 2dp indicator, on-surface label for the active tab, used inside a product page to switch Overview / Specs / Reviews.", {"kind":"m3-secondary","title":"Pixel 10 Pro","items":"Overview|Specs|Reviews","badges":"||","selected":2,"content":"4.6 ★ from 2,481 reviews · “Best camera I’ve had on a phone.”","accent":"#6750a4","reviews":"Riya S~Oct 22~Best camera I’ve had on a phone — night shots are unreal.|Dev P~Oct 19~Battery easily lasts a day and a half with the 120Hz screen on."}],
        ["Scrollable tabs (Play Store)", "Play Store scrollable tabs: left-aligned with 16dp inset, 3dp indicator sized to the label, last tab cut off to signal scroll; chart filter chips and ranked list below.", {"kind":"m3-scroll","items":"For you|Top charts|Kids|Events|Premium|Categories","selected":1,"accent":"#01875f","apps":"Lumen Camera~Photography~4.7|Pocketbook~Finance~4.6|Verdant~Lifestyle~4.8"}],
      ],
    }),
  },
  {
    id: 'tile',
    name: 'Tile',
    category: 'controls',
    description: 'A tappable square or rectangular card that launches an action or toggles a state.',
    useCases: ['dashboard', 'devices', 'settings', 'onboarding'],
    variations: variations('tile', 'tile', {
      web: [
        ["Quick-action tiles", "Stripe quick actions: 2×2 tiles on a #f9fafb inset surface, the hovered one lifts to white with a hairline + 4px soft shadow; tinted 30px icon chips and G-key shortcuts in kbd.", {"kind":"quick","titles":"Create payment link|Send an invoice|Add a customer|Issue a refund","subs":"Share a checkout page in seconds|Bill once or on a schedule|Save details for faster billing|Return funds to a card","icons":"Link,Receipt,UserPlus,RotateCcw","tints":"#635bff,#0ea5e9,#12b76a,#f79009","width":420,"title":"Quick actions","keys":"G L|G I|G C|G R","hover":0}],
        ["Selectable feature tiles", "Onboarding multi-select tiles: selected = 5% accent fill + 1px accent + 4px ring + filled checkbox, an AI ‘Suggested’ hint on one tile and a running count beside Continue.", {"kind":"select","title":"What would you like to automate?","subtitle":"Pick all that apply. You can change this later.","titles":"Invoices|Payroll|Expenses|Reports|Payouts|Tax filing","icons":"Receipt,Banknote,Wallet,ChartColumn,ArrowLeftRight,Landmark","on":"0,2,3","columns":3,"accent":"#635bff","width":440,"subs":"Send & chase|Run on schedule|Receipts by email|Weekly PDFs|To bank in 1 day|Quarterly filings","suggested":4,"step":"Step 2 of 4"}],
        ["Bento tiles", "Bento dashboard: an indigo gradient hero (44px tabular timer, Start pill, pomodoro progress) over two half tiles and a wide steps tile with a 7-day mini chart — no empty cells.", {"kind":"bento","titles":"Focus session|Inbox|Next meeting|Steps","subs":"25:00|12 left|10:30|6,240","icons":"Timer,Inbox,CalendarClock,Footprints","tints":"#4338ca,#0ea5e9,#f79009,#12b76a","heroTag":"Deep work","width":420,"note1":"3 need a reply today","note2":"Design crit · Studio 3","spark":"5200,7400,6100,8800,9900,7300,6240"}],
      ],
      ios: [
        ["Shortcuts tiles", "Shortcuts library: 2-up gradient tiles (20pt corners, inner top highlight), 24pt glyph, glass ⋯ button and the title bottom-left; iOS 26 glass + button in the nav.", {"kind":"ios-shortcuts","titles":"Directions Home|Log Water|Start Focus|Text Last Image|Morning Briefing|Play Chill Mix","icons":"Navigation,Droplet,Moon,Image,Sun,Music","gradients":"linear-gradient(160deg,#5ac8fa,#007aff)|linear-gradient(160deg,#64d2ff,#30b0c7)|linear-gradient(160deg,#bf5af2,#5e5ce6)|linear-gradient(160deg,#ffd60a,#ff9f0a)|linear-gradient(160deg,#ff9f0a,#ff375f)|linear-gradient(160deg,#30d158,#00a86b)","navTitle":"All Shortcuts"}],
        ["Control Center", "iOS 26 Control Center: Liquid Glass modules — connectivity cluster, now-playing tile, a wide Focus pill, round toggles (active = solid white) and a horizontal brightness bar.", {"kind":"ios-cc","titles":"Focus","subs":"Do Not Disturb","on":"0,2,3,4,6","small":"Flashlight,Timer,Calculator,Camera","nowPlaying":"Midnight Drive","artist":"The Night Owls"}],
        ["Home accessory tiles", "Home app room: frosted glass accessory tiles over the room wallpaper — on = near-opaque white with a tinted glyph disc, off = 14% glass; scene capsules above.", {"kind":"ios-home","title":"Living Room","titles":"Floor Lamp|Ceiling Fan|Front Door|Thermostat|TV|Blinds","subs":"On · 80%|Off|Locked|Heating to 21°|On|Closed","icons":"Lightbulb,Fan,Lock,Thermometer,Tv,Blinds","tints":"#ffcc00,#30b0c7,#007aff,#ff9500,#5e5ce6,#8e8e93","on":"0,2,3,4","scenes":"Evening|Movie|Sleep"}],
      ],
      android: [
        ["Quick Settings tiles", "Android 16 Quick Settings: 72dp tiles, on-state morphs from a full pill to a 24dp-corner squircle (M3 Expressive shape change) in primary tones, with a chevron for detail tiles.", {"kind":"m3-qs","titles":"Internet|Bluetooth|Flashlight|Do Not Disturb|Battery Saver|Auto-rotate","subs":"Pixel Home 5G|Pixel Buds Pro|Off|Off|On|Off","icons":"Wifi,Bluetooth,Flashlight,BellOff,BatteryLow,RotateCw","on":"0,1,4","brightness":0.62}],
        ["Compact QS row", "Collapsed QQS row: six 56dp toggles where active ones square off to 18dp corners, brightness pill, and grouped notifications below with 20dp/4dp corner pairs.", {"kind":"m3-qqs","icons":"Wifi,Bluetooth,BellOff,Flashlight,RotateCw,Plane","on":"0,1","time":"9:41","date":"Tue, Oct 27","brightness":0.55,"notif":"Messages · now~Ana Ruiz~Landing at 7:55, see you at arrivals!|Calendar · 10:30~Design crit~Studio 3 · in 49 min"}],
        ["Google Home devices", "Google Home Favorites: room filter chips, 104dp device tiles in tonal containers when on (28dp corners) vs neutral when off (20dp), with an inline brightness bar on the active lamp.", {"kind":"m3-home","title":"Living room","titles":"Lamp|Ceiling light|Thermostat|Speaker","subs":"80% · Warm|Off|Heat · 21°|Playing","icons":"Lightbulb,Lamp,Thermometer,Speaker","tints":"#ffdea8,#ffdea8,#ffdbcc,#d7e3ff","on":"0,2,3","rooms":"Favorites|Living room|Kitchen|Bedroom","home":"Home"}],
      ],
    }),
  },
  {
    id: 'time-picker',
    name: 'Time picker',
    category: 'controls',
    description: 'Choose a time of day, from free selection or a list of available slots.',
    useCases: ['time', 'notifications', 'settings'],
    variations: variations('time-picker', 'time-picker', {
      web: [
        ["Booking slot grid (Calendly)", "Calendly booking: host + event header, timezone switcher, 3-up 44px slot buttons outlined in 45% accent; the chosen slot splits into a grey time + accent Next (Calendly’s signature), unavailable slots struck through.", {"kind":"slots","title":"Tuesday, October 27","tz":"India Standard Time (GMT+5:30)","slots":"9:00am|9:30am|10:00am|11:30am|1:00pm|2:30pm|3:00pm|4:30pm|5:00pm","selected":5,"disabled":"2,6","summary":"Tue, Oct 27 · 2:30 – 3:00pm IST","accent":"#0069ff","shadow":"md","host":"Maya Rao · Ledger","event":"Product walkthrough"}],
        ["End-time dropdown (Google Calendar)", "Google Calendar quick event: date / start chips with the focused end chip (2px accent), and the end-time menu listing durations — selected row on #e8f0fe — plus All day and Time zone affordances.", {"kind":"dropdown","date":"Tuesday, October 27","start":"9:30am","slots":"9:45am|10:00am|10:15am|10:30am|11:00am|11:30am|12:00pm|1:00pm","durations":"(15 mins)|(30 mins)|(45 mins)|(1 hr)|(1.5 hrs)|(2 hrs)|(2.5 hrs)|(3.5 hrs)","selected":3,"accent":"#0b57d0","width":400,"event":"Design review","freeHint":"Everyone is free"}],
        ["Segmented time field", "Typed hh:mm field in a settings card: the focused hour segment is tinted, field has the 1px accent + 4px ring, ↑ ↓ / tab hints in kbd, preset chips and a ‘Next: tomorrow at 9:30 AM’ confirmation.", {"kind":"segments","title":"Daily reminder","hour":9,"minute":30,"pm":false,"tz":"IST","chips":"Morning · 9:00|Lunch · 12:30|Evening · 6:00","accent":"#7a5af8","width":380,"subtitle":"Nudges you to log the day’s expenses","next":"Next: tomorrow at 9:30 AM"}],
      ],
      ios: [
        ["Inline wheel in Details", "Reminders Details: the Time row (toggle on, accent subtitle) expands an inline .wheel UIDatePicker — 34pt rows with 3D falloff and a rounded selection band — between Date and Repeat.", {"kind":"ios-wheel","title":"Time","hour":7,"minute":30,"pm":false,"accent":"#007aff","dateLabel":"Tomorrow"}],
        ["Compact time pills (Health)", "Health Sleep schedule: a 24-hour band shows the sleep window with bed/alarm handles, and compact time pills below — the active pill tinted 12% in the schedule colour.", {"kind":"ios-compact","header":"Full Schedule","rows":"Bedtime~10:30 PM|Wake Up~6:30 AM","icons":"Bed,AlarmClock","active":0,"footer":"Sleep goal 8 hr. You’ll get 8 hr in bed.","accent":"#5e5ce6","bedHour":22.5,"wakeHour":6.5}],
        ["Add Alarm (Clock)", "Clock › Add Alarm in dark mode as an iOS 26 sheet: glass ✕ / filled ✓, large wheel, grouped options and a live ‘Alarm in 8 hours 52 minutes’ footer.", {"kind":"ios-alarm","hour":6,"minute":45,"pm":false,"rows":"Repeat~Weekdays|Label~Gym|Sound~Radar","accent":"#ff9f0a","footer":"Alarm in 8 hours 52 minutes"}],
      ],
      android: [
        ["M3 clock dial", "M3 time picker dialog over a 32% scrim: 96×80 hour/minute fields (selected in primary container), tertiary-container AM/PM toggle and a 256dp dial with 48dp selector.", {"kind":"m3-dial","hour":7,"minute":30,"pm":true,"shadow":"lg"}],
        ["M3 time input", "M3 keyboard time input: focused hour field with a 2dp primary outline and caret, labelled Hour/Minute supporting text, AM/PM segmented toggle and a clock icon to switch back to the dial.", {"kind":"m3-input","hour":7,"minute":30,"pm":false,"shadow":"lg"}],
        ["24-hour dial", "M3 24-hour dial: inner ring holds 13–00 so the outer ring stays 1–12; 114dp-wide fields and no AM/PM, shown over the scrim like the platform dialog.", {"kind":"m3-24","hour":19,"minute":45,"shadow":"lg"}],
      ],
    }),
  },
];
