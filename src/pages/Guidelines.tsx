import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, Info, Lightbulb, TriangleAlert, X } from 'lucide-react';
import { Toolbar, countLabel } from '../components/Toolbar';
import type { Article, Block } from '../guidelines/model';
import { ARTICLES, GROUPS } from '../guidelines';

/** Inline markdown: **bold**, `code`, [label](href). */
function md(text: string): ReactNode {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`(.+?)`|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index} className="font-semibold text-ink">{m[1]}</strong>);
    else if (m[2]) out.push(<code key={m.index} className="rounded border border-line bg-[#242a2b] px-1 py-px font-mono text-[0.86em] text-ink">{m[2]}</code>);
    else out.push(<a key={m.index} href={m[4]} className="text-accent underline underline-offset-2">{m[3]}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const readArticle = () => window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[1] ?? ARTICLES[0].id;

export function Guidelines() {
  const [id, setId] = useState(readArticle);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  useEffect(() => {
    const on = () => setId(readArticle());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const article = ARTICLES.find((a) => a.id === id) ?? ARTICLES[0];
  const idx = ARTICLES.indexOf(article);
  // block body: Chrome's scrollTo() now returns a Promise, which React would treat as a cleanup function
  // #/guidelines/<article>/<section> opens at that section (Studio's decision backing links here)
  useEffect(() => {
    const sec = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[2];
    const el = sec ? document.querySelector(`[data-sec="${CSS.escape(sec)}"]`) : null;
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    else document.querySelector('main')?.scrollTo({ top: 0 });
  }, [article.id]);

  const q = filter.trim().toLowerCase();
  const matches = (a: Article) => !q || [a.title, a.lede, ...a.sections.map((s) => s.title)].join(' ').toLowerCase().includes(q);

  const matchCount = ARTICLES.filter(matches).length;

  return (
    <div className="flex flex-col">
      <Toolbar search={{ value: filter, onChange: setFilter, placeholder: 'Search guidelines…', count: countLabel(matchCount, 'article') }} />
    <div className="flex min-h-full">
      {/* docs sidebar: sticks below the 61px toolbar */}
      <aside className="sticky top-[61px] flex h-[calc(100vh-61px)] w-[264px] shrink-0 flex-col border-r border-line bg-panel">
        <div className="px-4 pb-1 pt-4">
          <div className="text-[15px] font-semibold">Design guidelines</div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          {GROUPS.map((g) => {
            const items = ARTICLES.filter((a) => a.group === g && matches(a));
            if (!items.length) return null;
            const collapsed = !q && open[g] === false;
            return (
              <div key={g} className="mt-3">
                <button className="label-caps flex w-full items-center gap-1 px-2 py-1.5 hover:text-ink" onClick={() => setOpen({ ...open, [g]: collapsed })}>
                  {collapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                  {g}
                </button>
                {!collapsed && (
                  <div className="mt-0.5 flex flex-col gap-px">
                    {items.map((a) => {
                      const active = a.id === article.id;
                      return (
                        <a
                          key={a.id}
                          href={`#/guidelines/${a.id}`}
                          className={`relative rounded-md py-1.5 pl-6 pr-2 text-[13.5px] ${active ? 'bg-tab-active font-medium text-tab-active-text' : 'text-muted hover:bg-hover hover:text-ink'}`}
                        >
                          {active && <span className="absolute bottom-1.5 left-2.5 top-1.5 w-[3px] rounded-full bg-accent" />}
                          {a.title}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {GROUPS.every((g) => !ARTICLES.some((a) => a.group === g && matches(a))) && <p className="px-2 py-4 text-[13px] text-muted">No guideline matches “{filter}”.</p>}
        </nav>
      </aside>

      <ArticleView key={article.id} article={article} prev={ARTICLES[idx - 1]} next={ARTICLES[idx + 1]} />
    </div>
    </div>
  );
}

function ArticleView({ article: a, prev, next }: { article: Article; prev?: Article; next?: Article }) {
  const [active, setActive] = useState<string | undefined>(a.sections[0]?.id);
  const body = useRef<HTMLDivElement>(null);

  // scroll spy: the last heading above the top third of the viewport is "current"
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main || !body.current) return;
    const heads = [...body.current.querySelectorAll<HTMLElement>('[data-sec]')];
    const on = () => {
      const top = main.getBoundingClientRect().top + main.clientHeight / 3;
      let cur = heads[0]?.dataset.sec;
      for (const h of heads) if (h.getBoundingClientRect().top <= top) cur = h.dataset.sec;
      setActive(cur);
    };
    on();
    main.addEventListener('scroll', on, { passive: true });
    return () => main.removeEventListener('scroll', on);
  }, [a.id]);

  const go = (id: string) => body.current?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  let n = 0;

  return (
    <>
      <article ref={body} className="min-w-0 flex-1 px-12 pb-24 pt-8">
        <div className="mx-auto max-w-[800px]">
          <div className="flex items-center gap-1.5 text-[12.5px] text-muted">
            <a href="#/guidelines" className="hover:text-ink">Guidelines</a>
            <ChevronRight size={12} />
            <span>{a.group}</span>
          </div>

          {/* hero */}
          {/* the hero sits beside the title only when the article column itself is wide enough */}
          <div className="@container">
          <header className="mt-4 grid items-center gap-8 overflow-hidden rounded-2xl p-8 @3xl:grid-cols-[1fr_auto]" style={{ background: a.tint }}>
            {/* the hero tint stays light, so its text is explicitly dark regardless of the app theme */}
            <div className="flex max-w-[420px] flex-col gap-3">
              <h1 className="font-display text-[34px] font-medium leading-[1.1] tracking-[-0.02em] text-[#20251f]">{a.title}</h1>
              <p className="text-[16px] leading-relaxed text-[#4c544c]">{md(a.lede)}</p>
            </div>
            <div className="pointer-events-none flex justify-center">{a.hero}</div>
          </header>
          </div>

          {a.sections.map((s) => {
            const sub = s.level === 3;
            if (!sub) n++;
            return (
              <section key={s.id} data-sec={s.id} className={`scroll-mt-24 ${sub ? 'mt-8' : 'mt-14'}`}>
                {sub ? (
                  <h3 className="text-[18px] font-semibold tracking-[-0.01em]">{s.title}</h3>
                ) : (
                  <h2 className="flex items-baseline gap-3 text-[24px] font-semibold tracking-[-0.015em]">
                    <span className="font-mono text-[13px] font-medium text-muted">{String(n).padStart(2, '0')}</span>
                    {s.title}
                  </h2>
                )}
                <div className="mt-4 flex flex-col gap-5">
                  {s.blocks.map((b, i) => (
                    <BlockView key={i} b={b} />
                  ))}
                </div>
              </section>
            );
          })}

          {a.related && a.related.length > 0 && (
            <div className="mt-14 flex flex-wrap items-center gap-2 border-t border-line pt-6">
              <span className="label-caps mr-1">See in library</span>
              {a.related.map((r) => (
                <a key={r} href={`#/library?q=${encodeURIComponent(r)}`} className="chip h-7">
                  {r}
                </a>
              ))}
            </div>
          )}

          <nav className="mt-10 grid grid-cols-2 gap-4">
            {prev ? (
              <a href={`#/guidelines/${prev.id}`} className="flex flex-col gap-1 rounded-xl border border-line bg-surface p-4 hover:border-[#4a5a4c]">
                <span className="flex items-center gap-1 text-[12px] text-muted"><ArrowLeft size={13} /> Previous</span>
                <span className="text-[14.5px] font-medium">{prev.title}</span>
              </a>
            ) : <span />}
            {next && (
              <a href={`#/guidelines/${next.id}`} className="flex flex-col items-end gap-1 rounded-xl border border-line bg-surface p-4 text-right hover:border-[#4a5a4c]">
                <span className="flex items-center gap-1 text-[12px] text-muted">Next <ArrowRight size={13} /></span>
                <span className="text-[14.5px] font-medium">{next.title}</span>
              </a>
            )}
          </nav>
        </div>
      </article>

      {/* on this page */}
      <aside className="sticky top-[61px] hidden h-[calc(100vh-61px)] w-[220px] shrink-0 overflow-y-auto py-10 pr-6 xl:block">
        <div className="label-caps mb-3">On this page</div>
        <div className="flex flex-col border-l border-line">
          {a.sections.map((s) => (
            <button
              key={s.id}
              onClick={() => go(s.id)}
              className={`-ml-px border-l-2 py-1 text-left text-[12.5px] leading-snug ${s.level === 3 ? 'pl-6' : 'pl-3'} ${active === s.id ? 'border-ink font-medium text-ink' : 'border-transparent text-muted hover:text-ink'}`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </aside>
    </>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case 'p':
      return <p className="text-[15px] leading-[1.7] text-[#c3cbc5]">{md(b.text)}</p>;
    case 'list': {
      const L = b.ordered ? 'ol' : 'ul';
      return (
        <L className="flex flex-col gap-2">
          {b.items.map((it, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-[1.65] text-[#c3cbc5]">
              {b.ordered ? <span className="mt-[3px] grid size-5 shrink-0 place-items-center rounded-full bg-[#242a2b] font-mono text-[11px] font-semibold">{i + 1}</span> : <span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-[#a3a29d]" />}
              <span>{md(it)}</span>
            </li>
          ))}
        </L>
      );
    }
    case 'specs':
      return (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="bg-[#1d2322] text-left">
                {b.rows[0].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-[12px] font-semibold uppercase tracking-wide text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.slice(1).map((r, i) => (
                <tr key={i} className="border-t border-line align-top">
                  {r.map((c, j) => (
                    <td key={j} className={`px-4 py-2.5 leading-relaxed ${j === 0 ? 'font-medium text-ink' : 'text-[#b3bcb6]'}`}>{md(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'dodont':
      return (
        <div className="grid gap-4 md:grid-cols-2">
          {([
            [b.do, b.doNote, true],
            [b.dont, b.dontNote, false],
          ] as const).map(([node, note, good], i) => (
            <figure key={i} className="flex flex-col gap-3">
              <div className={`flex min-h-[200px] items-center justify-center rounded-xl border bg-[#fbfbfa] p-5 ${good ? 'border-[#c8eed5]' : 'border-[#f5d0cc]'}`} style={{ borderTopWidth: 3, borderTopColor: good ? '#1a9b58' : '#d4372c' }}>
                <div className="pointer-events-none w-full">{node}</div>
              </div>
              <figcaption className="flex gap-2 text-[13.5px] leading-relaxed text-[#b3bcb6]">
                <span className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full text-white ${good ? 'bg-[#1a9b58]' : 'bg-[#d4372c]'}`}>{good ? <Check size={11} strokeWidth={3.5} /> : <X size={11} strokeWidth={3.5} />}</span>
                <span>
                  <strong className={good ? 'text-[#6fd195]' : 'text-[#f97066]'}>{good ? 'Do' : 'Don’t'}</strong> {md(note)}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      );
    case 'example':
      return (
        <figure className="flex flex-col gap-3">
          <div className="pointer-events-none flex items-center justify-center rounded-xl border border-line bg-[#fbfbfa] p-6">{b.node}</div>
          {b.caption && <figcaption className="text-[13px] leading-relaxed text-muted">{md(b.caption)}</figcaption>}
        </figure>
      );
    case 'callout': {
      const look = {
        tip: { I: Lightbulb, cls: 'border-[#2e4a38] bg-[#1d2f24]', ic: 'text-[#6fd195]' },
        caution: { I: TriangleAlert, cls: 'border-[#5a4a1f] bg-[#332a12]', ic: 'text-[#f0c35a]' },
        note: { I: Info, cls: 'border-[#2a4059] bg-[#1a2735]', ic: 'text-[#7cb1e8]' },
      }[b.tone];
      return (
        <div className={`flex gap-3 rounded-xl border px-4 py-3.5 ${look.cls}`}>
          <look.I size={18} className={`mt-0.5 shrink-0 ${look.ic}`} />
          <div className="text-[14px] leading-relaxed text-[#c3cbc5]">
            {b.title && <div className="mb-0.5 font-semibold text-ink">{b.title}</div>}
            {md(b.text)}
          </div>
        </div>
      );
    }
  }
}
