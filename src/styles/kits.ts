/**
 * Style kits: complete visual systems shown as real landing pages. Each kit pairs fonts, a colour
 * system with roles, shape, depth and a hero layout, so it reads like a Dribbble shot you can copy.
 */
export type HeroLayout = 'wordmark' | 'glowdash' | 'editorial' | 'bento' | 'split' | 'aurora' | 'markets' | 'frontpage';

export interface Kit {
  id: string;
  name: string;
  /** What it's for, one line. */
  mood: string;
  industry: string;
  mode: 'light' | 'dark';
  tags: string[];
  fonts: {
    display: { family: string; weight: number; tracking: number; italic?: boolean; upper?: boolean };
    body: { family: string; weight: number };
    /** Optional mono for numbers/code. */
    mono?: string;
  };
  colors: {
    bg: string;
    surface: string;
    raised: string;
    ink: string;
    muted: string;
    border: string;
    primary: string;
    onPrimary: string;
    accent: string;
    /** Glow / gradient stop for the hero. */
    glow: string;
    success: string;
    danger: string;
    /** Optional market-semantics aliases (Indian convention: green up / red down). */
    gain?: string;
    loss?: string;
  };
  radius: { sm: number; md: number; lg: number; button: number };
  shadow: string;
  spacing: { section: number; card: number; gap: number };
  hero: {
    layout: HeroLayout;
    brand: string;
    eyebrow: string;
    headline: string;
    sub: string;
    cta: string;
    cta2: string;
    nav: string[];
    /** Small card / stat copy used by the layout. */
    card: { title: string; meta: string; body: string };
    stats: [string, string][];
  };
}

