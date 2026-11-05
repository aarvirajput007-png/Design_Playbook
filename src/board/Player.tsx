/**
 * The prototype player. Playback state (current screen, history, overlays, instance variants, variable values
 * and modes, timers, transitions) lives here, separate from the saved design: testing never edits the canvas.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check, ChevronLeft, ChevronRight, ChevronRight as Caret, Link2, Maximize, Maximize2, MessageCircle, Minimize, PanelLeft, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { Draft, absPos, ancestors, childrenOf, normalize } from './doc';
import { NodeView, PlayMedia } from './render';
import { DEVICES, conditionHolds, deviceOf, easingCss, evalExpr, hotspots, instanceForChange, reactionsFor, springFrames, springOf } from './proto';
import { FlowDescription, overlayOf } from './ProtoControls';
import { isFrameish, type BNode, type BoardDoc, type PAction, type Reaction, type Transition, type TriggerType } from './types';
import { isColor, modeCtx, resolveVar, type VarValue } from './vars';

interface Runtime {
  cur: string;
  history: string[];
  overlays: string[];
  /** instance id → the variant it shows now */
  variants: Record<string, string>;
  /** collection → mode set by "Set variable mode" */
  modes: Record<string, string>;
  /** variable id → value set by "Set variable" */
  vars: Record<string, VarValue>;
}

interface Stage {
  /** the screen going away, drawn during a transition */
  prev: string | null;
  transition: Transition | null;
  /** bumps every transition so the effect re-runs */
  key: number;
}

/** Top-level frames the player can show, in reading order. */
export function screensOf(doc: BoardDoc, pageId: string): string[] {
  return childrenOf(doc, pageId)
    .flatMap((id) => (doc.nodes[id]?.type === 'SECTION' ? doc.nodes[id].children : [id]))
    .filter((id) => doc.nodes[id] && isFrameish(doc.nodes[id]) && doc.nodes[id].type !== 'COMPONENT_SET' && doc.nodes[id].visible)
    .sort((a, b) => absPos(doc, a).y - absPos(doc, b).y || absPos(doc, a).x - absPos(doc, b).x);
}

/** The design with the runtime applied: variants switched, modes and variable values overridden. */
function applyRuntime(doc: BoardDoc, rt: Runtime, screens: string[]): BoardDoc {
  const touched = Object.keys(rt.variants).length || Object.keys(rt.modes).length || Object.keys(rt.vars).length;
  const scroll = screens.some((s) => doc.nodes[s]?.overflow && doc.nodes[s].overflow !== 'NONE');
  if (!touched && !scroll) return doc;
  const d = new Draft(doc);
  for (const [inst, comp] of Object.entries(rt.variants)) if (d.get(inst)?.type === 'INSTANCE' && d.get(comp)) d.mut(inst).componentId = comp;
  if (Object.keys(rt.modes).length) for (const s of [rt.cur, ...rt.overlays]) if (d.get(s)) d.mut(s).modes = { ...(d.get(s)!.modes ?? {}), ...rt.modes };
  if (Object.keys(rt.vars).length && d.doc.variables) {
    d.doc.variables = {
      ...d.doc.variables,
      vars: d.doc.variables.vars.map((v) => (v.id in rt.vars ? { ...v, values: Object.fromEntries(Object.keys(v.values).map((m) => [m, rt.vars[v.id]])) } : v)),
    };
  }
  // a scrolling screen lets its content run past the frame; the stage scrolls it
  for (const s of screens) {
    const n = d.get(s);
    if (n?.overflow && n.overflow !== 'NONE' && n.clip) d.mut(s).clip = false;
  }
  normalize(d);
  return d.doc;
}

const SPRING_DUR: Record<string, number> = { GENTLE: 0.6, QUICK: 0.35, BOUNCY: 0.7, SLOW: 1 };
const durationOf = (t: Transition) => (SPRING_DUR[t.easing] ?? t.duration) * 1000;

/** The names from `root`'s child down to `id`, joined — how Smart animate matches layers across variants. */
function namePath(doc: BoardDoc, id: string, root: string): string {
  const parts: string[] = [];
  for (let c = doc.nodes[id]; c && c.id !== root; c = doc.nodes[c.parent]) parts.unshift(c.name);
  return parts.join('/');
}

/** Runs one animation for a transition: a keyframe per progress sample for a spring, two ends for a curve. */
function animateWith(el: Element, t: Transition, at: (p: number) => Keyframe, scale = 1): Animation {
  const spring = springOf(t);
  const sf = spring ? springFrames(spring) : null;
  const ms = sf ? sf.ms : durationOf(t);
  const frames = sf ? sf.frames.map((p, i) => ({ ...at(p), offset: i / (sf.frames.length - 1) })) : [at(0), at(1)];
  return el.animate(frames, { duration: ms * scale, easing: sf ? 'linear' : easingCss(t), fill: 'both' });
}
const clamp01 = (p: number) => Math.max(0, Math.min(1, p));
/** The top visible solid fill of a layer, as rgb numbers, if it has one. */
function solidOf(n: BNode): [number, number, number, number] | null {
  const f = [...n.fills].reverse().find((p) => p.visible && p.type === 'SOLID');
  if (!f) return null;
  const h = f.color.replace('#', '').padEnd(6, '0');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), f.opacity];
}
const mixRgb = (a: [number, number, number, number], b: [number, number, number, number], p: number) => {
  const q = clamp01(p);
  return `rgba(${Math.round(a[0] + (b[0] - a[0]) * q)},${Math.round(a[1] + (b[1] - a[1]) * q)},${Math.round(a[2] + (b[2] - a[2]) * q)},${(a[3] + (b[3] - a[3]) * q).toFixed(3)})`;
};
/** An overlay's entrance for a transition: where it comes from and how it fades, as keyframes of progress. */
function overlayEntrance(t: Transition, w: number, h: number): (p: number) => Keyframe {
  const [ox, oy] = offset(t.direction, w, h);
  const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
  if (t.type === 'DISSOLVE' || t.type === 'SMART_ANIMATE') return (p) => ({ opacity: clamp01(p) });
  if (t.type === 'MOVE_IN' || t.type === 'PUSH') return (p) => ({ transform: `translate(${lerp(ox, 0, p)}px, ${lerp(oy, 0, p)}px)` });
  if (t.type === 'SLIDE_IN') return (p) => ({ transform: `translate(${lerp(ox * 0.3, 0, p)}px, ${lerp(oy * 0.3, 0, p)}px)`, opacity: clamp01(lerp(0, 1, p)) });
  if (t.type === 'MOVE_OUT' || t.type === 'SLIDE_OUT') return (p) => ({ transform: `translate(${lerp(-ox, 0, p)}px, ${lerp(-oy, 0, p)}px)`, opacity: clamp01(p) });
  return (p) => ({ opacity: clamp01(p) });
}

/** Offscreen offset for a screen moving in `direction` (Figma: the arrow is the direction of movement). */
function offset(dir: Transition['direction'], w: number, h: number): [number, number] {
  switch (dir) {
    case 'RIGHT':
      return [-w, 0];
    case 'TOP':
      return [0, h];
    case 'BOTTOM':
      return [0, -h];
    default:
      return [w, 0];
  }
}

/** Name paths ("Header/Title") → layer, for Smart animate's matching by name and hierarchy. */
function namePaths(doc: BoardDoc, root: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (id: string, prefix: string) => {
    const n = doc.nodes[id];
    if (!n) return;
    for (const c of n.children) {
      const cn = doc.nodes[c];
      if (!cn) continue;
      const path = prefix ? `${prefix}/${cn.name}` : cn.name;
      if (!out.has(path)) out.set(path, c);
      walk(c, path);
    }
  };
  walk(root, '');
  return out;
}

