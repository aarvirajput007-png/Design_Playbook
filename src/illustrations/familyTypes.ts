/**
 * Illustration families: sets that share one style, made by the Studio team from the owner's
 * references and a purpose ("12 empty states for a finance app"). Maya briefs, Noor writes the
 * family's style sheet from the references (their feel, never their drawings), Jules draws each
 * piece as editable SVG, Arthur and Noor critique, and Noor decides which family a piece joins.
 * The owner can move a piece between families. Stored in data/illustration-families.json, files
 * in data/illustration-families/. See docs/studio-engine.md → Illustration requests.
 */
export interface StyleSheet {
  /** what the family should feel like, in a sentence or two */
  intent: string;
  /** the traits that make it recognisable: proportions, shapes, line, expressions */
  traits: string[];
  /** the only colours it uses, each with a role */
  palette: { hex: string; role: string }[];
  /** how a piece is built: shapes, outline or not, corner style, layering, path budget */
  construction: string;
  light: string;
  texture: string;
  /** how a piece carries meaning: what it must show for the screen it sits on */
  meaning: string;
  /** what never appears */
  never: string[];
}

export interface IllusFamily {
  id: string;
  name: string;
  /** the product it was made for: "Finance app", "News & TV app" */
  for: string;
  sheet: StyleSheet;
  /** reference image files it learned the feel from */
  refs: string[];
  by: string;
  createdAt: string;
  updatedAt: string;
}

export interface IllusItem {
  id: string;
  family: string;
  name: string;
  /** what it shows and where it's used: "Empty watchlist: a pair of binoculars over a flat chart" */
  meaning: string;
  /** an SVG under data/illustration-families/ */
  file: string;
  w: number;
  h: number;
  /** Noor's score out of 10 when it passed */
  score?: number;
  by: string;
  /** set when the owner moved it to another family */
  movedBy?: string;
  request?: string;
  createdAt: string;
}

export interface IllusRequest {
  id: string;
  /** the owner's instruction: what to make, for which screens */
  brief: string;
  for: string;
  count: number;
  refs: string[];
  at: string;
  status: 'queued' | 'working' | 'done';
  /** the family the work went into */
  family?: string;
  /** what the team says when it's done (or why it stopped) */
  note?: string;
}

export interface IllusFamilies {
  families: IllusFamily[];
  items: IllusItem[];
  requests: IllusRequest[];
}

export const familyFile = (name: string) => `/api/illustration-families/file/${encodeURIComponent(name)}`;
