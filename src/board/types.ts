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
  | 'IMAGE'
  /** Figma's slice: an invisible export region */
  | 'SLICE';

export type Sizing = 'FIXED' | 'HUG' | 'FILL';
export type Align = 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN';

/** Figma's UPDATE_MEDIA_RUNTIME actions (plugin API names): play state, sound, and the playhead. */
export type MediaAction = 'PLAY' | 'PAUSE' | 'TOGGLE_PLAY_PAUSE' | 'MUTE' | 'UNMUTE' | 'TOGGLE_MUTE_UNMUTE' | 'SKIP_TO' | 'SKIP_FORWARD' | 'SKIP_BACKWARD';

export interface Paint {
  id: string;
  type: 'SOLID' | 'IMAGE' | 'LINEAR' | 'PATTERN' | 'VIDEO';
  color: string; // #rrggbb
  opacity: number; // 0..1
  visible: boolean;
  /** bound colour variable */
  var?: string;
  /** IMAGE fills: url; LINEAR: second colour */
  src?: string;
  to?: string;
  /** IMAGE: Figma's scale modes (CROP is Figma's STRETCH with an image transform) */
  fit?: 'FILL' | 'FIT' | 'CROP' | 'TILE';
  /** Figma's per-paint blend mode, as a CSS blend name ('normal' or absent = normal; 'plus-darker' / 'plus-lighter' for Plus darker / lighter) */
  blend?: string;
  /** IMAGE: the image turned in 90° steps, independent of the layer (Figma's Rotate 90°) */
  rotation?: number;
  /** IMAGE TILE: size against the image's own pixels (1 = 100%); PATTERN: tile size against the source (1 = 100%) */
  scale?: number;
  /** IMAGE CROP: where the whole image sits, as fractions of the layer box (x, y may be negative, w, h ≥ the visible part) */
  crop?: { x: number; y: number; w: number; h: number };
  /** IMAGE: the image's own pixel size, kept when it is chosen (tile and crop need it) */
  imageSize?: { w: number; h: number };
  /** VIDEO (Figma's video fill; src, fit, rotation, scale, crop, imageSize and adjust as for IMAGE): how it plays in
   *  the prototype. Absent = Figma's defaults, autoplay on, loop on, muted on. `duration` is the file's, in seconds. */
  playback?: { autoplay?: boolean; loop?: boolean; muted?: boolean };
  duration?: number;
  /** IMAGE: Figma's seven adjustments, each -1 … 1 (0 = untouched) */
  adjust?: { exposure?: number; contrast?: number; saturation?: number; temperature?: number; tint?: number; highlights?: number; shadows?: number };
  /** PATTERN (Figma's pattern paint): the layer repeated, how it tiles, its scale, spacing (fractions of a tile) and alignment */
  source?: string;
  tile?: 'RECTANGULAR' | 'HORIZONTAL_HEXAGONAL' | 'VERTICAL_HEXAGONAL';
  spacing?: { x: number; y: number };
  align?: { h: 'START' | 'CENTER' | 'END'; v: 'START' | 'CENTER' | 'END' };
  /** a gradient's three handles as Figma keeps them (gradientHandlePositions), fractions of the box: linear —
   *  start, end, width; radial / angular / diamond — centre, first radius end, second radius end. Absent = derived
   *  from `angle` / `center` / `radius` (older boards). */
  handles?: { x: number; y: number }[];
  /** a gradient (type LINEAR): Figma's kind, its stops, its angle (CSS degrees, 180 = top → bottom), and for the
   *  radial kinds the centre and radii as fractions of the box. Without stops it is `color` → `to`. */
  gradient?: 'LINEAR' | 'RADIAL' | 'ANGULAR' | 'DIAMOND';
  /** a stop may carry a bound colour variable (Figma binds per stop); its colour is kept resolved */
  stops?: { pos: number; color: string; opacity: number; var?: string }[];
  angle?: number;
  center?: { x: number; y: number };
  radius?: { x: number; y: number };
}

/** A gradient's stops, whatever form it was saved in. */
export function stopsOf(p: Paint): { pos: number; color: string; opacity: number }[] {
  return p.stops?.length ? p.stops : [{ pos: 0, color: p.color, opacity: p.opacity }, { pos: 1, color: p.to ?? '#ffffff', opacity: p.opacity }];
}

