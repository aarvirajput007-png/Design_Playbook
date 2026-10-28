import type { ComponentType } from 'react';
import type { Platform, Variation } from '../types';
import type { RenderProps } from './util';
import { ButtonR, CheckboxR, DropdownR, InputR, ToggleR } from './controls';
import { CardR, ListRowR, TableR } from './views';
import { BottomSheetR, ModalR, ToastR } from './overlays';
import { AvatarR } from './imagery';
import { AccordionR, BannerR, ChecklistR, EmptyR, OptionsR, ProgressR, SearchR, SegmentedR } from './patterns';
import { CODEGEN, type CodeLang } from './codegen';
import { RENDERERS_CONTROLS2 } from './controls2';
import { CODEGEN_CONTROLS2 } from './codegen-controls2';
import { RENDERERS_VIEWS2 } from './views2';
import { CODEGEN_VIEWS2 } from './codegen-views2';
import { RENDERERS_NAV2 } from './nav2';
import { CODEGEN_NAV2 } from './codegen-nav2';

/* Component batches (bNN.tsx + codegen-bNN.ts) register themselves: any file that exists is picked up. */
const batchRenderers = Object.values(import.meta.glob('./[bk][0-9][0-9].tsx', { eager: true }) as Record<string, Record<string, unknown>>).flatMap((m) =>
  Object.entries(m)
    .filter(([k]) => /^RENDERERS_[BK]\d/.test(k))
    .map(([, v]) => v as Record<string, ComponentType<RenderProps>>),
);
type Gen = (s: Variation['spec']) => Record<CodeLang, string>;
const batchCodegen = Object.values(import.meta.glob('./codegen-[bk][0-9][0-9].ts', { eager: true }) as Record<string, Record<string, unknown>>).flatMap((m) =>
  Object.entries(m)
    .filter(([k]) => /^CODEGEN_[BK]\d/.test(k))
    .map(([, v]) => v as Record<string, Gen>),
);
const CODEGEN_ALL: Record<string, Gen> = Object.assign({}, CODEGEN_CONTROLS2, CODEGEN_VIEWS2, CODEGEN_NAV2, ...batchCodegen, CODEGEN);

export const RENDERERS: Record<string, ComponentType<RenderProps>> = {
  button: ButtonR,
  input: InputR,
  dropdown: DropdownR,
  toggle: ToggleR,
  checkbox: CheckboxR,
  table: TableR,
  card: CardR,
  'list-row': ListRowR,
  modal: ModalR,
  toast: ToastR,
  'bottom-sheet': BottomSheetR,
  avatar: AvatarR,
  accordion: AccordionR,
  progress: ProgressR,
  checklist: ChecklistR,
  options: OptionsR,
  segmented: SegmentedR,
  banner: BannerR,
  search: SearchR,
  empty: EmptyR,
  ...RENDERERS_CONTROLS2,
  ...RENDERERS_VIEWS2,
  ...RENDERERS_NAV2,
  ...Object.assign({}, ...batchRenderers),
};

export const LANG_FOR: Record<Platform, CodeLang> = { web: 'react', ios: 'swiftui', android: 'compose' };
export const LANG_LABEL: Record<CodeLang, string> = { react: 'React + Tailwind', swiftui: 'SwiftUI', compose: 'Jetpack Compose' };

export function codeFor(v: Variation, lang: CodeLang = LANG_FOR[v.platform]): string {
  return v.code?.[lang] ?? CODEGEN_ALL[v.render]?.(v.spec)[lang] ?? '// No code template for this component yet';
}
