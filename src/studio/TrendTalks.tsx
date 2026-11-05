/**
 * Trend talks: what the team discussed on their breaks, and what they'll do differently next time.
 * The owner reads them here and can suggest the next topic; Claude Code runs the talk itself.
 */
import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, TrendingUp, X } from 'lucide-react';
import { SPECIALISTS } from './types';
import type { TrendTalk, TrendTalks } from './trends';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { Avatar } from './Avatar';
import { Modal } from './ui';

const VERDICT: Record<TrendTalk['verdict'], { label: string; tone: string }> = {
  adopt: { label: 'Adopt', tone: 'text-[#86efac] border-[#86efac55]' },
  adapt: { label: 'Adapt', tone: 'text-[#fde68a] border-[#fde68a55]' },
  watch: { label: 'Watch', tone: 'text-[#93c5fd] border-[#93c5fd55]' },
  avoid: { label: 'Avoid', tone: 'text-[#fca5a5] border-[#fca5a555]' },
};

const nameOf = (id: string) => SPECIALISTS.find((s) => s.id === id)?.name ?? id;
const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export function useTrendTalks() {
  const [data, setData] = useState<TrendTalks | null>(null);
  useEffect(() => {
    const load = () => api.trendTalks().then(setData).catch(() => setData({ talks: [], requests: [] }));
    load();
    // talks are written by the engine outside the app: pick them up when the window regains focus
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, []);
  return [data, setData] as const;
}

export function TrendTalksDialog({ onClose }: { onClose: () => void }) {
  const head = useId();
  const toast = useToast();
  const [data, setData] = useTrendTalks();
  const [on, setOn] = useState<string | null>(null);
  const [topic, setTopic] = useState('');
  const talks = [...(data?.talks ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const talk = talks.find((t) => t.id === on) ?? talks[0];

  const queue = async () => {
    const r = await api.requestTrendTalk(topic);
    setData((d) => (d ? { ...d, requests: [...d.requests, r] } : d));
    setTopic('');
    toast('Queued for their next break');
  };
  const withdraw = async (id: string) => {
    await api.withdrawTrendTalk(id);
    setData((d) => (d ? { ...d, requests: d.requests.filter((r) => r.id !== id) } : d));
  };

  return createPortal(
    <Modal labelledBy={head} onClose={onClose} className="max-h-full w-full max-w-[1040px] rounded-[20px]">
      <header className="flex shrink-0 items-start gap-4 border-b border-line px-7 py-5">
        <div className="flex flex-col gap-1">
          <span className="label-caps">Trend talks</span>
          <h2 id={head} className="font-display text-[22px] font-medium tracking-[-0.02em]">
            What the team talks about on their breaks
          </h2>
          <p className="text-[13px] text-muted">How leading products handle a kind of problem, and which new trends are worth adopting. Every talk ends with what they'll do differently next time.</p>
        </div>
        <button className="icon-btn ml-auto" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </header>

      <form
        className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-7 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          void queue();
        }}
      >
        <label htmlFor={head + '-topic'} className="text-[13px] font-medium">
          Next topic
        </label>
        <input
          id={head + '-topic'}
          data-autofocus
          className="field min-w-[260px] flex-1"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. How do Stripe and Linear let a table grow without a redesign? Leave empty and they'll pick from Discover."
        />
        <button className="btn btn-primary h-9 px-3.5 text-[13px]" type="submit">
          <TrendingUp size={14} /> Queue a talk
        </button>
        {(data?.requests ?? []).map((r) => (
          <span key={r.id} className="flex w-full items-center gap-2 text-[12.5px] text-muted">
            Queued {day(r.at)}: {r.topic || 'their pick, from Discover'}
            <button type="button" className="text-accent hover:underline" onClick={() => void withdraw(r.id)}>
              Withdraw
            </button>
          </span>
        ))}
      </form>

      {!data ? (
        <p className="p-7 text-[13px] text-muted">Loading…</p>
      ) : !talk ? (
        <p className="p-7 text-[13px] text-muted">No talks yet. Queue a topic, or the team picks one from Discover the next time they gather.</p>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-[260px_minmax(0,1fr)] max-md:grid-cols-1">
          <nav aria-label="Talks" className="flex flex-col gap-1 overflow-y-auto border-r border-line p-3 max-md:border-b max-md:border-r-0">
            {talks.map((t) => (
              <button key={t.id} onClick={() => setOn(t.id)} aria-current={talk.id === t.id} className={`flex flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors ${talk.id === t.id ? 'bg-tab-active text-tab-active-text' : 'hover:bg-hover'}`}>
                <span className="text-[13px] font-medium leading-snug">{t.topic}</span>
                <span className="flex items-center gap-2 text-[11.5px] text-muted">
                  {day(t.date)}
                  <span className={`rounded-full border px-1.5 text-[10.5px] font-semibold ${VERDICT[t.verdict].tone}`}>{VERDICT[t.verdict].label}</span>
                </span>
              </button>
            ))}
          </nav>
          <article className="flex min-w-0 flex-col gap-6 overflow-y-auto px-7 py-6">
            <div className="flex flex-col gap-1.5">
              <span className="flex items-center gap-2 text-[12px] text-muted">
                {day(talk.date)}
                <span className={`rounded-full border px-1.5 text-[10.5px] font-semibold ${VERDICT[talk.verdict].tone}`}>{VERDICT[talk.verdict].label}</span>
              </span>
              <h3 className="font-display text-[19px] font-medium tracking-[-0.01em]">{talk.topic}</h3>
              <p className="text-[13.5px] text-muted">{talk.question}</p>
              {talk.verdictWhy && (
                <p className="text-[13.5px] leading-relaxed">
                  <span className="font-semibold">Verdict: {VERDICT[talk.verdict].label}.</span> {talk.verdictWhy}
                </p>
              )}
            </div>

            <section className="flex flex-col gap-3">
              <span className="label-caps">What they said</span>
              {talk.voices.map((v, i) => (
                <div key={i} className="flex gap-3">
                  <Avatar id={v.who} size={32} />
                  <p className="text-[13.5px] leading-relaxed">
                    <span className="font-semibold">{nameOf(v.who)}</span> <span className="text-muted">·</span> {v.said}
                  </p>
                </div>
              ))}
            </section>

            <section className="flex flex-col gap-2">
              <span className="label-caps">Takeaways</span>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[13.5px] leading-relaxed">
                {talk.takeaways.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </section>

            <section className="flex flex-col gap-2">
              <span className="label-caps !text-accent">Next project, they will</span>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[13.5px] leading-relaxed">
                {talk.tryNext.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </section>

            {talk.gaps && (
              <section className="flex flex-col gap-2">
                <span className="label-caps">What they couldn't verify</span>
                <p className="text-[13.5px] leading-relaxed text-muted">{talk.gaps}</p>
              </section>
            )}

            <section className="flex flex-col gap-2">
              <span className="label-caps">Sources</span>
              <ul className="flex flex-col gap-1.5 text-[13px]">
                {talk.sources.map((s, i) => (
                  <li key={i}>
                    <a className="inline-flex items-center gap-1.5 hover:underline" href={s.link} target="_blank" rel="noreferrer">
                      {s.title} <span className="text-muted">· {s.source}</span> <ExternalLink size={12} className="text-muted" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      )}
    </Modal>,
    document.body,
  );
}
