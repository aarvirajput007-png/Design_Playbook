import type { ReactNode } from 'react';

/**
 * Article content. Text fields accept a tiny markdown subset: **bold**, `code` and [label](#/route).
 */
export type Block =
  | { t: 'p'; text: string }
  | { t: 'list'; items: string[]; ordered?: boolean }
  /** Reference table, e.g. sizes per platform. The first row is the header. */
  | { t: 'specs'; rows: string[][] }
  /** Side-by-side example; each side gets its own caption, as in Shopify's and Apple's guidelines. */
  | { t: 'dodont'; do: ReactNode; dont: ReactNode; doNote: string; dontNote: string }
  | { t: 'example'; node: ReactNode; caption?: string }
  | { t: 'callout'; tone: 'tip' | 'caution' | 'note'; title?: string; text: string };

export interface Section {
  id: string;
  title: string;
  /** 3 renders as a sub-heading and is indented in "On this page". */
  level?: 2 | 3;
  blocks: Block[];
}

export interface Article {
  id: string;
  group: 'Foundations' | 'Patterns' | 'Principles';
  title: string;
  /** One or two sentences under the title. */
  lede: string;
  /** Visual for the hero panel. */
  hero: ReactNode;
  /** Hero panel colour. */
  tint: string;
  sections: Section[];
  /** Library search terms shown as "See in library" links. */
  related?: string[];
}
