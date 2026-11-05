// The font browser's catalogue: Google Fonts the board can load on demand (one stylesheet per family, with its
// variable axes), plus the system fonts every Mac has. Axis ranges come from Google Fonts' own metadata.

export interface FontAxis {
  tag: string;
  min: number;
  max: number;
  def: number;
}
export interface FontEntry {
  family: string;
  cat: 'sans' | 'serif' | 'mono' | 'display' | 'hand' | 'system';
  weights: number[];
  italic: boolean;
  /** variable axes other than weight */
  axes: FontAxis[];
  /** the Google Fonts css2 family query; absent = a local system font */
  q?: string;
  /** variable weight (a wght axis) */
  variable?: boolean;
}

const G: FontEntry[] = [
  { family: 'Inter', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'opsz', min: 14, max: 32, def: 14 }], q: 'Inter:opsz,wght@14..32,100..900' },
  { family: 'Roboto', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'wdth', min: 75, max: 100, def: 100 }], q: 'Roboto:wdth,wght@75..100,100..900' },
  { family: 'Roboto Flex', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000], italic: false, axes: [{ tag: 'GRAD', min: -200, max: 150, def: 0 }, { tag: 'XOPQ', min: 27, max: 175, def: 96 }, { tag: 'XTRA', min: 323, max: 603, def: 468 }, { tag: 'YOPQ', min: 25, max: 135, def: 79 }, { tag: 'YTAS', min: 649, max: 854, def: 750 }, { tag: 'YTDE', min: -305, max: -98, def: -203 }, { tag: 'YTFI', min: 560, max: 788, def: 738 }, { tag: 'YTLC', min: 416, max: 570, def: 514 }, { tag: 'YTUC', min: 528, max: 760, def: 712 }, { tag: 'opsz', min: 8, max: 144, def: 14 }, { tag: 'slnt', min: -10, max: 0, def: 0 }, { tag: 'wdth', min: 25, max: 151, def: 100 }], q: 'Roboto+Flex:opsz,slnt,wdth,wght,GRAD,XOPQ,XTRA,YOPQ,YTAS,YTDE,YTFI,YTLC,YTUC@8..144,-10..0,25..151,100..1000,-200..150,27..175,323..603,25..135,649..854,-305..-98,560..788,416..570,528..760' },
  { family: 'Roboto Mono', cat: 'mono', weights: [100, 200, 300, 400, 500, 600, 700], italic: true, axes: [], q: 'Roboto+Mono:wght@100..700' },
  { family: 'Roboto Serif', cat: 'serif', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'GRAD', min: -50, max: 100, def: 0 }, { tag: 'opsz', min: 8, max: 144, def: 14 }, { tag: 'wdth', min: 50, max: 150, def: 100 }], q: 'Roboto+Serif:opsz,wdth,wght,GRAD@8..144,50..150,100..900,-50..100' },
  { family: 'Open Sans', cat: 'sans', weights: [300, 400, 500, 600, 700, 800], italic: true, axes: [{ tag: 'wdth', min: 75, max: 100, def: 100 }], q: 'Open+Sans:wdth,wght@75..100,300..800' },
  { family: 'DM Sans', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000], italic: true, axes: [{ tag: 'opsz', min: 9, max: 40, def: 14 }], q: 'DM+Sans:opsz,wght@9..40,100..1000' },
  { family: 'Space Grotesk', cat: 'sans', weights: [300, 400, 500, 600, 700], italic: false, axes: [], q: 'Space+Grotesk:wght@300..700' },
  { family: 'JetBrains Mono', cat: 'mono', weights: [100, 200, 300, 400, 500, 600, 700, 800], italic: true, axes: [], q: 'JetBrains+Mono:wght@100..800' },
  { family: 'Poppins', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Poppins:wght@100;200;300;400;500;600;700;800;900' },
  { family: 'Playfair Display', cat: 'serif', weights: [400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Playfair+Display:wght@400..900' },
  { family: 'IBM Plex Sans', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700], italic: true, axes: [{ tag: 'wdth', min: 75, max: 100, def: 100 }], q: 'IBM+Plex+Sans:wdth,wght@75..100,100..700' },
  { family: 'IBM Plex Mono', cat: 'mono', weights: [100, 200, 300, 400, 500, 600, 700], italic: true, axes: [], q: 'IBM+Plex+Mono:wght@100;200;300;400;500;600;700' },
  { family: 'Montserrat', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Montserrat:wght@100..900' },
  { family: 'Lato', cat: 'sans', weights: [100, 300, 400, 700, 900], italic: true, axes: [], q: 'Lato:wght@100;300;400;700;900' },
  { family: 'Noto Sans', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'wdth', min: 62.5, max: 100, def: 100 }], q: 'Noto+Sans:wdth,wght@62.5..100,100..900' },
  { family: 'Source Sans 3', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Source+Sans+3:wght@200..900' },
  { family: 'Work Sans', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Work+Sans:wght@100..900' },
  { family: 'Manrope', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800], italic: false, axes: [], q: 'Manrope:wght@200..800' },
  { family: 'Plus Jakarta Sans', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800], italic: true, axes: [], q: 'Plus+Jakarta+Sans:wght@200..800' },
  { family: 'Nunito', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800, 900, 1000], italic: true, axes: [], q: 'Nunito:wght@200..1000' },
  { family: 'Raleway', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Raleway:wght@100..900' },
  { family: 'Outfit', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: false, axes: [], q: 'Outfit:wght@100..900' },
  { family: 'Sora', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800], italic: false, axes: [], q: 'Sora:wght@100..800' },
  { family: 'Fraunces', cat: 'serif', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'SOFT', min: 0, max: 100, def: 0 }, { tag: 'WONK', min: 0, max: 1, def: 0 }, { tag: 'opsz', min: 9, max: 144, def: 14 }], q: 'Fraunces:opsz,wght,SOFT,WONK@9..144,100..900,0..100,0..1' },
  { family: 'Instrument Sans', cat: 'sans', weights: [400, 500, 600, 700], italic: true, axes: [{ tag: 'wdth', min: 75, max: 100, def: 100 }], q: 'Instrument+Sans:wdth,wght@75..100,400..700' },
  { family: 'Instrument Serif', cat: 'serif', weights: [400], italic: true, axes: [], q: 'Instrument+Serif:wght@400' },
  { family: 'Merriweather', cat: 'serif', weights: [300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'opsz', min: 18, max: 144, def: 18 }, { tag: 'wdth', min: 87, max: 112, def: 100 }], q: 'Merriweather:opsz,wdth,wght@18..144,87..112,300..900' },
  { family: 'Lora', cat: 'serif', weights: [400, 500, 600, 700], italic: true, axes: [], q: 'Lora:wght@400..700' },
  { family: 'EB Garamond', cat: 'serif', weights: [400, 500, 600, 700, 800], italic: true, axes: [], q: 'EB+Garamond:wght@400..800' },
  { family: 'Space Mono', cat: 'mono', weights: [400, 700], italic: true, axes: [], q: 'Space+Mono:wght@400;700' },
  { family: 'Fira Code', cat: 'mono', weights: [300, 400, 500, 600, 700], italic: false, axes: [], q: 'Fira+Code:wght@300..700' },
  { family: 'Archivo', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'wdth', min: 62, max: 125, def: 100 }], q: 'Archivo:wdth,wght@62..125,100..900' },
  { family: 'Bricolage Grotesque', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800], italic: false, axes: [{ tag: 'opsz', min: 12, max: 96, def: 14 }, { tag: 'wdth', min: 75, max: 100, def: 100 }], q: 'Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800' },
  { family: 'Recursive', cat: 'sans', weights: [300, 400, 500, 600, 700, 800, 900, 1000], italic: false, axes: [{ tag: 'CASL', min: 0, max: 1, def: 0 }, { tag: 'CRSV', min: 0, max: 1, def: 0.5 }, { tag: 'MONO', min: 0, max: 1, def: 0 }, { tag: 'slnt', min: -15, max: 0, def: 0 }], q: 'Recursive:slnt,wght,CASL,CRSV,MONO@-15..0,300..1000,0..1,0..1,0..1' },
  { family: 'Anybody', cat: 'display', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'wdth', min: 50, max: 150, def: 100 }], q: 'Anybody:wdth,wght@50..150,100..900' },
  { family: 'Geist', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Geist:wght@100..900' },
  { family: 'Geist Mono', cat: 'mono', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Geist+Mono:wght@100..900' },
  { family: 'Oswald', cat: 'sans', weights: [200, 300, 400, 500, 600, 700], italic: false, axes: [], q: 'Oswald:wght@200..700' },
  { family: 'Bebas Neue', cat: 'sans', weights: [400], italic: false, axes: [], q: 'Bebas+Neue:wght@400' },
  { family: 'Mulish', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800, 900, 1000], italic: true, axes: [], q: 'Mulish:wght@200..1000' },
  { family: 'Rubik', cat: 'sans', weights: [300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Rubik:wght@300..900' },
  { family: 'Figtree', cat: 'sans', weights: [300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Figtree:wght@300..900' },
  { family: 'Onest', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: false, axes: [], q: 'Onest:wght@100..900' },
  { family: 'Inria Serif', cat: 'serif', weights: [300, 400, 700], italic: true, axes: [], q: 'Inria+Serif:wght@300;400;700' },
  { family: 'Intel One Mono', cat: 'mono', weights: [300, 400, 500, 600, 700], italic: true, axes: [], q: 'Intel+One+Mono:wght@300..700' },
  { family: 'Istok Web', cat: 'sans', weights: [400, 700], italic: true, axes: [], q: 'Istok+Web:wght@400;700' },
  { family: 'Italiana', cat: 'sans', weights: [400], italic: false, axes: [], q: 'Italiana:wght@400' },
  { family: 'Libre Baskerville', cat: 'serif', weights: [400, 500, 600, 700], italic: true, axes: [], q: 'Libre+Baskerville:wght@400..700' },
  { family: 'Crimson Pro', cat: 'serif', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Crimson+Pro:wght@200..900' },
  { family: 'Noto Serif', cat: 'serif', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'wdth', min: 62.5, max: 100, def: 100 }], q: 'Noto+Serif:wdth,wght@62.5..100,100..900' },
  { family: 'Source Serif 4', cat: 'serif', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'opsz', min: 8, max: 60, def: 14 }], q: 'Source+Serif+4:opsz,wght@8..60,200..900' },
  { family: 'Literata', cat: 'serif', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [{ tag: 'opsz', min: 7, max: 72, def: 14 }], q: 'Literata:opsz,wght@7..72,200..900' },
  { family: 'Newsreader', cat: 'serif', weights: [200, 300, 400, 500, 600, 700, 800], italic: true, axes: [{ tag: 'opsz', min: 6, max: 72, def: 16 }], q: 'Newsreader:opsz,wght@6..72,200..800' },
  { family: 'Hanken Grotesk', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Hanken+Grotesk:wght@100..900' },
  { family: 'Schibsted Grotesk', cat: 'sans', weights: [400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Schibsted+Grotesk:wght@400..900' },
  { family: 'Familjen Grotesk', cat: 'sans', weights: [400, 500, 600, 700], italic: true, axes: [], q: 'Familjen+Grotesk:wght@400..700' },
  { family: 'Barlow', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Barlow:wght@100;200;300;400;500;600;700;800;900' },
  { family: 'Karla', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800], italic: true, axes: [], q: 'Karla:wght@200..800' },
  { family: 'Urbanist', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Urbanist:wght@100..900' },
  { family: 'Red Hat Display', cat: 'sans', weights: [300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Red+Hat+Display:wght@300..900' },
  { family: 'Lexend', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: false, axes: [], q: 'Lexend:wght@100..900' },
  { family: 'Epilogue', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Epilogue:wght@100..900' },
  { family: 'Syne', cat: 'sans', weights: [400, 500, 600, 700, 800], italic: false, axes: [], q: 'Syne:wght@400..800' },
  { family: 'Unbounded', cat: 'sans', weights: [200, 300, 400, 500, 600, 700, 800, 900], italic: false, axes: [], q: 'Unbounded:wght@200..900' },
  { family: 'Caveat', cat: 'hand', weights: [400, 500, 600, 700], italic: false, axes: [], q: 'Caveat:wght@400..700' },
  { family: 'Pacifico', cat: 'hand', weights: [400], italic: false, axes: [], q: 'Pacifico:wght@400' },
  { family: 'Dancing Script', cat: 'hand', weights: [400, 500, 600, 700], italic: false, axes: [], q: 'Dancing+Script:wght@400..700' },
  { family: 'Permanent Marker', cat: 'hand', weights: [400], italic: false, axes: [], q: 'Permanent+Marker:wght@400' },
  { family: 'Anton', cat: 'sans', weights: [400], italic: false, axes: [], q: 'Anton:wght@400' },
  { family: 'Archivo Black', cat: 'sans', weights: [400], italic: false, axes: [], q: 'Archivo+Black:wght@400' },
  { family: 'Abril Fatface', cat: 'display', weights: [400], italic: false, axes: [], q: 'Abril+Fatface:wght@400' },
  { family: 'Cormorant Garamond', cat: 'serif', weights: [300, 400, 500, 600, 700], italic: true, axes: [], q: 'Cormorant+Garamond:wght@300..700' },
  { family: 'Spectral', cat: 'serif', weights: [200, 300, 400, 500, 600, 700, 800], italic: true, axes: [], q: 'Spectral:wght@200;300;400;500;600;700;800' },
  { family: 'Atkinson Hyperlegible', cat: 'sans', weights: [400, 700], italic: true, axes: [], q: 'Atkinson+Hyperlegible:wght@400;700' },
  { family: 'Public Sans', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Public+Sans:wght@100..900' },
  { family: 'Albert Sans', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Albert+Sans:wght@100..900' },
  { family: 'Be Vietnam Pro', cat: 'sans', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], italic: true, axes: [], q: 'Be+Vietnam+Pro:wght@100;200;300;400;500;600;700;800;900' },];

const SYSTEM: FontEntry[] = ['Helvetica', 'Arial', 'Georgia', 'Times New Roman', 'system-ui'].map((family) => ({ family, cat: 'system', weights: [400, 700], italic: true, axes: [] }));

export const FONT_CATALOG: FontEntry[] = [...G.map((f) => ({ ...f, variable: !!f.q && /[:,]wght[,@]/.test(f.q) && f.q.includes('..') })), ...SYSTEM].sort((a, b) => a.family.localeCompare(b.family));

export const fontEntry = (family: string | undefined) => FONT_CATALOG.find((f) => f.family === family);

/** Figma's axis names for the variable-font panel */
export const AXIS_NAME: Record<string, string> = {
  wght: 'Weight',
  wdth: 'Width',
  opsz: 'Optical size',
  slnt: 'Slant',
  ital: 'Italic',
  GRAD: 'Grade',
  XOPQ: 'Thick stroke',
  XTRA: 'Counter width',
  YOPQ: 'Thin stroke',
  YTAS: 'Ascender height',
  YTDE: 'Descender depth',
  YTFI: 'Figure height',
  YTLC: 'Lowercase height',
  YTUC: 'Uppercase height',
  SOFT: 'Softness',
  WONK: 'Wonky',
  CASL: 'Casual',
  CRSV: 'Cursive',
  MONO: 'Monospace',
};

/** Load a family's stylesheet once (all its weights and axes), so the canvas and the browser preview render it. */
export function loadFont(family: string) {
  const f = fontEntry(family);
  if (!f?.q || typeof document === 'undefined') return;
  const id = `board-gfont-${family.replace(/\W+/g, '-')}`;
  if (document.getElementById(id)) return;
  const l = document.createElement('link');
  l.id = id;
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?family=${f.q}&display=swap`;
  l.onload = () => window.dispatchEvent(new Event('board:fonts-changed'));
  document.head.appendChild(l);
}

const RECENT_KEY = 'board-recent-fonts';
export function recentFonts(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
  } catch {
    return [];
  }
}
export function pushRecentFont(family: string) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([family, ...recentFonts().filter((f) => f !== family)].slice(0, 6)));
  } catch {
    /* private mode */
  }
}
