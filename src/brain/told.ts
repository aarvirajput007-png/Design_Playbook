/** Told: the owner's side of the brain, derived from the project file, the Styles kit and the taste set. */
import type { Project } from '../studio/types';
import type { Kit } from '../styles/kits';
import type { TasteRef } from '../taste/types';
import type { BrainKit, BrainTold } from './types';

export function kitToBrain(k: Kit): BrainKit {
  return {
    id: k.id,
    name: k.name,
    mode: k.mode,
    fonts: { display: k.fonts.display.family, body: k.fonts.body.family, mono: k.fonts.mono },
    colors: k.colors as unknown as Record<string, string>,
    radius: k.radius,
    spacing: k.spacing,
  };
}

export function tellFromProject(p: Project, kit: Kit | null, refs: TasteRef[]): BrainTold {
  const chosen = new Set(p.taste?.refs ?? []);
  return {
    title: p.title,
    requestType: p.requestType,
    ambition: p.ambition,
    brief: { ...p.brief },
    intents: (p.intents ?? []).map((i) => `${i.op}: ${i.text}`),
    existingScreen: p.existingScreen,
    kit: kit ? kitToBrain(kit) : null,
    taste: refs
      .filter((r) => chosen.has(r.id))
      .map((r) => ({ id: r.id, name: r.name, file: r.files.find((f) => /\.(jpe?g|png|webp)$/i.test(f)), traits: r.traits, take: r.take, note: r.kapilNote, rating: r.yourRating })),
  };
}
