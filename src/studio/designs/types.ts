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
}