export const KITS: Kit[] = [
  {
    id: 'pedalyn',
    name: 'Bold Retail',
    mood: 'Oversized wordmark, product-first, one loud brand colour on warm cream.',
    industry: 'E-commerce',
    mode: 'light',
    tags: ['Big type', 'Monochrome + accent', 'Product hero'],
    fonts: { display: { family: 'Bricolage Grotesque', weight: 800, tracking: -0.04 }, body: { family: 'Inter', weight: 450 } },
    colors: { bg: '#e8552f', surface: '#fbf1e4', raised: '#fff8ef', ink: '#1c1410', muted: '#6b5547', border: 'rgba(28,20,16,0.12)', primary: '#1c1410', onPrimary: '#fbf1e4', accent: '#e8552f', glow: '#ff8a5c', success: '#2f7a4d', danger: '#b4231a' },
    radius: { sm: 10, md: 16, lg: 22, button: 999 },
    shadow: '0 18px 40px -18px rgba(60,20,0,0.45)',
    spacing: { section: 96, card: 20, gap: 16 },
    hero: {
      layout: 'wordmark',
      brand: 'Pedalyn',
      eyebrow: 'New season · 2026',
      headline: 'Ride beyond limits',
      sub: 'Premium bicycles engineered for speed, comfort and the long way home.',
      cta: 'Shop now',
      cta2: 'Explore collection',
      nav: ['Categories', 'Brands', 'Journal', 'Contact'],
      card: { title: 'Ridgeline EXPL 50', meta: 'Mountain bike', body: 'Lightweight aluminium frame, 27.5″ wheels and 12-speed drivetrain.' },
      stats: [['4.9', 'Rider rating'], ['2 yr', 'Warranty'], ['48h', 'Delivery']],
    },
  },
  {
    id: 'neon-lottery',
    name: 'Neon Arcade',
    mood: 'Glassy dark UI, vivid purple-to-cyan glow, chunky numbers and live chat.',
    industry: 'Crypto & gaming',
    mode: 'dark',
    tags: ['Glassy dark', 'Gradient glow', 'Dense dashboard'],
    fonts: { display: { family: 'Unbounded', weight: 800, tracking: -0.02, upper: true }, body: { family: 'Manrope', weight: 500 }, mono: 'JetBrains Mono' },
    colors: { bg: '#0b0a1a', surface: '#15132b', raised: '#1e1b3a', ink: '#f4f2ff', muted: '#9a95c4', border: 'rgba(160,150,255,0.14)', primary: '#8b5cf6', onPrimary: '#ffffff', accent: '#22d3ee', glow: '#c026d3', success: '#34d399', danger: '#fb7185' },
    radius: { sm: 8, md: 14, lg: 20, button: 12 },
    shadow: '0 0 0 1px rgba(160,150,255,0.12), 0 20px 50px -20px rgba(139,92,246,0.55)',
    spacing: { section: 64, card: 18, gap: 14 },
    hero: {
      layout: 'glowdash',
      brand: 'Lucky Block',
      eyebrow: 'Winners',
      headline: 'Block #239504',
      sub: 'Provably fair draws every hour. Verify any result on-chain.',
      cta: 'Play now',
      cta2: 'Verify results',
      nav: ['Play', 'How it works', 'FAQ', 'Verify'],
      card: { title: 'Prize pool', meta: '17.6K USDT', body: '8,900 tickets · draw completed Dec 21' },
      stats: [['$42,974', 'Total paid'], ['22,458', 'Online'], ['8,900', 'Tickets']],
    },
  },
  {
    id: 'editorial',
    name: 'Quiet Editorial',
    mood: 'Serif display, generous margins, ink on paper with a single red rule.',
    industry: 'Publishing',
    mode: 'light',
    tags: ['Serif', 'Whitespace', 'Long read'],
    fonts: { display: { family: 'Instrument Serif', weight: 400, tracking: -0.02 }, body: { family: 'Inter', weight: 400 } },
    colors: { bg: '#f6f3ec', surface: '#ffffff', raised: '#fbf9f4', ink: '#191714', muted: '#6f6a61', border: '#e2ddd2', primary: '#191714', onPrimary: '#f6f3ec', accent: '#c4301c', glow: '#e9e1d0', success: '#3b6e4f', danger: '#c4301c' },
    radius: { sm: 2, md: 4, lg: 6, button: 2 },
    shadow: 'none',
    spacing: { section: 120, card: 28, gap: 24 },
    hero: {
      layout: 'editorial',
      brand: 'The Margin',
      eyebrow: 'The long read · Travel',
      headline: 'Forty days in the empty quarter',
      sub: 'Crossing the Rub’ al Khali on foot, and what the sand teaches about patience.',
      cta: 'Subscribe',
      cta2: 'Read the issue',
      nav: ['Essays', 'Travel', 'Culture', 'Archive'],
      card: { title: 'The night shift', meta: 'Tokyo · 12 min', body: 'Who keeps a city of 14 million running after midnight.' },
      stats: [['No. 42', 'Issue'], ['18', 'Essays'], ['Weekly', 'Letter']],
    },
  },
  {
    id: 'saas-bento',
    name: 'Product Bento',
    mood: 'Crisp neutral SaaS, bento feature grid, one confident blue and soft depth.',
    industry: 'SaaS',
    mode: 'light',
    tags: ['Bento', 'Neutral + accent', 'Feature grid'],
    fonts: { display: { family: 'Inter Tight', weight: 650, tracking: -0.035 }, body: { family: 'Inter', weight: 400 } },
    colors: { bg: '#fafafa', surface: '#ffffff', raised: '#f4f5f7', ink: '#0d0f12', muted: '#5f6670', border: '#e7e9ec', primary: '#2f6bff', onPrimary: '#ffffff', accent: '#ff7a1a', glow: '#dbe6ff', success: '#12a150', danger: '#e5484d' },
    radius: { sm: 8, md: 14, lg: 22, button: 10 },
    shadow: '0 1px 2px rgba(13,15,18,0.06), 0 12px 32px -12px rgba(13,15,18,0.14)',
    spacing: { section: 96, card: 24, gap: 16 },
    hero: {
      layout: 'bento',
      brand: 'Orbit',
      eyebrow: 'Launch week · Day 3',
      headline: 'Plan, build and ship in one place',
      sub: 'Roadmaps, issues and releases in one fast, keyboard-first workspace.',
      cta: 'Start free',
      cta2: 'Book a demo',
      nav: ['Product', 'Pricing', 'Customers', 'Docs'],
      card: { title: 'Cycle 24', meta: '86% complete', body: '42 issues closed · 3 in review' },
      stats: [['3.2×', 'Faster releases'], ['12k', 'Teams'], ['99.99%', 'Uptime']],
    },
  },
  {
    id: 'fintech-split',
    name: 'Calm Fintech',
    mood: 'Deep green and lime, rounded cards, numbers set large and tabular.',
    industry: 'Fintech',
    mode: 'light',
    tags: ['Split hero', 'Tabular numbers', 'Card stack'],
    fonts: { display: { family: 'Sora', weight: 600, tracking: -0.03 }, body: { family: 'DM Sans', weight: 400 }, mono: 'DM Mono' },
    colors: { bg: '#f3f6f1', surface: '#ffffff', raised: '#eef3ea', ink: '#0f2a1d', muted: '#5b6f62', border: '#dde6d8', primary: '#0f3d2b', onPrimary: '#e3ff7a', accent: '#c6f432', glow: '#d8f5a2', success: '#1f8a4c', danger: '#d1433a' },
    radius: { sm: 10, md: 18, lg: 28, button: 999 },
    shadow: '0 24px 48px -24px rgba(15,61,43,0.35)',
    spacing: { section: 104, card: 24, gap: 18 },
    hero: {
      layout: 'split',
      brand: 'Kite',
      eyebrow: 'Business accounts',
      headline: 'Get paid faster, everywhere you sell',
      sub: 'Invoices, cards and payouts that land the next morning, in 40 currencies.',
      cta: 'Open an account',
      cta2: 'See pricing',
      nav: ['Accounts', 'Cards', 'Payouts', 'Pricing'],
      card: { title: 'Balance', meta: 'EUR · Business', body: '€48,920.18' },
      stats: [['T+1', 'Payouts'], ['40', 'Currencies'], ['0.4%', 'FX fee']],
    },
  },
  {
    id: 'ai-aurora',
    name: 'Aurora AI',
    mood: 'Soft aurora gradient, glass prompt box, rounded everything, gentle and modern.',
    industry: 'AI product',
    mode: 'light',
    tags: ['Aurora', 'Glass', 'AI-native'],
    fonts: { display: { family: 'Plus Jakarta Sans', weight: 700, tracking: -0.035 }, body: { family: 'Plus Jakarta Sans', weight: 450 } },
    colors: { bg: '#f7f6ff', surface: 'rgba(255,255,255,0.72)', raised: '#ffffff', ink: '#14122b', muted: '#625f80', border: 'rgba(20,18,43,0.08)', primary: '#14122b', onPrimary: '#ffffff', accent: '#7c5cff', glow: '#ffb3d9', success: '#14a37f', danger: '#e5484d' },
    radius: { sm: 12, md: 20, lg: 28, button: 999 },
    shadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 20px 50px -20px rgba(80,60,180,0.35)',
    spacing: { section: 112, card: 24, gap: 16 },
    hero: {
      layout: 'aurora',
      brand: 'Lumen',
      eyebrow: 'Lumen 4.1 is here',
      headline: 'Think it. Ask it. Ship it.',
      sub: 'An assistant that reads your docs, writes the draft and cites every source.',
      cta: 'Try Lumen free',
      cta2: 'Watch the film',
      nav: ['Product', 'Research', 'Enterprise', 'Pricing'],
      card: { title: 'Plan a 3-day trip to Lisbon', meta: 'Deep research', body: 'Searching 24 sources…' },
      stats: [['24', 'Sources cited'], ['2.1s', 'First token'], ['SOC 2', 'Certified']],
    },
  },
  {
    id: 'wellness',
    name: 'Soft Wellness',
    mood: 'Sage and clay, rounded serif headlines, airy photography-like gradients.',
    industry: 'Health & wellness',
    mode: 'light',
    tags: ['Organic', 'Rounded serif', 'Muted palette'],
    fonts: { display: { family: 'Fraunces', weight: 600, tracking: -0.02 }, body: { family: 'Outfit', weight: 400 } },
    colors: { bg: '#f4efe7', surface: '#fffaf3', raised: '#ece4d6', ink: '#2c2a24', muted: '#7a7264', border: '#e3d9c8', primary: '#5d7a5a', onPrimary: '#fffaf3', accent: '#c9805a', glow: '#d9e3cf', success: '#5d7a5a', danger: '#b4523a' },
    radius: { sm: 12, md: 20, lg: 32, button: 999 },
    shadow: '0 18px 40px -22px rgba(90,70,40,0.35)',
    spacing: { section: 112, card: 28, gap: 20 },
    hero: {
      layout: 'split',
      brand: 'Halcyon',
      eyebrow: 'Sleep · Breath · Stillness',
      headline: 'Rest is a skill. We’ll teach you.',
      sub: 'Ten-minute guided sessions designed with sleep scientists, not influencers.',
      cta: 'Start 7 days free',
      cta2: 'How it works',
      nav: ['Sessions', 'Science', 'Stories', 'Pricing'],
      card: { title: 'Tonight', meta: 'Wind down · 12 min', body: 'Body scan with rain' },
      stats: [['92%', 'Sleep better'], ['10 min', 'Per session'], ['4.9', 'App Store']],
    },
  },
  {
    id: 'brutal',
    name: 'Neo-Brutal',
    mood: 'Thick black borders, hard offset shadows, saturated flat colour blocks.',
    industry: 'Creative tools',
    mode: 'light',
    tags: ['Brutalism', 'Hard shadow', 'Playful'],
    fonts: { display: { family: 'Archivo Black', weight: 400, tracking: -0.02, upper: true }, body: { family: 'Space Grotesk', weight: 500 } },
    colors: { bg: '#fff4d6', surface: '#ffffff', raised: '#ffe066', ink: '#111111', muted: '#3d3d3d', border: '#111111', primary: '#ff5c8a', onPrimary: '#111111', accent: '#4dd4ff', glow: '#b8f26a', success: '#2fb84f', danger: '#ff3b30' },
    radius: { sm: 6, md: 10, lg: 14, button: 10 },
    shadow: '4px 4px 0 #111111',
    spacing: { section: 80, card: 20, gap: 16 },
    hero: {
      layout: 'bento',
      brand: 'Mosaic',
      eyebrow: 'For loud teams',
      headline: 'Critique fast. Ship louder.',
      sub: 'Async design reviews with stickers, votes and zero endless threads.',
      cta: 'Get Mosaic',
      cta2: 'See examples',
      nav: ['Features', 'Templates', 'Community', 'Pricing'],
      card: { title: 'Homepage v3', meta: '12 votes', body: '“Ship it” · 8 · “Tweak” · 4' },
      stats: [['3×', 'Faster sign-off'], ['40k', 'Designers'], ['★ 4.8', 'G2']],
    },
  },
  {
    id: 'luxury-dark',
    name: 'Midnight Luxe',
    mood: 'Black and warm gold, wide-tracked caps, slow and premium.',
    industry: 'Luxury & hospitality',
    mode: 'dark',
    tags: ['Dark', 'Gold accent', 'Tracked caps'],
    fonts: { display: { family: 'Cormorant Garamond', weight: 600, tracking: -0.01 }, body: { family: 'Inter', weight: 400 } },
    colors: { bg: '#0d0c0a', surface: '#16140f', raised: '#1f1c15', ink: '#f3ede0', muted: '#a39a86', border: 'rgba(214,180,110,0.18)', primary: '#d6b46e', onPrimary: '#0d0c0a', accent: '#d6b46e', glow: '#3a2c12', success: '#7fb38a', danger: '#d9776b' },
    radius: { sm: 2, md: 4, lg: 8, button: 2 },
    shadow: '0 30px 60px -30px rgba(0,0,0,0.8)',
    spacing: { section: 128, card: 32, gap: 24 },
    hero: {
      layout: 'editorial',
      brand: 'Maison Noir',
      eyebrow: 'Lisbon · Est. 1924',
      headline: 'A quieter kind of grand hotel',
      sub: 'Forty-two rooms above the Tagus, a candlelit bar and nowhere you need to be.',
      cta: 'Reserve a stay',
      cta2: 'The rooms',
      nav: ['Rooms', 'Dining', 'Spa', 'Journal'],
      card: { title: 'River Suite', meta: 'From €640 / night', body: 'Balcony over the Tagus, deep soaking tub' },
      stats: [['42', 'Rooms'], ['1924', 'Since'], ['★★★★★', 'Hotel']],
    },
  },
  {
    id: 'travel-glass',
    name: 'Coastal Glass',
    mood: 'Ocean gradient, frosted glass cards, sunny accent, travel-booking energy.',
    industry: 'Travel',
    mode: 'light',
    tags: ['Liquid Glass', 'Gradient', 'Booking'],
    fonts: { display: { family: 'Syne', weight: 700, tracking: -0.03 }, body: { family: 'Manrope', weight: 500 } },
    colors: { bg: '#0f6e8c', surface: 'rgba(255,255,255,0.62)', raised: '#ffffff', ink: '#06283a', muted: '#3f6476', border: 'rgba(255,255,255,0.55)', primary: '#ffb547', onPrimary: '#06283a', accent: '#ffffff', glow: '#5ad1e6', success: '#1f9e6b', danger: '#e2574c' },
    radius: { sm: 12, md: 20, lg: 28, button: 999 },
    shadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 24px 50px -24px rgba(6,40,58,0.5)',
    spacing: { section: 96, card: 22, gap: 16 },
    hero: {
      layout: 'aurora',
      brand: 'Wayfarer',
      eyebrow: 'Summer 2026',
      headline: 'Find your next coastline',
      sub: 'Hand-picked stays by the sea, with flexible dates and free cancellation.',
      cta: 'Search stays',
      cta2: 'Inspiration',
      nav: ['Stays', 'Experiences', 'Guides', 'Help'],
      card: { title: 'Where to?', meta: 'Algarve, Portugal', body: 'Jun 12 – 19 · 2 guests' },
      stats: [['4,200', 'Stays'], ['Free', 'Cancellation'], ['4.8', 'Avg. rating']],
    },
  },
  {
    id: 'dev-terminal',
    name: 'Terminal Dev',
    mood: 'Near-black, mono type, green signal colour, docs-and-CLI developer tool.',
    industry: 'Developer tools',
    mode: 'dark',
    tags: ['Mono', 'Glassy dark', 'Code-first'],
    fonts: { display: { family: 'Space Grotesk', weight: 600, tracking: -0.03 }, body: { family: 'Inter', weight: 400 }, mono: 'JetBrains Mono' },
    colors: { bg: '#08090b', surface: '#111317', raised: '#181b21', ink: '#e8ecf1', muted: '#8b95a3', border: 'rgba(232,236,241,0.1)', primary: '#3ddc84', onPrimary: '#06210f', accent: '#7aa2ff', glow: '#0e3b25', success: '#3ddc84', danger: '#ff6b6b' },
    radius: { sm: 6, md: 10, lg: 14, button: 8 },
    shadow: '0 0 0 1px rgba(232,236,241,0.08), 0 24px 48px -24px rgba(0,0,0,0.8)',
    spacing: { section: 96, card: 20, gap: 14 },
    hero: {
      layout: 'glowdash',
      brand: 'Relay',
      eyebrow: 'v3.0 · Edge functions',
      headline: 'Deploy in one command',
      sub: 'Push to main and your API is live on 300 edge locations in 40 seconds.',
      cta: 'npx relay deploy',
      cta2: 'Read the docs',
      nav: ['Docs', 'Pricing', 'Changelog', 'GitHub'],
      card: { title: 'Deploy #4812', meta: 'Ready · 38s', body: 'api.relay.dev → 312 regions' },
      stats: [['38s', 'Avg. deploy'], ['312', 'Regions'], ['99.99%', 'SLA']],
    },
  },
  {
    id: 'kids-play',
    name: 'Playful Learning',
    mood: 'Chunky rounded type, candy colours, big friendly buttons and stickers.',
    industry: 'Education',
    mode: 'light',
    tags: ['Rounded', 'Candy colours', 'Friendly'],
    fonts: { display: { family: 'Baloo 2', weight: 800, tracking: -0.01 }, body: { family: 'Nunito', weight: 600 } },
    colors: { bg: '#fff7ec', surface: '#ffffff', raised: '#ffe9c7', ink: '#2a1e5c', muted: '#6a5f99', border: '#f1dfc2', primary: '#6c4cff', onPrimary: '#ffffff', accent: '#ffb020', glow: '#ffd6e7', success: '#22b573', danger: '#ff5a5f' },
    radius: { sm: 14, md: 22, lg: 32, button: 18 },
    shadow: '0 6px 0 rgba(42,30,92,0.12)',
    spacing: { section: 88, card: 22, gap: 16 },
    hero: {
      layout: 'wordmark',
      brand: 'Brightly',
      eyebrow: 'Ages 5–9',
      headline: 'Learning that feels like play',
      sub: 'Ten-minute lessons in maths and reading, with stars, streaks and zero ads.',
      cta: 'Start free',
      cta2: 'For schools',
      nav: ['Lessons', 'Parents', 'Schools', 'Pricing'],
      card: { title: 'Today’s quest', meta: 'Maths · Level 4', body: 'Earn 3 stars to unlock the dragon' },
      stats: [['2M', 'Kids'], ['10 min', 'A day'], ['0', 'Ads']],
    },
  },
  {
    id: 'moneycontrol',
    name: 'Moneycontrol',
    mood: 'Markets-utility system in Moneycontrol’s light web direction (the app leans dark — keep the roles, flip bg/surface/ink). MC blue chrome; IBM Plex Sans for dense data UI with Plex Mono tabular figures; gain green / loss red mapped to success/danger on every number. Brand hexes are sampled approximations — replace with official guideline values.',
    industry: 'Markets & finance news',
    mode: 'light',
    tags: ['Markets utility', 'Tabular numerals', 'Gain / loss'],
    fonts: { display: { family: 'Inter Tight', weight: 700, tracking: -0.025 }, body: { family: 'IBM Plex Sans', weight: 450 }, mono: 'IBM Plex Mono' },
    colors: { bg: '#f4f6f8', surface: '#ffffff', raised: '#edf1f5', ink: '#13222e', muted: '#5b6b79', border: '#dfe6ec', primary: '#0b5aa5', onPrimary: '#ffffff', accent: '#b7791f', glow: '#d9e8fa', success: '#0e9150', danger: '#d6382e', gain: '#0e9150', loss: '#d6382e' },
    radius: { sm: 6, md: 10, lg: 14, button: 8 },
    shadow: '0 1px 2px rgba(19,34,46,0.05), 0 10px 24px -14px rgba(19,34,46,0.16)',
    spacing: { section: 72, card: 16, gap: 12 },
    hero: {
      layout: 'markets',
      brand: 'moneycontrol',
      eyebrow: 'NSE · BSE · MCX · Live',
      headline: 'Own every market hour',
      sub: 'Live quotes, watchlist, portfolio and research from pre-open to closing bell — with a Pro desk when you want an edge.',
      cta: 'Go Pro · ₹99/mo',
      cta2: 'Explore markets',
      nav: ['Markets', 'Watchlist', 'Portfolio', 'News', 'Pro'],
      card: { title: 'My Watchlist', meta: 'NSE · Live', body: 'Live · 12:42 IST' },
      stats: [['1M+', 'Pro subscribers'], ['4', 'Exchanges live'], ['₹99', 'Pro per month']],
    },
  },
  {
    id: 'news18',
    name: 'News18',
    mood: 'Breaking-news system: urgency red on deep navy with white story cards, the breaking strip as the accent token and multi-script headlines (pair with Noto Sans Devanagari and sibling Noto scripts for the 12 app languages). Brand hexes are sampled approximations — replace with official guideline values.',
    industry: 'Multi-language news',
    mode: 'light',
    tags: ['Breaking strip', 'Navy + red', 'Multi-script'],
    fonts: { display: { family: 'Archivo', weight: 800, tracking: -0.03 }, body: { family: 'Inter', weight: 400 } },
    colors: { bg: '#f4f6fa', surface: '#ffffff', raised: '#eceff5', ink: '#0f1e38', muted: '#53617b', border: '#e0e5ee', primary: '#061836', onPrimary: '#ffffff', accent: '#ec2027', glow: '#1b3a74', success: '#168a4c', danger: '#c2151c' },
    radius: { sm: 4, md: 8, lg: 12, button: 6 },
    shadow: '0 1px 2px rgba(6,24,54,0.06), 0 12px 28px -16px rgba(6,24,54,0.2)',
    spacing: { section: 72, card: 18, gap: 14 },
    hero: {
      layout: 'frontpage',
      brand: 'News18',
      eyebrow: 'Exclusive · Infrastructure',
      headline: 'Cabinet Clears New Metro Corridor For Pune',
      sub: 'Work to begin next year: 23 stations, a river crossing and a depot at Hinjawadi, officials say.',
      cta: 'Follow',
      cta2: 'Read live blog',
      nav: ['For You', 'India', 'Elections', 'Cricket', 'Movies', 'Video'],
      card: { title: 'दिल्ली-एनसीआर में बदलेगा मौसम, IMD ने जारी किया अलर्ट', meta: 'बड़ी खबर', body: 'News18 हिंदी · 2 मिनट पहले' },
      stats: [['12', 'App languages'], ['15+', 'Live TV channels'], ['63M', 'Monthly readers']],
    },
  },
  {
    id: 'cnbc-tv18',
    name: 'CNBC-TV18',
    mood: 'Business live-TV system for the post-March-2026 rebrand: restrained navy with one signal blue (the arrow in the new mark — gold is unverified, so none), mono ticker numerals and market green/red. Brand hexes are sampled approximations — replace with official guideline values.',
    industry: 'Business live TV',
    mode: 'dark',
    tags: ['Live TV', 'Ticker overlay', 'Navy + blue'],
    fonts: { display: { family: 'Instrument Sans', weight: 650, tracking: -0.03 }, body: { family: 'Inter', weight: 400 }, mono: 'IBM Plex Mono' },
    colors: { bg: '#07101f', surface: '#0d1a30', raised: '#142440', ink: '#eaf1fb', muted: '#8fa2c0', border: 'rgba(142,170,215,0.16)', primary: '#2f7de1', onPrimary: '#ffffff', accent: '#6aa9f7', glow: '#123c74', success: '#27c07d', danger: '#f0564f', gain: '#27c07d', loss: '#f0564f' },
    radius: { sm: 8, md: 12, lg: 18, button: 10 },
    shadow: '0 0 0 1px rgba(142,170,215,0.06), 0 24px 48px -24px rgba(0,0,0,0.7)',
    spacing: { section: 80, card: 20, gap: 14 },
    hero: {
      layout: 'markets',
      brand: 'CNBC-TV18',
      eyebrow: 'On air · Market hours',
      headline: 'The closing bell, live',
      sub: 'India’s business channel in 1080p, with markets coverage from pre-open to the last print of the day.',
      cta: 'Watch live',
      cta2: 'See schedule',
      nav: ['Live TV', 'Markets', 'Shows', 'Videos', 'ACCESS'],
      card: { title: 'Closing Bell', meta: 'LIVE · 3:02 PM IST', body: 'Nifty Bank hits record high; rupee steady at 86.40' },
      stats: [['1080p', 'Live stream'], ['9:15–3:30', 'Market hours IST'], ['4.7★', 'App Store']],
    },
  },
  {
    id: 'newsnext',
    name: 'NewsNext',
    mood: 'Aspirational pitch direction: Guardian/NYT restraint with an Artifact-style AI reader — editorial navy, Source Serif 4 display over Inter, a calm AI-summary surface (glow token) and one quiet red. Original direction, not a sampled brand; swap hexes for the final identity.',
    industry: 'Aspirational pitch direction',
    mode: 'light',
    tags: ['Editorial serif', 'AI reader', 'Restraint'],
    fonts: { display: { family: 'Source Serif 4', weight: 600, tracking: -0.015 }, body: { family: 'Inter', weight: 400 } },
    colors: { bg: '#f9f8f4', surface: '#ffffff', raised: '#f1efe8', ink: '#1a2333', muted: '#5e6775', border: '#e5e3da', primary: '#052962', onPrimary: '#ffffff', accent: '#b63a28', glow: '#e3ecfa', success: '#2e7d4f', danger: '#b63a28' },
    radius: { sm: 4, md: 8, lg: 12, button: 6 },
    shadow: 'none',
    spacing: { section: 112, card: 24, gap: 20 },
    hero: {
      layout: 'frontpage',
      brand: 'NewsNext',
      eyebrow: 'Morning Edition',
      headline: 'The news, read properly',
      sub: 'Slow down the feed: edited stories, clear sourcing, and an AI brief that knows when to stop.',
      cta: 'Start reading',
      cta2: 'How it works',
      nav: ['Today', 'World', 'Business', 'Ideas', 'Audio'],
      card: { title: 'AI summary', meta: '2 min read', body: 'Sources · 4 articles' },
      stats: [['07:00', 'Daily edition'], ['4', 'Sources per brief'], ['1', 'Accent colour']],
    },
  },
];

