/** Board: a small Figma-style design editor. One board = one JSON file under data/boards/. */

export type NodeType =
  | 'FRAME'
  | 'SECTION'
  | 'GROUP'
  | 'COMPONENT'
  | 'COMPONENT_SET'
  | 'INSTANCE'
  | 'RECTANGLE'
  | 'ELLIPSE'
  | 'POLYGON'
  | 'STAR'
  | 'LINE'
  | 'ARROW'
  | 'VECTOR'
  | 'TEXT'
  | 'IMAGE';

export type Sizing = 'FIXED' | 'HUG' | 'FILL';
export type Align = 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN';

export interface Paint {
  id: string;
  type: 'SOLID' | 'IMAGE' | 'LINEAR';
  color: string; // #rrggbb
  opacity: number; // 0..1
  visible: boolean;
  /** bound colour variable */
  var?: string;
  /** IMAGE fills: url; LINEAR: second colour */
  src?: string;
  to?: string;
  fit?: 'FILL' | 'FIT';
}

export interface Effect {
  id: string;
  /** bound colour variable for the shadow colour */
  colorVar?: string;
  type: 'DROP_SHADOW' | 'INNER_SHADOW' | 'LAYER_BLUR' | 'BACKGROUND_BLUR';
  visible: boolean;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
}

export interface BNode {
  id: string;
  type: NodeType;
  name: string;
  parent: string; // node id or page id
  children: string[];
  x: number; // relative to parent
  y: number;
  w: number;
  h: number;
  rotation: number;
  flipX?: boolean;
  flipY?: boolean;
  visible: boolean;
  locked: boolean;
  opacity: number;
  fills: Paint[];
  strokes: Paint[];
  strokeWeight: number;
  strokeAlign: 'INSIDE' | 'CENTER' | 'OUTSIDE';
  radius: number;
  radii?: [number, number, number, number]; // tl tr br bl when mixed
  effects: Effect[];
  clip: boolean;
  /* auto layout (frames, components, instances) */
  layout: 'NONE' | 'H' | 'V' | 'GRID';
  gridCols?: number;
  gridRows?: number;
  rowGap?: number;
  /** layout guides drawn over a frame (columns, rows, square grid) */
  guides?: LayoutGuide[];
  lockRatio?: boolean;
  /* design system bindings */
  textStyle?: string;
  effectStyle?: string;
  /** properties bound to variables: property → variable id */
  vars?: Partial<Record<import('./vars').BindKey, string>>;
  /** variable modes set on this layer, per collection (absent = Auto: follow the parent) */
  modes?: Record<string, string>;
  /** prototype: on click, switch a variable mode on the frame being presented */
  linkMode?: { collection: string; mode: string };
  blend?: string; // CSS mix-blend-mode
  gap: number;
  pad: [number, number, number, number]; // t r b l
  mainAlign: Align;
  /** BASELINE: rows align their children's first text baseline (Figma's "Text baseline") */
  crossAlign: Exclude<Align, 'SPACE_BETWEEN'> | 'BASELINE';
  wrap?: boolean;
  /* sizing inside an auto-layout parent / hugging own content */
  sizeH: Sizing;
  sizeV: Sizing;
  absolute?: boolean; // ignore auto layout of the parent
  /* text */
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  /** one line, cut with an ellipsis when it doesn't fit (Figma: Truncate text) */
  truncate?: boolean;
  lineHeight?: number | null; // px, null = auto
  letterSpacing?: number; // percent
  textAlign?: 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFY';
  textAlignV?: 'TOP' | 'CENTER' | 'BOTTOM';
  textCase?: 'NONE' | 'UPPER' | 'LOWER' | 'TITLE';
  /* shapes */
  points?: number; // polygon / star
  innerRadius?: number; // star 0..1
  /** VECTOR from the Playbook: raw SVG markup (icons, component artwork); currentColor follows the fill */
  svg?: string;
  path?: string; // VECTOR: path d in a 0..w, 0..h box at creation; scaled by viewBox
  viewBox?: [number, number];
  /* components */
  componentId?: string; // INSTANCE → its main COMPONENT
  mainRef?: string; // node inside an instance → the node it mirrors in the main component
  overrides?: string[]; // props set on an instance child that survive a sync
  description?: string;
  /* prototype (light) */
  link?: string; // target frame id for a click
}

export interface LayoutGuide {
  id: string;
  type: 'COLUMNS' | 'ROWS' | 'GRID';
  visible: boolean;
  count: number;
  gutter: number;
  margin: number;
  size: number; // GRID cell size
  color: string;
  opacity: number;
}

export interface BComment {
  id: string;
  page: string;
  x: number;
  y: number;
  text: string;
  author: string;
  at: string;
  resolved?: boolean;
  replies?: { text: string; author: string; at: string }[];
  /** pinned to this layer: drawn at its position + (nx, ny), so it moves with the layer */
  node?: string;
  nx?: number;
  ny?: number;
}

export interface BPage {
  id: string;
  name: string;
  children: string[];
  bg: string;
  /** variable modes for the whole page, per collection */
  modes?: Record<string, string>;
  /** ruler guides dragged out of the rulers: a vertical line at x, or a horizontal line at y */
  guides?: { id: string; axis: 'x' | 'y'; v: number }[];
}

export interface BoardDoc {
  id: string;
  name: string;
  pages: BPage[];
  nodes: Record<string, BNode>;
  updatedAt?: string;
  createdAt?: string;
  /** page-local colour styles shown in the Design panel */
  colorStyles?: { id: string; name: string; color: string }[];
  comments?: BComment[];
  /** spacing grid: snapping and the Check tab measure against this */
  grid?: { base: 4 | 8; snap: boolean };
  /** local text and effect styles */
  system?: import('./system').DesignSystem;
  /** variable collections, modes and variables */
  variables?: import('./vars').VarStore;
}

export type Tool =
  | 'MOVE'
  | 'SCALE'
  | 'HAND'
  | 'FRAME'
  | 'SECTION'
  | 'RECTANGLE'
  | 'ELLIPSE'
  | 'LINE'
  | 'ARROW'
  | 'POLYGON'
  | 'STAR'
  | 'PEN'
  | 'PENCIL'
  | 'TEXT'
  | 'IMAGE'
  | 'SLICE'
  | 'COMMENT'
  | 'EYEDROPPER';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const CONTAINERS: NodeType[] = ['FRAME', 'SECTION', 'GROUP', 'COMPONENT', 'COMPONENT_SET', 'INSTANCE'];
export const FRAMEISH: NodeType[] = ['FRAME', 'COMPONENT', 'INSTANCE', 'COMPONENT_SET'];
export const isContainer = (n: BNode) => CONTAINERS.includes(n.type);
export const isFrameish = (n: BNode) => FRAMEISH.includes(n.type);
