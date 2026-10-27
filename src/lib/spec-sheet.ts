import { useEffect, useState } from 'react';
import type { LibraryItem, PatternLogic, Variation } from '../types';
import { api } from './api';
import { tokenBrief } from './tokens';
import { MOTION } from './motion';

/* ---------- measured specs ---------- */

export interface MeasuredPart {
  name: string;
  w: number;
  h: number;
  padding: string;
  gap: string;
  radius: string;
  fill: string;
  /** Values that are off the 4px grid. */
  offGrid: string[];
}
export interface MeasuredType {
  sample: string;
  size: number;
  line: string;
  weight: number;
  color: string;
  count: number;
}
export interface Measured {
  parts: MeasuredPart[];
  type: MeasuredType[];
  colors: { value: string; count: number }[];
  /** Smallest interactive-looking target, for the touch-target check. */
  minTarget: { w: number; h: number; name: string } | null;
}

const px = (v: string) => Math.round(parseFloat(v) * 10) / 10 || 0;
const four = (n: number) => n === 0 || Math.abs(n / 4 - Math.round(n / 4)) < 0.01 || n === 1 || n === 2 || n === 6 || n === 10;
function hex(c: string): string | null {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = '1'] = m[1].split(/[ ,/]+/).filter(Boolean);
  if (parseFloat(a) < 0.05) return null;
  const h = [r, g, b].map((x) => Math.round(parseFloat(x)).toString(16).padStart(2, '0')).join('');
  return `#${h}${parseFloat(a) < 1 ? ` ${Math.round(parseFloat(a) * 100)}%` : ''}`;
}
function box(cs: CSSStyleDeclaration, side: 'padding'): string {
  const t = px(cs[`${side}Top`]), r = px(cs[`${side}Right`]), b = px(cs[`${side}Bottom`]), l = px(cs[`${side}Left`]);
  if (t === r && r === b && b === l) return `${t}`;
  if (t === b && l === r) return `${t} ${r}`;
  return `${t} ${r} ${b} ${l}`;
}

/** Reads real sizes, spacing, type and colour from a rendered component (unscaled CSS px). */
export function measure(root: HTMLElement): Measured {
  const parts: MeasuredPart[] = [];
  const named = [root, ...root.querySelectorAll<HTMLElement>('[data-m]')].slice(0, 12);
  for (const el of named) {
    const cs = getComputedStyle(el);
    const pad = box(cs, 'padding');
    const gap = cs.display.includes('flex') || cs.display.includes('grid') ? (cs.rowGap === cs.columnGap ? px(cs.rowGap) : `${px(cs.rowGap)} / ${px(cs.columnGap)}`) : 0;
    const off = [...pad.split(' ').map(Number), ...(typeof gap === 'number' ? [gap] : [])].filter((n) => !four(n)).map((n) => `${n}`);
    parts.push({
      name: el === root ? 'Root' : el.dataset.m!.replace(/-/g, ' '),
      w: el.offsetWidth,
      h: el.offsetHeight,
      padding: pad,
      gap: String(gap),
      radius: `${px(cs.borderTopLeftRadius)}`,
      fill: hex(cs.backgroundColor) ?? '—',
      offGrid: [...new Set(off)],
    });
  }

  const typeMap = new Map<string, MeasuredType>();
  const colorMap = new Map<string, number>();
  let minTarget: Measured['minTarget'] = null;
  const all = [root, ...root.querySelectorAll<HTMLElement>('*')].slice(0, 600);
  for (const el of all) {
    const cs = getComputedStyle(el);
    const bg = hex(cs.backgroundColor);
    if (bg) colorMap.set(bg, (colorMap.get(bg) ?? 0) + 1);
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent!.trim()).map((n) => n.textContent!.trim()).join(' ');
    if (own) {
      const fg = hex(cs.color) ?? cs.color;
      colorMap.set(fg, (colorMap.get(fg) ?? 0) + 1);
      const key = `${cs.fontSize}|${cs.fontWeight}|${cs.lineHeight}|${fg}`;
      const t = typeMap.get(key);
      if (t) t.count++;
      else typeMap.set(key, { sample: own.slice(0, 32), size: px(cs.fontSize), weight: parseInt(cs.fontWeight), line: cs.lineHeight === 'normal' ? 'normal' : `${px(cs.lineHeight)}`, color: fg, count: 1 });
    }
    // buttons and controls: anything that looks tappable
    const tappable = el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || cs.cursor === 'pointer' || /button|btn|cta/i.test(el.dataset.m ?? '');
    if (tappable && el.offsetWidth && el.offsetHeight && (!minTarget || el.offsetHeight < minTarget.h)) minTarget = { w: el.offsetWidth, h: el.offsetHeight, name: el.dataset.m ?? (el.textContent ?? '').trim().slice(0, 20) };
  }
  return {
    parts,
    type: [...typeMap.values()].sort((a, b) => b.size - a.size || b.count - a.count).slice(0, 10),
    colors: [...colorMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([value, count]) => ({ value, count })),
    minTarget,
  };
}

