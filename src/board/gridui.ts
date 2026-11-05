// Figma's grid settings view: which grid frame has it open (it replaces the Design panel) and which track is
// picked, so the canvas can highlight that column or row.
import { useSyncExternalStore } from 'react';

export interface GridUI {
  node: string;
  track: { axis: 'col' | 'row'; i: number } | null;
}
let state: GridUI | null = null;
const subs = new Set<() => void>();
export const gridUI = {
  get: () => state,
  set: (v: GridUI | null) => {
    state = v;
    subs.forEach((f) => f());
  },
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
export const useGridUI = () => useSyncExternalStore(gridUI.subscribe, gridUI.get);
