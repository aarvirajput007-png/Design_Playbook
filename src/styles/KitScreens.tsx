/**
 * Extra screens per brand kit, beyond the landing hero: each is a full 1280×800 surface drawn
 * entirely from the kit's tokens, so a kit reads as a product, not a poster. Screens register
 * here per kit id; kits without an entry just show their landing.
 */
import type { ReactNode } from 'react';
import type { Kit } from './kits';
import { KitHero } from './KitHero';
import { MARGIN_SCREENS } from './screens-margin';
import { MC_SCREENS } from './screens-moneycontrol';
import { CNBC_SCREENS } from './screens-cnbc';
import { N18_SCREENS } from './screens-news18';
import { NN_SCREENS } from './screens-newsnext';
import { ORBIT_SCREENS } from './screens-orbit';

export const SCREEN_W = 1280;
export const SCREEN_H = 800;

export interface KitScreenDef {
  id: string;
  name: string;
  C: ({ k }: { k: Kit }) => ReactNode;
}

/** Screens per kit id, in flow order. The landing is prepended automatically. */
export const KIT_SCREENS: Record<string, KitScreenDef[]> = {};

KIT_SCREENS['editorial'] = MARGIN_SCREENS;
KIT_SCREENS['moneycontrol'] = MC_SCREENS;
KIT_SCREENS['cnbc-tv18'] = CNBC_SCREENS;
KIT_SCREENS['news18'] = N18_SCREENS;
KIT_SCREENS['newsnext'] = NN_SCREENS;
KIT_SCREENS['saas-bento'] = ORBIT_SCREENS;

/** All screens of a kit, landing first. */
export function kitScreens(kit: Kit): KitScreenDef[] {
  return [{ id: 'landing', name: 'Landing', C: ({ k }: { k: Kit }) => <KitHero kit={k} /> }, ...(KIT_SCREENS[kit.id] ?? [])];
}
