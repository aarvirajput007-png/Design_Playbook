import type { ReactNode } from 'react';
import type { Kit } from '../../styles/kits';
import type { OperationId } from '../../iris/taxonomy';
import type { ComponentUse, SpecialistId } from '../types';

/** A pin marks the element carrying data-pin={n} on its screen and explains it in plain words. */
export interface DesignPin {
  n: number;
  /** Iris technique id */
  tech: string;
  what: string;
  why: string;
  against: string;
}
export interface DesignScreen {
  id: string;
  name: string;
  /** short tab label */
  short?: string;
  C: (p: { k: Kit }) => ReactNode;
  /** today's screen, for Before / After; absent for a screen that is new */
  before?: (p: { k: Kit }) => ReactNode;
  changes?: { added: string[]; changed: string[]; kept: string[] };
  pins: DesignPin[];
  /** which page this screen shows (e.g. 'stock-desktop'): screens with the same page are states of it and must not
   *  move or resize what they share (continuity check). Without it, pages are detected from shared text. */
  page?: string;
}
/** The final design of a Studio project: screens built in a brand kit, from intent first. */
export interface FinalDesign {
  /** a Styles kit id, or '' when the project has no brand kit */
  kit: string;
  direction: 'A' | 'B';
  by: SpecialistId;
  /** what the screens must do, as Iris operations */
  intents: { op: OperationId; text: string }[];
  screens: DesignScreen[];
  /** Arthur's check before handover */
  handover: { served: string[]; open: string[] };
  components: ComponentUse[];
  /** Continuity exceptions: text on the page that may change size or place between two states of the same
   *  page (e.g. chart axis labels when the chart narrows), each with the reason. Everything else must stay put. */
  allowShift?: { text: string; why: string }[];
  /** Basics-gate waivers, each accepted by Noor: the check, a phrase from the finding, and why it's right. */
  waivers?: { check: 'craft' | 'lint' | 'continuity' | 'grid' | 'component' | 'type'; match: string; why: string }[];
}