export function Present({
  doc,
  pageId,
  startId,
  close,
  windowed,
  onFull,
  tab,
  shareUrl,
  onComments,
}: {
  doc: BoardDoc;
  pageId: string;
  startId?: string;
  close: () => void;
  windowed?: boolean;
  onFull?: () => void;
  /** playing in its own browser tab (Figma's Present): Escape doesn't leave it */
  tab?: boolean;
  /** the prototype's link from a frame (Figma's Share › Copy link) */
  shareUrl?: (frame?: string) => string;
  /** Figma's comment toggle in the player bar */
  onComments?: () => void;
}) {
  const screens = useMemo(() => screensOf(doc, pageId), [doc, pageId]);
  // flows live on their starting frames
  const flows = useMemo(() => screens.filter((s) => doc.nodes[s]?.flow).map((s) => ({ id: s, start: s, name: doc.nodes[s].flow! })), [doc, screens]);
  const start = startId && screens.includes(startId) ? startId : flows[0] ? flows[0].start : screens[0];
  const [rt, setRt] = useState<Runtime>({ cur: start, history: [], overlays: [], variants: {}, modes: {}, vars: {} });
  const rtRef = useRef(rt);
  rtRef.current = rt;
  const [stage, setStage] = useState<Stage>({ prev: null, transition: null, key: 0 });
  /** the transition each overlay opened with (played when it mounts) */
  const overlayFx = useRef(new Map<string, Transition>());
  const prevOverlays = useRef<string[]>([]);
  /** a Manual overlay's top-left on the stage, worked out from its source hotspot when it opened */
  const overlayAt = useRef(new Map<string, { x: number; y: number }>());
  /** each screen's scroll offset when it was left: Back and later visits come back to it (Figma), unless the
   *  navigation says Reset scroll position */
  const scrollMem = useRef(new Map<string, { top: number; left: number }>());
  const pendingScroll = useRef<{ dest: string; to: 'reset' | 'restore' | { top: number; left: number } } | null>(null);
  /** a Change to in flight: the instance's layers measured before the variant switched, to animate from */
  const pendingFlip = useRef<{ inst: string; rects: Map<string, DOMRect>; t: Transition } | null>(null);
  const kRef = useRef(1);
  const restartRef = useRef<() => void>(() => {});
  const shortcutsRef = useRef(true);
  const [hint, setHint] = useState<false | { x: number; y: number; w: number; h: number }[]>(false);
  const hintTimer = useRef(0);
  // a device picked from the bottom bar's device menu: this playback only (Figma)
  const [devPick, setDevPick] = useState<string | null>(null);
  const hasDevice = useRef(false);
  // Figma's player Options: scaling, Advanced settings (shortcuts, hints) and Hide UI — remembered per viewer
  const [opts, setOptsState] = useState<PlayerOpts>(loadOpts);
  const setOpts = (p: Partial<PlayerOpts>) => setOptsState((o) => saveOpts({ ...o, ...p }));
  const [flowsOpen, setFlowsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [isFull, setIsFull] = useState(false);
  useEffect(() => {
    const on = () => setIsFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const [pw, setPw] = useState(() => {
    const f = start ? doc.nodes[start] : null;
    return f && f.w > f.h ? Math.min(760, Math.round(window.innerWidth * 0.45)) : 420;
  });
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const shown = useMemo(() => applyRuntime(doc, rt, [rt.cur, ...rt.overlays, stage.prev ?? '']), [doc, rt, stage.prev]);
  const stageRef = useRef<HTMLDivElement>(null);
  /** hover / press states remember what to go back to */
  const reverts = useRef(new Map<string, Runtime>());
  const timers = useRef<number[]>([]);

  const update = useCallback((f: (r: Runtime) => Runtime) => {
    rtRef.current = f(rtRef.current);
    setRt(rtRef.current);
  }, []);

  const varValue = useCallback(
    (id: string, at: string) => {
      const rtc = rtRef.current;
      if (id in rtc.vars) return rtc.vars[id];
      const store = doc.variables;
      if (!store) return undefined;
      const ctx = { ...modeCtx(doc, at, pageId), ...rtc.modes };
      return resolveVar(store, id, ctx);
    },
    [doc, pageId],
  );

  const go = useCallback(
    (dest: string, t: Transition | undefined, push: boolean, scroll: 'reset' | 'restore' | 'preserve' = 'restore') => {
      const from = rtRef.current.cur;
      if (dest === from && !rtRef.current.overlays.length) return;
      const sc = stageRef.current?.querySelector<HTMLElement>('[data-screen="cur"]');
      const here = sc ? { top: sc.scrollTop, left: sc.scrollLeft } : { top: 0, left: 0 };
      if (sc) scrollMem.current.set(from, here);
      pendingScroll.current = { dest, to: scroll === 'preserve' ? here : scroll };
      update((r) => ({ ...r, cur: dest, history: push ? [...r.history, from] : r.history, overlays: [] }));
      if (t && t.type !== 'INSTANT' && dest !== from) setStage((s) => ({ prev: from, transition: t, key: s.key + 1 }));
      else setStage((s) => ({ prev: null, transition: null, key: s.key + 1 }));
    },
    [update],
  );

  /** Plays an overlay's exit (its entrance in reverse) before taking it out of the stack. */
  const closeOverlay = useCallback((id: string | undefined, t: Transition | undefined, then: () => void) => {
    const el = id ? stageRef.current?.querySelector<HTMLElement>(`[data-overlay="${id}"]`) : null;
    const box = el?.querySelector<HTMLElement>('[data-overlay-box]');
    if (!el || !box || !t || t.type === 'INSTANT') return then();
    const o = id ? doc.nodes[id!] : null;
    const at = overlayEntrance(t, o?.w ?? 0, o?.h ?? 0);
    const anim = animateWith(box, t, (p) => at(1 - p));
    const bd = el.querySelector<HTMLElement>('[data-backdrop]:not([data-backdrop-clear])');
    if (bd) animateWith(bd, t, (p) => ({ opacity: clamp01(1 - p) * (parseFloat(bd.style.opacity || '0.25') || 0.25) }));
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      then();
    };
    anim.finished.then(finish).catch(finish);
    window.setTimeout(finish, (springOf(t) ? springFrames(springOf(t)!).ms : durationOf(t)) + 60);
  }, [doc]);

  /** A Manual overlay opens at the action's offset from its hotspot (Figma's overlayRelativePosition), or at the frame's own x/y. */
  const placeOverlay = useCallback(
    (dest: string, a: Extract<PAction, { type: 'NODE' }>, at: string) => {
      const s = overlayOf(doc.nodes[dest]?.overlay);
      if (s.position !== 'MANUAL') return void overlayAt.current.delete(dest);
      if (!a.overlayRelativePosition) return void overlayAt.current.set(dest, { x: s.x, y: s.y });
      const root = [at, ...ancestors(doc, at)].find((x) => screens.includes(x)) ?? at;
      const h = absPos(doc, at);
      const r = absPos(doc, root);
      overlayAt.current.set(dest, { x: h.x - r.x + a.overlayRelativePosition.x, y: h.y - r.y + a.overlayRelativePosition.y });
    },
    [doc, screens],
  );

  const run = useCallback(
    (actions: PAction[], at: string) => {
      for (const a of actions) {
        if (a.type === 'NODE') {
          const dest = a.destination;
          if (a.navigation === 'CHANGE_TO') {
            if (!dest) continue;
            const inst = instanceForChange(shown, at, dest);
            if (!inst) continue;
            // Figma animates a variant change with the action's transition: the instance's matching layers move,
            // resize and recolour from where they were (measured now, animated after the switch)
            const t = a.transition;
            const instEl = stageRef.current?.querySelector<HTMLElement>(`[data-node="${inst}"]`);
            if (t && t.type !== 'INSTANT' && instEl) {
              const rects = new Map<string, DOMRect>();
              rects.set('', instEl.getBoundingClientRect());
              for (const el of instEl.querySelectorAll<HTMLElement>('[data-node]')) {
                const id = el.getAttribute('data-node')!;
                const path = namePath(shown, id, inst);
                if (path && !rects.has(path)) rects.set(path, el.getBoundingClientRect());
              }
              pendingFlip.current = { inst, rects, t };
            }
            update((r) => ({ ...r, variants: { ...r.variants, [inst]: dest } }));
          } else if (a.navigation === 'NAVIGATE') {
            if (a.resetComponents) update((r) => ({ ...r, variants: {} })); // Figma's "Reset component state"
            if (dest && screens.includes(dest)) go(dest, a.transition, true, a.resetScroll ? 'reset' : a.preserveScroll ? 'preserve' : 'restore');
          } else if (a.navigation === 'OVERLAY') {
            if (dest && doc.nodes[dest]) {
              if (a.transition) overlayFx.current.set(dest, a.transition);
              placeOverlay(dest, a, at);
              update((r) => ({ ...r, overlays: [...r.overlays.filter((o) => o !== dest), dest] }));
            }
          } else if (a.navigation === 'SWAP') {
            if (dest && doc.nodes[dest]) {
              if (a.transition) overlayFx.current.set(dest, a.transition);
              placeOverlay(dest, a, at);
              const top = rtRef.current.overlays[rtRef.current.overlays.length - 1];
              closeOverlay(top, a.transition, () => update((r) => ({ ...r, overlays: [...r.overlays.filter((o) => o !== top && o !== dest), dest] })));
            }
          } else if (a.navigation === 'SCROLL_TO') {
            if (!dest) continue;
            const stageEl = stageRef.current;
            const el = stageEl?.querySelector<HTMLElement>(`[data-screen="cur"] [data-node="${dest}"]`);
            const scroller = el?.closest<HTMLElement>('[data-scroller]');
            if (el && scroller) {
              const top = absPos(shown, dest).y - absPos(shown, rtRef.current.cur).y;
              const left = absPos(shown, dest).x - absPos(shown, rtRef.current.cur).x;
              scroller.scrollTo({ top, left, behavior: a.transition && a.transition.type !== 'INSTANT' ? 'smooth' : 'auto' });
            }
          }
        } else if (a.type === 'BACK') {
          const h = rtRef.current.history;
          if (h.length) {
            const dest = h[h.length - 1];
            update((r) => ({ ...r, history: r.history.slice(0, -1) }));
            go(dest, a.transition, false);
          }
        } else if (a.type === 'CLOSE') {
          const top = rtRef.current.overlays[rtRef.current.overlays.length - 1];
          if (top) closeOverlay(top, a.transition, () => update((r) => ({ ...r, overlays: r.overlays.filter((x) => x !== top) })));
        } else if (a.type === 'URL') {
          if (a.url) window.open(/^https?:/.test(a.url) ? a.url : `https://${a.url}`, '_blank', 'noopener');
        } else if (a.type === 'SET_VARIABLE') {
          if (!a.variable) continue;
          // an expression is worked out now, from the variables' current values; its result takes the target's type
          let v: VarValue | undefined = a.value;
          if (a.expr?.trim()) {
            const r = evalExpr(a.expr, (id) => varValue(id, at));
            const ty = doc.variables?.vars.find((x) => x.id === a.variable)?.type;
            v = r === undefined ? undefined : ty === 'FLOAT' ? Number(r) : ty === 'BOOLEAN' ? r === true || r === 'true' || (typeof r === 'number' && r !== 0) : ty === 'STRING' ? (isColor(r) ? r.c : String(r)) : r;
            if (typeof v === 'number' && !isFinite(v)) v = undefined;
          }
          if (v !== undefined) update((r) => ({ ...r, vars: { ...r.vars, [a.variable]: v! } }));
        } else if (a.type === 'MEDIA') {
          // Play/Pause animation, Set playhead: the videos and running animations inside the target layer
          const root = a.destination ? stageRef.current?.querySelector<HTMLElement>(`[data-screen="cur"] [data-node="${a.destination}"], [data-screen="overlay"] [data-node="${a.destination}"]`) : null;
          if (!root) continue;
          const vids = [...(root instanceof HTMLVideoElement ? [root] : []), ...root.querySelectorAll('video')];
          const ma = a.mediaAction;
          // sound: Mute, Unmute, Toggle (Figma's video actions); the toggle follows the first video's state
          if (ma === 'MUTE' || ma === 'UNMUTE' || ma === 'TOGGLE_MUTE_UNMUTE') {
            const mute = ma === 'MUTE' || (ma === 'TOGGLE_MUTE_UNMUTE' && !(vids[0]?.muted ?? root.dataset.muted === '1'));
            for (const v of vids) v.muted = mute;
            root.dataset.muted = mute ? '1' : '0';
            continue;
          }
          // the playhead: jump to a time, or forward / back by an amount, clamped to the video
          if (ma === 'SKIP_TO' || ma === 'SKIP_FORWARD' || ma === 'SKIP_BACKWARD') {
            const at = (cur: number) => Math.max(0, ma === 'SKIP_TO' ? (a.newTimestamp ?? 0) : cur + (ma === 'SKIP_FORWARD' ? 1 : -1) * (a.amountToSkip ?? 5));
            for (const v of vids) v.currentTime = Math.min(at(v.currentTime), isFinite(v.duration) ? v.duration : Infinity);
            for (const an of root.getAnimations({ subtree: true })) an.currentTime = at(Number(an.currentTime ?? 0) / 1000) * 1000;
            root.dataset.mediaTime = String(vids[0] ? vids[0].currentTime : at(0));
            continue;
          }
          // Play / Pause / Toggle: the toggle follows the first video (else the layer's last state)
          const playing = vids.length ? !vids[0].paused : root.dataset.media !== 'paused';
          const play = ma === 'PLAY' || (ma === 'TOGGLE_PLAY_PAUSE' && !playing);
          for (const v of vids) {
            if (play) void v.play().catch(() => ((v.muted = true), void v.play().catch(() => {})));
            else v.pause();
          }
          for (const an of root.getAnimations({ subtree: true })) {
            if (play) an.play();
            else an.pause();
          }
          root.dataset.media = play ? 'playing' : 'paused';
        } else if (a.type === 'SET_VARIABLE_MODE') {
          if (a.collection && a.mode) update((r) => ({ ...r, modes: { ...r.modes, [a.collection]: a.mode } }));
        } else if (a.type === 'CONDITIONAL') {
          // the condition (simple, or Figma's compound expression with and / or / not) picks Then or Else
          run(conditionHolds(a, (id) => varValue(id, at)) ? a.then : a.else, at);
        }
      }
    },
    [doc, go, screens, shown, update, varValue, closeOverlay, placeOverlay],
  );

  /** The innermost layer under the event with a reaction on this trigger (Figma: the top hotspot wins). */
  /** The layer the pointer is really on: the topmost element at the point that is visible. A layer that's invisible
   *  (opacity 0 on it or anything above it, or visibility hidden), such as a parked opacity-0 scrim, lets the pointer
   *  through to what's under it, as in Figma. */
  const pointAt = useCallback((x: number, y: number, fallback: EventTarget | null): HTMLElement | null => {
    const stageEl = stageRef.current;
    if (!stageEl) return fallback as HTMLElement | null;
    const invisible = (el: HTMLElement) => {
      if (getComputedStyle(el).visibility === 'hidden') return true;
      for (let u: HTMLElement | null = el; u && u !== stageEl; u = u.parentElement) if (parseFloat(getComputedStyle(u).opacity) === 0) return true;
      return false;
    };
    for (const el of document.elementsFromPoint(x, y)) {
      if (!(el instanceof HTMLElement || el instanceof SVGElement) || !stageEl.contains(el) || el === stageEl) continue;
      const h = (el instanceof HTMLElement ? el : el.closest<HTMLElement>('[data-node]')) ?? null;
      if (!h || invisible(h)) continue;
      return h;
    }
    return fallback as HTMLElement | null;
  }, []);

  const hit = useCallback(
    (target: EventTarget | null, type: TriggerType): { id: string; reactions: Reaction[] } | null => {
      let el = target as HTMLElement | null;
      while (el && el !== stageRef.current) {
        const id = el.dataset?.node;
        if (id) {
          const rs = reactionsFor(shown, id).filter((r) => r.trigger.type === type);
          if (rs.length) return { id, reactions: rs };
        }
        el = el.parentElement;
      }
      return null;
    },
    [shown],
  );

  const fire = useCallback(
    (h: { id: string; reactions: Reaction[] } | null, revertKey?: string) => {
      if (!h) return false;
      if (revertKey) reverts.current.set(revertKey, rtRef.current);
      for (const r of h.reactions) {
        const delay = (r.trigger.delay ?? 0) * 1000;
        if (delay > 0) timers.current.push(window.setTimeout(() => run(r.actions, h.id), delay));
        else run(r.actions, h.id);
      }
      return true;
    },
    [run],
  );
  const revert = useCallback(
    (key: string) => {
      const r = reverts.current.get(key);
      if (!r) return;
      reverts.current.delete(key);
      update(() => r);
    },
    [update],
  );

  /* ---------- events ---------- */
  const hovered = useRef(new Set<string>());
  const press = useRef<{ id: string; x: number; y: number; dragged: boolean } | null>(null);

  const onClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-backdrop]')) return;
    if (!fire(hit(pointAt(e.clientX, e.clientY, e.target), 'ON_CLICK')) && opts.hints) {
      // Figma: every hotspot on the screen (and open overlays) flashes as a translucent blue box, then fades
      const boxes = [...(stageRef.current?.querySelectorAll<HTMLElement>(spots.map((sp) => `[data-screen="cur"] [data-node="${sp.id}"], [data-screen="overlay"] [data-node="${sp.id}"]`).join(',') || 'x-none') ?? [])]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0)
        .map((r) => ({ x: r.left, y: r.top, w: r.width, h: r.height }));
      setHint(boxes.length ? boxes : false);
      window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => setHint(false), 1000);
    }
  };
  const onPointerDown = (e: React.PointerEvent) => {
    const el = pointAt(e.clientX, e.clientY, e.target);
    const drag = hit(el, 'ON_DRAG');
    press.current = { id: drag?.id ?? '', x: e.clientX, y: e.clientY, dragged: false };
    fire(hit(el, 'MOUSE_DOWN'));
    fire(hit(el, 'ON_PRESS'), 'press');
  };
  const hoverRects = useRef(new Map<string, DOMRect>());
  const onPointerMove = (e: React.PointerEvent) => {
    if (press.current && !press.current.dragged && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) press.current.dragged = true;
    // hover: which hotspots contain the pointer now vs before
    const now = new Set<string>();
    let el = pointAt(e.clientX, e.clientY, e.target);
    while (el && el !== stageRef.current) {
      const id = el.dataset?.node;
      if (id && reactionsFor(shown, id).some((r) => ['ON_HOVER', 'MOUSE_ENTER', 'MOUSE_LEAVE'].includes(r.trigger.type))) {
        now.add(id);
        if (!hoverRects.current.has(id)) hoverRects.current.set(id, el.getBoundingClientRect());
      }
      el = el.parentElement;
    }
    // a hover that changed the screen stays while the pointer is inside the hotspot's original area (Figma)
    for (const id of hovered.current) {
      const rc = hoverRects.current.get(id);
      if (!now.has(id) && rc && e.clientX >= rc.left && e.clientX <= rc.right && e.clientY >= rc.top && e.clientY <= rc.bottom) now.add(id);
      if (!now.has(id)) hoverRects.current.delete(id);
    }
    for (const id of now) if (!hovered.current.has(id)) (fire({ id, reactions: reactionsFor(shown, id).filter((r) => r.trigger.type === 'MOUSE_ENTER') }), fire({ id, reactions: reactionsFor(shown, id).filter((r) => r.trigger.type === 'ON_HOVER') }, `hover:${id}`));
    for (const id of hovered.current) if (!now.has(id)) (revert(`hover:${id}`), fire({ id, reactions: reactionsFor(shown, id).filter((r) => r.trigger.type === 'MOUSE_LEAVE') }));
    hovered.current = now;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const el = pointAt(e.clientX, e.clientY, e.target);
    fire(hit(el, 'MOUSE_UP'));
    revert('press');
    if (press.current?.dragged && press.current.id) fire({ id: press.current.id, reactions: reactionsFor(shown, press.current.id).filter((r) => r.trigger.type === 'ON_DRAG') });
    press.current = null;
  };
  const onPointerLeave = () => {
    for (const id of hovered.current) (revert(`hover:${id}`), fire({ id, reactions: reactionsFor(shown, id).filter((r) => r.trigger.type === 'MOUSE_LEAVE') }));
    hovered.current = new Set();
    hoverRects.current.clear();
    revert('press');
  };

  // after-delay triggers on the screen (and overlays) that just appeared; key triggers while it is shown
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    for (const s of [rt.cur, ...rt.overlays]) {
      for (const r of reactionsFor(shown, s)) if (r.trigger.type === 'AFTER_TIMEOUT') timers.current.push(window.setTimeout(() => run(r.actions, s), (r.trigger.timeout ?? 0) * 1000));
    }
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rt.cur, rt.overlays.join(',')]);

  useEffect(() => {
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    const key = (e: KeyboardEvent) => {
      const cur = rtRef.current.cur;
      // key / gamepad triggers on the screen, its overlays and anything inside them
      const scopes = [cur, ...rtRef.current.overlays];
      let handled = false;
      for (const s of scopes) {
        const ids = [s, ...Object.values(shown.nodes).filter((n) => ancestors(shown, n.id).includes(s)).map((n) => n.id)];
        for (const id of ids) for (const r of reactionsFor(shown, id)) if (r.trigger.type === 'ON_KEY_DOWN' && keyMatches(r.trigger.keys, e)) (run(r.actions, id), (handled = true));
      }
      if (handled) return e.preventDefault();
      const own = e.key === 'Escape' || e.key === 'ArrowRight' || e.key === 'ArrowLeft' || (e.code === 'Space' && e.shiftKey);
      if (windowed && !own) return; // the floating preview leaves the canvas shortcuts alone
      e.stopPropagation();
      if (windowed && e.code === 'Space' && e.shiftKey) {
        e.preventDefault();
        return close();
      }
      if (e.key === 'Escape') {
        if (rtRef.current.overlays.length) return update((r) => ({ ...r, overlays: r.overlays.slice(0, -1) }));
        if (document.fullscreenElement) return void document.exitFullscreen().catch(() => {});
        return tab ? undefined : close();
      }
      // Figma's player shortcuts (Options › Advanced settings › Enable Figma shortcuts)
      if (!windowed && shortcutsRef.current && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.code === 'KeyR') return restartRef.current();
        // Z: with a device, Figma's "Zoom device to fill screen"; without, Fit width and height ↔ Actual size
        if (e.code === 'KeyZ') return setOptsState((o) => saveOpts({ ...o, scaling: o.scaling === 'fit' ? (hasDevice.current ? 'fill' : 'actual') : 'fit' }));
      }
      if (!windowed && shortcutsRef.current && (e.metaKey || e.ctrlKey) && e.code === 'Backslash') return setOptsState((o) => saveOpts({ ...o, hideUI: !o.hideUI }));
      const i = screens.indexOf(cur);
      if (e.key === 'ArrowRight' || e.key === ' ') go(screens[Math.min(screens.length - 1, i + 1)], undefined, true);
      if (e.key === 'ArrowLeft') go(screens[Math.max(0, i - 1)], undefined, true);
    };
    window.addEventListener('resize', on);
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('resize', on);
      window.removeEventListener('keydown', key, true);
    };
  }, [screens, close, windowed, go, run, shown, update]);

  /* ---------- scroll: each screen comes back where it was left, unless the navigation resets it ---------- */
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const old = el.querySelector<HTMLElement>('[data-screen="old"]');
    const was = stage.prev ? scrollMem.current.get(stage.prev) : undefined;
    if (old && was) (old.scrollTop = was.top), (old.scrollLeft = was.left);
    const ps = pendingScroll.current;
    const cur = el.querySelector<HTMLElement>('[data-screen="cur"]');
    if (!ps || ps.dest !== rt.cur || !cur) return;
    pendingScroll.current = null;
    const to = ps.to === 'reset' ? { top: 0, left: 0 } : ps.to === 'restore' ? (scrollMem.current.get(rt.cur) ?? { top: 0, left: 0 }) : ps.to;
    cur.scrollTop = to.top;
    cur.scrollLeft = to.left;
  }, [rt.cur, stage.key]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- transitions ---------- */
  useLayoutEffect(() => {
    const t = stage.transition;
    const el = stageRef.current;
    if (!t || !stage.prev || !el) return;
    const oldEl = el.querySelector<HTMLElement>('[data-screen="old"]');
    const newEl = el.querySelector<HTMLElement>('[data-screen="cur"]');
    if (!oldEl || !newEl) return;
    const n = doc.nodes[rt.cur];
    const w = n?.w ?? 0;
    const h = n?.h ?? 0;
    const spring = springOf(t);
    const sf = spring ? springFrames(spring) : null;
    const ms = sf ? sf.ms : durationOf(t);
    const easing = easingCss(t);
    const anims: Animation[] = [];
    const cleanups: (() => void)[] = [];
    // every animation is a function of progress p (0 → 1); a spring samples it along the physics curve
    // (p overshoots past 1 and settles), a curve lets the browser ease between the two ends
    const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
    const run = (el: Element, at: (p: number) => Keyframe, scale = 1) => {
      const frames = sf ? sf.frames.map((p, i) => ({ ...at(p), offset: i / (sf.frames.length - 1) })) : [at(0), at(1)];
      anims.push(el.animate(frames, { duration: ms * scale, easing: sf ? 'linear' : easing, fill: 'both' }));
    };
    const [ox, oy] = offset(t.direction, w, h);
    const move = (fx: number, fy: number, tx: number, ty: number) => (p: number) => ({ transform: `translate(${lerp(fx, tx, p)}px, ${lerp(fy, ty, p)}px)` });
    if (t.type === 'DISSOLVE') run(newEl, (p) => ({ opacity: Math.max(0, Math.min(1, p)) }));
    else if (t.type === 'MOVE_IN') run(newEl, move(ox, oy, 0, 0));
    else if (t.type === 'MOVE_OUT') {
      oldEl.style.zIndex = '2';
      run(oldEl, move(0, 0, -ox, -oy));
    } else if (t.type === 'PUSH') {
      run(newEl, move(ox, oy, 0, 0));
      run(oldEl, move(0, 0, -ox, -oy));
    } else if (t.type === 'SLIDE_IN') {
      run(newEl, move(ox, oy, 0, 0));
      run(oldEl, (p) => ({ ...move(0, 0, -ox * 0.3, -oy * 0.3)(p), opacity: lerp(1, 0.6, p) }));
    } else if (t.type === 'SLIDE_OUT') {
      oldEl.style.zIndex = '2';
      run(oldEl, move(0, 0, -ox, -oy));
      run(newEl, (p) => ({ ...move(ox * 0.3, oy * 0.3, 0, 0)(p), opacity: lerp(0.6, 1, p) }));
    }
    if (t.type === 'SMART_ANIMATE' || (t.matchLayers && t.type !== 'DISSOLVE')) {
      // Smart animate: layers with the same name (and place in the hierarchy) move, resize, rotate and fade
      // from where they were; layers only in the new screen fade in, layers only in the old one fade out
      const before = namePaths(doc, stage.prev);
      const after = namePaths(doc, rt.cur);
      const p0 = absPos(doc, stage.prev);
      const p1 = absPos(doc, rt.cur);
      const matched = new Set<string>();
      // old layer id → its twin on the new screen (same name path)
      const newOf = new Map<string, string>();
      for (const [path, oid] of before) {
        const nid = after.get(path);
        if (nid) newOf.set(oid, nid);
      }
      // how far each matched layer moves on screen; a child already rides on its moving parent, so it only
      // animates the part of the move that's its own (otherwise a nested layer travels twice as far)
      const moved = new Map<string, { dx: number; dy: number }>();
      const ownMove = (nid: string, dx: number, dy: number) => {
        for (let up = doc.nodes[nid]?.parent; up && doc.nodes[up]; up = doc.nodes[up].parent) {
          const m = moved.get(up);
          if (m) return { dx: dx - m.dx, dy: dy - m.dy };
        }
        return { dx, dy };
      };
      for (const [path, nid] of after) {
        const oid = before.get(path);
        const target = newEl.querySelector<HTMLElement>(`[data-node="${nid}"]`);
        if (!target) continue;
        if (!oid) {
          // a layer only on the new screen fades in from nothing to its own opacity (a parked opacity-0 layer stays unseen)
          const own = doc.nodes[nid]?.opacity ?? 1;
          if (t.type === 'SMART_ANIMATE' && own > 0) run(target, (p) => ({ opacity: own * Math.max(0, Math.min(1, p)) }));
          continue;
        }
        matched.add(oid);
        const a = doc.nodes[oid];
        const b = doc.nodes[nid];
        if (!a || !b) continue;
        const pa = absPos(doc, oid);
        const pb = absPos(doc, nid);
        const fullX = pa.x - p0.x - (pb.x - p1.x);
        const fullY = pa.y - p0.y - (pb.y - p1.y);
        const { dx, dy } = ownMove(nid, fullX, fullY);
        const sx = b.w ? a.w / b.w : 1;
        const sy = b.h ? a.h / b.h : 1;
        // a changed solid fill (or text colour) blends from the old colour to the new one, as Figma does
        const ca = solidOf(a);
        const cb = solidOf(b);
        const recolour = ca && cb && (ca[0] !== cb[0] || ca[1] !== cb[1] || ca[2] !== cb[2] || ca[3] !== cb[3]) && !b.svg && !['VECTOR', 'POLYGON', 'STAR', 'LINE', 'ARROW'].includes(b.type);
        const same = Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01 && Math.abs(sx - 1) < 0.001 && Math.abs(sy - 1) < 0.001 && a.rotation === b.rotation && a.opacity === b.opacity && !recolour;
        if (same) continue;
        moved.set(nid, { dx: fullX, dy: fullY });
        const origin = target.style.transformOrigin;
        target.style.transformOrigin = '0 0';
        cleanups.push(() => void (target.style.transformOrigin = origin));
        const colourKey = b.type === 'TEXT' ? 'color' : 'backgroundColor';
        run(target, (p) => ({
          transform: `translate(${lerp(dx, 0, p)}px, ${lerp(dy, 0, p)}px) scale(${lerp(sx, 1, p)}, ${lerp(sy, 1, p)}) rotate(${lerp(a.rotation - b.rotation, 0, p)}deg)`,
          opacity: Math.max(0, Math.min(1, lerp(a.opacity, b.opacity, p))),
          ...(recolour ? { [colourKey]: mixRgb(ca!, cb!, p) } : {}),
        }));
      }
      if (t.type === 'SMART_ANIMATE') {
        // the old screen sits on top but paints only its old-only layers, each fading out; the old frame itself and
        // its matched layers vanish at once (their twins animate on the new screen), so a layer that didn't change
        // shows exactly as on the static screens all the way through. Visibility, which children can override.
        oldEl.style.background = 'transparent';
        oldEl.style.zIndex = '2';
        oldEl.style.pointerEvents = 'none';
        const oldRoot = oldEl.querySelector<HTMLElement>(`[data-node="${stage.prev}"]`);
        if (oldRoot) oldRoot.style.visibility = 'hidden';
        for (const oid of matched) {
          const el2 = oldEl.querySelector<HTMLElement>(`[data-node="${oid}"]`);
          if (el2) el2.style.visibility = 'hidden';
        }
        for (const [, oid] of before) {
          if (matched.has(oid)) continue;
          const el2 = oldEl.querySelector<HTMLElement>(`[data-node="${oid}"]`);
          if (!el2) continue;
          // fade only the outermost old-only layer (a nested one rides on its parent's fade and inherits its
          // visibility; marking it visible too would leave it painting crisp on the old screen, over everything)
          const par = doc.nodes[oid]?.parent;
          if (!par || par === stage.prev || matched.has(par)) {
            // it fades out from its own opacity; one that was already invisible stays so
            const own = doc.nodes[oid]?.opacity ?? 1;
            if (own <= 0) continue;
            el2.style.visibility = 'visible';
            // keep its place in the layer order: fade a copy inside the new screen, under the layers that were
            // above it (an Ask AI pill fades under the drawer sliding in, not over it), as Figma does
            const twinPar = par === stage.prev ? rt.cur : par ? newOf.get(par) : undefined;
            const host = twinPar ? newEl.querySelector<HTMLElement>(`[data-node="${twinPar}"]`) : null;
            if (host && par) {
              const sibs = doc.nodes[par]?.children ?? [];
              const after = sibs.slice(sibs.indexOf(oid) + 1).map((x) => newOf.get(x)).find(Boolean);
              const anchor = after ? host.querySelector<HTMLElement>(`[data-node="${after}"]`) : null;
              const clone = el2.cloneNode(true) as HTMLElement;
              clone.setAttribute('data-smart-ghost', '');
              clone.style.pointerEvents = 'none';
              if (anchor?.parentElement) anchor.parentElement.insertBefore(clone, anchor);
              else (el2.parentElement && host.querySelector(':scope > *') ? host.firstElementChild!.parentElement! : host).appendChild(clone);
              cleanups.push(() => clone.remove());
              el2.style.visibility = 'hidden';
              run(clone, (p) => ({ opacity: own * Math.max(0, 1 - p) }), 0.6);
            } else run(el2, (p) => ({ opacity: own * Math.max(0, 1 - p) }), 0.6);
          }
        }
        // the frames' own fills: when they differ, the old one cross-fades out under the new screen's layers
        const newRoot = newEl.querySelector<HTMLElement>(`[data-node="${rt.cur}"]`);
        if (oldRoot && newRoot && JSON.stringify(doc.nodes[stage.prev]?.fills) !== JSON.stringify(doc.nodes[rt.cur]?.fills)) {
          const cs = getComputedStyle(oldRoot);
          const fade = document.createElement('div');
          fade.setAttribute('data-smart-fill', '');
          Object.assign(fade.style, { position: 'absolute', inset: '0', pointerEvents: 'none', backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition, backgroundRepeat: cs.backgroundRepeat, borderRadius: cs.borderRadius });
          newRoot.insertBefore(fade, newRoot.firstChild);
          run(fade, (p) => ({ opacity: Math.max(0, 1 - p) }));
          cleanups.push(() => fade.remove());
        }
      }
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      // nothing of the transition outlives it: every animation (fill: both) is dropped, so each layer shows exactly
      // as the static screen says, and copies and inline styles go
      anims.forEach((a) => a.cancel());
      cleanups.forEach((f) => f());
      cleanups.length = 0;
      setStage((s) => (s.prev ? { ...s, prev: null, transition: null } : s));
    };
    Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(finish);
    const guard = window.setTimeout(finish, ms + 100);
    return () => {
      window.clearTimeout(guard);
      anims.forEach((a) => a.cancel());
      cleanups.forEach((f) => f());
    };
  }, [stage.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Change to: the instance's layers animate from their measured old boxes to their new ones (FLIP), with the
  // action's transition; layers new to the variant fade in
  useLayoutEffect(() => {
    const pf = pendingFlip.current;
    if (!pf) return;
    pendingFlip.current = null;
    const instEl = stageRef.current?.querySelector<HTMLElement>(`[data-node="${pf.inst}"]`);
    if (!instEl) return;
    const k = kRef.current || 1;
    const anims: Animation[] = [];
    const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
    const els: [HTMLElement, string][] = [[instEl, ''], ...[...instEl.querySelectorAll<HTMLElement>('[data-node]')].map((el): [HTMLElement, string] => [el, namePath(shown, el.getAttribute('data-node')!, pf.inst)])];
    const seen = new Set<string>();
    for (const [el, path] of els) {
      if (seen.has(path)) continue;
      seen.add(path);
      const was = pf.rects.get(path);
      if (!was) {
        if (pf.t.type === 'SMART_ANIMATE' || pf.t.type === 'DISSOLVE') anims.push(animateWith(el, pf.t, (p) => ({ opacity: clamp01(p) })));
        continue;
      }
      const now = el.getBoundingClientRect();
      const dx = (was.left - now.left) / k;
      const dy = (was.top - now.top) / k;
      const sx = now.width ? was.width / now.width : 1;
      const sy = now.height ? was.height / now.height : 1;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) continue;
      if (pf.t.type === 'DISSOLVE') {
        anims.push(animateWith(el, pf.t, (p) => ({ opacity: clamp01(p) })));
        continue;
      }
      el.style.transformOrigin = '0 0';
      anims.push(animateWith(el, pf.t, (p) => ({ transform: `translate(${lerp(dx, 0, p)}px, ${lerp(dy, 0, p)}px) scale(${lerp(sx, 1, p)}, ${lerp(sy, 1, p)})` })));
    }
    return () => anims.forEach((a) => a.cancel());
  }, [rt.variants]); // eslint-disable-line react-hooks/exhaustive-deps

  // an overlay plays its entrance when it appears: the box with the action's transition, the backdrop fading in
  useLayoutEffect(() => {
    const added = rt.overlays.filter((o) => !prevOverlays.current.includes(o));
    prevOverlays.current = rt.overlays;
    const anims: Animation[] = [];
    for (const id of added) {
      const t = overlayFx.current.get(id);
      const el = stageRef.current?.querySelector<HTMLElement>(`[data-overlay="${id}"]`);
      const box = el?.querySelector<HTMLElement>('[data-overlay-box]');
      if (!t || t.type === 'INSTANT' || !el || !box) continue;
      const o = doc.nodes[id];
      anims.push(animateWith(box, t, overlayEntrance(t, o?.w ?? 0, o?.h ?? 0)));
      const bd = el.querySelector<HTMLElement>('[data-backdrop]:not([data-backdrop-clear])');
      if (bd) anims.push(animateWith(bd, t, (p) => ({ opacity: clamp01(p) * (parseFloat(bd.style.opacity || '0.25') || 0.25) })));
    }
    return () => anims.forEach((a) => a.cancel());
  }, [rt.overlays, doc]);

  /* ---------- rendering ---------- */
  const n = rt.cur ? shown.nodes[rt.cur] : null;
  const i = rt.cur ? screens.indexOf(rt.cur) : -1;
  const spots = useMemo(() => hotspots(shown, pageId), [shown, pageId]);
  const hintCss = '';
  const cursorCss = spots.map((s) => `[data-screen] [data-node="${s.id}"]{cursor:pointer}`).join('');

  const screen = (id: string, role: 'cur' | 'old') => {
    const f = shown.nodes[id];
    if (!f) return null;
    const ov = f.overflow ?? 'NONE';
    const style: CSSProperties = {
      position: 'absolute',
      left: 0,
      top: 0,
      width: f.w,
      height: f.h,
      overflowX: ov === 'HORIZONTAL' || ov === 'BOTH' ? 'auto' : 'hidden',
      overflowY: ov === 'VERTICAL' || ov === 'BOTH' ? 'auto' : 'hidden',
      zIndex: role === 'cur' ? 1 : 0,
      background: role === 'old' ? '#000' : undefined,
    };
    return (
      <div key={`${role}-${id}`} data-screen={role} data-scroller={ov !== 'NONE' ? '' : undefined} style={style} onScroll={ov !== 'NONE' ? (e) => pinScroll(e.currentTarget, f) : undefined}>
        <NodeView id={id} doc={shown} root />
      </div>
    );
  };
  /** Figma's scroll behaviour: Fixed children stay where they are on screen, Sticky ones pin once they reach the top or left. */
  const pinScroll = (el: HTMLElement, f: BNode) => {
    const top = el.scrollTop;
    const left = el.scrollLeft;
    for (const cid of f.children) {
      const c = shown.nodes[cid];
      if (!c?.scrollBehavior) continue;
      const node = el.querySelector<HTMLElement>(`[data-node="${cid}"]`);
      if (!node) continue;
      const dy = c.scrollBehavior === 'FIXED' ? top : Math.max(0, top - c.y);
      const dx = c.scrollBehavior === 'FIXED' ? left : Math.max(0, left - c.x);
      node.style.translate = dx || dy ? `${dx}px ${dy}px` : '';
      node.style.zIndex = '3';
    }
  };
  const overlayBox = (id: string): CSSProperties => {
    const o = shown.nodes[id];
    const s = overlayOf(o.overlay);
    const W = n?.w ?? 0;
    const H = n?.h ?? 0;
    const pos = s.position;
    const m = overlayAt.current.get(id) ?? { x: s.x, y: s.y };
    const x = pos === 'MANUAL' ? m.x : /LEFT/.test(pos) ? 0 : /RIGHT/.test(pos) ? W - o.w : (W - o.w) / 2;
    const y = pos === 'MANUAL' ? m.y : /TOP/.test(pos) ? 0 : /BOTTOM/.test(pos) ? H - o.h : (H - o.h) / 2;
    return { position: 'absolute', left: x, top: y, width: o.w, height: o.h, zIndex: 5, pointerEvents: 'auto' };
  };
  const stageBody = (k: number) => {
    kRef.current = k;
    return n ? (
      <div
        ref={stageRef}
        data-player-stage
        style={{ position: 'relative', width: n.w * k, height: n.h * k, overflow: 'hidden', boxShadow: windowed ? undefined : '0 10px 40px rgba(0,0,0,.4)' }}
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerLeave}
      >
        <div style={{ transform: `scale(${k})`, transformOrigin: '0 0', position: 'absolute', left: 0, top: 0, width: n.w, height: n.h }}>
          <PlayMedia.Provider value={true}>
          {stage.prev && stage.prev !== rt.cur && screen(stage.prev, 'old')}
          {screen(rt.cur, 'cur')}
          {rt.overlays.map((id) => {
            const o = shown.nodes[id];
            if (!o) return null;
            const s = overlayOf(o.overlay);
            // no background and no close-outside: the screen underneath stays clickable (Figma)
            return (
              <div key={id} data-screen="overlay" data-overlay={id} style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }}>
                {(s.background || s.closeOutside) && (
                  <div
                    data-backdrop
                    data-backdrop-clear={s.background ? undefined : ''}
                    style={{ position: 'absolute', inset: 0, background: s.background ? s.bgColor : 'transparent', opacity: s.background ? s.bgOpacity : 1, pointerEvents: 'auto' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (s.closeOutside) closeOverlay(id, overlayFx.current.get(id), () => update((r) => ({ ...r, overlays: r.overlays.filter((x) => x !== id) })));
                    }}
                  />
                )}
                <div data-overlay-box style={overlayBox(id)}>
                  <NodeView id={id} doc={shown} root />
                </div>
              </div>
            );
          })}
          </PlayMedia.Provider>
        </div>
        <style>{cursorCss + hintCss}</style>
      </div>
    ) : null;
  };

  const restart = () => {
    reverts.current.clear();
    scrollMem.current.clear();
    pendingScroll.current = { dest: start, to: 'reset' };
    update(() => ({ cur: start, history: [], overlays: [], variants: {}, modes: {}, vars: {} }));
    setStage((s) => ({ prev: null, transition: null, key: s.key + 1 }));
  };
  restartRef.current = restart;
  shortcutsRef.current = opts.shortcuts;
  const playFlow = (startAt: string) => {
    reverts.current.clear();
    scrollMem.current.clear();
    pendingScroll.current = { dest: startAt, to: 'reset' };
    update(() => ({ cur: startAt, history: [], overlays: [], variants: {}, modes: {}, vars: {} }));
    setStage((s) => ({ prev: null, transition: null, key: s.key + 1 }));
  };
  const flowPicker = flows.length > 1 && (
    <select className="h-7 rounded bg-[#2c2c2c] px-2 text-[12px] text-white" value={flows.find((f) => f.start === rt.cur)?.id ?? ''} onChange={(e) => playFlow(flows.find((f) => f.id === e.target.value)!.start)}>
      {!flows.some((f) => f.start === rt.cur) && <option value="">Flow</option>}
      {flows.map((f) => (
        <option key={f.id} value={f.id}>
          {f.name}
        </option>
      ))}
    </select>
  );

  if (windowed) {
    const W = pw;
    const kw = n ? Math.min((W - 24) / n.w, (size.h - 220) / n.h) : 1;
    const btn = 'grid size-8 place-items-center rounded-md text-[#d9d9d9] hover:bg-[#3a3a3a] disabled:opacity-35';
    return (
      <div data-board-preview className="fixed right-[300px] top-16 z-[90] flex flex-col overflow-hidden rounded-xl border border-[#3a3a3a] bg-[#1e1e1e] text-white shadow-[0_20px_60px_rgba(0,0,0,.55)]" style={{ width: W }}>
        <span
          aria-hidden
          className="absolute bottom-0 left-0 z-10 size-4 cursor-nesw-resize"
          onPointerDown={(e) => {
            e.preventDefault();
            const x0 = e.clientX;
            const w0 = W;
            const mv = (ev: PointerEvent) => setPw(Math.max(320, Math.min(window.innerWidth - 340, w0 + (x0 - ev.clientX))));
            const up = () => (window.removeEventListener('pointermove', mv), window.removeEventListener('pointerup', up));
            window.addEventListener('pointermove', mv);
            window.addEventListener('pointerup', up);
          }}
        />
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-[#333] px-2">
          <button className={btn} disabled={!rt.history.length} onClick={() => run([{ type: 'BACK' }], rt.cur)} aria-label="Back" title="Back">
            <ChevronLeft size={16} />
          </button>
          <button className={btn} disabled={i < 0 || i >= screens.length - 1} onClick={() => go(screens[i + 1], undefined, true)} aria-label="Next frame" title="Next frame">
            <ChevronRight size={16} />
          </button>
          <button className={btn} onClick={restart} aria-label="Restart" title="Restart (R)">
            <RotateCcw size={15} />
          </button>
          {flowPicker}
          <span className="ml-1 min-w-0 flex-1 truncate text-[12px] text-[#bdbdbd]">{n?.name ?? 'No frames on this page'}</span>
          {onFull && (
            <button className={btn} onClick={onFull} aria-label="Open full preview" title="Full preview">
              <Maximize2 size={14} />
            </button>
          )}
          <button className={btn} onClick={close} aria-label="Close preview" title="Close (Shift+Space)">
            <X size={15} />
          </button>
        </div>
        <div className="grid place-items-center bg-black p-3">{n ? stageBody(kw) : <span className="py-16 text-[12px] text-[#8c8c8c]">Add a frame to preview it.</span>}</div>
      </div>
    );
  }
  // Figma's prototype settings: screens play inside the chosen device, on the chosen background
  const fileSettings = doc.pages.find((p) => p.id === pageId)?.proto ?? {};
  const settings = devPick ? { ...fileSettings, device: devPick } : fileSettings;
  const device = deviceOf(settings);
  hasDevice.current = !!device;
  const fileDev = DEVICES.find((d) => d.id === fileSettings.device && d.w > 0);
  const bg = settings.bg ?? '#1E1E1E';
  const side = flowsOpen && !opts.hideUI ? 240 : 0;
  const AW = size.w - side;
  const AH = size.h - (opts.hideUI ? 0 : 48);
  const padW = opts.hideUI ? 0 : 80;
  const padH = opts.hideUI ? 0 : 100;
  const bezel = device?.bezel ? 12 : 0;
  const vw = device ? device.w + bezel * 2 : (n?.w ?? 1);
  const vh = device ? device.h + bezel * 2 : (n?.h ?? 1);
  // Figma's scaling options; Responsive has no layout engine here, so it fits the width like Fit width
  const kView =
    opts.scaling === 'actual' ? 1 : opts.scaling === 'fit' ? Math.min((AW - padW) / vw, (AH - padH) / vh) : opts.scaling === 'fill' ? Math.max(AW / vw, AH / vh) : (AW - padW) / vw;
  const k = n ? (device ? kView * Math.min(1, device.w / n.w) : kView) : 1;
  const curFlow = flows.find((f) => f.start === rt.cur) ?? flows.find((f) => f.start === start);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void rootRef.current?.requestFullscreen?.().catch(() => {});
  };
  return (
    <div ref={rootRef} data-player className="fixed inset-0 z-[100] flex text-white" style={{ background: bg }}>
      {side > 0 && (
        <aside data-player-flows className="flex w-[240px] shrink-0 flex-col border-r border-[#383838] bg-[#2c2c2c] text-[12px]">
          <div className="flex h-12 items-center px-4 font-semibold">Flows</div>
          <div className="flex flex-col gap-0.5 px-2">
            {!flows.length && <div className="px-2 py-1 text-[#8c8c8c]">No flows on this page</div>}
            {flows.map((f) => (
              <button key={f.id} type="button" data-player-flow={f.start} className={`flex flex-col items-start gap-1 rounded-[6px] px-2 py-2 text-left hover:bg-[#383838] ${curFlow?.id === f.id ? 'bg-[#383838]' : ''}`} onClick={() => playFlow(f.start)}>
                <span className="font-medium">{f.name}</span>
                {doc.nodes[f.start]?.flowDescription && (
                  <span className="text-[11px] leading-snug text-[#b3b3b3]">
                    <FlowDescription text={doc.nodes[f.start].flowDescription!} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </aside>
      )}
      {hint && (
        <div data-player-hints className="pointer-events-none fixed inset-0 z-[105]">
          <style>{'@keyframes player-hint{0%,35%{opacity:1}100%{opacity:0}}'}</style>
          {hint.map((r, j) => (
            <div key={j} data-player-hint className="fixed rounded-[2px]" style={{ left: r.x, top: r.y, width: r.w, height: r.h, background: 'rgba(13,153,255,0.3)', boxShadow: 'inset 0 0 0 1px rgba(13,153,255,0.6)', animation: 'player-hint 1s ease-out forwards' }} />
          ))}
        </div>
      )}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {!opts.hideUI && (
          <header data-player-bar className="relative flex h-12 shrink-0 items-center gap-1 border-b border-[#383838] bg-[#2c2c2c] px-2 text-[12px]">
            <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" style={flowsOpen ? { background: '#383838' } : undefined} aria-label="Flows" title="Flows" onClick={() => setFlowsOpen((o) => !o)}>
              <PanelLeft size={15} />
            </button>
            {/* Figma: the comment toggle sits beside the flows toggle */}
            {onComments && (
              <button type="button" data-player-comments className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" aria-label="Comments" title="Comments" onClick={onComments}>
                <MessageCircle size={15} />
              </button>
            )}
            <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2">
              <span className="font-medium">{curFlow?.name ?? n?.name ?? 'No frames on this page'}</span>
              {flowPicker && <FlowMenu flows={flows} cur={curFlow?.id} onPick={(st) => playFlow(st)} />}
            </div>
            <div className="ml-auto flex items-center gap-1">
              {shareUrl && <ShareMenu url={shareUrl(curFlow?.start ?? rt.cur)} />}
              <OptionsMenu opts={opts} setOpts={setOpts} />
              <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" aria-label={isFull ? 'Exit full screen' : 'Full screen'} title={isFull ? 'Exit full screen' : 'Full screen'} onClick={toggleFull}>
                {isFull ? <Minimize size={14} /> : <Maximize size={14} />}
              </button>
              <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" aria-label="Close" title={tab ? 'Close' : 'Close (Esc)'} onClick={close}>
                <X size={15} />
              </button>
            </div>
          </header>
        )}
        <div data-player-viewport className={`flex min-h-0 flex-1 ${opts.scaling === 'fitWidth' || opts.scaling === 'responsive' || opts.scaling === 'actual' ? 'overflow-auto' : 'overflow-hidden'}`}>
          <div className="m-auto grid shrink-0 place-items-center" style={{ padding: opts.hideUI || opts.scaling === 'fill' ? 0 : 24 }}>
            {device ? (
              <div
                data-player-device={device.id}
                className="grid place-items-center overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,.5)]"
                style={{ width: vw * kView, height: vh * kView, borderRadius: device.bezel ? (device.radius + bezel) * kView : 0, padding: bezel * kView, background: device.bezel ?? 'transparent' }}
              >
                <div className="flex items-start justify-center overflow-hidden bg-black" style={{ width: device.w * kView, height: device.h * kView, borderRadius: device.radius * kView }}>
                  {stageBody(k)}
                </div>
              </div>
            ) : (
              stageBody(k)
            )}
          </div>
        </div>
        {!opts.hideUI && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
              <div className="pointer-events-auto flex h-10 items-center rounded-[10px] bg-[#2c2c2c] px-1 shadow-[0_4px_16px_rgba(0,0,0,.4)]">
                <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-[#383838] disabled:opacity-35" disabled={!rt.history.length} onClick={() => run([{ type: 'BACK' }], rt.cur)} aria-label="Back" title="Back">
                  <ChevronLeft size={16} />
                </button>
                <span className="mx-0.5 h-5 w-px bg-[#444]" />
                <span className="sr-only" data-player-count>{screens.length ? `${i + 1} / ${screens.length}` : ''}</span>
                <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-[#383838] disabled:opacity-35" disabled={i >= screens.length - 1} onClick={() => go(screens[Math.min(screens.length - 1, i + 1)], undefined, true)} aria-label="Next" title="Next">
                  <ChevronRight size={16} />
                </button>
                {fileDev && (
                  <>
                    <span className="mx-0.5 h-5 w-px bg-[#444]" />
                    <DeviceMenu fileDev={fileDev.id} cur={devPick ?? fileDev.id} onPick={(id) => setDevPick(id === fileDev.id ? null : id)} opts={opts} setOpts={setOpts} />
                  </>
                )}
              </div>
            </div>
            <button type="button" className="absolute bottom-4 right-4 flex h-8 items-center gap-1.5 rounded-[8px] bg-[#2c2c2c] px-2.5 text-[12px] shadow-[0_4px_16px_rgba(0,0,0,.4)] hover:bg-[#383838]" onClick={restart} aria-label="Restart" title="Restart (R)">
              <RotateCcw size={13} /> Restart <span className="text-[#8c8c8c]">R</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- player chrome: Share, Options (scaling, advanced settings, Hide UI) and the flow menu ---------- */

/** Figma's blue Share button in the player bar: the prototype's link and Copy link. */
function ShareMenu({ url }: { url: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="relative mr-1">
      <button type="button" data-player-share className="h-7 rounded-[6px] bg-[#0d99ff] px-3 text-[11.5px] font-medium text-white hover:bg-[#0b85e0]" onClick={() => setOpen((o) => !o)}>
        Share prototype
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-[110]" onPointerDown={() => setOpen(false)} />
          <div data-player-share-menu className="absolute right-0 top-[calc(100%+6px)] z-[111] w-[320px] rounded-[13px] bg-[#2c2c2c] p-3 text-[11.5px] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40">
            <div className="mb-2 font-semibold">Share this prototype</div>
            <div className="flex items-center gap-2">
              <input readOnly value={url} aria-label="Prototype link" className="h-7 min-w-0 flex-1 rounded-[5px] bg-[#383838] px-2 text-[11px] text-[#e6e6e6] outline-none" onFocus={(e) => e.currentTarget.select()} />
              <button type="button" data-player-copy-link className="flex h-7 shrink-0 items-center gap-1.5 rounded-[6px] border border-[#4a4a4a] px-2.5 hover:bg-[#383838]" onClick={copy}>
                <Link2 size={13} />
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

type Scaling = 'actual' | 'fit' | 'fitWidth' | 'responsive' | 'fill';
interface PlayerOpts {
  scaling: Scaling;
  shortcuts: boolean;
  hints: boolean;
  hideUI: boolean;
}
const OPTS_KEY = 'board.player.options';
function loadOpts(): PlayerOpts {
  const base: PlayerOpts = { scaling: 'fit', shortcuts: true, hints: true, hideUI: false };
  try {
    const raw = localStorage.getItem(OPTS_KEY);
    return raw ? { ...base, ...JSON.parse(raw), hideUI: false } : base;
  } catch {
    return base;
  }
}
function saveOpts(o: PlayerOpts): PlayerOpts {
  try {
    localStorage.setItem(OPTS_KEY, JSON.stringify(o));
  } catch {
    /* storage unavailable: the choice lasts this session */
  }
  return o;
}

const SCALING: { id: Scaling; label: string; keys?: string }[][] = [
  [
    { id: 'actual', label: 'Actual size (100%)' },
    { id: 'fit', label: 'Fit width and height', keys: 'Z' },
  ],
  [
    { id: 'fitWidth', label: 'Fit width' },
    { id: 'responsive', label: 'Responsive' },
    { id: 'fill', label: 'Fill screen' },
  ],
];

function OptionsMenu({ opts, setOpts }: { opts: PlayerOpts; setOpts: (p: Partial<PlayerOpts>) => void }) {
  const [open, setOpen] = useState(false);
  const [adv, setAdv] = useState(false);
  const item = 'flex h-6 w-full items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left hover:bg-[#0d99ff]';
  return (
    <div className="relative">
      <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-[#383838]" style={open ? { background: '#383838' } : undefined} aria-label="Options" title="Options" onClick={() => (setOpen((o) => !o), setAdv(false))}>
        <SlidersHorizontal size={15} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-[110]" onPointerDown={() => setOpen(false)} />
          <div data-player-options className="absolute right-0 top-10 z-[111] w-[204px] rounded-[12px] bg-[#1e1e1e] p-2 text-[12px] shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
            {SCALING.map((g, gi) => (
              <div key={gi} className={gi ? 'mt-1.5 border-t border-white/10 pt-1.5' : ''}>
                <div className="flex h-6 items-center pl-6 text-[11px] text-[#8c8c8c]">{gi ? 'Other scaling options' : 'Recommended'}</div>
                {g.map((sc) => (
                  <button key={sc.id} type="button" role="menuitemradio" aria-checked={opts.scaling === sc.id} className={item} onClick={() => (setOpts({ scaling: sc.id }), setOpen(false))}>
                    <span className="grid w-3.5 place-items-center">{opts.scaling === sc.id && <Check size={11} />}</span>
                    <span className="flex-1">{sc.label}</span>
                    {sc.keys && <span className="text-[11px] opacity-60">{sc.keys}</span>}
                  </button>
                ))}
              </div>
            ))}
            <div className="relative mt-1.5 border-t border-white/10 pt-1.5">
              <button type="button" className={item} style={adv ? { background: '#0d99ff' } : undefined} onClick={() => setAdv((a) => !a)} onPointerEnter={() => setAdv(true)}>
                <span className="w-3.5" />
                <span className="flex-1">Advanced settings</span>
                <Caret size={11} />
              </button>
              {adv && (
                <div data-player-advanced className="absolute right-[calc(100%+6px)] top-1 w-[190px] rounded-[12px] bg-[#1e1e1e] p-2 shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
                  {(
                    [
                      ['shortcuts', 'Enable Figma shortcuts'],
                      ['hints', 'Show hotspot hints on click'],
                    ] as const
                  ).map(([key, label]) => (
                    <button key={key} type="button" role="menuitemcheckbox" aria-checked={opts[key]} className={item} onClick={() => setOpts({ [key]: !opts[key] })}>
                      <span className="grid w-3.5 place-items-center">{opts[key] && <Check size={11} />}</span>
                      <span className="flex-1">{label}</span>
                    </button>
                  ))}
                </div>
              )}
              <button type="button" className={item} onPointerEnter={() => setAdv(false)} onClick={() => (setOpts({ hideUI: true }), setOpen(false))}>
                <span className="w-3.5" />
                <span className="flex-1">Hide UI</span>
                <span className="text-[11px] opacity-60">{'⌘\\'}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** Figma's device menu in the player's bottom bar: the file's default device, the others of its kind, then the scaling
 *  options as Figma words them with a device, and Advanced settings. */
function DeviceMenu({ fileDev, cur, onPick, opts, setOpts }: { fileDev: string; cur: string; onPick: (id: string) => void; opts: PlayerOpts; setOpts: (p: Partial<PlayerOpts>) => void }) {
  const [open, setOpen] = useState(false);
  const [adv, setAdv] = useState(false);
  const base = DEVICES.find((d) => d.id === fileDev)!;
  const others = DEVICES.filter((d) => d.group === base.group && d.id !== fileDev && d.w > 0);
  const curDev = DEVICES.find((d) => d.id === cur) ?? base;
  const item = 'flex h-7 w-full items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left hover:bg-[#0d99ff]';
  const head = 'flex h-7 items-center pl-6 text-[11.5px] text-[#8c8c8c]';
  const dev = (d: (typeof DEVICES)[number]) => (
    <button key={d.id} type="button" role="menuitemradio" aria-checked={cur === d.id} className={`${item} ${cur === d.id ? 'bg-[#0d99ff]' : ''}`} onClick={() => (onPick(d.id), setOpen(false))}>
      <span className="grid w-3.5 place-items-center">{cur === d.id && <Check size={11} />}</span>
      <span className="flex-1">
        {d.label} {d.w}×{d.h}
      </span>
    </button>
  );
  const scale = (id: Scaling, label: string, keys?: string) => (
    <button type="button" role="menuitemradio" aria-checked={opts.scaling === id} className={item} onPointerEnter={() => setAdv(false)} onClick={() => (setOpts({ scaling: id }), setOpen(false))}>
      <span className="grid w-3.5 place-items-center">{opts.scaling === id && <Check size={11} />}</span>
      <span className="flex-1">{label}</span>
      {keys && <span className="text-[11px] opacity-60">{keys}</span>}
    </button>
  );
  return (
    <div className="relative">
      <button type="button" data-player-device-menu className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] hover:bg-[#383838]" style={open ? { background: '#383838' } : undefined} aria-label="Device" onClick={() => (setOpen((o) => !o), setAdv(false))}>
        {curDev.label}
        <ChevronRight size={12} className="rotate-90" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-[110]" onPointerDown={() => setOpen(false)} />
          <div data-player-devices className="absolute bottom-[calc(100%+10px)] left-1/2 z-[111] w-[264px] whitespace-nowrap -translate-x-1/2 rounded-[12px] bg-[#1e1e1e] p-2 text-[12px] text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
            <div className={head}>Default device</div>
            {dev(base)}
            {others.length > 0 && <div className="mt-1.5 border-t border-white/10 pt-1.5">{others.map(dev)}</div>}
            <div className="mt-1.5 border-t border-white/10 pt-1.5">
              <div className={head}>Recommended</div>
              {scale('fit', 'Fit device on screen')}
              {scale('fill', 'Zoom device to fill screen', 'Z')}
            </div>
            <div className="mt-1.5 border-t border-white/10 pt-1.5">
              <div className={head}>Other scaling options</div>
              {scale('actual', 'Show device at 100%')}
            </div>
            <div className="relative mt-1.5 border-t border-white/10 pt-1.5">
              <button type="button" className={item} style={adv ? { background: '#0d99ff' } : undefined} onClick={() => setAdv((a) => !a)} onPointerEnter={() => setAdv(true)}>
                <span className="w-3.5" />
                <span className="flex-1">Advanced settings</span>
                <Caret size={11} />
              </button>
              {adv && (
                <div data-player-advanced className="absolute bottom-0 left-[calc(100%+6px)] w-[190px] rounded-[12px] bg-[#1e1e1e] p-2 shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
                  {(
                    [
                      ['shortcuts', 'Enable Figma shortcuts'],
                      ['hints', 'Show hotspot hints on click'],
                    ] as const
                  ).map(([key, label]) => (
                    <button key={key} type="button" role="menuitemcheckbox" aria-checked={opts[key]} className={item} onClick={() => setOpts({ [key]: !opts[key] })}>
                      <span className="grid w-3.5 place-items-center">{opts[key] && <Check size={11} />}</span>
                      <span className="flex-1">{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function FlowMenu({ flows, cur, onPick }: { flows: { id: string; start: string; name: string }[]; cur?: string; onPick: (start: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" className="grid size-6 place-items-center rounded-md text-[#b3b3b3] hover:bg-[#383838]" aria-label="Choose flow" title="Flows" onClick={() => setOpen((o) => !o)}>
        <ChevronRight size={12} className="rotate-90" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-[110]" onPointerDown={() => setOpen(false)} />
          <div data-player-flow-menu className="absolute left-1/2 top-8 z-[111] w-[200px] -translate-x-1/2 rounded-[12px] bg-[#1e1e1e] p-2 text-[12px] shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
            {flows.map((f) => (
              <button key={f.id} type="button" role="menuitemradio" aria-checked={f.id === cur} className="flex h-6 w-full items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left hover:bg-[#0d99ff]" onClick={() => (setOpen(false), onPick(f.start))}>
                <span className="grid w-3.5 place-items-center">{f.id === cur && <Check size={11} />}</span>
                <span className="flex-1 truncate">{f.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export type { BNode };

const MODS = ['Control', 'Alt', 'Shift', 'Meta'];
/** a recorded chord (modifiers + one key code) against a key press: the key and exactly those modifiers.
 *  Older single-code recordings match their code alone. No keys = any key. */
function keyMatches(keys: string[] | undefined, e: KeyboardEvent): boolean {
  if (!keys?.length) return true;
  const mods = keys.filter((k) => MODS.includes(k));
  const code = keys.find((k) => !MODS.includes(k));
  if (!mods.length) return keys.includes(e.code);
  const held = { Control: e.ctrlKey, Alt: e.altKey, Shift: e.shiftKey, Meta: e.metaKey } as Record<string, boolean>;
  return e.code === code && MODS.every((m) => held[m] === mods.includes(m));
}
