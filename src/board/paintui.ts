// Which paint the colour popover is editing, so the canvas can draw that paint's handles (Figma shows a
// gradient's axis, ends and stops on the layer while its popover is open) and both agree on the selected stop;
// and whether an image paint is in crop mode (Figma's image edit mode, with its own toolbar).
import { useSyncExternalStore } from 'react';

export interface PaintEdit {
  node: string;
  kind: 'fills' | 'strokes';
  index: number;
}
export interface PaintUIState {
  edit: PaintEdit | null;
  /** the selected gradient stop (index into the paint's stops) */
  stop: number;
  /** image crop mode: the layer and its image paint */
  crop: { node: string; index: number } | null;
}
let state: PaintUIState = { edit: null, stop: 0, crop: null };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export const paintUI = {
  get: () => state,
  setEdit: (e: PaintEdit | null) => {
    if (e?.node === state.edit?.node && e?.kind === state.edit?.kind && e?.index === state.edit?.index) return;
    state = { ...state, edit: e, stop: 0 };
    emit();
  },
  setStop: (i: number) => {
    if (i === state.stop) return;
    state = { ...state, stop: i };
    emit();
  },
  setCrop: (c: PaintUIState['crop']) => {
    if (c?.node === state.crop?.node && c?.index === state.crop?.index) return;
    state = { ...state, crop: c };
    emit();
  },
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
export const usePaintUI = () => useSyncExternalStore(paintUI.subscribe, paintUI.get);
