import type { SpecialistId } from './types';

/**
 * Trend talks: the team's own skill development. When they gather or take a break, the
 * specialists talk through a design trend or how leading products handle a kind of requirement,
 * from Discover and the live web. Each talk leaves takeaways the next project can draw on.
 * Stored in data/trend-talks.json; written by Claude Code (see docs/studio-engine.md).
 */
export interface TrendSource {
  title: string;
  link: string;
  /** the publication or product, e.g. "Apple Developer News", "Linear" */
  source: string;
  /** the Discover entry it came from, when it did */
  discoverId?: string;
}

export interface TrendVoice {
  who: SpecialistId;
  /** one or two sentences, in their voice, from their lens */
  said: string;
}

export interface TrendTalk {
  id: string;
  date: string;
  /** e.g. "Apple's Liquid Glass, a year on" */
  topic: string;
  /** the question they set out to answer, e.g. "Who copied it well, who didn't, and why?" */
  question: string;
  sources: TrendSource[];
  voices: TrendVoice[];
  /** what they now believe, each grounded in a source */
  takeaways: string[];
  /** how it should change their next project: concrete, checkable */
  tryNext: string[];
  /** a fad to watch rather than adopt; the team says so instead of copying it */
  verdict: 'adopt' | 'adapt' | 'watch' | 'avoid';
  verdictWhy?: string;
  /** what nobody could verify; said plainly rather than papered over */
  gaps?: string;
}

export interface TrendTalkRequest {
  id: string;
  /** the owner's topic; empty means the team picks from what's new in Discover */
  topic: string;
  at: string;
}

export interface TrendTalks {
  talks: TrendTalk[];
  requests: TrendTalkRequest[];
}
