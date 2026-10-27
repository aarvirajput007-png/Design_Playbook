/**
 * Motion presets. Durations and curves follow Material 3 motion tokens and Apple's default springs;
 * pattern sheets reference these by id.
 */
export interface MotionPreset {
  id: string;
  name: string;
  /** What it's for, in one line. */
  use: string;
  duration: number;
  /** CSS easing, or a spring description when `spring` is set. */
  easing: string;
  /** Spring parameters for Framer Motion / SwiftUI / Compose. */
  spring?: { stiffness: number; damping: number; mass?: number; bounce?: number };
  /** Optional loop (shimmer, pulse). */
  loop?: boolean;
  source: string;
}

export const MOTION: MotionPreset[] = [
  { id: 'instant', name: 'Instant', use: 'Hover, press and focus feedback: colour, opacity, small scale.', duration: 100, easing: 'cubic-bezier(0.2, 0, 0, 1)', source: 'M3 short1–short2' },
  { id: 'standard', name: 'Standard', use: 'Most UI changes that stay on screen: toggles, tabs, expanding rows.', duration: 250, easing: 'cubic-bezier(0.2, 0, 0, 1)', source: 'M3 standard · medium1' },
  { id: 'standard-enter', name: 'Standard enter', use: 'Small elements appearing: menus, tooltips, toasts.', duration: 200, easing: 'cubic-bezier(0, 0, 0, 1)', source: 'M3 standard decelerate' },
  { id: 'standard-exit', name: 'Standard exit', use: 'Elements leaving the screen; exits are faster than entrances.', duration: 150, easing: 'cubic-bezier(0.3, 0, 1, 1)', source: 'M3 standard accelerate' },
  { id: 'emphasized', name: 'Emphasized', use: 'Large, meaningful transitions: sheets, page changes, hero morphs.', duration: 500, easing: 'cubic-bezier(0.2, 0, 0, 1)', source: 'M3 emphasized · long2' },
  { id: 'emphasized-enter', name: 'Emphasized enter', use: 'Dialogs, bottom sheets and drawers sliding in.', duration: 400, easing: 'cubic-bezier(0.05, 0.7, 0.1, 1)', source: 'M3 emphasized decelerate' },
  { id: 'emphasized-exit', name: 'Emphasized exit', use: 'Dialogs and sheets dismissing.', duration: 200, easing: 'cubic-bezier(0.3, 0, 0.8, 0.15)', source: 'M3 emphasized accelerate' },
  { id: 'spring-snappy', name: 'Spring · snappy', use: 'Direct manipulation: drag release, switches, segmented thumbs.', duration: 350, easing: 'spring', spring: { stiffness: 500, damping: 35, bounce: 0.1 }, source: 'SwiftUI .snappy · M3 Expressive fast spatial' },
  { id: 'spring-smooth', name: 'Spring · smooth', use: 'iOS default for sheets, navigation and layout changes.', duration: 500, easing: 'spring', spring: { stiffness: 300, damping: 30, bounce: 0 }, source: 'SwiftUI .smooth (default)' },
  { id: 'spring-bouncy', name: 'Spring · bouncy', use: 'Playful confirmation: likes, success checks, FAB morph.', duration: 600, easing: 'spring', spring: { stiffness: 400, damping: 18, bounce: 0.3 }, source: 'SwiftUI .bouncy · M3 Expressive default spatial' },
  { id: 'fade', name: 'Fade through', use: 'Swapping content in place: tab panels, filter results.', duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)', source: 'M3 fade through' },
  { id: 'shimmer', name: 'Shimmer', use: 'Skeletons and AI "thinking" text; loop until content arrives.', duration: 1500, easing: 'linear', loop: true, source: 'Common skeleton pattern' },
  { id: 'pulse', name: 'Pulse', use: 'Live, recording and listening indicators.', duration: 1200, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', loop: true, source: 'Common status pattern' },
];

export const MOTION_IDS = MOTION.map((m) => m.id);

/** CSS for a preset, as a transition or keyframe hint. */
export function motionCss(m: MotionPreset): string {
  if (m.spring) {
    // CSS has no true spring; linear() approximates it in modern browsers
    return `/* ${m.name}: ${m.use} */\n--motion-${m.id}-duration: ${m.duration}ms;\n--motion-${m.id}-easing: linear(0, 0.25 8%, 0.78 22%, 1.04 35%, 1.02 48%, 1);\ntransition: transform var(--motion-${m.id}-duration) var(--motion-${m.id}-easing);`;
  }
  return `/* ${m.name}: ${m.use} */\n--motion-${m.id}-duration: ${m.duration}ms;\n--motion-${m.id}-easing: ${m.easing};\ntransition: all var(--motion-${m.id}-duration) var(--motion-${m.id}-easing);${m.loop ? `\nanimation-iteration-count: infinite;` : ''}`;
}

/** Framer Motion transition object for a preset. */
export function motionFramer(m: MotionPreset): string {
  if (m.spring) return `// ${m.name}\nconst ${camel(m.id)} = { type: 'spring', stiffness: ${m.spring.stiffness}, damping: ${m.spring.damping}${m.spring.mass ? `, mass: ${m.spring.mass}` : ''} };`;
  const bez = m.easing.match(/cubic-bezier\(([^)]+)\)/)?.[1];
  return `// ${m.name}\nconst ${camel(m.id)} = { duration: ${m.duration / 1000}, ease: ${bez ? `[${bez}]` : `'${m.easing}'`}${m.loop ? ', repeat: Infinity' : ''} };`;
}

/** SwiftUI animation for a preset. */
export function motionSwift(m: MotionPreset): string {
  if (m.spring) return `.animation(.spring(duration: ${m.duration / 1000}, bounce: ${m.spring.bounce ?? 0}), value: state)`;
  const bez = m.easing.match(/cubic-bezier\(([^)]+)\)/)?.[1]?.split(',').map((s) => s.trim());
  const base = bez ? `.timingCurve(${bez.join(', ')}, duration: ${m.duration / 1000})` : `.linear(duration: ${m.duration / 1000})`;
  return `.animation(${base}${m.loop ? '.repeatForever(autoreverses: false)' : ''}, value: state)`;
}

/** Jetpack Compose animationSpec for a preset. */
export function motionCompose(m: MotionPreset): string {
  if (m.spring) return `spring(dampingRatio = ${(m.spring.damping / (2 * Math.sqrt(m.spring.stiffness))).toFixed(2)}f, stiffness = ${m.spring.stiffness}f)`;
  const bez = m.easing.match(/cubic-bezier\(([^)]+)\)/)?.[1]?.split(',').map((s) => `${s.trim()}f`);
  const t = `tween(durationMillis = ${m.duration}, easing = ${bez ? `CubicBezierEasing(${bez.join(', ')})` : 'LinearEasing'})`;
  return m.loop ? `infiniteRepeatable(${t})` : t;
}

const camel = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
