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
/** One connection in the prototype: what the user does, on which layer, and what happens. */
export interface ProtoLink {
  /** the screen id and the layer (its data-name) the user acts on */
  from: { screen: string; layer: string };
  trigger?: 'click' | 'hover' | 'key';
  /** for trigger 'key': KeyboardEvent.code, e.g. 'Escape' */
  key?: string;
  /** navigate to a screen, open one as an overlay, or go back / close the overlay */
  action: 'navigate' | 'overlay' | 'back' | 'close';
  /** destination screen id (navigate / overlay) */
  to?: string;
  animation: {
    type: 'instant' | 'dissolve' | 'smart' | 'move-in' | 'push' | 'slide-in';
    /** move-in / push / slide-in: where the new screen comes from */
    from?: 'left' | 'right' | 'top' | 'bottom';
    ms: number;
    easing: 'ease-out' | 'ease-in-out' | 'ease-in' | 'linear' | 'gentle';
  };
  /** why this motion, in a sentence (Elena) */
  why: string;
}
export interface Prototype {
  /** the screen the flow starts on */
  start: string;
  flowName: string;
  /** more flows, each starting on its own screen (e.g. the mobile flow) */
  flows?: { start: string; name: string }[];
  links: ProtoLink[];
  /** layers that look clickable but stay static in this prototype, each with why */
  static?: { layer: string; why: string }[];
  /** screens that aren't steps of the flow (a states sheet, a board of variants), with why */
  offFlow?: { screen: string; why: string }[];
  by: SpecialistId;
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
  /** The Iris plan, made before designing: for each intent, the Iris techniques the screens will use, why, and the
   *  real example being followed (an Iris study id or a library component id with verified Seen-in references) */
  iris?: { op: OperationId; technique: string; why: string; example?: string }[];
  /** the clickable prototype (Elena), built into the Board on export */
  prototype?: Prototype;
  waivers?: { check: 'craft' | 'lint' | 'continuity' | 'grid' | 'component' | 'type' | 'iris'; match: string; why: string }[];
  /** the screen size when it isn't the default 1280×800 (e.g. a 1440×900 desktop app) */
  frame?: { w: number; h: number };
}
