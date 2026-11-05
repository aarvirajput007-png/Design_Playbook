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

/** Figma's trigger menu, in its groups: None | click, drag, hover, press, key | mouse events | delay. */
export const TRIGGERS: { type: TriggerType; label: string; group: number }[] = [
  { type: 'NONE', label: 'None', group: 0 },
  { type: 'ON_CLICK', label: 'On click', group: 1 },
  { type: 'ON_DRAG', label: 'On drag', group: 1 },
  { type: 'ON_HOVER', label: 'While hovering', group: 1 },
  { type: 'ON_PRESS', label: 'While pressing', group: 1 },
  { type: 'ON_KEY_DOWN', label: 'Key/Gamepad', group: 1 },
  { type: 'MOUSE_ENTER', label: 'Mouse enter', group: 2 },
  { type: 'MOUSE_LEAVE', label: 'Mouse leave', group: 2 },
  { type: 'MOUSE_DOWN', label: 'Mouse down', group: 2 },
  { type: 'MOUSE_UP', label: 'Mouse up', group: 2 },
  { type: 'AFTER_TIMEOUT', label: 'After delay', group: 3 },
];
/** the short trigger word Figma shows on an interaction row ("Click", "Hover"…) */
export const TRIGGER_SHORT: Record<TriggerType, string> = {
  NONE: 'None',
  ON_CLICK: 'Click',
  ON_DRAG: 'Drag',
  ON_HOVER: 'Hover',
  ON_PRESS: 'Press',
  ON_KEY_DOWN: 'Key',
  MOUSE_ENTER: 'Mouse enter',
  MOUSE_LEAVE: 'Mouse leave',
  MOUSE_DOWN: 'Mouse down',
  MOUSE_UP: 'Mouse up',
  AFTER_TIMEOUT: 'After delay',
};

export type ActionKind = 'NAVIGATE' | 'CHANGE_TO' | 'BACK' | 'SCROLL_TO' | 'URL' | 'OVERLAY' | 'SWAP' | 'CLOSE' | 'SET_VARIABLE' | 'SET_VARIABLE_MODE' | 'CONDITIONAL' | 'PLAY_PAUSE' | 'SET_PLAYHEAD';
export type ActionGroup = 'nav' | 'overlay' | 'vars' | 'media';
/** Figma's action list, in its groups: navigation, overlays, variables, media. The interaction's menu shows the
 *  groups as nav · vars · overlay · media; a conditional branch's menu as nav · overlay · vars · media (Figma). */
export const ACTION_KINDS: { kind: ActionKind; label: string; group: ActionGroup }[] = [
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
  { kind: 'PLAY_PAUSE', label: 'Play/Pause animation', group: 'media' },
  { kind: 'SET_PLAYHEAD', label: 'Set playhead', group: 'media' },
];
export const MENU_GROUPS: ActionGroup[] = ['nav', 'vars', 'overlay', 'media'];
export const BRANCH_GROUPS: ActionGroup[] = ['nav', 'overlay', 'vars', 'media'];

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
  // Figma's order: Left, Right, Down, Up
  { id: 'BOTTOM', label: 'Down', glyph: '↓' },
  { id: 'TOP', label: 'Up', glyph: '↑' },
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
/** Figma's Interactions +: On click with Action None (no action yet), opened in the floating card. */
export function newInteraction(): Reaction {
  return { id: Math.random().toString(36).slice(2, 10), trigger: { type: 'ON_CLICK' }, actions: [] };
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
    case 'PLAY_PAUSE':
      return { type: 'MEDIA', destination: prev?.type === 'MEDIA' ? prev.destination : null, mediaAction: 'TOGGLE_PLAY_PAUSE' };
    case 'SET_PLAYHEAD':
      return { type: 'MEDIA', destination: prev?.type === 'MEDIA' ? prev.destination : null, mediaAction: 'SKIP_TO', newTimestamp: 0 };
  }
}

export const kindOf = (a: PAction): ActionKind => (a.type === 'NODE' ? a.navigation : a.type === 'MEDIA' ? (a.mediaAction.startsWith('SKIP_') ? 'SET_PLAYHEAD' : 'PLAY_PAUSE') : a.type);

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

