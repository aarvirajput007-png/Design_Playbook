export type Platform = 'web' | 'ios' | 'android';

/** Mobbin's four UI element groups, plus AI-native patterns. */
export type Category = 'ai' | 'controls' | 'views' | 'overlays' | 'imagery' | 'icons' | 'kits';

export type SpecValue = string | number | boolean;

/** Flat design tokens for one variation. Numbers are px, strings starting with `#` are colours. */
export type ComponentSpec = Record<string, SpecValue>;

export interface Variation {
  id: string;
  platform: Platform;
  label: string;
  notes?: string;
  spec: ComponentSpec;
  /** Key into the renderer registry (src/renderers). */
  render: string;
  /** Hand-written code overrides; when absent, code is generated from the spec. */
  code?: { react?: string; swiftui?: string; compose?: string };
}

/** A real-world example of a pattern ("Seen in"): verified automatically or added by hand. */
export interface PatternRef {
  brand: string;
  /** which variations it applies to; 'all' shows on every platform */
  platform: Platform | 'all';
  title: string;
  url: string;
  /** screenshot served from /refs/… */
  image?: string;
  /** guideline = official design-system docs, product = a live product page, user = added by hand */
  source: 'guideline' | 'product' | 'user';
  /** date the link was last verified or added, YYYY-MM-DD */
  checked: string;
  /** pin to a single variation instead of every variation on the platform */
  variationId?: string;
}

export interface LibraryItem {
  id: string;
  name: string;
  category: Category;
  description?: string;
  useCases: string[];
  /** Ordered per platform; the first variation for a platform is the "Best" one. */
  variations: Variation[];
  /** Industry hubs this item belongs to (e.g. 'news-media', 'travel', 'ai-tools'). */
  industries?: string[];
}

export interface IconEntry {
  /** Lucide component name, e.g. "UserPlus". */
  name: string;
  /** Closest SF Symbol, used for SwiftUI code. */
  sf?: string;
  /** Closest Material Symbol (Icons.Outlined.*), used for Compose code. */
  material?: string;
  useCases: string[];
  /** Lucide file name, e.g. "arrow-down-0-1" (SVG at lucide.dev/icons/<slug>). */
  slug?: string;
  /** Hand-picked app essentials with checked native equivalents. */
  essential?: boolean;
  /** Lucide search keywords. */
  tags?: string[];
  /** Icon type, e.g. "Media" or "Arrows & navigation" (see scripts/build-icon-catalog.ts). */
  group?: string;
}

export interface UxLaw {
  id: string;
  name: string;
  group: 'Heuristics' | 'Gestalt' | 'Cognitive bias' | 'Principles';
  definition: string;
  takeaways: string[];
  /** Library item ids that apply the law. */
  relatedItems: string[];
}

export interface Feed {
  id: string;
  name: string;
  url: string;
  site: string;
}

export interface DiscoverEntry {
  id: string;
  title: string;
  link: string;
  source: string;
  date?: string;
  summary?: string;
  image?: string;
  tags: string[];
  manual?: boolean;
}

export interface DiscoverResponse {
  entries: DiscoverEntry[];
  fetchedAt: string;
  errors: { source: string; message: string }[];
}

/** A user folder in the Illustrations library ("Tech", "Creative"…). */
export interface AssetFolder {
  id: string;
  name: string;
  createdAt: string;
}

/** An uploaded illustration, image or reel. `file` lives in data/assets/. */
export interface Asset {
  id: string;
  name: string;
  /** null = Unsorted */
  folderId: string | null;
  file: string;
  type: string;
  size: number;
  createdAt: string;
}

export interface AssetLibrary {
  folders: AssetFolder[];
  items: Asset[];
}

/** The reasoning behind a component: what makes it a reference, not just a picture. Stored in data/logic.json by item id. */
export interface PatternLogic {
  /** One or two sentences: what the pattern is for and the single most important rule. */
  summary: string;
  /** Named parts, in visual order. */
  anatomy: { part: string; spec: string }[];
  /** Platform measurements, e.g. { property: 'Height', web: '40px', ios: '50pt', android: '40dp' }. */
  sizes: { property: string; web: string; ios: string; android: string }[];
  /** How the component behaves in each state; include empty, loading and error where they apply. */
  states: { state: string; guidance: string }[];
  whenToUse: string[];
  whenNotTo: string[];
  /** How the big systems do it. */
  platforms: { apple: string; google: string; shopify: string };
  accessibility: string[];
  /** Ready-to-use UX copy for this pattern. */
  copy: { context: 'empty' | 'error' | 'cta' | 'success' | 'helper' | 'confirm' | 'label'; text: string; note?: string }[];
  /** Motion preset id from the Motion page (e.g. 'standard', 'emphasized-enter', 'spring-snappy'). */
  motion: { preset: string; use: string }[];
  /** Replacement notes for variations whose note lacks concrete values, keyed by variation id. */
  notes?: Record<string, string>;
}

/** A brand mark in the logo set: a file of your own (Commons import or upload) or a Simple Icons slug. */
export interface LogoEntry {
  id: string;
  name: string;
  /** other names designers search by, e.g. "jio" for Reliance Jio */
  aliases: string[];
  /** file name under data/logos/ */
  file?: string;
  /** Simple Icons slug when the entry points at that set instead of a file */
  slug?: string;
  source: 'commons' | 'upload' | 'simple-icons';
  credit?: { title?: string; url?: string; license?: string; author?: string };
  addedAt: string;
}
export interface LogoLibrary {
  yours: LogoEntry[];
  simple: { slug: string; title: string; hex: string }[];
}
