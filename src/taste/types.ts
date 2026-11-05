/**
 * Taste: the visual language read from references (images, pins, videos), not the references
 * themselves. A profile is measured by code (palette, colour coverage, light/dark, busyness) and read
 * by a designer's eye (mood, type voice, assets, the wow move). Once confirmed it becomes a Styles kit,
 * so every screen, button, font and asset afterwards follows it.
 */
import type { HeroLayout, Kit } from '../styles/kits';

export interface TasteRating {
  looks: number | null;
  works: number | null;
  why: string;
}

export interface TasteRef {
  id: string;
  name: string;
  kind: string;
  pin?: string;
  source?: string | null;
  credit?: string;
  /** paths under data/taste/, e.g. "refs/moolah.mp4" */
  files: string[];
  addedAt: string;
  traits: string[];
  take: string[];
  issues: string[];
  kapilNote?: string;
  /** filled by Kapil only */
  yourRating: TasteRating | null;
}

export interface TasteLibrary {
  about: string;
  references: TasteRef[];
}

/** What code can measure from the pixels: exact, not guessed. */
export interface Measured {
  /** distinct colours by share of the picture, largest first */
  palette: { hex: string; share: number; chroma: number; l: number }[];
  /** 0–1 shares of all sampled pixels */
  neutralShare: number;
  darkShare: number;
  lightShare: number;
  /** mean lightness 0–100 */
  lightness: number;
  /** mean chroma of the coloured (non-neutral) pixels */
  chroma: number;
  /** Hasler–Süsstrunk colourfulness */
  colourfulness: number;
  /** mean edge strength: how much is going on */
  busyness: number;
  /** number of frames (videos) or 1 (images) */
  frames: number;
}

export const AXES = [
  { id: 'dimensional', lo: 'Flat', hi: 'Dimensional' },
  { id: 'energy', lo: 'Calm', hi: 'Energetic' },
  { id: 'richness', lo: 'Minimal', hi: 'Rich' },
  { id: 'saturation', lo: 'Muted', hi: 'Saturated' },
  { id: 'playful', lo: 'Serious', hi: 'Playful' },
  { id: 'dark', lo: 'Light', hi: 'Dark' },
] as const;
export type AxisId = (typeof AXES)[number]['id'];

export type ColourStrategy = 'assets' | 'blocks' | 'accents' | 'mono';
export const STRATEGIES: Record<ColourStrategy, string> = {
  assets: 'Colour lives in the assets: a quiet page, loud imagery',
  blocks: 'Colour lives in big blocks: full-bleed backgrounds carry the brand',
  accents: 'Colour lives in accents: neutral page, one colour for one job',
  mono: 'Almost no colour: tone, type and space do the work',
};

/** The designer's reading of the taste (filled by Claude, then edited by Kapil). */
export interface TasteReading {
  /** two or three sentences: what this taste is */
  summary: string;
  mode: 'light' | 'dark';
  character: Record<AxisId, number>;
  colour: { strategy: ColourStrategy; note: string; roles: Kit['colors'] };
  type: { display: Kit['fonts']['display']; body: Kit['fonts']['body']; mono?: string; /** biggest display size ÷ body size */ scale: number; moves: string[] };
  shape: { radius: Kit['radius']; shadow: string; depth: 'flat' | 'soft' | 'layered'; note: string };
  assets: { style: string; /** one exact style description every generated asset must follow */ brief: string; placement: string };
  layout: { spacing: Kit['spacing']; rhythm: string };
  motion: { personality: string; moves: string[] };
  /** the signature, and how much of it each kind of screen gets */
  wow: { move: string; hero: string; list: string; form: string };
  /** fixes for the references' flaws: the taste without the issues */
  guardrails: string[];
  /** where references disagree; Kapil picks */
  conflicts: { topic: string; options: string[]; pick?: string }[];
  /** what was taken from each reference */
  fromRefs: Record<string, string>;
  /** the preview landing page */
  hero: Kit['hero'];
}

export interface TasteProfile {
  id: string;
  name: string;
  refs: string[];
  /** what it is for, if Kapil said: "news app", "kids learning" … */
  category?: string;
  status: 'requested' | 'read';
  measured: Record<string, Measured>;
  reading?: TasteReading;
  createdAt: string;
  updatedAt: string;
}

export const HERO_LAYOUTS: { id: HeroLayout; name: string }[] = [
  { id: 'wordmark', name: 'Giant wordmark' },
  { id: 'split', name: 'Split: copy + visual' },
  { id: 'editorial', name: 'Editorial' },
  { id: 'bento', name: 'Bento grid' },
  { id: 'aurora', name: 'Centred over a glow' },
  { id: 'glowdash', name: 'Product dashboard' },
  { id: 'markets', name: 'Data / markets' },
  { id: 'frontpage', name: 'News front page' },
];

/** A confirmed reading as a Styles kit: the form the Board, Styles and the design engine all use. */
export function tasteToKit(p: TasteProfile): Kit | null {
  const r = p.reading;
  if (!r) return null;
  return {
    id: `taste-${p.id}`,
    name: p.name,
    mood: r.summary,
    industry: p.category ?? 'Taste',
    mode: r.mode,
    tags: [STRATEGIES[r.colour.strategy].split(':')[0], ...r.type.moves.slice(0, 2)],
    fonts: { display: r.type.display, body: r.type.body, mono: r.type.mono },
    colors: r.colour.roles,
    radius: r.shape.radius,
    shadow: r.shape.depth === 'flat' ? 'none' : r.shape.shadow,
    spacing: r.layout.spacing,
    hero: r.hero,
  };
}

/** Google Fonts stylesheet for a profile's families. */
export function tasteFontsUrl(r: TasteReading): string {
  const fams = new Map<string, Set<number>>();
  const add = (f: string | undefined, w: number) => {
    if (!f || /system-ui|Helvetica|Arial|Georgia|Times/.test(f)) return;
    const s = fams.get(f) ?? new Set<number>([400, 600, 700]);
    s.add(Math.round(w / 100) * 100);
    fams.set(f, s);
  };
  add(r.type.display.family, r.type.display.weight);
  add(r.type.body.family, r.type.body.weight);
  add(r.type.mono, 400);
  const q = [...fams].map(([f, ws]) => `family=${f.replace(/ /g, '+')}:${r.type.display.italic && f === r.type.display.family ? 'ital,wght@' + [...ws].sort((a, b) => a - b).map((w) => `0,${w};1,${w}`).join(';') : 'wght@' + [...ws].sort((a, b) => a - b).join(';')}`);
  return `https://fonts.googleapis.com/css2?${q.join('&')}&display=swap`;
}

/** First guesses for the sliders, straight from the measurements (the reading may override them). */
export function measuredCharacter(ms: Measured[]): Partial<Record<AxisId, number>> {
  if (!ms.length) return {};
  const avg = (f: (m: Measured) => number) => ms.reduce((s, m) => s + f(m), 0) / ms.length;
  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
  return {
    saturation: clamp(avg((m) => m.chroma) * 1.6),
    dark: clamp(avg((m) => m.darkShare * 100 + (60 - m.lightness) * 0.6)),
    richness: clamp(avg((m) => m.busyness * 6 + (1 - m.neutralShare) * 35)),
  };
}