/** Google Fonts stylesheet URL for every family the kits use. */
export function fontsUrl(): string {
  const fams = new Map<string, Set<number>>();
  const add = (f: string, w: number) => {
    if (!fams.has(f)) fams.set(f, new Set());
    fams.get(f)!.add(w);
    fams.get(f)!.add(400);
    fams.get(f)!.add(600);
  };
  for (const k of KITS) {
    add(k.fonts.display.family, k.fonts.display.weight);
    add(k.fonts.body.family, k.fonts.body.weight);
    add(k.fonts.body.family, 700);
    if (k.fonts.mono) add(k.fonts.mono, 500);
  }
  const STATIC = new Set(['Archivo Black', 'Instrument Serif']);
  const q = [...fams.entries()]
    .map(([f, ws]) => {
      const name = f.replace(/ /g, '+');
      if (STATIC.has(f)) return `family=${name}`;
      // variable fonts accept any weight in their range; round odd weights to the nearest 100
      const list = [...ws].map((w) => Math.round(w / 100) * 100).filter((w, i, a) => a.indexOf(w) === i).sort((a, b) => a - b);
      return `family=${name}:wght@${list.join(';')}`;
    })
    .join('&');
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

/** The kit as CSS custom properties. */
export function kitCss(k: Kit): string {
  const c = k.colors;
  return `/* ${k.name} — ${k.mood} */
@import url('https://fonts.googleapis.com/css2?family=${k.fonts.display.family.replace(/ /g, '+')}:wght@${Math.round(k.fonts.display.weight / 100) * 100}&family=${k.fonts.body.family.replace(/ /g, '+')}:wght@400;600;700&display=swap');

:root {
  --font-display: '${k.fonts.display.family}', serif;
  --font-body: '${k.fonts.body.family}', system-ui, sans-serif;${k.fonts.mono ? `\n  --font-mono: '${k.fonts.mono}', ui-monospace, monospace;` : ''}
  --display-weight: ${k.fonts.display.weight};
  --display-tracking: ${k.fonts.display.tracking}em;

  --color-bg: ${c.bg};
  --color-surface: ${c.surface};
  --color-raised: ${c.raised};
  --color-ink: ${c.ink};
  --color-muted: ${c.muted};
  --color-border: ${c.border};
  --color-primary: ${c.primary};
  --color-on-primary: ${c.onPrimary};
  --color-accent: ${c.accent};
  --color-glow: ${c.glow};
  --color-success: ${c.success};
  --color-danger: ${c.danger};${c.gain ? `\n  --color-gain: ${c.gain};` : ''}${c.loss ? `\n  --color-loss: ${c.loss};` : ''}

  --radius-sm: ${k.radius.sm}px;
  --radius-md: ${k.radius.md}px;
  --radius-lg: ${k.radius.lg}px;
  --radius-button: ${k.radius.button}px;
  --shadow: ${k.shadow};

  --space-section: ${k.spacing.section}px;
  --space-card: ${k.spacing.card}px;
  --space-gap: ${k.spacing.gap}px;
}`;
}

/** The kit as a Tailwind v4 @theme block. */
export function kitTailwind(k: Kit): string {
  const c = k.colors;
  return `@import "tailwindcss";

/* ${k.name} */
@theme {
  --font-display: "${k.fonts.display.family}", serif;
  --font-sans: "${k.fonts.body.family}", system-ui, sans-serif;${k.fonts.mono ? `\n  --font-mono: "${k.fonts.mono}", ui-monospace, monospace;` : ''}
${Object.entries(c)
  .map(([n, v]) => `  --color-${n.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}: ${v};`)
  .join('\n')}
  --radius-sm: ${k.radius.sm}px;
  --radius-md: ${k.radius.md}px;
  --radius-lg: ${k.radius.lg}px;
  --radius-button: ${k.radius.button}px;
  --shadow-card: ${k.shadow};
}`;
}