export interface Effect {
  id: string;
  /** bound colour variable for the shadow colour */
  colorVar?: string;
  type: 'DROP_SHADOW' | 'INNER_SHADOW' | 'LAYER_BLUR' | 'BACKGROUND_BLUR' | 'SMOOTH_SHADOW' | 'NOISE' | 'TEXTURE' | 'GLASS';
  visible: boolean;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  /** SMOOTH_SHADOW ("Beautiful shadow"): light angle in degrees, distance in px, intensity and softness 0–1; drawn as a stack of shadows */
  angle?: number;
  distance?: number;
  intensity?: number;
  softness?: number;
  /** NOISE: grain size in px; GLASS: refraction strength 0–1 (both use `blur` for the blur radius and `opacity` for strength) */
  size?: number;
  /** NOISE: how dense the grain is, 0–1 (Figma's density), independent of the colour's opacity */
  amount?: number;
  /** blurs: Figma's Uniform or Progressive; progressive runs from `startBlur` at `startOffset` to `blur` at `endOffset` (fractions of the box) */
  blurType?: 'NORMAL' | 'PROGRESSIVE';
  startBlur?: number;
  startOffset?: { x: number; y: number };
  endOffset?: { x: number; y: number };
  /** the effect's own blend mode (Figma's droplet in the effect card), CSS name; absent = normal */
  blend?: string;
  /** NOISE: Figma's Mono / Duo / Multi (absent = Mono); Duo's second colour; size Y (absent = size) */
  noiseType?: 'MONO' | 'DUO' | 'MULTI';
  color2?: string;
  opacity2?: number;
  sizeY?: number;
  /** TEXTURE: Figma's texture — grain `size` (and `sizeY`), `blur` as its radius, kept inside the layer's shape or not */
  clipToShape?: boolean;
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
  /** Figma's individual strokes: a weight per side (t r b l); absent = every side uses strokeWeight */
  strokeSides?: [number, number, number, number];
  /** Figma's stroke settings (absent = Basic, solid, no cap, miter join at 28.96°, uniform width) */
  strokeMode?: 'BASIC' | 'DYNAMIC' | 'BRUSH';
  strokeStyle?: 'SOLID' | 'DASHED' | 'CUSTOM';
  /** DASHED: [dash, gap]; CUSTOM: dash, gap, dash, gap… */
  strokeDashes?: number[];
  strokeCap?: 'NONE' | 'ROUND' | 'SQUARE';
  strokeJoin?: 'MITER' | 'BEVEL' | 'ROUND';
  /** Figma's miter angle in degrees (the SVG miter limit is 1 / sin(angle / 2)) */
  strokeMiter?: number;
  /** variable width along the path: one of Figma's six width profiles, optionally flipped */
  strokeProfile?: 'UNIFORM' | 'WEDGE' | 'TAPER' | 'TEARDROP' | 'LENS' | 'ELLIPSE';
  strokeProfileFlip?: boolean;
  /** DYNAMIC: frequency, wiggle and smoothen, each 0–1 */
  strokeDynamic?: { frequency: number; wiggle: number; smoothen: number };
  /** BRUSH: which brush (stretch or scatter family) and which way it runs */
  strokeBrush?: { id: string; reverse?: boolean };
  radius: number;
  radii?: [number, number, number, number]; // tl tr br bl when mixed
  effects: Effect[];
  clip: boolean;
  /* auto layout (frames, components, instances) */
  layout: 'NONE' | 'H' | 'V' | 'GRID';
  gridCols?: number;
  gridRows?: number;
  rowGap?: number;
  /** Figma's grid tracks: a size per column / row — fixed px, a share of what is left (fr), or hug the content */
  gridColSizes?: GridTrack[];
  gridRowSizes?: GridTrack[];
  /** a grid child: how many columns / rows it spans (1 when unset) */
  gridColSpan?: number;
  gridRowSpan?: number;
  /** a grid child: its own alignment inside its cell (unset = the grid's alignment) */
  gridAlignH?: 'MIN' | 'CENTER' | 'MAX';
  gridAlignV?: 'MIN' | 'CENTER' | 'MAX';
  /** a grid child placed in a fixed cell (0-based column / row); unset = auto-flow */
  gridCol?: number;
  gridRow?: number;
  /** a child of a frame without auto layout: how it follows the frame when the frame resizes (Figma's constraints) */
  constraints?: { h: Constraint; v: Constraint };
  /** a child of a scrolling frame in the player: stays put (FIXED) or pins at its place once scrolled to (STICKY) — Figma's scroll behaviour */
  scrollBehavior?: 'FIXED' | 'STICKY';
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
  /** auto layout settings: strokes take up room in the layout (Figma's Inside stroke: Included); unset = Excluded */
  strokesIncluded?: boolean;
  /** auto layout settings: Canvas stacking "First on top" (Figma's itemReverseZIndex) */
  reverseZ?: boolean;
  /** auto layout settings: Layout "Legacy" (kept for Figma round trips; Form lays out one way) */
  layoutLegacy?: boolean;
  /* sizing inside an auto-layout parent / hugging own content */
  sizeH: Sizing;
  sizeV: Sizing;
  absolute?: boolean; // ignore auto layout of the parent
  /** Figma's min / max width and height: hugging stops at the max, filling stops at the min; a hugging text wraps at its max width */
  minW?: number;
  maxW?: number;
  minH?: number;
  maxH?: number;
  /** this child's own cross-axis alignment inside an auto-layout parent (CSS align-self; Figma has only Fill = stretch) */
  alignSelf?: 'MIN' | 'CENTER' | 'MAX';
  /** a hugging child that gives up space when its auto-layout parent runs out, down to its min width (CSS flex-shrink) */
  shrink?: boolean;
  /** TEXT: tabular figures (font-variant-numeric: tabular-nums) */
  tnum?: boolean;
  /** TEXT: a word wider than the box overflows instead of breaking (CSS default); unset = break like Figma */
  keepWords?: boolean;
  /** space this child keeps around itself inside an auto-layout parent (CSS margin: t r b l; Figma has none) */
  margin?: [number, number, number, number];
  /** a free or absolute child that hugs: which edge stays put when its width changes (CSS left:50% / right:) */
  anchorX?: 'CENTER' | 'MAX';
  /** Fill as a fraction of the parent's inner size (CSS percentage width / height), 0–1 */
  pct?: { w?: number; h?: number };
  /** on a baseline row: this child's baseline sits this much higher (CSS vertical-align: 2px) */
  baselineShift?: number;
  /* text */
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  /** variable-font axes other than weight (Figma's variable font controls): tag → value, e.g. { wdth: 75, opsz: 24 } */
  fontAxes?: Record<string, number>;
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
  /** ELLIPSE: Figma's arc (start in degrees clockwise from 3 o'clock, sweep as a fraction of the turn, inner radius ratio); absent = a whole ellipse */
  arc?: { start: number; sweep: number; inner: number };
  /** LINE / ARROW: Figma's start and end points (stroke caps and arrowheads); absent = None (an Arrow ends in a line arrow) */
  startCap?: import('./shapes').Cap;
  endCap?: import('./shapes').Cap;
  /** SECTION: Figma's Dev Mode status */
  devStatus?: 'READY_FOR_DEV' | 'COMPLETED';
  /** VECTOR from the Playbook: raw SVG markup (icons, component artwork); currentColor follows the fill */
  svg?: string;
  path?: string; // VECTOR: path d in a 0..w, 0..h box at creation; scaled by viewBox
  viewBox?: [number, number];
  /** Export settings, as Figma keeps them on the layer */
  exports?: ExportSetting[];
  /** a top-level frame the Studio team made */
  madeBy?: MadeBy;
  /** VECTOR: how overlapping subpaths fill (SVG fill-rule); evenodd cuts holes */
  fillRule?: 'evenodd';
  /** this layer masks the siblings above it (Figma: Use as mask); ALPHA uses its transparency, VECTOR its outline, LUMINANCE its brightness */
  mask?: boolean;
  maskType?: 'ALPHA' | 'VECTOR' | 'LUMINANCE';
  /* components */
  componentId?: string; // INSTANCE → its main COMPONENT
  mainRef?: string; // node inside an instance → the node it mirrors in the main component
  overrides?: string[]; // props set on an instance child that survive a sync
  /** INSTANCE: variant property → variable id (Figma's "Apply variable" on a property) */
  varProps?: Record<string, string>;
  /** component properties (boolean / text / instance swap), defined on a main component or its set */
  props?: ComponentProp[];
  /** a layer inside a main component: which of its fields follow which property */
  propRefs?: { visible?: string; text?: string; swap?: string; slot?: string };
  /** INSTANCE: the values it gives those properties (absent = the property's default) */
  propValues?: Record<string, PropValue>;
  description?: string;
  /* prototype: Figma's reactions (a trigger + actions); `link`/`linkMode` are the old one-click form, still read */
  link?: string; // target frame id for a click (legacy)
  reactions?: Reaction[];
  /** when this frame opens as an overlay (set on the destination frame, as in Figma) */
  overlay?: OverlaySettings;
  /** scrolling in the prototype player (Figma: Overflow) */
  overflow?: 'NONE' | 'HORIZONTAL' | 'VERTICAL' | 'BOTH';
  /** a flow starts at this frame, under this name (Figma: Flow starting point) */
  flow?: string;
  /** the flow's description (Figma: Edit flow description), shown in the player's flow list */
  flowDescription?: string;
}

