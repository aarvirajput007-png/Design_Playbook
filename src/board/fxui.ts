// Which effect's settings card is open, so the canvas can show that effect's handles (Figma draws the two
// points of a progressive blur on the layer while its card is open).
import { useSyncExternalStore } from 'react';

export interface FxOpen {
  node: string;
  effect: string;
}
let state: FxOpen | null = null;
const subs = new Set<() => void>();
export const fxUI = {
  get: () => state,
  set: (v: FxOpen | null) => {
    if (v?.node === state?.node && v?.effect === state?.effect) return;
    state = v;
    subs.forEach((f) => f());
  },
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
export const useFxOpen = () => useSyncExternalStore(fxUI.subscribe, fxUI.get);