/** Figma's conflict warning: interactions on one layer that share a trigger (same key chord for key triggers). None never conflicts. */
export function triggerConflicts(rs: Reaction[]): Set<string> {
  const key = (r: Reaction) => (r.trigger.type === 'ON_KEY_DOWN' ? `KEY:${[...(r.trigger.keys ?? [])].sort().join('+')}` : r.trigger.type);
  const seen = new Map<string, string[]>();
  for (const r of rs) if (r.trigger.type !== 'NONE') seen.set(key(r), [...(seen.get(key(r)) ?? []), r.id]);
  return new Set([...seen.values()].filter((ids) => ids.length > 1).flat());
}
export const TRIGGER_CONFLICT = 'Multiple interactions on this layer use the same trigger. Combine them into one interaction with several actions.';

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
  if (!a) act = 'None';
  else if (a.type === 'NODE') act = `${ACTION_KINDS.find((k) => k.kind === a.navigation)?.label} ${name(a.destination)}`;
  else if (a.type === 'URL') act = `Open ${a.url || 'link'}`;
  else if (a.type === 'SET_VARIABLE') act = `Set ${doc.variables?.vars.find((v) => v.id === a.variable)?.name ?? 'variable'}`;
  else if (a.type === 'MEDIA') act = `${a.mediaAction.startsWith('SKIP_') ? 'Set playhead' : a.mediaAction.includes('MUTE') ? 'Mute/Unmute' : 'Play/Pause'} ${name(a.destination)}`;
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

/** Open / swap overlay actions in a reaction (branches included), with their index paths. */
export function overlayActions(r: Reaction): { act: Extract<PAction, { type: 'NODE' }>; path: number[] }[] {
  const out: { act: Extract<PAction, { type: 'NODE' }>; path: number[] }[] = [];
  const walk = (as: PAction[], path: number[]) =>
    as.forEach((a, i) => {
      if (a.type === 'NODE' && a.destination && (a.navigation === 'OVERLAY' || a.navigation === 'SWAP')) out.push({ act: a, path: [...path, i] });
      if (a.type === 'CONDITIONAL') (walk(a.then, [...path, i, 0]), walk(a.else, [...path, i, 1]));
    });
  walk(r.actions, []);
  return out;
}

