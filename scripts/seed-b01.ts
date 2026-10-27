/**
 * Batch 01 — AI-native patterns (renderers in src/renderers/b01.tsx, code in codegen-b01.ts).
 * The assistant ("Lumen"), products, venues and source domains are fictional.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

const LISBON_TEXT =
  'Yes. The Red Line extension from São Sebastião to Alcântara was approved in 2023 and is now under construction [1]. It adds four stations, including Campo de Ourique and Infante Santo [2], with opening targeted for 2027 [1][3]. Expect lane closures on Avenida de Ceuta through next summer [4].';
const LISBON_SOURCES =
  'metrolinha.pt::Red Line extension: works begin on the Alcântara section::The 4 km extension adds four stations and links to the Cascais rail line at Alcântara-Terra.|thelisbonpost.com::What Campo de Ourique gets from the new metro::The station entrance will sit on Rua Saraiva de Carvalho, with works running through 2026.|railwatch.eu::Europe’s 2027 metro openings, ranked::Lisbon’s Red Line extension is one of nine European metro projects due to open in 2027.|cidade-aberta.pt::Traffic plan for the Avenida de Ceuta works::Two northbound lanes close from March to August while the tunnel box is built.';

const FLIGHT_STEPS =
  'Compared base fares::The 7:05 is €62 and the 9:40 is €79.|Added bag fees::A cabin bag is included on the 7:05 fare class but costs €18 on the 9:40.|Checked seat selection::Both charge €9, and you usually skip it.|Factored in the transfer::A 6:00 taxi to the airport costs about €8 more than the metro.';

const MODELS =
  'Lumen 4.1::Great for most tasks::::selected::4::4|Lumen 4.1 mini::Fastest for everyday questions::Fast::::5::2|Lumen Reason::Thinks longer for maths, code and analysis::::::2::5|Lumen Ultra::Most capable, for deep research::Pro::locked::1::5';

const HISTORY =
  'Pinned::Lisbon trip, 3-day plan::pinned|Pinned::Q4 OKR draft::pinned|Today::Dedupe customers CSV::active|Today::Postgres 17 migration checklist|Today::Wedding toast for Ana|Previous 7 days::Chickpea dinner ideas|Previous 7 days::Explain my electricity bill|Previous 7 days::Logo review recap|Previous 7 days::5K training plan';

const TOOL_STEPS =
  'Searched the web::8 results::done::Globe|Read deskfinder.pt::3 pages::done::BookOpen|Ran code::compare_prices.py::done::Terminal|Updating “Coworking shortlist”::::running::Table|Draft a summary::::queued::PenLine';

const TOOL_OUTPUT = '$ python compare_prices.py --area cais-do-sodre\nLoaded 14 spaces, 9 sell day passes\n✓ Casa Tejo        €18\n✓ Ribeira Desk     €22\n✓ Atelier Nove     €25\nDone in 1.4s';

const REASONS = 'Not factually correct|Didn’t follow instructions|Too long|Outdated info|Unsafe or harmful|Other';

export const SEED_B01: LibraryItem[] = [
  {
    id: 'ai-composer',
    name: 'Prompt composer',
    category: 'ai',
    description: 'The input where people write to an assistant: multiline text, attachments, tools, model choice, voice and send.',
    useCases: ['communication', 'editing', 'files', 'search'],
    variations: variations('ai-composer', 'ai-composer', {
      web: [
        ['Empty, with tools', 'A 24px-radius card with the text area on top and one row of controls below. When the field is empty the send slot becomes a voice-mode button, so the main action is never disabled (ChatGPT pattern).', { kind: 'web-default', greeting: 'What are we planning today?', placeholder: 'Ask Lumen anything', model: 'Lumen 4.1', tools: 'Search::Globe|Deep research::Telescope', accent: '#101828', width: 460 }],
        ['Typing with attachments', 'Files show as removable tiles above the text (36px type icon, name and size). An active tool becomes a tinted chip, so the mode is visible before sending.', { kind: 'web-attach', text: 'Summarise the board deck and flag anything that contradicts the FY26 forecast.', attachments: 'Q3-board-deck.pdf::PDF · 2.4 MB::pdf|Forecast-FY26.xlsx::Sheet · 380 KB::sheet', tools: 'Deep research::Telescope::on', model: 'Lumen Reason', accent: '#101828', width: 460 }],
        ['Glassy dark on aurora', 'Trend: glassy dark mode. The composer is an rgba(17,19,28,0.55) fill with blur(24px) and a 12% white border over an aurora mesh. The white send button is the only high-contrast element.', { kind: 'web-glass', greeting: 'Good evening, Theo', text: 'Write a four-line toast for my sister’s wedding, warm but not cheesy', tools: 'Canvas::PenLine', model: 'Lumen 4.1', accent: '#a5b4fc', width: 460 }],
      ],
      ios: [
        ['Liquid Glass floating composer', 'Trend: iOS 26 Liquid Glass. The + button, the 44pt capsule field and the voice button float over the chat with blur(20px) saturate(180%) and a specular top edge, with no bar background.', { kind: 'ios-glass', placeholder: 'Ask anything', model: 'Lumen 4.1', accent: IOS, width: 375, height: 420 }],
        ['Typing, multiline', 'The field grows to about 5 lines, then scrolls. Once there’s text, the mic becomes a 32pt filled arrow inside the field (iMessage pattern) and the voice-mode button hides.', { kind: 'ios-standard', text: 'Turn this into a packing list for 3 days in Lisbon. Mostly walking, one nice dinner, and a day trip to Sintra.', model: 'Lumen 4.1', accent: IOS, width: 375, height: 440 }],
        ['Photo attachments', 'Picked photos sit inside the field as 52pt thumbnails with a 20pt remove badge. Send turns on even when there’s no caption.', { kind: 'ios-attach', text: 'What plant is this, and is it safe for cats?', attachments: 'IMG_2041::110::image|IMG_2042::160::image', model: 'Lumen 4.1', accent: IOS, width: 375, height: 460, contextQ: 'My monstera has brown spots on the leaves', contextA: 'That’s usually overwatering. Let the top 5 cm of soil dry out between waterings and move it out of direct sun.' }],
      ],
      android: [
        ['M3 Expressive composer', 'Trend: M3 Expressive. A 28dp container, a 16dp-cornered tool chip and a 56×48dp send button that morphs from a full pill (voice) to a 16dp rounded square once there’s text.', { kind: 'm3-expressive', text: 'Find a 4-star hotel near Alfama under €180 a night', tools: 'Deep Research::Telescope::on', model: 'Lumen 4.1', accent: M3, width: 360, height: 440 }],
        ['Empty, voice first', 'A surface-container-highest field with 28dp corners. When it’s empty, the trailing slot is a 48dp secondary-container voice button, so the bar always offers an action.', { kind: 'm3-standard', placeholder: 'Ask Lumen', model: 'Lumen 4.1', accent: M3, width: 360, height: 420 }],
        ['File and photo attachments', 'Attachments sit inside the field above the text with 16dp corners. Keep the remove badge at least 20dp and give it a contentDescription such as “Remove Lease-Alfama.pdf”.', { kind: 'm3-attach', text: 'Which lease has the better break clause?', attachments: 'Lease-Alfama.pdf::PDF · 640 KB::pdf|IMG_0912::150::image', model: 'Lumen 4.1', accent: M3, width: 360, height: 460 }],
      ],
    }),
  },
  {
    id: 'ai-message',
    name: 'AI response',
    category: 'ai',
    description: 'An assistant reply rendered as rich markdown (headings, lists, code) under the user’s message.',
    useCases: ['communication', 'editing', 'collaboration'],
    variations: variations('ai-message', 'ai-message', {
      web: [
        ['Flat assistant, user bubble', 'User turns get a soft 18px bubble on the right. Assistant turns run flat at full reading width with a 28px mark. This is the ChatGPT/Claude pattern, and it keeps long answers easy to scan.', { kind: 'web-flat', user: 'How do I dedupe a CSV of customers by email in Python?', heading: 'Deduplicate by email', para: 'Normalise the emails first, then keep the most recent row for each address:', code: "import pandas as pd\n\ndf = pd.read_csv('customers.csv')\ndf['email'] = df['email'].str.strip().str.lower()\ndf = df.sort_values('updated_at').drop_duplicates('email', keep='last')\ndf.to_csv('customers_clean.csv', index=False)", lang: 'python', after: 'On your file this keeps 18,204 of 19,950 rows. The rest were case or whitespace duplicates.', time: '2:14 PM', width: 480 }],
        ['Dark mode with checklist', 'Trend: glassy dark. A #0b0d12 canvas with 9% white hairlines, and code blocks one step darker (#07080b) so they read as wells rather than cards.', { kind: 'web-dark', dark: true, user: 'What should I check before migrating to Postgres 17?', heading: 'Pre-migration checklist', bullets: 'Extensions:: — confirm pg_partman and PostGIS have builds for 17.|Replication:: — test failover; logical slots now survive pg_upgrade.|Query plans:: — run EXPLAIN on your 20 slowest queries before and after.', ordered: true, code: 'SELECT extname, extversion FROM pg_extension;', lang: 'sql', time: '9:02 AM', width: 480 }],
        ['Display heading, reading column', 'Trend: oversized display type. A 26px heading makes a long answer read like a document, and the mark and name move into a compact 13px byline instead of an avatar column.', { kind: 'web-display', user: 'Give me a one-page brief on the Lisbon office move', heading: 'Lisbon office: move brief', para: 'We move 42 people from Marquês to the riverside campus on 14 November. Desks are ready; the network cutover is the only open risk.', bullets: 'Budget:: — €186k of €210k committed (89%).|Timeline:: — furniture 6 Nov, IT 12 Nov, move weekend 14–15 Nov.|Owner:: — Inês Duarte, Workplace.', time: 'Yesterday', width: 480 }],
      ],
      ios: [
        ['Flat reply, tinted user bubble', 'User bubbles use the system tint with 20pt corners. Assistant replies stay unbubbled at 16pt so long answers get the full 343pt width.', { kind: 'ios-flat', user: 'What’s a good 20-minute dinner with chickpeas?', heading: 'Crispy chickpea shawarma bowl', para: 'Ready in 20 minutes, serves 2.', bullets: 'Roast:: — 1 can of chickpeas with cumin, paprika and oil at 220°C for 15 min.|Sauce:: — yoghurt, lemon, garlic and a pinch of salt.|Serve:: — over rice with cucumber, tomato and pickled onion.', accent: IOS, time: '6:48 PM', width: 375, height: 640 }],
        ['Assistant bubble (compact)', 'For short conversational replies, an iMessage-style #E9E9EB bubble feels native. Drop the bubble once answers include code or tables.', { kind: 'ios-bubble', user: 'Remind me what we decided about the logo?', para: 'In Tuesday’s review you picked option B, the rounded wordmark, with two changes:', bullets: 'Tighten:: the letter-spacing by 2%.|Swap:: the orange for the deeper #E4572E.', accent: IOS, time: '11:20 AM', width: 375, height: 560 }],
        ['Liquid Glass answer card', 'Trend: Liquid Glass. The answer sits on a 24pt-radius glass card over an aurora backdrop (blur(20px) saturate(180%)). Code blocks stay opaque so they remain legible.', { kind: 'ios-glass', user: 'Why does this crash?', heading: 'TypeError: NoneType is not iterable', para: 'get_orders returns None when the API times out, so the loop fails. Return an empty list instead:', code: "def get_orders(user_id):\n    resp = api.get(f'/orders/{user_id}', timeout=5)\n    return resp.json() if resp.ok else []", lang: 'python', accent: IOS, time: '4:05 PM', width: 375, height: 640 }],
      ],
      android: [
        ['Flat reply on surface', 'Assistant turns sit flat on the M3 surface with a 26dp mark. The user bubble uses primary-container, with a 6dp corner on the side nearest the sender.', { kind: 'm3-flat', user: 'Draft a polite reply declining the Friday meeting', para: 'Here are two short versions you can send:', bullets: 'Option 1:: — “Thanks for the invite! I’m heads-down on the launch on Friday. Could we do Monday at 10?”|Option 2:: — “I can’t make Friday, but I’m happy to review the notes and send thoughts by end of day.”', time: '3:31 PM', width: 360, height: 600 }],
        ['Expressive summary card', 'Trend: M3 Expressive. The reply sits on a 28dp surface-container card with a 24sp headline. Larger type and shapes signal a summary rather than chat.', { kind: 'm3-card', user: 'Summarise my week', heading: 'Your week at a glance', para: 'A lighter week. You won back 3 hours.', bullets: 'Meetings:: — 14h, down 3h from last week.|Focus time:: — 9h across 4 blocks.|Shipped:: — onboarding v2 and the new pricing page.', time: 'Fri 5:00 PM', width: 360, height: 600 }],
        ['Dark theme with Kotlin', 'Dark theme uses a #141218 surface, #e6e0e9 text and a near-black #0f0d13 code well with 16dp corners. Keep monospace at 12–13sp so 40 columns fit.', { kind: 'm3-dark', dark: true, user: 'How do I debounce a search field in Compose?', para: 'Collect the query as a Flow and debounce it in your ViewModel:', code: 'val results = query\n    .debounce(300)\n    .distinctUntilChanged()\n    .flatMapLatest { repo.search(it) }\n    .stateIn(viewModelScope, SharingStarted.Lazily, emptyList())', lang: 'kotlin', time: '10:12 AM', width: 360, height: 600 }],
      ],
    }),
  },
  {
    id: 'ai-streaming',
    name: 'Streaming response',
    category: 'ai',
    description: 'An answer still being written: tokens fade in behind a caret, with a way to stop generation.',
    useCases: ['communication', 'feedback'],
    variations: variations('ai-streaming', 'ai-streaming', {
      web: [
        ['Stop pill above composer', 'AI-native: a centred 34px “Stop generating” pill floats above the composer while tokens stream. The last 4 words fade in and a 2px caret leads. Announce completion with aria-live="polite".', { kind: 'web-pill', user: 'Draft a launch email for our new budgeting feature', done: 'Subject: Meet Envelopes, budgeting that finally sticks', partial: 'Hi Sam, starting today you can split every paycheque into envelopes for rent, groceries and the fun stuff, and Ledgerly will', stopLabel: 'Stop generating', width: 460 }],
        ['Stop in the send slot, live status', 'AI-native: a shimmering status line (“Reading 6 sources”) explains the tool work, and the send button turns into a stop square in place, so the composer never jumps.', { kind: 'web-composer', user: 'What changed for AI providers in the EU this year?', status: 'Reading 6 sources', done: 'The EU AI Act’s rules for general-purpose models took effect on 2 August 2025.', partial: 'Providers now have to publish a summary of their training data and keep technical documentation for', stopLabel: 'Stop', width: 460 }],
        ['Glassy dark stream', 'Trend: glassy dark. A frosted stop pill and composer over an aurora mesh, with an indigo #a5b4fc caret so the writing point is the brightest thing on screen.', { kind: 'web-glass', user: 'Write a toast for my sister’s wedding', done: 'To Ana and Rui. I’ve known Ana for 31 years, and for 29 of them she’s been telling me what to do.', partial: 'Rui, you’re the first person she’s ever let win an argument, and honestly we all want to know', accent: '#a5b4fc', stopLabel: 'Stop generating', width: 460 }],
      ],
      ios: [
        ['Stop inside the field', 'The send arrow becomes a 32pt stop square inside the field (ChatGPT iOS pattern). The nav subtitle reads “Writing…”, which VoiceOver users hear too.', { kind: 'ios-composer', user: 'Plan a 3-day trip to Lisbon', done: 'Day 1: Alfama and the castle. Start at Miradouro de Santa Luzia before the tour buses arrive, then walk up to São Jorge.', partial: 'Day 2: Belém. Take tram 15 from Praça da Figueira and get to the pastry shop before', accent: IOS, width: 375, height: 600 }],
        ['Liquid Glass stream', 'Trend: Liquid Glass. Text streams onto a floating glass card over the aurora wallpaper, and the controls are glass capsules with the stop button as the only filled element.', { kind: 'ios-glass', user: 'Explain compound interest like I’m 12', done: 'Imagine you put €100 in a jar that adds 10% every year.', partial: 'After year one you have €110. In year two the jar adds 10% of €110, not €100, so', accent: IOS, width: 375, height: 600 }],
        ['Thinking before first token', 'Before the first token arrives, show a pulsing 8pt dot, a shimmering “Thinking” label and 4 skeleton lines at the answer’s real width. The wait feels shorter than it does with a spinner.', { kind: 'ios-thinking', user: 'Compare these two mortgage offers', status: 'Thinking', accent: IOS, width: 375, height: 560 }],
      ],
      android: [
        ['Stop in the composer', 'The trailing send button becomes a 44dp primary stop button with 14dp corners, in the same spot as send so thumbs don’t have to move.', { kind: 'm3-composer', user: 'Write a cover letter for a junior UX role', done: 'Dear Hiring Team,', partial: 'I’m applying for the Junior Product Designer role because the way your team redesigned the checkout flow', width: 360, height: 600 }],
        ['Expressive stop FAB', 'Trend: M3 Expressive. A 56dp extended FAB (“Stop generating”) in primary-container floats above the bar. The big, round target makes the interrupt obvious while text streams.', { kind: 'm3-expressive', user: 'Summarise this 40-page lease', status: 'Reading page 18 of 40', done: 'Term:: 24 months from 1 December, with a 6-month break clause for either party.', partial: 'Rent rises by CPI each year, capped at 3%, and the deposit is two months, held by', stopLabel: 'Stop generating', width: 360, height: 600 }],
        ['Dark stream', 'Dark theme: the caret uses primary #d0bcff, and the faded tokens drop to 40% opacity against #141218 rather than turning grey.', { kind: 'm3-dark', dark: true, user: 'Give me 5 names for a coffee subscription', done: 'Here are five that feel warm and easy to say:', partial: 'Daily Grind Club, Second Pour, Bean There, Slow Morning and', width: 360, height: 560 }],
      ],
    }),
  },
  {
    id: 'ai-suggestions',
    name: 'Prompt suggestions',
    category: 'ai',
    description: 'Starter prompts on an empty chat and follow-up chips under an answer that help people get going.',
    useCases: ['onboarding', 'empty-state', 'search', 'communication'],
    variations: variations('ai-suggestions', 'ai-suggestions', {
      web: [
        ['Starter cards (2×2)', 'Four cards, each with an icon, a concrete task and a one-line qualifier. Specific prompts (“Plan a 3-day trip to Lisbon”) teach what the assistant can do better than categories do.', { kind: 'web-starters', greeting: 'Good afternoon, Maya', sub: 'What can I help with?', items: 'Plan a 3-day trip to Lisbon::Walkable, food-first, one day trip::Plane|Explain my electricity bill::Upload a PDF and I’ll break it down::FileText|Write a polite rent reminder::For a tenant who’s 5 days late::Mail|Make a 5K plan::3 runs a week, beginner::Dumbbell', width: 480 }],
        ['Bento on aurora', 'Trend: bento grid with an aurora mesh. A dark hero tile spans two rows for the headline prompt and frosted 70% white tiles hold the rest, with a 30px display greeting.', { kind: 'web-bento', greeting: 'Hi Maya, ready when you are', sub: 'Pick a starting point or just type.', items: 'Turn last week’s notes into a plan::Uses your 6 meeting notes::Sparkles|Debug a failing test::Paste the stack trace::Code|Draft a product update::Changelog style::PenLine|Find a quiet café to work from near me::Open now, good Wi-Fi::Coffee', width: 480 }],
        ['Follow-ups under an answer', 'AI-native: a “Related” list of 3–4 follow-ups under the answer, each a full-width row with a + affordance. The first one is highlighted to show the hover state.', { kind: 'web-followups', answer: 'For three days, base yourself in Chiado: it’s flat by Lisbon standards and within 15 minutes’ walk of Alfama, Baixa and Bairro Alto.', items: 'What’s the best day to visit Sintra?|Should we stay in Alfama or Chiado?|Find a fado show for Saturday night|Make this a printable itinerary', title: 'Related', width: 480 }],
      ],
      ios: [
        ['Scrolling starter cards', 'Two-line 196pt cards in a horizontal row just above the composer, within thumb reach. A centred greeting fills the empty space above.', { kind: 'ios-starters', greeting: 'Hi Maya', sub: 'What’s on your mind?', items: 'Plan a weekend::in Porto with kids|Explain a photo::of a menu in Japanese|Write a message::to cancel my gym|Make a workout::20 min, no equipment', accent: IOS, width: 375, height: 640 }],
        ['Liquid Glass chips', 'Trend: Liquid Glass. Wrapping 40pt glass capsules with colour-coded SF-style glyphs float over the aurora wallpaper, with the glass composer below.', { kind: 'ios-glass', greeting: 'What can I help with?', sub: 'Ask anything, or try one of these', items: 'Plan a 3-day trip::Lisbon::Plane|Summarise a PDF::::FileText|Brainstorm names::::Lightbulb|Fix my code::::Code|Make a recipe::::Utensils', accent: IOS, width: 375, height: 640 }],
        ['Follow-up chips', 'Leading-aligned 36pt chips under the answer, each with a ↳ glyph in the tint colour, so they read as replies rather than buttons.', { kind: 'ios-followups', user: 'Plan a 3-day trip to Lisbon', answer: 'Here’s a walkable plan: Alfama and the castle on day 1, Belém on day 2, and a day trip to Sintra on day 3.', items: 'Add restaurant picks|Make it cheaper|Swap Sintra for Cascais', accent: IOS, width: 375, height: 600 }],
      ],
      android: [
        ['Expressive greeting', 'Trend: M3 Expressive. A 40sp two-tone greeting (gradient name, muted question) over 48dp fully-round suggestion pills on surface-container.', { kind: 'm3-greeting', greeting: 'Hello, Arjun', sub: 'Where should we start?', items: 'Plan a 3-day trip to Lisbon::::Plane|Help me write a toast::::PenLine|Create a study plan::::GraduationCap|Explain my bank statement::::Wallet', width: 360, height: 640 }],
        ['Shape-contrast cards', 'Trend: M3 Expressive shape contrast. A 2×2 grid of 28dp cards where the lead card is fully round in primary-container and one card has an asymmetric 8dp corner.', { kind: 'm3-cards', greeting: 'Hi Arjun', sub: 'Try something new', items: 'Make a recipe::from what’s in my fridge::Utensils|Practise Spanish::10-minute chat::MessageCircle|Plan my week::from my calendar::Calendar|Create an image::for a birthday card::Image', width: 360, height: 640 }],
        ['Suggestion chips', 'M3 suggestion chips: 32dp tall, 8dp corners, outline-variant border and an 18dp leading icon, wrapping under the answer.', { kind: 'm3-followups', user: 'Plan a 3-day trip to Lisbon', answer: 'Base yourself in Chiado. Day 1 is Alfama, day 2 Belém, day 3 Sintra by the 9:11 train from Rossio.', items: 'Add restaurants::::Utensils|Make it cheaper::::Wallet|Show on map::::Map|Export to calendar::::Calendar', width: 360, height: 600 }],
      ],
    }),
  },
  {
    id: 'ai-model-picker',
    name: 'Model picker',
    category: 'ai',
    description: 'A menu for choosing which model or reasoning mode answers, with trade-offs and plan gating.',
    useCases: ['settings', 'filters'],
    variations: variations('ai-model-picker', 'ai-model-picker', {
      web: [
        ['Dropdown from the chat title', 'A 320px menu opened from the title chip, with a 14px name, 13px one-line trade-off, check for the current model and lock for gated ones (menuitemradio). An upsell row sits below a divider, never mixed in with the models.', { kind: 'web-dropdown', models: MODELS, upsell: 'Upgrade to Pro for Lumen Ultra', title: 'Model', width: 420 }],
        ['Mode switch with meters', 'Hides model names behind intent (“Auto, Fast, Thinking, Pro”). A segmented control picks the mode, and a detail card shows 5-step speed and depth meters so the trade-off is explicit.', { kind: 'web-modes', models: 'Auto::Picks the right depth for each question::Recommended::selected::4::4|Fast::Instant answers for quick questions::Fast::::5::2|Thinking::Reasons step by step before answering::::::2::5|Pro::Research-grade depth with longer context::Pro::locked::1::5', title: 'Response mode', width: 420 }],
        ['Frosted dark menu', 'Trend: glassy dark. A 70% ink menu with blur(24px), a 12% white border and inner highlight over an aurora mesh. Badges switch to 35% tints so they stay legible.', { kind: 'web-glass', models: MODELS, upsell: 'Compare all models', title: 'Model', width: 420 }],
      ],
      ios: [
        ['Liquid Glass pull-down', 'Trend: Liquid Glass. Tapping the glass title capsule opens a 26pt-radius glass menu with 44pt rows, a leading checkmark and a subtitle for each model (UIMenu with .singleSelection).', { kind: 'ios-menu', models: MODELS, accent: IOS, width: 375, height: 520 }],
        ['Sheet with comparison', 'A large-detent sheet of 16pt cards. The selected card gets a 2pt tint border, speed/depth meters make the trade-off visible, and gated models show a gradient Pro tag.', { kind: 'ios-sheet', models: MODELS, title: 'Choose a model', accent: IOS, width: 375, height: 680 }],
        ['Settings list', 'Settings › Model as an inset grouped list with 60pt two-line rows, a trailing checkmark and a footer explaining the scope (“New chats start with this model”).', { kind: 'ios-list', models: MODELS, title: 'Default model', accent: IOS, width: 375, height: 520 }],
      ],
      android: [
        ['Expressive menu', 'M3 Expressive menu: 16dp container corners, 12dp inset items and the selected model on secondary-container with a trailing check, opened from the top app bar title.', { kind: 'm3-menu', models: MODELS, upsell: 'Get Lumen Pro', width: 360, height: 520 }],
        ['Bottom sheet with radios', 'A modal bottom sheet with 28dp top corners and 72dp two-line radio rows. The gated model gets a tertiary-container “Upgrade” chip instead of being hidden.', { kind: 'm3-sheet', models: MODELS, title: 'Model', width: 360, height: 600 }],
        ['Connected button group', 'Trend: M3 Expressive connected button group. 56dp segments with 8dp inner corners, and the selected one morphs into a full pill with a check. A 28dp card below explains the choice.', { kind: 'm3-segmented', models: 'Fast::Quick answers in a second or two::Fast::::5::2|Balanced::The default for most chats::::selected::4::4|Deep::Thinks longer on hard problems::Pro::locked::2::5', title: 'How should Lumen answer?', width: 360, height: 520 }],
      ],
    }),
  },
  {
    id: 'ai-citations',
    name: 'Citations & sources',
    category: 'ai',
    description: 'Numbered inline citations tied to source cards, with previews so people can check where claims come from.',
    useCases: ['search', 'reports'],
    variations: variations('ai-citations', 'ai-citations', {
      web: [
        ['Numbered chips + source cards', 'AI-native: 17px numbered chips sit inline at the end of each claim, a stacked-favicon “4 sources” header tops the answer, and two cards plus a “+2 more” tile follow.', { kind: 'web-inline', text: LISBON_TEXT, sources: LISBON_SOURCES, chip: 'num', width: 480 }],
        ['Hover preview', 'Hovering a chip fills it with the accent colour and opens a 260px preview with favicon, domain, title, snippet and “Open source”. Link it with aria-describedby and keep it open while the pointer is on it.', { kind: 'web-hover', text: LISBON_TEXT, sources: LISBON_SOURCES, chip: 'num', active: 2, previewTop: 160, previewLeft: 120, accent: '#1570ef', width: 480 }],
        ['Answer with sources panel', 'Search-engine layout: the question as a 18px title, the cited answer, then a numbered Sources list on a tinted panel. The active citation’s row is raised to white.', { kind: 'web-panel', accent: WEB, user: 'Is the Lisbon metro reaching Alcântara?', text: LISBON_TEXT, sources: LISBON_SOURCES, chip: 'num', active: 1, width: 480 }],
      ],
      ios: [
        ['Domain chips + card row', 'Perplexity-style 20pt capsule chips that show the favicon and domain instead of a number, plus a horizontally scrolling row of 150pt source cards that bleeds off the edge to show it scrolls.', { kind: 'ios-inline', text: 'Yes. The Red Line extension to Alcântara is under construction [1], adds four stations [2] and is due in 2027 [3].', sources: LISBON_SOURCES, chip: 'domain', accent: IOS, width: 375, height: 600 }],
        ['Sources sheet', 'Tapping “4 sources” opens a medium-detent sheet listing each source with a 30pt favicon, title, index and domain. Done closes it, and the answer stays visible above.', { kind: 'ios-sheet', text: LISBON_TEXT, sources: LISBON_SOURCES, chip: 'num', accent: IOS, width: 375, height: 680 }],
        ['Liquid Glass preview', 'Trend: Liquid Glass. Long-pressing citation [3] fills it with the tint and lifts a 22pt-radius glass preview card over the aurora backdrop.', { kind: 'ios-glass', text: LISBON_TEXT, sources: LISBON_SOURCES, chip: 'num', active: 3, previewTop: 300, accent: IOS, width: 375, height: 680 }],
      ],
      android: [
        ['Inline chips + Sources button', 'Round 9dp numbered chips on secondary-container, with a 40dp tonal “Sources · 4” button that stacks favicons and opens the list.', { kind: 'm3-inline', text: LISBON_TEXT, sources: LISBON_SOURCES, chip: 'num', width: 360, height: 560 }],
        ['Source carousel', 'Trend: M3 Expressive carousel. Sources come first as a multi-browse carousel of large, medium and small 28dp items, with the cited answer underneath.', { kind: 'm3-carousel', text: 'The extension adds four stations [2] and is due to open in 2027 [1][3].', sources: LISBON_SOURCES, chip: 'num', width: 360, height: 560 }],
        ['Sources bottom sheet', 'A bottom sheet of 64dp rows (36dp round favicon, title, [n] domain). The row for the tapped citation is highlighted in secondary-container.', { kind: 'm3-sheet', text: LISBON_TEXT, sources: LISBON_SOURCES, chip: 'num', active: 2, width: 360, height: 640 }],
      ],
    }),
  },
  {
    id: 'ai-reasoning',
    name: 'Reasoning disclosure',
    category: 'ai',
    description: 'A collapsible summary of how the model reached its answer, shown live while it thinks.',
    useCases: ['feedback', 'reports'],
    variations: variations('ai-reasoning', 'ai-reasoning', {
      web: [
        ['Collapsed “Thought for 12s”', 'A quiet 14px muted line with a chevron above the answer, collapsed by default. People who care can open it; everyone else goes straight to the answer. Use aria-expanded.', { kind: 'web-collapsed', label: 'Thought for 12s', steps: FLIGHT_STEPS, answer: 'The 7:05 is cheaper overall:: — €84 all-in versus €97 for the 9:40, even with the early taxi.', width: 460 }],
        ['Expanded steps', 'Expanded, the steps hang off a 2px left rule: a bold step title and a one-line finding in the muted colour, so the reasoning skims like a changelog.', { kind: 'web-expanded', label: 'Thought for 12s', steps: FLIGHT_STEPS, answer: 'The 7:05 is cheaper overall:: — €84 all-in versus €97.', width: 460 }],
        ['Live thinking', 'AI-native: while thinking, a shimmering “Thinking · 6s” header and a dotted step rail grow. The current step pulses and streams with a caret, then the block collapses to “Thought for Ns”.', { kind: 'web-live', liveLabel: 'Thinking', elapsed: '6s', steps: 'Compared base fares::The 7:05 is €62 and the 9:40 is €79.|Added bag fees::A cabin bag is included on the 7:05 fare class but costs', accent: '#7a5af8', width: 460 }],
      ],
      ios: [
        ['Collapsed capsule', 'A 32pt grey capsule (brain glyph, “Thought for 12s”, chevron) sits above the answer. It’s a real button with a 44pt hit area.', { kind: 'ios-collapsed', label: 'Thought for 12s', steps: FLIGHT_STEPS, answer: 'The 7:05 is cheaper overall:: — €84 all-in versus €97 for the 9:40.', accent: IOS, width: 375, height: 520 }],
        ['Expanded grouped card', 'Expanded, the steps sit on a 22pt-radius secondary-grouped card with a dotted rail, 15pt titles and findings, and a chevron to collapse.', { kind: 'ios-expanded', label: 'Thought for 12s', steps: FLIGHT_STEPS, answer: 'The 7:05 is cheaper overall:: — €84 versus €97.', accent: IOS, width: 375, height: 640 }],
        ['Liquid Glass live', 'Trend: Liquid Glass. A glass card shows the live chain of thought with a purple brain glyph and shimmering “Thinking” over the aurora, and the newest step pulses.', { kind: 'ios-glass', liveLabel: 'Thinking', steps: 'Compared base fares::The 7:05 is €62 and the 9:40 is €79.|Added bag fees::Cabin bag included on the 7:05.|Checking seat selection::Both airlines charge', accent: IOS, width: 375, height: 600 }],
      ],
      android: [
        ['“Show thinking” tonal button', 'A 40dp secondary-container button labelled “Show thinking” with a chevron. Name the action rather than a duration on Android (Gemini pattern).', { kind: 'm3-collapsed', showLabel: 'Show thinking', steps: FLIGHT_STEPS, answer: 'The 7:05 is cheaper overall:: — €84 all-in versus €97 for the 9:40.', width: 360, height: 520 }],
        ['Expanded Expressive card', 'Trend: M3 Expressive. The expanded reasoning sits on a 28dp surface-container card with a 44dp header row and a step rail, clearly separate from the answer below.', { kind: 'm3-expanded', label: 'Thought for 12 seconds', steps: FLIGHT_STEPS, answer: 'The 7:05 is cheaper overall:: — €84 versus €97.', width: 360, height: 700 }],
        ['Live with spinner', 'While thinking: a 16dp primary spinner, a shimmering label and steps that appear one by one, with the active step’s dot pulsing in primary.', { kind: 'm3-live', liveLabel: 'Thinking', steps: 'Read your calendar::4 free evenings this week.|Checked gym hours::Open until 22:00 on weekdays.|Planning the sessions::Tuesday and Thursday work best because', width: 360, height: 560, user: 'Fit three workouts into my week' }],
      ],
    }),
  },
  {
    id: 'ai-tool-call',
    name: 'Tool call',
    category: 'ai',
    description: 'The steps an agent takes (searching, reading, running code) with live status and expandable output.',
    useCases: ['reports', 'files', 'dashboard'],
    variations: variations('ai-tool-call', 'ai-tool-call', {
      web: [
        ['Agent step list', 'AI-native agent steps: 44px rows (tool icon, verb + object, muted count, status) in one bordered card. The header shows progress and elapsed time (“3/5 · 38s”), and the running step shimmers.', { kind: 'web-steps', title: 'Working on it', steps: TOOL_STEPS, elapsed: '38s', width: 480 }],
        ['Expanded output + failure', 'Any step can expand to show its raw output in a mono well. Failures stay in the list with a red reason (“not found”) instead of disappearing, so people trust the result.', { kind: 'web-expanded', title: 'Finished with 1 issue', steps: 'Searched the web::8 results::done::Globe|Read file::day-passes.csv · not found::failed::FileText|Ran code::compare_prices.py::done::Terminal|Updated “Coworking shortlist”::3 rows::done::Table', open: 2, output: TOOL_OUTPUT, elapsed: '52s', width: 480 }],
        ['Dark agent console', 'Trend: glassy dark, developer-tool style. A #0f1219 panel, indigo spinner and mono output, with command lines in sky blue and successes in green.', { kind: 'web-console', title: 'Running migration agent', steps: 'Read schema::42 tables::done::Database|Ran code::generate_migration.py::done::Terminal|Applying to staging::::running::GitBranch|Run test suite::::queued::ListChecks', open: 1, output: '$ python generate_migration.py --target pg17\nWrote 0042_pg17_upgrade.sql (318 lines)\n✓ 0 destructive operations', elapsed: '1m 12s', width: 480 }],
      ],
      ios: [
        ['Grouped step list', 'Steps as an inset grouped list with 48pt rows, a rounded 28pt tool tile and trailing status. Tap a row to reveal its output.', { kind: 'ios-steps', title: 'Working on it', steps: TOOL_STEPS, accent: IOS, width: 375, height: 600 }],
        ['Expanded output', 'An expanded row shows its output in a system-grey mono well, indented to the label column so the hierarchy stays clear.', { kind: 'ios-expanded', title: 'Finished', steps: 'Searched the web::8 results::done::Globe|Ran code::compare_prices.py::done::Terminal|Updated “Coworking shortlist”::3 rows::done::Table', open: 1, output: TOOL_OUTPUT, accent: IOS, width: 375, height: 640 }],
        ['Liquid Glass live progress', 'Trend: Liquid Glass, Live Activity style. A glass card shows the current step shimmering, a 6pt progress bar, a compact checklist and a Stop capsule.', { kind: 'ios-glass', title: 'Booking your table', steps: 'Searched restaurants::12 found::done|Checked availability::3 open at 20:00::done|Reserving at Taberna do Rio::::running|Add to calendar::::queued', accent: IOS, width: 375, height: 600 }],
      ],
      android: [
        ['Steps in a tonal card', 'Steps grouped on a 16dp surface-container card with 48dp rows and round 28dp tool icons, plus a count in the header (“3/5”).', { kind: 'm3-steps', title: 'Working on it', steps: TOOL_STEPS, width: 360, height: 600 }],
        ['Expanded output', 'The expanded row shows its output in a surface-container-high mono well with 16dp corners. Keep logs under 8 lines and link to the full output.', { kind: 'm3-expanded', title: 'Done', steps: 'Searched the web::8 results::done::Globe|Ran code::compare_prices.py::done::Terminal|Updated sheet::3 rows::done::Table', open: 1, output: TOOL_OUTPUT, width: 360, height: 620 }],
        ['Expressive segmented steps', 'Trend: M3 Expressive. A 24sp title over stacked 64dp segments with 24/6dp corners. Status shows through shape morphing: done is a circle, running a primary square with a spinner, failed an error square with Retry.', { kind: 'm3-expressive', title: 'Sorting your receipts', steps: 'Read 34 photos::Receipts from October::done::Image|Extracted totals::€1,284.60 across 31 receipts::done::ScanText|Matching to bank feed::::running::Wallet|3 receipts unreadable::Blurry photos::failed::FileImage', width: 360, height: 600 }],
      ],
    }),
  },
  {
    id: 'ai-response-actions',
    name: 'Response actions',
    category: 'ai',
    description: 'The row of actions under an answer (copy, rate, regenerate, share, read aloud) and the feedback flow behind thumbs-down.',
    useCases: ['feedback', 'share'],
    variations: variations('ai-response-actions', 'ai-response-actions', {
      web: [
        ['Icon row with tooltip', 'A row of 32px ghost icon buttons (Copy, thumbs up, thumbs down, Regenerate, Share, Read aloud), each with an aria-label and a tooltip on hover. Model and latency sit muted on the right.', { kind: 'web-row', actions: 'Copy, ThumbsUp, ThumbsDown, RefreshCw, Share, Volume2', hover: 0, meta: 'Lumen 4.1 · 3.2s', width: 440 }],
        ['Thumbs-down reasons popover', 'Thumbs-down stays pressed (filled) and opens a 340px dialog with reason chips, an optional comment and a clear note about what gets shared. Two taps is enough to submit.', { kind: 'web-feedback', actions: 'Copy, ThumbsUp, ThumbsDown, RefreshCw, Share', pressed: 'ThumbsDown', reasons: REASONS, picked: '0, 3', comment: 'The 9:40 fare includes a cabin bag on the Plus tier.', width: 440 }],
        ['Floating glass pill', 'Trend: glassy dark. The actions collect in a 14px-radius frosted pill under the answer, and the liked state is filled white so it reads at a glance.', { kind: 'web-glass', actions: 'Copy, ThumbsUp, ThumbsDown, RefreshCw, Share, Volume2', pressed: 'ThumbsUp', width: 440 }],
      ],
      ios: [
        ['Inline glyph row + toast', 'A row of 40pt glyph buttons under the reply. After copying, the glyph becomes a checkmark and a glass toast (“Copied”) floats above the composer for 2s.', { kind: 'ios-row', actions: 'Check, ThumbsUp, ThumbsDown, Volume2, RefreshCw, Share', toast: 'Copied', accent: IOS, width: 375, height: 560 }],
        ['Long-press context menu', 'Trend: Liquid Glass. Long-pressing the reply blurs the chat, lifts the message and shows a 22pt-radius glass menu with Copy, Select Text, Read Aloud, Regenerate, Share and ratings. It’s a native contextMenu.', { kind: 'ios-menu', menu: 'Copy::Copy|Select Text::TextSelect|Read Aloud::Volume2|Regenerate::RefreshCw|Share…::Share|Good Response::ThumbsUp|Bad Response::ThumbsDown', accent: IOS, width: 375, height: 680 }],
        ['Feedback sheet', 'Thumbs-down opens a large sheet: Cancel / Feedback / Send bar, a checklist of reasons in an inset group and a details field. Send stays enabled, because reasons are optional.', { kind: 'ios-feedback', reasons: 'Not factually correct|Didn’t follow instructions|Too long|Outdated info|Other', picked: '0', feedbackTitle: 'What went wrong?', accent: IOS, width: 375, height: 680 }],
      ],
      android: [
        ['Icon row + snackbar', 'A row of 40dp icon buttons. A pressed thumbs-up fills on secondary-container, and a snackbar confirms with Undo instead of a modal.', { kind: 'm3-row', actions: 'ThumbsUp, ThumbsDown, Copy, RefreshCw, Share2, EllipsisVertical', pressed: 'ThumbsUp', toast: 'Thanks for the feedback', width: 360, height: 560 }],
        ['Feedback bottom sheet', 'A modal bottom sheet with M3 filter chips (32dp, 8dp corners, check when selected), an outlined text field and Cancel / Send feedback buttons.', { kind: 'm3-feedback', reasons: REASONS, picked: '1, 2', feedbackTitle: 'What went wrong?', width: 360, height: 640 }],
        ['Expressive button group', 'Trend: M3 Expressive. Thumbs up and down form a connected button group with 6dp inner corners that morphs to a full pill when selected, next to a tertiary-container 12dp-corner Regenerate button.', { kind: 'm3-expressive', actions: 'ThumbsUp, ThumbsDown, RefreshCw, Copy, Share2', pressed: 'ThumbsUp', width: 360, height: 520 }],
      ],
    }),
  },
  {
    id: 'ai-history',
    name: 'Chat history',
    category: 'ai',
    description: 'The list of past conversations, grouped by recency, with pinned chats, project folders and search.',
    useCases: ['navigation', 'search', 'files'],
    variations: variations('ai-history', 'ai-history', {
      web: [
        ['Sidebar with projects', 'A 260–300px sidebar: brand plus search and collapse buttons, a New chat button with its shortcut, Projects, Pinned, then Today / Previous 7 days. The active chat gets a #eaecf0 fill and a ⋯ menu, and the account sits at the bottom.', { kind: 'web-sidebar', items: HISTORY, projects: 'Ledgerly launch::12::#7a5af8|Home renovation::5::#f79009', userName: 'Maya Okafor', plan: 'Pro plan', width: 300, height: 680 }],
        ['⌘K chat search', 'A command-palette search over chats with the match highlighted in amber and results grouped by date. The current result shows ↵, and esc closes the palette (role="listbox").', { kind: 'web-search', query: 'lisbon', items: 'Today::Lisbon office move brief::active|Today::Lisbon trip, 3-day plan|Previous 7 days::Is the Lisbon metro reaching Alcântara?|Previous 30 days::Best pastel de nata in Lisbon', width: 460 }],
        ['Dark sidebar', 'Trend: monochrome dark UI with one vivid accent. A #0d0f14 sidebar with 8% white selection, where the only colour is the iridescent mark and project folder tints.', { kind: 'web-dark', items: HISTORY, projects: 'Ledgerly launch::12::#a78bfa|Home renovation::5::#fbbf24', userName: 'Theo Martins', plan: 'Team plan', width: 300, height: 680 }],
      ],
      ios: [
        ['iPad sidebar', 'An iPadOS sidebar column with a 30pt large title, search field with dictation, Projects, collapsible sections and 44pt rows. The selected row gets a tint fill with white text (List .sidebar style).', { kind: 'ipad-sidebar', title: 'Chats', items: HISTORY, projects: 'Ledgerly launch::12::#af52de|Home renovation::5::#ff9500', accent: IOS, width: 360, height: 700 }],
        ['iPhone list with swipe actions', 'Inset grouped sections (Pinned, Today, Previous 7 days) with 52pt rows. Swiping left on a row reveals Pin (orange) and Delete (red), and pinned chats show an orange pin.', { kind: 'ios-list', title: 'History', items: HISTORY, swipe: 3, accent: IOS, width: 375, height: 700 }],
        ['Liquid Glass sidebar', 'Trend: Liquid Glass. History slides in as a floating 34pt-radius glass panel inset 10pt from the edges, and the selected row is a white glass capsule.', { kind: 'ios-glass', title: 'Chats', items: HISTORY, accent: IOS, width: 375, height: 700 }],
      ],
      android: [
        ['Modal navigation drawer', 'A 300dp M3 modal drawer over a 32% scrim with an extended FAB-style New chat button, Projects, and 48dp fully rounded items. The active chat is on secondary-container.', { kind: 'm3-drawer', items: HISTORY, projects: 'Ledgerly launch::12::#7d5260|Home renovation::5::#6750a4', width: 360, height: 700 }],
        ['Full-screen list + search bar', 'An M3 search bar (56dp, fully round) with an avatar on top, primary-coloured section headers and 56dp rows. Pinned chats use a tertiary 12dp square avatar and the rest round primary-container ones (M3 Expressive shape contrast). A New chat FAB sits bottom right.', { kind: 'm3-list', items: HISTORY, userName: 'Arjun Mehta', width: 360, height: 700 }],
        ['Search view active', 'The search bar expands into a full-screen search view on surface-container-high, with the query and caret, results filtered live and matches highlighted in primary at 18%.', { kind: 'm3-search', query: 'plan', items: 'Pinned::Lisbon trip, 3-day plan::pinned|Today::Meal plan for the week|Previous 7 days::5K training plan|Previous 7 days::Plan Ana’s birthday dinner|Previous 30 days::Study plan for the IELTS', width: 360, height: 640 }],
      ],
    }),
  },
];