/** One export setting, as Figma keeps it: a scale or a fixed width / height, the format, and the format's advanced options. */
export interface ExportSetting {
  scale: number;
  format: 'PNG' | 'JPG' | 'SVG' | 'PDF';
  /** a fixed width or height instead of the scale (Figma's 512w / 512h) */
  constraint?: { type: 'WIDTH' | 'HEIGHT'; value: number };
  /** added to the file name; absent = Figma's default (@2x for a 2x export, nothing at 1x) */
  suffix?: string;
  /** Color profile: sRGB (default), Display P3, or the file's own (sRGB) */
  profile?: 'SRGB' | 'DISPLAY_P3' | 'FILE';
  /** JPG / PDF quality */
  quality?: 'LOW' | 'MEDIUM' | 'HIGH';
  /** PNG / JPG / PDF: Detailed (default) or Basic image resampling */
  resampling?: 'DETAILED' | 'BASIC';
  /** PNG / JPG / SVG: leave out layers that overlap this one (default on) */
  ignoreOverlap?: boolean;
  /** SVG: layer names as id attributes */
  includeId?: boolean;
  /** SVG: text as glyph outlines instead of <text> (Figma's "Outline text"; off by default here) */
  outlineText?: boolean;
}

/* ---------- component properties (Figma's boolean / text / instance-swap properties) ---------- */

