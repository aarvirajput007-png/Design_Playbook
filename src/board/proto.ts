/**
 * Prototyping, the way Figma models it: a layer carries reactions, each a trigger (click, hover, drag, delay,
 * key…) plus actions (navigate, overlay, change variant, set variable, conditional…) with a transition.
 * The player (Player.tsx) runs them with its own state, never touching the saved design.
 */
import { useSyncExternalStore } from 'react';
import { ancestors } from './doc';
import type { BNode, BoardDoc, Easing, PAction, Reaction, Spring, Transition, TransitionType, TriggerType } from './types';
import type { VarValue } from './vars';
import { isAlias, isColor } from './vars';

export const TRIGGERS: { type: TriggerType; label: string }[] = [
  { type: 'ON_CLICK', label: 'On click' },
  { type: 'ON_DRAG', label: 'On drag' },
  { type: 'ON_HOVER', label: 'While hovering' },
  { type: 'ON_PRESS', label: 'While pressing' },
  { type: 'ON_KEY_DOWN', label: 'Key/gamepad' },
  { type: 'MOUSE_ENTER', label: 'Mouse enter' },
  { type: 'MOUSE_LEAVE', label: 'Mouse leave' },
  { type: 'MOUSE_DOWN', label: 'Mouse down' },
  { type: 'MOUSE_UP', label: 'Mouse up' },
  { type: 'AFTER_TIMEOUT', label: 'After delay' },
];

export type ActionKind = 'NAVIGATE' | 'CHANGE_TO' | 'BACK' | 'SCROLL_TO' | 'URL' | 'OVERLAY' | 'SWAP' | 'CLOSE' | 'SET_VARIABLE' | 'SET_VARIABLE_MODE' | 'CONDITIONAL';
/** Figma's action list, in its groups: navigation, overlays, variables. */
export const ACTION_KINDS: { kind: ActionKind; label: string; group: 'nav' | 'overlay' | 'vars' }[] = [
  { kind: 'NAVIGATE', label: 'Navigate to', group: 'nav' },
  { kind: 'CHANGE_TO', label: 'Change to', group: 'nav' },
  { kind: 'BACK', label: 'Back', group: 'nav' },
  { kind: 'SCROLL_TO', label: 'Scroll to', group: 'nav' },
  { kind: 'URL', label: 'Open link', group: 'nav' },
  { kind: 'OVERLAY', label: 'Open overlay', group: 'overlay' },
  { kind: 'SWAP', label: 'Swap overlay', group: 'overlay' },
  { kind: 'CLOSE', label: 'Close overlay', group: 'overlay' },
  { kind: 'SET_VARIABLE', label: 'Set variable', group: 'vars' },
  { kind: 'SET_VARIABLE_MODE', label: 'Set variable mode', group: 'vars' },
  { kind: 'CONDITIONAL', label: 'Conditional', group: 'vars' },
];

export const TRANSITIONS: { type: TransitionType; label: string; directional?: boolean }[] = [
  { type: 'INSTANT', label: 'Instant' },
  { type: 'DISSOLVE', label: 'Dissolve' },
  { type: 'SMART_ANIMATE', label: 'Smart animate' },
  { type: 'MOVE_IN', label: 'Move in', directional: true },
  { type: 'MOVE_OUT', label: 'Move out', directional: true },
  { type: 'PUSH', label: 'Push', directional: true },
  { type: 'SLIDE_IN', label: 'Slide in', directional: true },
  { type: 'SLIDE_OUT', label: 'Slide out', directional: true },
];

/** Figma's easing curves; the springs carry Figma's spring parameters (stiffness, damping, mass). */
export const EASINGS: { id: Easing; label: string; bezier: [number, number, number, number]; spring?: Spring }[] = [
  { id: 'EASE_IN', label: 'Ease in', bezier: [0.42, 0, 1, 1] },
  { id: 'EASE_OUT', label: 'Ease out', bezier: [0, 0, 0.58, 1] },
  { id: 'EASE_IN_AND_OUT', label: 'Ease in and out', bezier: [0.42, 0, 0.58, 1] },
  { id: 'LINEAR', label: 'Linear', bezier: [0, 0, 1, 1] },
  { id: 'EASE_IN_BACK', label: 'Ease in back', bezier: [0.3, 0, 0.7, -0.5] },
  { id: 'EASE_OUT_BACK', label: 'Ease out back', bezier: [0.3, 1.5, 0.7, 1] },
  { id: 'EASE_IN_AND_OUT_BACK', label: 'Ease in and out back', bezier: [0.7, -0.4, 0.4, 1.4] },
  { id: 'GENTLE', label: 'Gentle', bezier: [0.25, 0.1, 0.25, 1], spring: { stiffness: 100, damping: 15, mass: 1 } },
  { id: 'QUICK', label: 'Quick', bezier: [0.2, 0.9, 0.3, 1], spring: { stiffness: 300, damping: 20, mass: 1 } },
  { id: 'BOUNCY', label: 'Bouncy', bezier: [0.34, 1.56, 0.64, 1], spring: { stiffness: 600, damping: 15, mass: 1 } },
  { id: 'SLOW', label: 'Slow', bezier: [0.4, 0, 0.2, 1], spring: { stiffness: 80, damping: 20, mass: 1 } },
  { id: 'CUSTOM_BEZIER', label: 'Custom bezier', bezier: [0.42, 0, 0.58, 1] },
  { id: 'CUSTOM_SPRING', label: 'Custom spring', bezier: [0.25, 0.1, 0.25, 1], spring: { stiffness: 200, damping: 18, mass: 1 } },
];

