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
import { PEDALYN_SCREENS } from './screens-pedalyn';
import { NEON_SCREENS } from './screens-neon';
import { KITE_SCREENS } from './screens-kite';
import { LUMEN_SCREENS } from './screens-lumen';
import { MAISON_SCREENS } from './screens-maison';
import { HALCYON_SCREENS } from './screens-halcyon';
import { WAYFARER_SCREENS } from './screens-wayfarer';
import { RELAY_SCREENS } from './screens-relay';
import { BRIGHTLY_SCREENS } from './screens-brightly';
import { MOSAIC_SCREENS } from './screens-mosaic';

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
KIT_SCREENS['pedalyn'] = PEDALYN_SCREENS;
KIT_SCREENS['neon-lottery'] = NEON_SCREENS;
KIT_SCREENS['fintech-split'] = KITE_SCREENS;
KIT_SCREENS['ai-aurora'] = LUMEN_SCREENS;
KIT_SCREENS['luxury-dark'] = MAISON_SCREENS;
KIT_SCREENS['wellness'] = HALCYON_SCREENS;
KIT_SCREENS['travel-glass'] = WAYFARER_SCREENS;
KIT_SCREENS['dev-terminal'] = RELAY_SCREENS;
KIT_SCREENS['kids-play'] = BRIGHTLY_SCREENS;
KIT_SCREENS['brutal'] = MOSAIC_SCREENS;

/** Landing-page prototype links: KitHero tags elements with neutral roles (brand, nav:<label>,
 * cta, cta2, login, cart…) because one landing layout serves several kits; each kit maps the
 * roles to its own screens here. Explicit data-goto attributes still win. */
export const LANDING_LINKS: Record<string, Record<string, string>> = {
  pedalyn: { 'nav:Categories': 'catalog', 'nav:Brands': 'catalog', cta: 'catalog', cta2: 'catalog', cart: 'cart', saved: 'catalog' },
  'neon-lottery': { 'nav:Play': 'play', 'nav:Verify': 'winners', cta: 'play', login: 'wallet' },
  'fintech-split': { 'nav:Accounts': 'home', 'nav:Cards': 'card', 'nav:Payouts': 'transfer', cta: 'home', cta2: 'insights', login: 'home', 'card-cta': 'transfer', 'card-cta2': 'transfer' },
  'ai-aurora': { 'nav:Product': 'generate', 'nav:Pricing': 'credits', cta: 'generate' },
  'luxury-dark': { 'nav:Rooms': 'rooms', 'nav:Dining': 'dining', cta: 'reserve', cta2: 'rooms', byline: 'suite' },
  wellness: { 'nav:Sessions': 'session', 'nav:Science': 'sleep', 'nav:Pricing': 'plans', cta: 'plans', cta2: 'today', login: 'today', 'card-cta': 'session', 'card-cta2': 'today' },
  editorial: { 'nav:Essays': 'archive', 'nav:Travel': 'archive' },
  'dev-terminal': { 'nav:Docs': 'docs', 'nav:Pricing': 'pricing', cta: 'deploys', login: 'deploys' },
  'kids-play': { 'nav:Lessons': 'map', 'nav:Parents': 'parents', 'nav:Schools': 'pricing', 'nav:Pricing': 'pricing', cta: 'map', cta2: 'pricing' },
  'saas-bento': { 'nav:Product': 'dashboard', 'nav:Pricing': 'pricing', 'nav:Docs': 'changelog', cta: 'onboarding', cta2: 'dashboard', login: 'dashboard' },
  brutal: { 'nav:Templates': 'templates', 'nav:Community': 'community', 'nav:Pricing': 'pricing', cta: 'pricing', cta2: 'community' },
  'travel-glass': { 'nav:Stays': 'results', 'nav:Experiences': 'trip', 'nav:Guides': 'trip', cta: 'results' },
};

/** All screens of a kit, landing first. */
export function kitScreens(kit: Kit): KitScreenDef[] {
  return [{ id: 'landing', name: 'Landing', C: ({ k }: { k: Kit }) => <KitHero kit={k} /> }, ...(KIT_SCREENS[kit.id] ?? [])];
}