export type PropValue = boolean | string;
export interface ComponentProp {
  id: string;
  name: string;
  /** SLOT: a frame inside the main whose content each instance fills itself (Figma's slot property) */
  type: 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP' | 'SLOT';
  /** BOOLEAN: shown?; TEXT: the text; INSTANCE_SWAP: a component id; SLOT: unused ('') */
  default: PropValue;
  /** INSTANCE_SWAP / SLOT: Figma's "Preferred instances" (component ids, a set by its first variant) */
  preferred?: string[];
  /** SLOT: "How to use this slot" */
  description?: string;
  /** SLOT: Minimum / Maximum layers (absent = None) */
  min?: number;
  max?: number;
  /** SLOT: Only allow preferred instances */
  preferredOnly?: boolean;
  /** SLOT: By default, display empty slot (instances start empty instead of showing the main's content) */
  defaultEmpty?: boolean;
}

/* ---------- prototype model (mirrors Figma's Reaction / Action / Transition schemas) ---------- */

export type TriggerType = 'NONE' | 'ON_CLICK' | 'ON_DRAG' | 'ON_HOVER' | 'ON_PRESS' | 'MOUSE_ENTER' | 'MOUSE_LEAVE' | 'MOUSE_DOWN' | 'MOUSE_UP' | 'AFTER_TIMEOUT' | 'ON_KEY_DOWN';
export interface Trigger {
  type: TriggerType;
  /** seconds: AFTER_TIMEOUT waits this long after the frame appears */
  timeout?: number;
  /** seconds: MOUSE_ENTER / MOUSE_LEAVE / MOUSE_DOWN / MOUSE_UP fire after this delay */
  delay?: number;
  /** ON_KEY_DOWN: KeyboardEvent.code values; empty = any key */
  keys?: string[];
}

export type Easing = 'EASE_IN' | 'EASE_OUT' | 'EASE_IN_AND_OUT' | 'LINEAR' | 'EASE_IN_BACK' | 'EASE_OUT_BACK' | 'EASE_IN_AND_OUT_BACK' | 'GENTLE' | 'QUICK' | 'BOUNCY' | 'SLOW' | 'CUSTOM_BEZIER' | 'CUSTOM_SPRING';
/** a damped spring (Figma's spring curves): the animation runs until it settles, ignoring duration */
export interface Spring {
  stiffness: number;
  damping: number;
  mass: number;
}
export type TransitionType = 'INSTANT' | 'DISSOLVE' | 'SMART_ANIMATE' | 'MOVE_IN' | 'MOVE_OUT' | 'PUSH' | 'SLIDE_IN' | 'SLIDE_OUT';
export type Direction = 'LEFT' | 'RIGHT' | 'TOP' | 'BOTTOM';
export interface Transition {
  type: TransitionType;
  /** MOVE / PUSH / SLIDE: where the new frame comes from */
  direction?: Direction;
  /** MOVE / PUSH / SLIDE: layers with the same name also smart-animate */
  matchLayers?: boolean;
  /** seconds */
  duration: number;
  easing: Easing;
  bezier?: [number, number, number, number];
  /** CUSTOM_SPRING */
  spring?: Spring;
}