/** The spring a transition runs on, if any. */
export function springOf(t: Transition): Spring | null {
  if (t.easing === 'CUSTOM_SPRING') return t.spring ?? EASINGS.find((e) => e.id === 'CUSTOM_SPRING')!.spring!;
  return EASINGS.find((e) => e.id === t.easing)?.spring ?? null;
}

/** Progress samples (0 → 1, overshooting allowed) of a damped spring from rest, 60 per second, until it
 *  settles. Returns the samples and the settle time in ms. */
export function springFrames(s: Spring): { frames: number[]; ms: number } {
  const dt = 1 / 60;
  const frames: number[] = [];
  let x = 0; // 0 = start, 1 = target
  let v = 0;
  const k = Math.max(1, s.stiffness);
  const c = Math.max(0, s.damping);
  const m = Math.max(0.01, s.mass);
  for (let i = 0; i < 60 * 5; i++) {
    // semi-implicit Euler on a spring pulling x toward 1
    const a = (-k * (x - 1) - c * v) / m;
    v += a * dt;
    x += v * dt;
    frames.push(x);
    if (i > 6 && Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.01) break;
  }
  frames.push(1);
  return { frames, ms: Math.round((frames.length / 60) * 1000) };
}

export const DIRECTIONS: { id: NonNullable<Transition['direction']>; label: string; glyph: string }[] = [
  { id: 'LEFT', label: 'Left', glyph: '←' },
  { id: 'RIGHT', label: 'Right', glyph: '→' },
  { id: 'TOP', label: 'Up', glyph: '↑' },
  { id: 'BOTTOM', label: 'Down', glyph: '↓' },
];

export function easingCss(t: Transition): string {
  const e = EASINGS.find((x) => x.id === t.easing) ?? EASINGS[1];
  const b = t.easing === 'CUSTOM_BEZIER' && t.bezier ? t.bezier : e.bezier;
  return `cubic-bezier(${b.map((v) => Math.round(v * 1000) / 1000).join(', ')})`;
}

export const instant = (): Transition => ({ type: 'INSTANT', duration: 0.3, easing: 'EASE_OUT' });
export const animated = (type: TransitionType = 'DISSOLVE'): Transition => ({ type, duration: 0.3, easing: 'EASE_OUT', direction: 'LEFT' });

export function newReaction(trigger: TriggerType = 'ON_CLICK'): Reaction {
  return { id: Math.random().toString(36).slice(2, 10), trigger: { type: trigger }, actions: [{ type: 'NODE', navigation: 'NAVIGATE', destination: null, transition: instant() }] };
}

export function actionOfKind(kind: ActionKind, prev?: PAction): PAction {
  const t = prev && 'transition' in prev && prev.transition ? prev.transition : instant();
  switch (kind) {
    case 'NAVIGATE':
    case 'OVERLAY':
    case 'SWAP':
    case 'SCROLL_TO':
    case 'CHANGE_TO':
      return { type: 'NODE', navigation: kind, destination: prev?.type === 'NODE' ? prev.destination : null, transition: t };
    case 'BACK':
      return { type: 'BACK', transition: t };
    case 'CLOSE':
      return { type: 'CLOSE', transition: t };
    case 'URL':
      return { type: 'URL', url: '' };
    case 'SET_VARIABLE':
      return { type: 'SET_VARIABLE', variable: '', value: '' };
    case 'SET_VARIABLE_MODE':
      return { type: 'SET_VARIABLE_MODE', collection: '', mode: '' };
    case 'CONDITIONAL':
      return { type: 'CONDITIONAL', variable: '', op: '==', value: true, then: [], else: [] };
  }
}

export const kindOf = (a: PAction): ActionKind => (a.type === 'NODE' ? a.navigation : a.type);