/* ---------- pattern logic (cached) ---------- */

let cache: Record<string, PatternLogic> | null = null;
let pending: Promise<Record<string, PatternLogic>> | null = null;

/** Pattern logic for every item; refetched when the window regains focus so new sheets appear. */
export function useLogic(): Record<string, PatternLogic> {
  const [data, setData] = useState(cache ?? {});
  useEffect(() => {
    const load = () => {
      pending ??= api.logic().finally(() => (pending = null));
      pending.then((d) => {
        cache = d;
        setData(d);
      });
    };
    load();
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, []);
  return data;
}

/* ---------- AI build prompt ---------- */

const PLATFORM_STACK = {
  web: 'React + TypeScript + Tailwind CSS',
  ios: 'SwiftUI (iOS 26)',
  android: 'Jetpack Compose with Material 3',
} as const;

/** A copyable "build this" prompt for Cursor / Claude Code, grounded in the measured spec and the pattern logic. */
export function buildPrompt(item: LibraryItem, v: Variation, logic: PatternLogic | undefined, m: Measured | null): string {
  const p = v.platform;
  const lines: string[] = [];
  lines.push(`Build a ${item.name.toLowerCase()} component — “${v.label}” — in ${PLATFORM_STACK[p]}.`);
  lines.push('');
  lines.push(`Purpose: ${logic?.summary ?? item.description ?? ''}`);
  const note = logic?.notes?.[v.id] ?? v.notes;
  if (note) lines.push(`Design intent: ${note}`);
  if (logic?.anatomy?.length) {
    lines.push('', 'Anatomy (in order):');
    logic.anatomy.forEach((a) => lines.push(`- ${a.part}: ${a.spec}`));
  }
  if (logic?.sizes?.length) {
    lines.push('', `Sizes (${p === 'web' ? 'web, CSS px' : p === 'ios' ? 'iOS, pt' : 'Android, dp'}):`);
    logic.sizes.forEach((s) => lines.push(`- ${s.property}: ${s[p]}`));
  }
  if (m) {
    lines.push('', 'Measured from the reference (match these):');
    m.parts.slice(0, 6).forEach((pt) => lines.push(`- ${pt.name}: ${pt.w}×${pt.h}, padding ${pt.padding}, gap ${pt.gap}, radius ${pt.radius}${pt.fill !== '—' ? `, fill ${pt.fill}` : ''}`));
    if (m.type.length) lines.push(`- Type: ${m.type.slice(0, 5).map((t) => `${t.size}/${t.line} ${t.weight} (“${t.sample.slice(0, 18)}”)`).join('; ')}`);
  }
  if (logic?.states?.length) {
    lines.push('', 'States to implement:');
    logic.states.forEach((s) => lines.push(`- ${s.state}: ${s.guidance}`));
  }
  if (logic?.accessibility?.length) {
    lines.push('', 'Accessibility:');
    logic.accessibility.forEach((a) => lines.push(`- ${a}`));
  }
  if (logic?.motion?.length) {
    lines.push('', 'Motion:');
    logic.motion.forEach((mo) => {
      const pre = MOTION.find((x) => x.id === mo.preset);
      lines.push(`- ${mo.use}: ${pre ? `${pre.duration}ms ${pre.spring ? `spring (stiffness ${pre.spring.stiffness}, damping ${pre.spring.damping})` : pre.easing}` : mo.preset}`);
    });
  }
  const copy = logic?.copy?.slice(0, 4);
  if (copy?.length) {
    lines.push('', 'Use this copy:');
    copy.forEach((c) => lines.push(`- ${c.context}: “${c.text}”`));
  }
  lines.push('', 'Design tokens:', tokenBrief());
  lines.push('', 'Constraints: use the tokens above (no new colours or off-grid spacing), keep it accessible, and make every state reachable via props.');
  return lines.join('\n');
}