export type Navigation = 'NAVIGATE' | 'OVERLAY' | 'SWAP' | 'SCROLL_TO' | 'CHANGE_TO';
export type PAction =
  | {
      type: 'NODE';
      navigation: Navigation;
      destination: string | null;
      transition?: Transition;
      /** legacy (Figma's old "Preserve scroll position"): the destination opens at the source's scroll offset */
      preserveScroll?: boolean;
      /** Figma's State options on a navigation: put interactive components back to their first variant, scroll back to the top */
      resetComponents?: boolean;
      resetScroll?: boolean;
      /** OVERLAY / SWAP with a Manual position: where this source opens the overlay, relative to the hotspot (Figma's overlayRelativePosition) */
      overlayRelativePosition?: { x: number; y: number };
    }
  /** Figma's Play/Pause animation and Set playhead (UPDATE_MEDIA_RUNTIME): videos and animations inside the target layer */
  | { type: 'MEDIA'; destination: string | null; mediaAction: MediaAction; /** SKIP_TO: seconds */ newTimestamp?: number; /** SKIP_FORWARD / SKIP_BACKWARD: seconds */ amountToSkip?: number }
  | { type: 'BACK'; transition?: Transition }
  | { type: 'CLOSE'; transition?: Transition }
  | { type: 'URL'; url: string }
  | { type: 'SET_VARIABLE'; variable: string; value: import('./vars').VarValue; /** Figma's expression builder: an expression kept as written, variables as {id} (evaluated when it runs) */ expr?: string }
  | { type: 'SET_VARIABLE_MODE'; collection: string; mode: string }
  | {
      type: 'CONDITIONAL';
      variable: string;
      op: '==' | '!=' | '>' | '<' | '>=' | '<=';
      value: import('./vars').VarValue;
      /** a full condition, as Figma's expression builder writes it ({id} <= 1 && {id}); when set it replaces variable/op/value */
      expr?: string;
      then: PAction[];
      else: PAction[];
    };

export interface Reaction {
  id: string;
  trigger: Trigger;
  actions: PAction[];
}

export interface OverlaySettings {
  position: 'CENTER' | 'TOP_LEFT' | 'TOP_CENTER' | 'TOP_RIGHT' | 'BOTTOM_LEFT' | 'BOTTOM_CENTER' | 'BOTTOM_RIGHT' | 'MANUAL';
  x?: number;
  y?: number;
  /** close when the backdrop is clicked */
  closeOutside?: boolean;
  /** dim the screen behind */
  background?: boolean;
  bgColor?: string;
  bgOpacity?: number;
}

/** A flow: a named starting point for the player (Figma: Flow starting point) */
export interface Flow {
  id: string;
  name: string;
  start: string;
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
  /** COLUMNS / ROWS: Figma's Type — Left/Top (MIN), Right/Bottom (MAX), Center, Stretch (default). With Stretch
   *  `margin` is the margin on both sides; with MIN / MAX it is the offset from that edge; Center has none. */
  align?: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH';
  /** fixed column width / row height when not stretched */
  width?: number;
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

/** Work the Studio team made: who (specialist ids, lead first) and when. Shown as their faces beside the page or frame. */
export interface MadeBy {
  team: string[];
  at: string;
  /** what it was, e.g. "v3 · art-directed" */
  what?: string;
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
  /** prototype flows: named starting frames */
  flows?: Flow[];
  /** Figma's prototype settings: the device the player shows screens in, and the colour behind them */
  proto?: {
    /** a DEVICES id, 'custom' (Custom size) or 'presentation' */
    device?: string;
    /** the device's model / finish (Figma: Black Titanium…) */
    model?: string;
    landscape?: boolean;
    /** Custom size */
    w?: number;
    h?: number;
    bg?: string;
  };
  /** made by the Studio team: whose faces show beside the page, and when */
  madeBy?: MadeBy;
}

export interface GridTrack {
  type: 'FIXED' | 'FLEX' | 'HUG';
  value: number;
}
export type Constraint = 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'SCALE';

export interface BoardDoc {
  /** one-off data migrations already applied to this file */
  migrations?: string[];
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