/** The reactions a layer carries, with the old one-click `link` / `linkMode` read as reactions. */
export function reactionsOf(n: BNode | undefined): Reaction[] {
  if (!n) return [];
  const out = [...(n.reactions ?? [])];
  if (n.link && !out.some((r) => r.actions.some((a) => a.type === 'NODE' && a.navigation === 'NAVIGATE' && a.destination === n.link)))
    out.push({ id: 'legacy-link', trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', navigation: 'NAVIGATE', destination: n.link, transition: instant() }] });
  if (n.linkMode && !out.some((r) => r.actions.some((a) => a.type === 'SET_VARIABLE_MODE')))
    out.push({ id: 'legacy-mode', trigger: { type: 'ON_CLICK' }, actions: [{ type: 'SET_VARIABLE_MODE', collection: n.linkMode.collection, mode: n.linkMode.mode }] });
  return out;
}

/** What fires when the player hits this layer: its own reactions, plus — interactive components — the ones
 *  on the main component (for an instance) or on the mirrored layer (for a layer inside an instance). */
export function reactionsFor(doc: BoardDoc, id: string): Reaction[] {
  const n = doc.nodes[id];
  if (!n) return [];
  const own = reactionsOf(n);
  const fromMain = n.type === 'INSTANCE' && n.componentId ? reactionsOf(doc.nodes[n.componentId]) : n.mainRef ? reactionsOf(doc.nodes[n.mainRef]) : [];
  return own.concat(fromMain.filter((r) => !own.some((o) => o.id === r.id)));
}

/** The instance that a "Change to" on this layer switches: the nearest enclosing instance whose set holds the variant. */
export function instanceForChange(doc: BoardDoc, id: string, variant: string): string | null {
  const v = doc.nodes[variant];
  if (!v) return null;
  const set = doc.nodes[v.parent]?.type === 'COMPONENT_SET' ? v.parent : null;
  const chain = [id, ...ancestors(doc, id)];
  for (const a of chain) {
    const n = doc.nodes[a];
    if (n?.type !== 'INSTANCE' || !n.componentId) continue;
    const main = doc.nodes[n.componentId];
    if (!main) continue;
    if (n.componentId === variant || (set && main.parent === set)) return a;
  }
  return null;
}

export function labelOfTrigger(t: TriggerType) {
  return TRIGGERS.find((x) => x.type === t)?.label ?? t;
}

export function summary(doc: BoardDoc, r: Reaction): string {
  const a = r.actions[0];
  const name = (id: string | null) => (id && doc.nodes[id] ? doc.nodes[id].name : '…');
  let act = '';
  if (!a) act = 'no action';
  else if (a.type === 'NODE') act = `${ACTION_KINDS.find((k) => k.kind === a.navigation)?.label} ${name(a.destination)}`;
  else if (a.type === 'URL') act = `Open ${a.url || 'link'}`;
  else if (a.type === 'SET_VARIABLE') act = `Set ${doc.variables?.vars.find((v) => v.id === a.variable)?.name ?? 'variable'}`;
  else if (a.type === 'SET_VARIABLE_MODE') act = `Set mode ${doc.variables?.collections.find((c) => c.id === a.collection)?.modes.find((m) => m.id === a.mode)?.name ?? ''}`;
  else act = ACTION_KINDS.find((k) => k.kind === a.type)?.label ?? a.type;
  return `${labelOfTrigger(r.trigger.type)} → ${act}${r.actions.length > 1 ? ` +${r.actions.length - 1}` : ''}`;
}

/** Destinations a reaction points at (for the connection arrows on the canvas). */
export function destinationsOf(r: Reaction): string[] {
  const out: string[] = [];
  const walk = (as: PAction[]) => {
    for (const a of as) {
      if (a.type === 'NODE' && a.destination && a.navigation !== 'CHANGE_TO') out.push(a.destination);
      if (a.type === 'CONDITIONAL') (walk(a.then), walk(a.else));
    }
  };
  walk(r.actions);
  return out;
}

/** Every navigation in a reaction, including those nested in conditionals, with the index path that reaches it. */
export function navigations(r: Reaction): { act: Extract<PAction, { type: 'NODE' }>; path: number[] }[] {
  const out: { act: Extract<PAction, { type: 'NODE' }>; path: number[] }[] = [];
  const walk = (as: PAction[], path: number[]) => {
    as.forEach((a, i) => {
      if (a.type === 'NODE' && a.destination && a.navigation !== 'CHANGE_TO') out.push({ act: a, path: [...path, i] });
      if (a.type === 'CONDITIONAL') (walk(a.then, [...path, i, 0]), walk(a.else, [...path, i, 1]));
    });
  };
  walk(r.actions, []);
  return out;
}

/** The reaction with the navigation at `path` pointed at `destination`. */
export function retarget(r: Reaction, path: number[], destination: string): Reaction {
  const fix = (as: PAction[], p: number[]): PAction[] =>
    as.map((a, i) => {
      if (i !== p[0]) return a;
      if (p.length === 1) return a.type === 'NODE' ? { ...a, destination } : a;
      if (a.type !== 'CONDITIONAL') return a;
      return p[1] === 0 ? { ...a, then: fix(a.then, p.slice(2)) } : { ...a, else: fix(a.else, p.slice(2)) };
    });
  return { ...r, actions: fix(r.actions, path) };
}

export function compareVar(a: VarValue | undefined, op: '==' | '!=' | '>' | '<' | '>=' | '<=', b: VarValue): boolean {
  const norm = (v: VarValue | undefined) => (isAlias(v) ? undefined : isColor(v) ? v.c.toLowerCase() : typeof v === 'string' ? v.trim() : v);
  const x = norm(a);
  const y = norm(b);
  switch (op) {
    case '==':
      return String(x) === String(y);
    case '!=':
      return String(x) !== String(y);
    case '>':
      return Number(x) > Number(y);
    case '<':
      return Number(x) < Number(y);
    case '>=':
      return Number(x) >= Number(y);
    case '<=':
      return Number(x) <= Number(y);
  }
}

/** Prototype settings › Device, as Figma's presets: the player shows screens inside this viewport. */
export const DEVICES: { id: string; label: string; w: number; h: number; radius: number }[] = [
  { id: 'none', label: 'No device', w: 0, h: 0, radius: 0 },
  { id: 'iphone-16-pro', label: 'iPhone 16 Pro', w: 402, h: 874, radius: 56 },
  { id: 'iphone-se', label: 'iPhone SE', w: 375, h: 667, radius: 0 },
  { id: 'pixel-9', label: 'Pixel 9', w: 412, h: 915, radius: 40 },
  { id: 'ipad-pro-11', label: 'iPad Pro 11"', w: 834, h: 1194, radius: 24 },
  { id: 'macbook-air', label: 'MacBook Air', w: 1280, h: 832, radius: 12 },
  { id: 'desktop', label: 'Desktop', w: 1440, h: 1024, radius: 0 },
];

/* ---------- prototype mode (the Prototype tab is open: the canvas draws connections) ---------- */
let protoOn = false;
const subs = new Set<() => void>();
export const protoMode = {
  get: () => protoOn,
  set: (v: boolean) => {
    if (v === protoOn) return;
    protoOn = v;
    subs.forEach((f) => f());
  },
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
export const useProtoMode = () => useSyncExternalStore(protoMode.subscribe, protoMode.get);

/* ---------- requests from the canvas to the right panel: open the Prototype tab, open one interaction's details ---------- */
export interface ProtoUI {
  tab: 'design' | 'prototype' | null;
  tabSeq: number;
  /** the reaction whose details should be open (Figma opens the details right after a connection is made or clicked) */
  focus: string | null;
  focusSeq: number;
}
let uiState: ProtoUI = { tab: null, tabSeq: 0, focus: null, focusSeq: 0 };
const uiSubs = new Set<() => void>();
const uiSet = (p: Partial<ProtoUI>) => {
  uiState = { ...uiState, ...p };
  uiSubs.forEach((f) => f());
};
export const protoUI = {
  get: () => uiState,
  subscribe: (f: () => void) => {
    uiSubs.add(f);
    return () => void uiSubs.delete(f);
  },
  requestTab: (tab: 'design' | 'prototype') => uiSet({ tab, tabSeq: uiState.tabSeq + 1 }),
  /** ⇧E in Figma: Prototype tab and its connections on, or back to Design */
  toggleTab: () => uiSet({ tab: protoOn ? 'design' : 'prototype', tabSeq: uiState.tabSeq + 1 }),
  focus: (id: string | null) => uiSet({ focus: id, focusSeq: uiState.focusSeq + 1 }),
};
export const useProtoUI = () => useSyncExternalStore(protoUI.subscribe, protoUI.get);

/** Every layer on a page that carries a reaction. */
export function hotspots(doc: BoardDoc, pageId: string): BNode[] {
  const out: BNode[] = [];
  const walk = (ids: string[]) => {
    for (const id of ids) {
      const n = doc.nodes[id];
      if (!n) continue;
      if (reactionsOf(n).length) out.push(n);
      walk(n.children);
    }
  };
  walk(doc.pages.find((p) => p.id === pageId)?.children ?? []);
  return out;
}
