import type { Article } from './model';
import { FOUNDATIONS } from './articles/foundations';
import { PATTERNS } from './articles/patterns';
import { PRINCIPLES } from './articles/principles';

export const GROUPS: Article['group'][] = ['Foundations', 'Patterns', 'Principles'];
/** Reading order: also drives the previous / next links at the end of each article. */
export const ARTICLES: Article[] = [...FOUNDATIONS, ...PATTERNS, ...PRINCIPLES];