/** The reaction with the action at `path` patched. */
export function patchAction(r: Reaction, path: number[], patch: Partial<Extract<PAction, { type: 'NODE' }>>): Reaction {
  const fix = (as: PAction[], p: number[]): PAction[] =>
    as.map((a, i) => {
      if (i !== p[0]) return a;
      if (p.length === 1) return a.type === 'NODE' ? { ...a, ...patch } : a;
      if (a.type !== 'CONDITIONAL') return a;
      return p[1] === 0 ? { ...a, then: fix(a.then, p.slice(2)) } : { ...a, else: fix(a.else, p.slice(2)) };
    });
  return { ...r, actions: fix(r.actions, path) };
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

/** A device model (Figma: the finish under the device menu) — the bezel colour the player draws. */
export interface DeviceModel {
  id: string;
  label: string;
  bezel: string;
}
const TITANIUM: DeviceModel[] = [
  { id: 'black', label: 'Black Titanium', bezel: '#2E2E30' },
  { id: 'white', label: 'White Titanium', bezel: '#E3E1DC' },
  { id: 'desert', label: 'Desert Titanium', bezel: '#BFA48F' },
  { id: 'natural', label: 'Natural Titanium', bezel: '#C2BCB2' },
];
const IPHONE: DeviceModel[] = [
  { id: 'black', label: 'Black', bezel: '#232325' },
  { id: 'white', label: 'White', bezel: '#E8E8E6' },
  { id: 'pink', label: 'Pink', bezel: '#F2C9D3' },
  { id: 'teal', label: 'Teal', bezel: '#AFCBC8' },
  { id: 'ultramarine', label: 'Ultramarine', bezel: '#9AA7E8' },
];
const SE: DeviceModel[] = [
  { id: 'midnight', label: 'Midnight', bezel: '#1F2228' },
  { id: 'starlight', label: 'Starlight', bezel: '#E9E3D8' },
  { id: 'red', label: 'Red', bezel: '#B5242F' },
];
const PIXEL: DeviceModel[] = [
  { id: 'obsidian', label: 'Obsidian', bezel: '#26272A' },
  { id: 'porcelain', label: 'Porcelain', bezel: '#E8E4DC' },
];
const PLAIN: DeviceModel[] = [
  { id: 'space-grey', label: 'Space Grey', bezel: '#3A3A3C' },
  { id: 'silver', label: 'Silver', bezel: '#D9D9DB' },
];

/** Prototype settings › Device, as Figma's catalogue (portrait size in points); the player shows screens in it. */
export const DEVICES: { id: string; label: string; w: number; h: number; radius: number; group: 'phone' | 'tablet' | 'desktop' | 'watch' | ''; models?: DeviceModel[] }[] = [
  { id: 'none', label: 'No device', w: 0, h: 0, radius: 0, group: '' },
  { id: 'iphone-16', label: 'iPhone 16', w: 393, h: 852, radius: 55, group: 'phone', models: IPHONE },
  { id: 'iphone-16-plus', label: 'iPhone 16 Plus', w: 430, h: 932, radius: 55, group: 'phone', models: IPHONE },
  { id: 'iphone-16-pro', label: 'iPhone 16 Pro', w: 402, h: 874, radius: 56, group: 'phone', models: TITANIUM },
  { id: 'iphone-16-pro-max', label: 'iPhone 16 Pro Max', w: 440, h: 956, radius: 56, group: 'phone', models: TITANIUM },
  { id: 'iphone-15', label: 'iPhone 15', w: 393, h: 852, radius: 55, group: 'phone', models: IPHONE },
  { id: 'iphone-13-mini', label: 'iPhone 13 mini', w: 375, h: 812, radius: 44, group: 'phone', models: IPHONE },
  { id: 'iphone-se', label: 'iPhone SE', w: 375, h: 667, radius: 0, group: 'phone', models: SE },
  { id: 'pixel-9', label: 'Google Pixel 9', w: 412, h: 915, radius: 40, group: 'phone', models: PIXEL },
  { id: 'pixel-9-pro-xl', label: 'Google Pixel 9 Pro XL', w: 448, h: 998, radius: 40, group: 'phone', models: PIXEL },
  { id: 'android-compact', label: 'Android Compact', w: 412, h: 917, radius: 32, group: 'phone' },
  { id: 'android-medium', label: 'Android Medium', w: 700, h: 840, radius: 24, group: 'phone' },
  { id: 'galaxy-s24', label: 'Samsung Galaxy S24', w: 360, h: 780, radius: 36, group: 'phone', models: PIXEL },
  { id: 'ipad-mini', label: 'iPad mini 8.3', w: 744, h: 1133, radius: 22, group: 'tablet', models: PLAIN },
  { id: 'ipad-pro-11', label: 'iPad Pro 11"', w: 834, h: 1194, radius: 24, group: 'tablet', models: PLAIN },
  { id: 'ipad-pro-13', label: 'iPad Pro 12.9"', w: 1024, h: 1366, radius: 24, group: 'tablet', models: PLAIN },
  { id: 'surface-pro-8', label: 'Surface Pro 8', w: 1440, h: 960, radius: 8, group: 'tablet', models: PLAIN },
  { id: 'macbook-air', label: 'MacBook Air', w: 1280, h: 832, radius: 12, group: 'desktop', models: PLAIN },
  { id: 'macbook-pro-14', label: 'MacBook Pro 14"', w: 1512, h: 982, radius: 12, group: 'desktop', models: PLAIN },
  { id: 'macbook-pro-16', label: 'MacBook Pro 16"', w: 1728, h: 1117, radius: 12, group: 'desktop', models: PLAIN },
  { id: 'desktop', label: 'Desktop', w: 1440, h: 1024, radius: 0, group: 'desktop' },
  { id: 'apple-watch-45', label: 'Apple Watch 45mm', w: 198, h: 242, radius: 44, group: 'watch', models: PLAIN },
];

/** The viewport and bezel the player uses for the page's Prototype settings (null = no device: the frame itself). */
export function deviceOf(proto: { device?: string; model?: string; landscape?: boolean; w?: number; h?: number } | undefined): { id: string; w: number; h: number; radius: number; bezel: string | null } | null {
  if (!proto?.device || proto.device === 'none') return null;
  if (proto.device === 'presentation') return null;
  if (proto.device === 'custom') {
    const w = Math.max(1, proto.w ?? 800);
    const h = Math.max(1, proto.h ?? 600);
    return { id: 'custom', w, h, radius: 0, bezel: null };
  }
  const d = DEVICES.find((x) => x.id === proto.device && x.w > 0);
  if (!d) return null;
  const model = d.models?.find((m) => m.id === proto.model) ?? d.models?.[0];
  const [w, h] = proto.landscape ? [d.h, d.w] : [d.w, d.h];
  return { id: d.id, w, h, radius: d.radius, bezel: model ? model.bezel : '#111111' };
}

/* ---------- expressions (Figma's expression builder): literals, {variable} references, maths, comparisons, and / or / not ---------- */

type Tok = { k: 'num'; v: number } | { k: 'str'; v: string } | { k: 'bool'; v: boolean } | { k: 'var'; v: string } | { k: 'op'; v: string };
type Ast = { t: 'lit'; v: number | string | boolean } | { t: 'var'; id: string } | { t: 'un'; op: string; a: Ast } | { t: 'bin'; op: string; a: Ast; b: Ast };

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^[0-9]*\.?[0-9]+(?:e[+-]?\d+)?/i.exec(src.slice(i));
      if (!m) throw new Error(`Unexpected "${c}"`);
      out.push({ k: 'num', v: parseFloat(m[0]) });
      i += m[0].length;
      continue;
    }
    if (c === '"' || c === "'") {
      const j = src.indexOf(c, i + 1);
      if (j < 0) throw new Error('Unclosed text');
      out.push({ k: 'str', v: src.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    if (c === '{') {
      const j = src.indexOf('}', i);
      if (j < 0) throw new Error('Unclosed variable');
      out.push({ k: 'var', v: src.slice(i + 1, j).trim() });
      i = j + 1;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (['&&', '||', '==', '!=', '<=', '>='].includes(two)) {
      out.push({ k: 'op', v: two });
      i += 2;
      continue;
    }
    if ('+-*/()<>!%'.includes(c)) {
      out.push({ k: 'op', v: c });
      i++;
      continue;
    }
    const w = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
    if (w) {
      const word = w[0].toLowerCase();
      if (word === 'true' || word === 'false') out.push({ k: 'bool', v: word === 'true' });
      else if (word === 'and') out.push({ k: 'op', v: '&&' });
      else if (word === 'or') out.push({ k: 'op', v: '||' });
      else if (word === 'not') out.push({ k: 'op', v: '!' });
      else throw new Error(`Unknown word "${w[0]}"`);
      i += w[0].length;
      continue;
    }
    throw new Error(`Unexpected "${c}"`);
  }
  return out;
}

function parse(toks: Tok[]): Ast {
  let p = 0;
  const peek = () => toks[p];
  const isOp = (...ops: string[]) => peek()?.k === 'op' && ops.includes((peek() as { v: string }).v);
  const bin = (next: () => Ast, ops: string[]) => () => {
    let a = next();
    while (isOp(...ops)) {
      const op = (toks[p++] as { v: string }).v;
      a = { t: 'bin', op, a, b: next() };
    }
    return a;
  };
  const primary = (): Ast => {
    const t = toks[p++];
    if (!t) throw new Error('Incomplete expression');
    if (t.k === 'num' || t.k === 'str' || t.k === 'bool') return { t: 'lit', v: t.v };
    if (t.k === 'var') return { t: 'var', id: t.v };
    if (t.v === '(') {
      const e = or();
      if (!isOp(')')) throw new Error('Missing )');
      p++;
      return e;
    }
    if (t.v === '!' || t.v === '-') return { t: 'un', op: t.v, a: primary() };
    throw new Error(`Unexpected "${t.v}"`);
  };
  const mul = bin(primary, ['*', '/', '%']);
  const add = bin(mul, ['+', '-']);
  const cmp = bin(add, ['<', '>', '<=', '>=']);
  const eq = bin(cmp, ['==', '!=']);
  const and = bin(eq, ['&&']);
  const or = bin(and, ['||']);
  const e = or();
  if (p < toks.length) throw new Error(`Unexpected "${(toks[p] as { v: unknown }).v}"`);
  return e;
}

/** Checks an expression: null when it parses, else the reason (Figma won't commit an invalid expression). */
export function exprError(src: string, known?: (id: string) => boolean): string | null {
  try {
    if (!src.trim()) return 'Empty expression';
    const ast = parse(tokenize(src));
    const bad: string[] = [];
    const walk = (a: Ast) => {
      if (a.t === 'var' && known && !known(a.id)) bad.push(a.id);
      if (a.t === 'un') walk(a.a);
      if (a.t === 'bin') (walk(a.a), walk(a.b));
    };
    walk(ast);
    return bad.length ? `Unknown variable ${bad[0]}` : null;
  } catch (e) {
    return (e as Error).message;
  }
}

/** Evaluates an expression; `lookup` gives a variable's current value. */
export function evalExpr(src: string, lookup: (id: string) => VarValue | undefined): Exclude<VarValue, { alias: string }> | undefined {
  let ast: Ast;
  try {
    ast = parse(tokenize(src));
  } catch {
    return undefined;
  }
  type V = number | string | boolean | { c: string; a: number } | undefined;
  const ev = (a: Ast): V => {
    if (a.t === 'lit') return a.v;
    if (a.t === 'var') {
      const v = lookup(a.id);
      return isAlias(v) ? undefined : (v as V);
    }
    if (a.t === 'un') {
      const x = ev(a.a);
      return a.op === '!' ? !truthy(x) : -Number(x);
    }
    if (a.op === '&&') return truthy(ev(a.a)) && truthy(ev(a.b));
    if (a.op === '||') return truthy(ev(a.a)) || truthy(ev(a.b));
    const x = ev(a.a);
    const y = ev(a.b);
    const norm = (v: V) => (isColor(v as VarValue) ? (v as { c: string }).c.toLowerCase() : v);
    switch (a.op) {
      case '+':
        return typeof x === 'string' || typeof y === 'string' ? `${x ?? ''}${y ?? ''}` : Number(x) + Number(y);
      case '-':
        return Number(x) - Number(y);
      case '*':
        return Number(x) * Number(y);
      case '/':
        return Number(y) === 0 ? 0 : Number(x) / Number(y);
      case '%':
        return Number(y) === 0 ? 0 : Number(x) % Number(y);
      case '==':
        return String(norm(x)) === String(norm(y));
      case '!=':
        return String(norm(x)) !== String(norm(y));
      case '<':
        return Number(x) < Number(y);
      case '>':
        return Number(x) > Number(y);
      case '<=':
        return Number(x) <= Number(y);
      case '>=':
        return Number(x) >= Number(y);
    }
    return undefined;
  };
  return ev(ast);
}
export const truthy = (v: unknown) => v === true || (typeof v === 'number' && v !== 0) || (typeof v === 'string' && v !== '' && v !== 'false');

/** The variable ids an expression reads. */
export function exprVars(src: string): string[] {
  return [...src.matchAll(/\{([^}]+)\}/g)].map((m) => m[1].trim());
}

/** Whether a Conditional's condition holds: its expression if it has one, else the simple variable / operator / value. */
export function conditionHolds(a: Extract<PAction, { type: 'CONDITIONAL' }>, lookup: (id: string) => VarValue | undefined): boolean {
  if (a.expr?.trim()) return truthy(evalExpr(a.expr, lookup));
  const v = lookup(a.variable);
  return compareVar(isAlias(v) ? undefined : v, a.op, a.value);
}

/** A condition as an expression (what the builder edits), from either form. */
export function conditionExpr(a: Extract<PAction, { type: 'CONDITIONAL' }>): string {
  if (a.expr?.trim()) return a.expr;
  if (!a.variable) return '';
  const lit = (v: VarValue) => (isColor(v) ? `"${v.c}"` : typeof v === 'string' ? `"${v}"` : String(v));
  return `{${a.variable}} ${a.op} ${lit(a.value)}`;
}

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
