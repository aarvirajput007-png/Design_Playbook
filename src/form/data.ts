import motionJson from './motion.json';
import homepagesJson from './homepages.json';

/**
 * The Form collections handed over on 4 Nov 2026: 180 working motion pieces and 120 homepages.
 * scripts/form-library/extract.py writes these indexes and the files under public/form-library.
 */
export type Collection = 'objects' | 'applied' | 'studies' | 'lab' | 'fundamentals';

export interface MotionItem {
  id: string;
  collection: Collection;
  name: string;
  /** Normalised: Buttons, Cards, Ranges, Switches, Feedback, Commerce, … */
  kind: string;
  title?: string;
  material?: string;
  hint?: string;
  why?: string;
  use?: string;
  avoid?: string;
  before?: string;
  action?: string;
  after?: string;
  trigger?: string;
  duration?: string;
  mode?: string;
  palette?: string[];
  bg?: string;
  accent?: string;
  states?: string[];
  properties?: [string, string, string][];
  /** The Figma recipe (Lab and Fundamentals). */
  figma?: string;
  poster: string;
  ratio: number;
  new?: boolean;
  lottie?: string;
  exports: ('html' | 'svg' | 'lottie')[];
}

export const COLLECTIONS: { id: Collection; name: string; blurb: string }[] = [
  { id: 'objects', name: 'Motion objects', blurb: 'Tactile controls made to be touched: buttons, cards, ranges, switches and feedback. The original ten and thirty additions.' },
  { id: 'applied', name: 'Applied flows', blurb: 'Complete product flows. Each one runs ready → action → request → a result that stays on the page.' },
  { id: 'studies', name: 'Graphic studies', blurb: 'Graphic and identity mechanisms, kept apart from the product flows.' },
  { id: 'lab', name: 'Interaction Lab', blurb: 'Six expressive buttons and six spatial cards, with working code and Figma state exports.' },
  { id: 'fundamentals', name: 'Fundamentals', blurb: 'The earliest micro-interaction studies: small motion, clear meaning.' },
];
export const collectionName = (id: Collection) => COLLECTIONS.find((c) => c.id === id)?.name ?? id;

const KIND: Record<string, string> = { Button: 'Buttons', Card: 'Cards', Range: 'Ranges', Switch: 'Switches' };
export const MOTION: MotionItem[] = (motionJson as unknown as MotionItem[]).map((m) => ({ ...m, kind: KIND[m.kind] ?? m.kind }));

export const motionDoc = (id: string) => `/form-library/items/motion/${id}.html`;
export const homepageDoc = (id: string) => `/form-library/items/homepages/${id}.html`;

export interface HomepageStyle {
  id: string;
  name: string;
  line: string;
  palette: string[];
  fonts: string;
  traits: string[];
  logic: string;
  best: string;
  risk: string;
}
export interface Homepage {
  id: string;
  edition: 'studio' | 'foundations';
  brand: string;
  style: string;
  industry: string;
  title: string;
  headline: string;
  palette: string[];
  fonts: string;
  logic: string;
  traits: string[];
  composition?: string | null;
  risk: string;
  reference?: { label: string; url: string; lesson: string } | null;
  poster: string;
  number?: number | null;
}

const H = homepagesJson as unknown as {
  styles: HomepageStyle[];
  industries: { id: string; label: string; short?: string | null; brand?: string | null }[];
  credits: { key: string; source: string; name: string }[];
  concepts: Homepage[];
};
export const HOMEPAGES = H.concepts;
export const HOMEPAGE_STYLES = H.styles;
export const INDUSTRIES = H.industries;
export const PHOTO_CREDITS = H.credits;
export const styleOf = (c: Homepage) => HOMEPAGE_STYLES.find((s) => s.id === c.style);
export const industryOf = (c: Homepage) => INDUSTRIES.find((i) => i.id === c.industry);
