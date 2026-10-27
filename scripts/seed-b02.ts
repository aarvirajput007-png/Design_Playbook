/**
 * AI-native patterns, batch 02. Rendered by src/renderers/b02.tsx (switching on spec.kind);
 * code from src/renderers/codegen-b02.ts.
 */
import type { LibraryItem } from '../src/types.ts';
import { IOS, M3, WEB, variations } from './seed-helpers.ts';

const VIOLET = '#7a5af8';
const LINEAR = '#5e6ad2';
const CLAY = '#d97757';
const TEAL = '#0f766e';

export const SEED_B02: LibraryItem[] = [
  {
    id: 'ai-thinking',
    name: 'Thinking indicator',
    category: 'ai',
    description: 'Show that the model is working — shimmering “Thinking…”, pulsing dots, a gradient orb or a sparkle spinner — with optional reasoning steps and elapsed time.',
    useCases: ['feedback', 'communication', 'search'],
    variations: variations('ai-thinking', 'ai-thinking', {
      web: [
        ['Shimmer + reasoning steps', 'AI-native trend: a light band sweeps across “Thinking…” (1.6s linear loop) while a collapsible step list shows what the model is doing; finished steps grey out, the running one gets a spinner. Collapse to “Thought for 12s” when the answer starts streaming.', { kind: 'shimmer', label: 'Thinking', elapsed: '12s', prompt: 'Which two Lisbon flights in May are cheapest if I can leave from LHR or LGW?', steps: 'Read your travel preferences|Searched 3 airline sites|Comparing 41 fares by total price|Checking baggage rules', current: 2, accent: VIOLET, shadow: 'md', width: 420 }],
        ['Pulsing dots + sources', 'Three dots at 35/65/100% opacity animate in sequence (150ms stagger). Pair with a live status — favicon stack + “Searching 14 sources” — so waits over ~2s feel productive (Doherty threshold: 400ms).', { kind: 'dots', label: 'Searching 14 sources…', prompt: 'What changed in the EU AI Act timeline this month?', sources: '#2563eb|#16a34a|#f97316|#7a5af8', accent: '#2563eb', shadow: 'sm', width: 400 }],
        ['Glassy dark orb', 'Glassy dark mode + aurora trend: a conic-gradient orb breathes (scale 0.96–1.04, 2.4s) beside a shimmering “Reasoning…” label and a mono timer. Use for long reasoning runs where a step list builds trust.', { kind: 'orb', label: 'Reasoning', detail: 'Deep research · 3 of 5 passes', elapsed: '0:47', steps: 'Outlined the question|Pulled 28 papers on GLP-1 adherence|Cross-checking dosage claims|Drafting the summary', current: 2, shadow: 'xl', width: 420 }],
      ],
      ios: [
        ['Shimmer above a glass composer', 'iOS 26 Liquid Glass trend: the composer and stop button float as glass capsules; the reply slot shows a shimmering 17pt “Thinking…”. The send button becomes a black stop square — always let people cancel.', { kind: 'ios-shimmer', label: 'Thinking', detail: 'Looking through your calendar', prompt: 'Find 30 minutes with Priya this week', title: 'Nova', accent: IOS, height: 320, shadow: 'lg', width: 360 }],
        ['Siri-style edge glow', 'Liquid Glass + glow trend: an inset gradient glow hugs the display corners while a glass card shows the request. The glow (not a spinner) says “the system is working” without covering content.', { kind: 'ios-orb', label: 'Working on it', detail: 'Checking 3 calendars', prompt: 'Move my 4 PM to tomorrow and tell the team', height: 380, shadow: 'lg', width: 360 }],
        ['Typing bubble', 'The Messages-style typing bubble (grey #e9e9eb, 3 × 9pt dots, tail circles) feels conversational for chat-first assistants. Keep it under ~3s; switch to a status line for longer waits.', { kind: 'ios-dots', title: 'Nova', prompt: 'Is it worth upgrading to the M5 for video editing?', detail: 'Nova is typing…', accent: IOS, height: 290, shadow: 'md', width: 360 }],
      ],
      android: [
        ['Sparkle spinner', 'Gemini-style: a gradient 4-point sparkle sits inside a 4dp arc that sweeps around a tonal track. 24sp headline restates the task; a secondary-container Stop pill (40dp) keeps control with the user.', { kind: 'm3-sparkle', label: 'Analysing 24 photos', detail: 'Finding the best shots from Sunday’s hike', shadow: 'md', width: 340 }],
        ['M3 Expressive loading indicator', 'Material 3 Expressive trend: the new LoadingIndicator morphs between rounded polygons (cookie → pentagon → sunny) inside a 56dp primary-container circle — use it for waits under 5s instead of a circular spinner.', { kind: 'm3-loading', label: 'Planning your trip', detail: '3 days · Porto · food-focused', prompt: 'Plan a food weekend in Porto', accent: M3, shadow: 'sm', width: 360 }],
        ['Wavy progress + steps', 'M3 Expressive trend: the wavy LinearProgressIndicator (amplitude 3dp, wavelength 20dp) signals active work; step markers morph from diamond (running) to circle-check (done).', { kind: 'm3-wavy', label: 'Reviewing your lease', elapsed: '0:18', progress: 0.58, steps: 'Read 3 PDFs (41 pages)|Compared break clauses|Flagging unusual fees|Writing summary', current: 2, accent: M3, shadow: 'none', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-voice',
    name: 'Voice mode',
    category: 'ai',
    description: 'Full-duplex voice conversation UI: a glowing orb or waveform, a live transcript where the last words are still being recognised, and always-visible mute and end controls.',
    useCases: ['communication', 'media', 'devices'],
    variations: variations('ai-voice', 'ai-voice', {
      web: [
        ['Orb on aurora', 'Aurora gradient trend: a 140px orb reacts to amplitude (scale + hue shift); words still being recognised render at 40% so people see the model hearing them. Two 52px controls only — mute and end.', { kind: 'orb', name: 'Nova', status: 'Listening', said: 'Can you move my dentist appointment to Friday afternoon', live: 2, timer: '01:12', accent: '#818cf8', height: 440, shadow: 'lg', width: 420 }],
        ['Dark call with waveform', 'Glassy dark trend: an amplitude waveform (3px bars, 3px gaps) sits under a running transcript; the future part of the bar set fades to 30%. Captions toggle is a must for noisy places.', { kind: 'wave', name: 'Atlas', status: 'Speaking', reply: 'Your flight lands at 6:40, so the 8:15 train to Sintra is the safest bet.', said: 'And what if the plane is late', live: 2, timer: '03:27', accent: '#a78bfa', shadow: 'xl', width: 420 }],
        ['Dictation in the composer', 'Inline voice: the composer becomes a recording pill (red dot, timer, live waveform) with cancel ✕ and send ↑. Transcribe live above so people can stop early when it is right.', { kind: 'dock', status: 'Release to send · Esc to cancel', said: 'Summarise the last three emails from Northwind and draft a polite follow up', live: 3, timer: '0:09', shadow: 'md', width: 420 }],
      ],
      ios: [
        ['Full-screen orb', 'Liquid Glass trend: black canvas, 170pt orb, glass capsule model picker + captions button, and two 64pt glass controls (mute, red end). Same layout as a FaceTime audio call so it feels native.', { kind: 'ios-orb', name: 'Nova', status: 'Listening…', said: 'What’s a good wine to go with mushroom risotto', live: 2, timer: '00:41', height: 680, shadow: 'xl', width: 360 }],
        ['Edge glow over the Lock Screen', 'Liquid Glass + edge-glow trend: the screen border lights up while a glass card shows the transcript; the orb sits where the home indicator would. Lets people keep context of what is underneath.', { kind: 'ios-siri', status: 'Listening', said: 'Remind me to call Mum when I leave the office', live: 3, height: 680, shadow: 'xl', width: 360 }],
        ['Call layout with captions', 'A 3 × 2 grid of 68pt glass buttons mirrors the Phone app (mute, speaker, captions / camera, end, type). Transcript bubbles appear above, which helps accessibility and noisy rooms.', { kind: 'ios-call', name: 'Nova', status: 'Speaking', timer: '02:05', reply: 'Sure — the 7:30 at Osteria Lupa has a table for two.', said: 'Book it and text Sam the address', live: 2, accent: IOS, height: 680, shadow: 'xl', width: 360 }],
      ],
      android: [
        ['Expressive shape + giant type', 'M3 Expressive trend: a 9-lobe “cookie” shape pulses with the voice, transcript is set at 28sp, and controls contrast a 72dp rounded-square mute with a fully round End pill.', { kind: 'm3-expressive', name: 'Nova', status: 'Listening', said: 'Add oat milk and two lemons to the shopping list', live: 2, timer: '00:18', accent: M3, height: 680, shadow: 'lg', width: 360 }],
        ['Live (dark) with camera + share', 'Gemini Live–style: a blue→violet glow rises from the bottom on near-black #131314; camera and screen-share buttons let people show, not tell. End is a red 76dp pill.', { kind: 'm3-live', status: 'Listening', said: 'What plant is this and is it safe for cats', live: 3, timer: '04:10', height: 680, shadow: 'xl', width: 360 }],
        ['Voice sheet over chat', 'Bottom sheet (28dp top corners) keeps the conversation visible; dual sine waves show input level, and a 96dp primary mic button sits between keyboard and close.', { kind: 'm3-sheet', status: 'Listening…', said: 'Translate “where is the nearest pharmacy” into Japanese', live: 2, reply: 'Earlier: 近くの薬局はどこですか? (Chikaku no yakkyoku wa doko desu ka?)', accent: M3, height: 470, shadow: 'lg', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-agent-plan',
    name: 'Agent task plan',
    category: 'ai',
    description: 'An agent’s plan as a checklist — done, running and pending steps with timing — plus approval gates and live views of a browsing or computer-use agent.',
    useCases: ['dashboard', 'feedback', 'security', 'checkout'],
    variations: variations('ai-agent-plan', 'ai-agent-plan', {
      web: [
        ['Plan awaiting approval', 'AI-native agent trend: show the plan before acting. Numbered dashed circles = not started; “Approve plan ⌘↵” is primary, Edit secondary; the footer states the sandbox so people know the blast radius.', { kind: 'plan', title: 'Plan', goal: 'Book dinner for 2 near Shoreditch on Thursday, under £120, vegetarian-friendly.', steps: 'Search 3 booking sites for Thursday 7–8:30 PM|Filter: vegetarian menu, under £60 pp|Shortlist 3 options and ask you to pick|Book the table and add it to Calendar|Text Sam the address', current: -1, elapsed: '~3 min', primary: 'Approve plan', secondary: 'Edit', footer: 'Runs in a sandboxed browser', accent: TEAL, shadow: 'md', width: 440 }],
        ['Browsing agent, live', 'Operator-style: completed steps tick off with times, the running step is tinted, and a mini browser shows exactly where the agent is clicking. “Take over” hands control back instantly.', { kind: 'run', title: 'Booking a table at Osteria Lupa', steps: 'Opened tablehop.com|Searched “Osteria Lupa”|Choosing a 7:30 PM slot|Confirm booking', times: '0:04|0:11|0:26|', current: 2, elapsed: '0:41', url: 'tablehop.com/osteria-lupa', accent: TEAL, shadow: 'lg', width: 420 }],
        ['Computer-use agent (dark)', 'Glassy dark trend: the virtual desktop is the hero, the cursor gets a click ring, and a red “Agent is controlling this desktop” label is always visible. Step log on the right reads like a terminal.', { kind: 'computer', title: 'Reconciling Q3 expenses', steps: 'Opened Q3 expenses.xlsx|Sorted by category|Selecting travel rows|Totalling travel spend|Filing report in Expensify', current: 2, accent: '#60a5fa', shadow: 'xl', width: 480 }],
      ],
      ios: [
        ['Live Activity on the Lock Screen', 'Liquid Glass trend: long-running agents belong in a Live Activity — segmented progress, current step and timer — with a ring in the Dynamic Island. People leave the app; the task stays visible.', { kind: 'ios-live', title: 'Booking Porto flights', steps: 'Searched 4 airlines|Comparing fares|Picking seats 14A + 14B|Paying with Apple Pay|Adding to Wallet', current: 2, elapsed: '2:14', height: 420, shadow: 'xl', width: 360 }],
        ['Plan sheet', 'A grouped list inside a sheet: 26pt numbered badges, 17pt step text and estimated times. Approve is a 52pt glass-lit capsule; the footer states what the agent won’t do without asking.', { kind: 'ios-sheet', title: 'Plan', goal: 'Clean up your inbox from the last 30 days.', steps: 'Find newsletters you haven’t opened|Unsubscribe from 18 senders|Archive 342 promotions|Draft replies to 4 people waiting on you', times: '~1 min|~2 min|~1 min|~3 min', primary: 'Approve & Run', secondary: 'Edit', footer: 'Nova won’t send any replies without asking.', accent: IOS, shadow: 'lg', width: 360 }],
        ['Approval gate before paying', 'Human-in-the-loop: the agent pauses on irreversible actions (payment, send, delete) and shows a receipt-style summary. Equal-width Deny/Approve, Approve trailing per HIG.', { kind: 'ios-approval', title: 'Buy 2 tickets for “Dune: Part Three”', steps: 'Found Saturday 8:10 PM showing|Selected seats G7 + G8|Applied student discount', rows: 'Cinema=Everyman Kings Cross|Seats=G7, G8|Total=£31.80', current: 3, elapsed: '0:52', primary: 'Approve', secondary: 'Deny', accent: IOS, shadow: 'lg', width: 360 }],
      ],
      android: [
        ['Plan card', 'Tonal surface-container card; step numbers alternate circle / 9dp-square shapes (Expressive shape contrast). Outlined Edit + filled Approve, both 40dp, trailing per M3 dialogs.', { kind: 'm3-plan', title: 'Research plan', goal: 'Compare heat pumps for a 3-bed semi in Leeds, budget £9k after grant.', steps: 'Find 6 models eligible for the BUS grant|Pull noise (dB) and SCOP ratings|Estimate running costs vs. gas|Summarise in a table with sources', times: '1 min|2 min|2 min|1 min', elapsed: '~6 min', primary: 'Start research', secondary: 'Edit', accent: M3, shadow: 'sm', width: 360 }],
        ['Running, expressive', 'M3 Expressive trend: 28sp headline, wavy progress, and the running step’s marker is a morphing scallop shape on primary-container. “Take over” is a tonal pill with a hand icon.', { kind: 'm3-progress', title: 'Ordering your groceries', steps: 'Loaded your usual basket|Swapped 3 out-of-stock items|Choosing a delivery slot|Checkout', times: '0:06|0:21||', current: 2, elapsed: '0:38', primary: 'Take over', secondary: 'Stop', accent: M3, shadow: 'md', width: 360 }],
        ['Ongoing notification', 'Agents that run in the background post an ongoing notification with a determinate bar and two actions. Grouped cards use 24dp outer / 6dp inner corners like Android 16’s shade.', { kind: 'm3-notif', app: 'Nova', title: 'Filing your expense report', steps: 'Scanning 12 receipts|Matching to card transactions|Submitting to Expensa', current: 1, elapsed: '1m', primary: 'Open', secondary: 'Pause', accent: M3, shadow: 'md', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-image-grid',
    name: 'Generated images',
    category: 'ai',
    description: 'A 2×2 grid of generated images under the prompt, with aspect-ratio chips, per-image vary/upscale/download actions and an in-progress tile.',
    useCases: ['media', 'editing', 'share'],
    variations: variations('ai-image-grid', 'ai-image-grid', {
      web: [
        ['Prompt + 2×2 + hover actions', 'Keep the prompt above the results (people iterate on wording). Hovered tile shows Vary / Upscale / Download in 28px frosted buttons; ratio chips draw their own shape so 4:5 vs 16:9 is scannable.', { kind: 'grid', prompt: 'Isometric mountain cabin at golden hour, soft film grain, warm palette', images: 'dusk:mountains|desert:dunes|forest:mountains|bloom:bloom', selected: 1, ratios: '1:1|4:5|16:9', ratio: 0, model: 'Lumen Image 3', accent: VIOLET, shadow: 'md', width: 440 }],
        ['Studio (dark) with U/V buttons', 'Glassy dark trend: images get the contrast they deserve on #111113. The U1–U4 / V1–V4 grid maps 1:1 to tiles; the chosen tile’s buttons light up in the accent. Seed is shown for reproducibility.', { kind: 'studio', prompt: 'Neon-lit Tokyo alley in the rain, cinematic, 35mm, shallow depth of field', images: 'neon:city|aurora:aurora|neon:mountains|ocean:city', selected: 0, ratios: '16:9', ratio: 0, model: 'Lumen Image 3', accent: '#ec4899', shadow: 'xl', width: 440 }],
        ['Still generating', 'Render tiles as they finish; the last one blurs (6px) with a progress ring and percentage. Regenerate stays enabled so people don’t wait on a bad batch.', { kind: 'generating', prompt: 'Calm ocean sunset poster, Swiss design, lots of negative space', images: 'ocean:sea|mint:sea|dusk:sea|ocean:sea', selected: -1, ratios: '3:4|1:1|16:9', ratio: 0, progress: 62, model: 'Lumen Image 3', accent: '#0ea5e9', shadow: 'md', width: 440 }],
      ],
      ios: [
        ['Grid + glass toolbar', 'Liquid Glass trend: results sit in the chat with 4pt gutters; actions float in a bottom glass capsule (Vary, Upscale, Save) plus a separate share button, like Photos’ iOS 26 toolbar.', { kind: 'ios-grid', prompt: 'Watercolour of a lighthouse on a cliff, morning fog', images: 'mint:sea|ocean:mountains|forest:sea|aurora:aurora', selected: -1, ratios: '1:1', ratio: 0, model: 'Nova Images', accent: IOS, shadow: 'lg', width: 360 }],
        ['Playground-style creator', 'Liquid Glass trend: one large 36pt-radius preview, four thumbnails to switch, style capsules (Animation / Illustration / Sketch) and a glass prompt bar with a sparkle. Cancel and Done are glass capsules.', { kind: 'ios-playground', prompt: 'A cat astronaut tending a flower garden', images: 'bloom:bloom|mint:bloom|forest:bloom|dusk:bloom', selected: 0, styles: 'Animation|Illustration|Sketch', accent: '#af52de', height: 640, shadow: 'xl', width: 360 }],
        ['Portrait ratio chips', 'Black-filled capsule marks the active ratio (4:5 for feeds). The grid recrops instantly so people see the change before regenerating.', { kind: 'ios-ratio', prompt: 'Minimal desert road poster, 70s palette', images: 'desert:dunes|dusk:dunes|desert:mountains|bloom:dunes', selected: -1, ratios: '1:1|4:5|9:16|16:9', ratio: 1, model: 'Nova Images', accent: IOS, shadow: 'lg', width: 360 }],
      ],
      android: [
        ['Prompt card + filter chips', 'M3 filter chips (32dp, 8dp corners, check when selected) for ratio; the 2×2 grid uses 16dp corners and 6dp gaps. Download is filled, Variations tonal, Upscale outlined.', { kind: 'm3-grid', prompt: 'Cozy reading nook with plants, Studio Ghibli–inspired lighting', images: 'forest:mountains|mint:bloom|bloom:bloom|forest:sea', selected: -1, ratios: '1:1|3:4|16:9', ratio: 0, model: 'Lumen Image 3', accent: M3, shadow: 'sm', width: 360 }],
        ['Expressive shape on selection', 'M3 Expressive trend: the selected image morphs to a 48dp-radius squircle while others keep 12/28dp corners; 56dp buttons with mixed round/square shapes add hierarchy.', { kind: 'm3-expressive', prompt: 'Retro-futurist city skyline at dusk, vaporwave colours', images: 'neon:city|dusk:city|aurora:city|ocean:city', selected: 0, ratios: '1:1', ratio: 0, model: 'Lumen Image 3', accent: M3, shadow: 'md', width: 360 }],
        ['Image actions sheet', 'Long-press opens a modal bottom sheet: thumbnail + prompt + specs header, then 56dp rows (Save, Upscale to 4K, More like this, Edit with prompt, Share).', { kind: 'm3-sheet', prompt: 'Aurora over a frozen lake, long exposure', images: 'aurora:aurora', selected: 0, ratios: '16:9', ratio: 0, model: 'Lumen Image 3', height: 600, shadow: 'lg', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-inline-edit',
    name: 'Inline AI edit',
    category: 'ai',
    description: 'Edit selected text in place: a floating “Ask AI” menu of quick actions, then a word-level diff preview with Accept / Reject.',
    useCases: ['editing', 'collaboration', 'communication'],
    variations: variations('ai-inline-edit', 'ai-inline-edit', {
      web: [
        ['Ask AI menu on selection', 'Notion-style: a 268px menu anchors under the selection with a focused prompt field first, then one-click actions (Rewrite, Shorter, Fix grammar, Translate ▸, Change tone ▸). Keep the selection highlighted while the menu is open.', { kind: 'toolbar', docTitle: 'Q4 launch brief', pre: 'Our goal for Q4 is simple.', sel: 'We want to basically make it way easier for teams to get started with the product in their first week.', post: 'Activation is the metric we will track.', actions: 'Rewrite|Shorter|Fix grammar|Translate|Change tone', instruction: '', accent: '#2563eb', shadow: 'lg', width: 440 }],
        ['Inline diff review', 'AI-native diff trend: deletions struck in red on #fef3f2, insertions green on #ecfdf3, marked by a 2px accent rail. Tab accepts, Esc rejects — the same keys as code completion.', { kind: 'diff', docTitle: 'Q4 launch brief', pre: 'Our goal for Q4 is simple.', sel: 'We want to basically make it way easier for teams to get started with the product in their first week.', rewrite: 'We want teams to reach their first win within a week.', post: 'Activation is the metric we will track.', instruction: 'Make it shorter and more confident', accent: '#2563eb', shadow: 'md', width: 440 }],
        ['⌘K edit in code', 'Cursor-style dark editor: an inline prompt box with an accent glow sits above the hunk; removed lines red, added green, Accept ⌘↵ / Reject. Show +/- counts so big rewrites are obvious.', { kind: 'code', file: 'checkout.ts', instruction: 'Handle the empty cart and round to 2 decimals', oldCode: 'const total = items.reduce((s, i) => s + i.price, 0);|return total;', newCode: 'if (items.length === 0) return 0;|const total = items.reduce((s, i) => s + i.price * i.qty, 0);|return Math.round(total * 100) / 100;', accent: '#3b82f6', shadow: 'xl', width: 440 }],
      ],
      ios: [
        ['AI actions in the edit menu', 'Liquid Glass trend: the iOS 26 edit menu is a dark glass capsule — Cut, Copy, then sparkle-led AI actions. Selection uses accent handles with 10pt knobs.', { kind: 'ios-menu', docTitle: 'Packing list', pre: 'Remember:', sel: 'we need to bring like a lot of warm stuff cause it gets super cold at night up there', post: 'and the hut has no heating.', actions: 'Rewrite|Shorter|Proofread', accent: '#e0a100', height: 360, shadow: 'lg', width: 360 }],
        ['Writing Tools panel', 'Liquid Glass trend: a glass panel rises from the bottom — free-form “Describe your change”, Proofread / Rewrite tiles, then tone and format rows. Matches the system Writing Tools layout.', { kind: 'ios-writing', docTitle: 'Note to landlord', pre: 'Hi Mark,', sel: 'the boiler is broken again and honestly its getting really annoying, can someone come fix it asap', post: 'Thanks, Kapil', actions: 'Friendly|Professional|Concise|Summary|Key points', accent: IOS, height: 620, shadow: 'xl', width: 360 }],
        ['Proofread changes', 'Changed words highlighted in yellow, removed words struck in red; a glass review bar steps through changes (‹ 1 of 3 ›) with Original to compare and Done to accept.', { kind: 'ios-diff', docTitle: 'Note to landlord', pre: 'Hi Mark,', sel: 'the boiler is broken again and its getting really cold, can someone come fix it asap', rewrite: 'the boiler has broken again and it’s getting really cold. Could someone come and fix it soon?', post: 'Thanks, Kapil', instruction: '3 changes · Proofread', accent: IOS, height: 520, shadow: 'lg', width: 360 }],
      ],
      android: [
        ['Floating toolbar', 'M3 Expressive trend: the new floating toolbar — a 64dp primary-container pill with a filled “Help me write” button and 48dp icon actions (Rewrite, Shorten, Formalize, Translate).', { kind: 'm3-toolbar', docTitle: 'Team update', pre: 'Quick update on the redesign:', sel: 'we kinda missed the deadline cause the API stuff took way longer than we thought', post: 'New ETA is Friday.', actions: 'Rewrite|Shorten|Formalize|Translate', accent: M3, height: 380, shadow: 'lg', width: 360 }],
        ['Refine sheet', 'Bottom sheet with filter chips (Formalize selected), a diff preview on surface, thumbs + retry, and Insert (outlined) vs Replace (filled) so people choose how the text lands.', { kind: 'm3-sheet', pre: 'Quick update on the redesign:', sel: 'we kinda missed the deadline cause the API stuff took way longer than we thought', rewrite: 'we missed the deadline because the API integration took longer than planned', post: 'New ETA is Friday.', actions: 'Formalize|Shorten|Elaborate|Polish', accent: M3, height: 600, shadow: 'lg', width: 360 }],
        ['Diff in compose', 'Inline in Gmail-like compose: suggestion card on surface-container with a sparkle label, then a 48dp Accept pill and two rounded-square icon buttons (reject, retry) — Expressive shape contrast.', { kind: 'm3-diff', sel: 'Sorry for the late reply, I was out sick. I can do Thursday maybe?', rewrite: 'Apologies for the slow reply — I was out sick. Thursday works for me.', instruction: 'Polish', accent: M3, height: 420, shadow: 'md', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-summary',
    name: 'AI summary card',
    category: 'ai',
    description: 'A TL;DR of a thread, meeting or document: sparkle label, 3–5 bullets with numbered citations, source count and a “Generated by AI · may be inaccurate” disclosure.',
    useCases: ['communication', 'reports', 'notifications', 'collaboration'],
    variations: variations('ai-summary', 'ai-summary', {
      web: [
        ['Email thread TL;DR', 'Pinned above the thread with a faint accent wash. Bullets carry numbered citation chips that jump to the message; the footer shows sources, the disclosure and feedback thumbs.', { kind: 'email', title: 'Summary', source: '14 messages · 5 people', bullets: 'Venue moved to Casa do Alentejo, Lisbon — same dates (Nov 12–14) [3]|Flights booked for everyone except Leo, who is driving from Porto [7]|Budget is €640 per person; Marta needs receipts by Nov 20 [11]|Open question: vegetarian options for the Thursday dinner [14]', sources: 14, disclosure: 'Generated by AI · may be inaccurate', accent: VIOLET, shadow: 'md', width: 420 }],
        ['Meeting recap bento', 'Bento trend: one wide TL;DR tile, then Decisions and Action items side by side with owner avatars. A single 17px headline sentence answers “what happened?”.', { kind: 'meeting', title: 'Ship the new onboarding to 10% on Nov 4; pricing test waits for legal.', source: 'Product sync · 32 min', bullets: 'Activation up 6.2 pts in the beta cohort [1]|Legal flagged the annual-plan copy [2]', decisions: 'Roll out to 10% Nov 4|Pause pricing test', todos: 'PR=Write rollout comms|LM=Fix empty-state bug|AK=Book legal review', disclosure: 'AI notes · may be inaccurate', accent: VIOLET, shadow: 'sm', width: 440 }],
        ['Doc TL;DR, gradient border', 'Aurora + glassy dark trend: a 1.5px gradient border and soft radial glows mark AI content without shouting. Citation chips are lavender on dark.', { kind: 'doc', title: 'TL;DR', source: 'Security review · 18 pages', bullets: 'No critical findings; 2 high-severity issues in the auth service [1]|Session tokens never expire on mobile — fix before GA [2]|Pen-test retest scheduled for Nov 18 [3]', sources: 3, disclosure: 'AI-generated', shadow: 'xl', width: 420 }],
      ],
      ios: [
        ['Notification summary', 'Liquid Glass trend: Apple Intelligence–style summaries replace a stack of messages with one line, marked by a quote glyph. A second glass layer peeks underneath to signal the stack.', { kind: 'ios-notif', sender: 'Team Atlas', bullets: 'Launch moved to Thursday; Priya needs final screenshots by noon and Leo is covering support.', source: '8 messages', height: 420, shadow: 'xl', width: 360 }],
        ['Summary atop a Mail message', 'A tinted card (5ac8fa→af52de at 12%) under the subject: sparkle + “Summary”, 15pt bullets, 13pt disclosure. Collapses to one line after first read.', { kind: 'ios-mail', title: 'Summary', subject: 'Lisbon offsite — final logistics', sender: 'Marta Ribeiro', source: 'Oct 26', bullets: 'Flights are booked; check-in opens Nov 10|Hotel is Memmo Alfama, 3 nights|Bring a laptop — workshops Wed and Thu', disclosure: 'Summarised by Nova · check important details', accent: IOS, shadow: 'lg', width: 360 }],
        ['Key points sheet', 'Liquid Glass trend: glass close/share buttons on a grouped sheet; numbered 17pt key points in an inset group — scannable and easy to share as text.', { kind: 'ios-sheet', title: 'Key points', subject: 'The Long Dark: Arctic sleep science', source: 'Podcast · 48 min', bullets: 'Constant daylight shifts melatonin onset by up to 2 hours|Blackout + 10 min morning light resets the clock fastest|Caffeine after 2 PM doubled sleep latency in the study|Naps under 20 minutes did not hurt night sleep', disclosure: 'Generated by AI · may be inaccurate', accent: IOS, shadow: 'lg', width: 360 }],
      ],
      android: [
        ['Tonal summary card', 'Surface-container card with a primary-container “AI summary” chip, 22sp title, bullets with citation chips, and outlined suggestion chips for the obvious next step.', { kind: 'm3-card', title: 'Your energy bill went up 18%', source: 'Octopus statements · Aug–Oct', bullets: 'Heating started 3 weeks earlier than last year [1]|Unit rate rose from 24.5p to 27.0p/kWh [2]|Standing charge unchanged at 53p/day [2]', chips: 'Compare tariffs|Set a budget alert', sources: 2, disclosure: 'AI-generated', accent: M3, shadow: 'sm', width: 360 }],
        ['Recorder summary', 'M3 Expressive trend: a pill segmented control (Summary active, filled), 28sp headline, and timestamp chips per point in grouped cards with 20dp outer / 6dp inner corners.', { kind: 'm3-recorder', title: 'Ship faster by cutting review cycles', subject: 'Sprint retro', source: 'Oct 27 · 41 min · 6 speakers', bullets: 'PRs waited 1.8 days for review on average|Agree to 24h review SLA with rotating owner|Design QA moves before code review|Revisit in two sprints', stamps: '04:12|11:40|23:05|38:20', disclosure: 'Summary may be inaccurate', accent: M3, shadow: 'md', width: 360 }],
        ['Group chat catch-up', 'A dismissible secondary-container banner at the top of a busy chat: “You missed 46 messages” + 3 bullets + Jump to unread. Gemini-style gradient sparkle sets AI apart from people.', { kind: 'm3-chat', title: 'You missed 46 messages', sender: 'Dolomites trip ’26', bullets: 'Dates fixed: Jul 12–19|Rifugio booked for the 14th, €48 pp|Still need a second car — Ana asked who can drive', source: 'Since yesterday 9 PM', disclosure: 'Summarised by Nova', accent: M3, shadow: 'md', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-command-bar',
    name: 'AI command bar',
    category: 'ai',
    description: 'A ⌘K command palette whose first row turns the query into an AI question, followed by actions and recent commands.',
    useCases: ['search', 'navigation', 'dashboard'],
    variations: variations('ai-command-bar', 'ai-command-bar', {
      web: [
        ['Raycast-style palette', 'The first row is always “Ask AI: <query>” with Tab to send — free text never dead-ends. Grouped actions show shortcuts as keycaps; the footer teaches ↵ and ⌘K.', { kind: 'palette', query: 'summarize this week’s churn', ai: 'Ask AI', aiHint: 'Tab', items: '#Actions|BarChart3;Open churn dashboard;G D|FileText;Create report from template;|#Recent|History;Export Q3 revenue CSV;|History;Invite teammate;', app: 'Lumen', accent: VIOLET, shadow: 'xl', width: 460 }],
        ['Linear-style (dark)', 'Glassy dark trend: rgba(28,28,32,0.92) + 24px blur over the app. Ask AI is highlighted as the default; G-then-I style sequential shortcuts appear as separate keycaps.', { kind: 'dark', query: 'bugs assigned to me in Mobile', ai: 'Ask Linear AI', aiHint: '↵', items: '#Issues|CircleDashed;Create new issue;C|ListChecks;Filter: assignee is me;|#Navigation|Inbox;Go to inbox;G I|Target;Go to Mobile project;G P', app: 'Workspace', accent: LINEAR, shadow: 'xl', width: 460 }],
        ['Inline AI answer', 'AI-native trend: the answer streams right under the input (caret = 7×15px block) with numbered citation chips, so quick questions never leave the palette. ↵ continues in full chat.', { kind: 'answer', query: 'What’s our refund policy for annual plans?', ai: 'Ask AI', answer: 'Annual plans can be refunded in full within 14 days of purchase. After that, we refund the unused months pro rata, minus a', cites: 'Billing policy|Help center: Refunds|Stripe settings', items: 'MessageSquare;Continue in chat;↵|Copy;Copy answer;⌘C', accent: '#0ea5e9', shadow: 'xl', width: 460 }],
      ],
      ios: [
        ['Spotlight with Ask row', 'Liquid Glass trend: Spotlight-style glass results over the wallpaper; the gradient sparkle row is first, then app actions. The search field sits at the bottom as a glass capsule (iOS 26 placement).', { kind: 'ios-spotlight', query: 'when is my next flight', ai: 'Ask Nova', items: '#Actions|Plane;Show boarding pass;Wallet|Calendar;Open Thursday;Calendar|#Recents|Mail;Your BA booking BA0498;Mail', height: 620, shadow: 'xl', width: 360 }],
        ['In-app search', 'Large-title screen with inset grouped results; Ask AI is a white row with an orb icon above recent searches. The bottom glass search bar is the iOS 26 tab-bar search pattern.', { kind: 'ios-search', app: 'Notes', query: 'ideas for Sam’s farewell', ai: 'Ask about your notes', items: '#Top hits|FileText;Farewell gift ideas;Oct 12|FileText;Team offsite planning;Sep 30|#Recent searches|Clock;lisbon restaurants;|Clock;packing list;', accent: '#e0a100', height: 620, shadow: 'lg', width: 360 }],
        ['Command sheet with bento actions', 'Bento trend: a medium-detent sheet with a prompt capsule on top, a 2×2 grid of colourful quick actions, then recent commands — great for “what can I do here?” discovery.', { kind: 'ios-sheet', query: 'Plan my Saturday', items: 'Calendar;Find a time;Calendar|ListChecks;Make a list;Reminders|Mail;Draft email;Mail|Music;Play a mix;Music|History;Summarise unread emails;|History;Translate menu photo;', accent: IOS, shadow: 'lg', width: 360 }],
      ],
      android: [
        ['M3 search view', 'Full-screen M3 search view: 72dp header with back arrow, then a primary-container “Ask Nova” row with a 14dp-radius icon tile, then grouped 56dp results with primary-coloured headers.', { kind: 'm3-search', query: 'photos from Lisbon with Ana', ai: 'Ask Nova', items: '#Actions|Image;Create album “Lisbon 2026”;|Share2;Share with Ana;|#Recent|History;screenshots from last week;|History;receipts;', accent: M3, height: 600, shadow: 'lg', width: 360 }],
        ['Docked search with chips', 'M3 Expressive trend: the expanded search bar keeps its 28dp pill shape and gains suggestion chips (first one AI, tonal). Results sit on the lighter surface beneath.', { kind: 'm3-bar', query: 'set up a weekly 1:1 with Leo', ai: 'Do it with Nova', chips: 'Ask Nova|Calendar|Contacts', items: '#Suggestions|Calendar;Create recurring event;|Users;Open Leo’s profile;|History;1:1 notes — Leo;', accent: M3, height: 560, shadow: 'md', width: 360 }],
        ['Dark search', 'Dark M3 tonal palette (#141218 surface, #d0bcff primary). The AI row uses primary-container #4f378b so it reads as the default action without a brighter accent.', { kind: 'm3-dark', query: 'turn off alarms on weekends', ai: 'Ask Nova', items: '#Settings|AlarmClock;Alarms;Clock|BellOff;Do Not Disturb schedule;Settings|#Recent|History;bedtime mode;', height: 560, shadow: 'xl', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-attachments',
    name: 'Prompt attachments',
    category: 'ai',
    description: 'Files, images and links attached to a prompt as chips with upload progress, remove ×, and a clear error for unsupported files.',
    useCases: ['files', 'communication', 'editing'],
    variations: variations('ai-attachments', 'ai-attachments', {
      web: [
        ['Composer chips', 'Image thumbs (52px) and file chips (icon tile + name + meta) wrap above the prompt; uploading items show a ring over the tile. Send stays disabled until uploads finish; the error explains what to do.', { kind: 'composer', files: 'image;Kitchen.jpg;;done;forest:mountains|image;Floorplan.png;;64;mint:sea|pdf;Quote_Northwind.pdf;PDF · 2.1 MB;done|link;houzz.com/kitchen-ideas;Link;done|bad;Budget.numbers;Numbers files aren’t supported;error', prompt: 'Does this quote match the floorplan? Flag anything missing.', error: 'Export Budget.numbers as .xlsx or .csv and try again.', accent: '#101828', shadow: 'md', width: 440 }],
        ['Dark tray', 'Glassy dark trend: chips on #18181b with translucent fills; the error chip keeps its red tint at 12%. File count “3 of 10” sets expectations before people hit the limit.', { kind: 'tray', files: 'sheet;churn_q3.csv;CSV · 840 KB;done|code;schema.sql;SQL · 12 KB;38|pdf;Board deck.pdf;PDF · 8.4 MB;done', prompt: 'Find the top 3 churn drivers and draft a slide', accent: '#fff', shadow: 'xl', width: 440 }],
        ['Drop zone + upload list', 'While dragging, the composer becomes a 2px dashed drop zone stating types and size. Below, each file shows a progress bar (accent → green when done) and failed files offer Retry.', { kind: 'drop', files: 'pdf;Lease_Flat4B.pdf;PDF · 3.2 MB;done|pdf;Lease_Flat7A.pdf;PDF · 2.8 MB;72|bad;Scan_0412.heic;HEIC isn’t supported — convert to JPG;error', accent: '#2563eb', shadow: 'lg', width: 420 }],
      ],
      ios: [
        ['Glass composer with thumbs', 'Liquid Glass trend: the composer grows to hold 56pt image thumbs and file chips; × badges sit on the top-right corner. Plus and send are separate glass circles.', { kind: 'ios-composer', files: 'image;IMG_2041;;done;dusk:mountains|image;IMG_2042;;45;ocean:sea|pdf;Lease_4B.pdf;PDF · 3.2 MB;done', prompt: 'Which one has the better break clause?', accent: IOS, height: 520, shadow: 'lg', width: 360 }],
        ['Attach menu', 'Liquid Glass trend: tapping + turns it into a ✕ and opens a glass menu (Photos, Camera, Files, Paste link) anchored above it — UIMenu style with icons trailing.', { kind: 'ios-picker', files: '', prompt: '', placeholder: 'Ask anything', accent: IOS, height: 520, shadow: 'lg', width: 360 }],
        ['Unsupported file', 'Errors appear as a red-tinted glass banner above the composer and on the chip itself; say why and how to fix (“export as PDF”), never just “Upload failed”.', { kind: 'ios-error', files: 'pdf;Lease_4B.pdf;PDF · 3.2 MB;done|bad;Lease_7A.pages;Not supported;error', error: 'Pages files aren’t supported. In Pages, choose File › Export To › PDF.', prompt: 'Compare these two', accent: IOS, height: 520, shadow: 'lg', width: 360 }],
      ],
      android: [
        ['Composer input chips', 'Surface-container-high composer (28dp) with 64dp image thumbs and 48dp file chips; × badges are 20dp on-surface circles. Send is a 48dp rounded-square — Expressive shape contrast.', { kind: 'm3-composer', files: 'image;Receipt_1;;done;desert:dunes|image;Receipt_2;;30;bloom:bloom|sheet;Expenses_Oct.xlsx;Sheet · 64 KB;done', prompt: 'Add these receipts to the October sheet', accent: M3, shadow: 'md', width: 360 }],
        ['Attach sheet', 'M3 Expressive trend: source buttons mix a round Camera with 20dp squircles; picked photos shrink and round to 24dp with numbered badges, and the CTA counts the selection.', { kind: 'm3-sheet', recent: 'dusk:mountains|ocean:sea|forest:mountains|bloom:bloom|desert:dunes|aurora:aurora', accent: M3, height: 560, shadow: 'lg', width: 360 }],
        ['Upload list (expressive)', 'Grouped list items (20dp outer / 4dp inner corners) with wavy progress for active uploads; the failed item turns error-container with a retry icon.', { kind: 'm3-list', title: 'Attachments', files: 'pdf;Contract_v3.pdf;PDF · 1.2 MB;done|image;Site_photo.jpg;;56;forest:mountains|bad;Recording.amr;AMR audio isn’t supported;error', accent: M3, shadow: 'sm', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-artifact',
    name: 'Artifact panel',
    category: 'ai',
    description: 'Chat on one side, the generated document, code or app on the other — Preview/Code tabs, a version picker and a Publish button.',
    useCases: ['editing', 'files', 'share', 'collaboration'],
    variations: variations('ai-artifact', 'ai-artifact', {
      web: [
        ['Split view · document', '40/60 split: chat keeps a chip linking to the artifact; the panel header holds Preview/Code segmented tabs, a v3/3 version picker and Publish. Edits create versions — never overwrite.', { kind: 'doc', title: 'Q4 launch plan', type: 'Document', version: 3, versions: 3, chat: 'u:Turn our notes into a launch plan with owners and dates|a:Here’s a plan with three milestones. I kept GA on Dec 1 and moved pricing earlier.|u:Add a short risks paragraph', heading: 'Q4 launch plan', body: 'We will ship the new onboarding to all workspaces by December 1, starting with a private beta on November 3.|Risks: legal review of annual-plan copy, and support load during the first week.', publish: 'Publish', accent: CLAY, height: 360, shadow: 'xl', width: 480 }],
        ['Split view · code', 'Code tab flips the panel to a GitHub-dark editor with line numbers and syntax colours; the Publish button inverts to stay visible. Copy sits next to it.', { kind: 'code', title: 'HabitCard.tsx', type: 'React', version: 2, versions: 4, chat: 'u:Make a habit tracker card in React|a:Done — a card with a streak and four habits. Want dark mode?', code: 'import { useState } from "react";|export default function HabitCard() {|  const [streak] = useState(23);|  return (|    <section className="rounded-2xl p-4">|      <h2>Streak</h2>|      <p>{streak} days</p>|    </section>|  );|}', publish: 'Publish', accent: CLAY, height: 360, shadow: 'xl', width: 480 }],
        ['Split view · live app', 'Bento trend: the generated app renders live — a gradient hero tile plus four metric tiles — so people judge the result, not the code.', { kind: 'app', title: 'Habit tracker', type: 'App', version: 4, versions: 4, chat: 'u:Make a habit tracker with a streak|a:Here it is — streak on top, four habits below. Tap a tile to log it.', publish: 'Publish', accent: '#f43f5e', height: 360, shadow: 'xl', width: 480 }],
      ],
      ios: [
        ['Artifact card in chat', 'Phones have no room to split: show a card with a faded live preview, title, “Version 2 of 2” and an Open button. The glass composer stays for follow-ups.', { kind: 'ios-card', title: 'Q4 launch plan', type: 'Document', version: 2, versions: 2, chat: 'u:Turn my notes into a launch plan|a:Here’s a draft with owners and dates.', heading: 'Q4 launch plan', body: 'Ship the new onboarding to all workspaces by December 1.', accent: IOS, height: 520, shadow: 'lg', width: 360 }],
        ['Sheet with Preview / Code', 'Liquid Glass trend: a large-detent sheet with glass close + Publish capsules, a segmented Preview/Code control, and a floating glass version stepper (‹ Version 2 of 3 ›).', { kind: 'ios-sheet', title: 'Habit tracker', type: 'App', version: 2, versions: 3, codeTab: false, publish: 'Publish', accent: IOS, height: 640, shadow: 'xl', width: 360 }],
        ['Full-screen preview', 'Liquid Glass trend: the artifact gets the whole screen; navigation, Publish and the version stepper float as glass so the document reads edge to edge.', { kind: 'ios-full', title: 'Lisbon offsite agenda', type: 'Document', version: 3, versions: 3, heading: 'Lisbon offsite · Nov 12–14', body: 'Day 1: arrivals, team dinner at Taberna da Rua das Flores.|Day 2: strategy workshop, then a tram 28 tour.|Day 3: hack morning and demos before flights home.', publish: 'Share', accent: IOS, height: 640, shadow: 'xl', width: 360 }],
      ],
      android: [
        ['Artifact card in chat', 'Surface-container card (24dp) with a faded preview, 12dp-radius icon tile, and a filled Open pill. The composer is a 56dp surface-container-high pill with a 14dp-radius send.', { kind: 'm3-card', title: 'Habit tracker', type: 'App', version: 1, versions: 1, chat: 'u:Build me a habit tracker|a:Here’s a first version — tap Open to try it.', accent: M3, height: 520, shadow: 'md', width: 360 }],
        ['Full-screen pane', 'Top app bar with an outlined v3 version chip, primary tabs (Preview/Code) with a 3dp rounded indicator, and an extended FAB to Publish. On tablets this becomes the supporting pane.', { kind: 'm3-pane', title: 'Q4 launch plan', type: 'Document', version: 3, versions: 3, heading: 'Q4 launch plan', body: 'Ship the new onboarding to all workspaces by December 1, starting with a private beta on November 3.', publish: 'Publish', accent: M3, height: 640, shadow: 'lg', width: 360 }],
        ['Code tab (dark)', 'Dark tonal theme for code (#141218) with the same tabs and FAB in primary-container #4f378b — the FAB keeps its position so muscle memory carries between tabs.', { kind: 'm3-code', title: 'HabitCard.kt', type: 'Compose', version: 2, versions: 2, code: '// Generated by Nova|@Composable|fun HabitCard(streak: Int) {|  Card(shape = RoundedCornerShape(28.dp)) {|    Text("Streak")|    Text("$streak days")|  }|}', publish: 'Publish', height: 640, shadow: 'xl', width: 360 }],
      ],
    }),
  },
  {
    id: 'ai-usage',
    name: 'Usage & limits',
    category: 'ai',
    description: 'Quota meters, reset times, rate-limit banners, credit balances and upgrade nudges for metered AI products.',
    useCases: ['settings', 'checkout', 'notifications', 'dashboard'],
    variations: variations('ai-usage', 'ai-usage', {
      web: [
        ['Quota meter + nudge', 'Lead with what’s left (“32 of 50 messages left”), not what’s used, and always show the reset time. Per-model rows explain why one model ran out; the nudge is a quiet footer, not a modal.', { kind: 'meter', left: 32, limit: 50, unit: 'messages', reset: '6 PM', plan: 'Plus', rows: 'Lumen Pro=18/50|Lumen Fast=Unlimited|Image generations=4/20', message: 'Get 5× more Pro messages and priority access.', cta: 'Upgrade', accent: VIOLET, shadow: 'md', width: 400 }],
        ['Rate-limit banner', 'When the limit hits, attach an amber banner to the composer (don’t block the page): explain, offer a fallback model as the first action, and say exactly when access returns.', { kind: 'banner', message: 'You’ve reached your Lumen Pro limit. Switch to Lumen Fast or wait until 6:00 PM.', fallback: 'Switch to Lumen Fast', reset: '6:00 PM', cta: 'Upgrade', accent: VIOLET, shadow: 'md', width: 420 }],
        ['Credit balance bento', 'Bento + oversized type trend: a 44px balance on ink with an accent glow, a 7-day spend chart (today in full accent), top-up presets and auto-recharge — the API-console pattern.', { kind: 'credits', credits: '$18.40', message: '≈ 9 days at your current usage', days: '2.1|3.4|1.8|2.6|4.2|2.9|1.6', accent: '#10b981', shadow: 'md', width: 420 }],
      ],
      ios: [
        ['Usage in Settings', 'Large-title settings screen: 34pt number, 25-segment meter (turns red under 10%), per-model rows in an inset group, and an Upgrade row with a gradient icon tile.', { kind: 'ios-settings', left: 12, limit: 40, unit: 'messages', reset: '6 PM', rows: 'Nova Pro=28 / 40|Nova Mini=Unlimited|Voice minutes=42 / 60', message: 'Unlimited Mini and 5× Pro', cta: 'Upgrade to Nova Plus', accent: IOS, shadow: 'lg', width: 360 }],
        ['Glass limit banner', 'Liquid Glass trend: a glass banner docks above the composer with a mini ring meter, “3 messages left · until 6 PM” and a black Upgrade capsule. Appears only below ~10% remaining.', { kind: 'ios-banner', left: 3, limit: 40, unit: 'messages', reset: '6 PM', plan: 'Free', cta: 'Upgrade', accent: IOS, height: 440, shadow: 'lg', width: 360 }],
        ['Upgrade sheet', 'Liquid Glass + aurora trend: orb hero on a soft gradient, two plan rows (selected = 2pt accent border + check), a 52pt CTA, and the honest alternative (“wait — resets at 6 PM”) under it.', { kind: 'ios-paywall', headline: 'You’ve used today’s free messages', message: 'Upgrade for more messages, voice and image generation.', rows: 'Nova Plus=$9.99/mo=5× more messages · voice|Nova Pro=$24.99/mo=Unlimited · early features', reset: '6 PM', cta: 'Try Plus free for 7 days', accent: '#af52de', shadow: 'xl', width: 360 }],
      ],
      android: [
        ['Circular meter card', 'M3 Expressive trend: a thick 10dp circular indicator with the remaining count in 36sp, a plan chip, grouped per-model rows (16/4dp corners) and an upgrade strip on surface.', { kind: 'm3-card', left: 32, limit: 50, unit: 'messages', reset: '6 PM', plan: 'Plus', rows: 'Pro model=18/50|Fast model=Unlimited|Images=4/20', message: 'Get 5× more with Pro', cta: 'Upgrade', accent: M3, shadow: 'sm', width: 360 }],
        ['Rate-limit snackbar', 'M3 snackbar (inverse surface #322f35, 4dp corners) explains the limit with a single inverse-primary action; the composer dims to 60% and states when it returns.', { kind: 'm3-limit', message: 'You’ve hit the hourly limit for Nova Pro.', reset: '3:40 PM', cta: 'Use Fast', accent: M3, height: 420, shadow: 'md', width: 360 }],
        ['Credits screen', 'M3 Expressive trend: 57sp display balance on a 28dp primary-container card, activity list with tonal icon circles (top-ups in green), and an extended FAB to top up.', { kind: 'm3-credits', credits: '1,240', message: 'credits · about 60 image generations', tx: 'Image;Image generation × 4;Today 10:12;−80|AudioLines;Voice chat · 6 min;Yesterday;−36|Plus;Top up;Oct 24;+1,000', cta: 'Top up', accent: M3, height: 600, shadow: 'lg', width: 360 }],
      ],
    }),
  },
];
