import { Check, Copy, Minus } from 'lucide-react';
import { copyText } from '../../lib/copy';
import { useToast } from '../../lib/toast';
import { CHECKS, allConcerns, fmtTime, specialist, stageMeta } from '../helpers';
import type { Project } from '../types';
import { Discussion } from '../Discussion';
import { SectionTitle } from '../ui';
import type { StageProps } from '../Workspace';

export function DeliverStage({ p, update, tab }: StageProps) {
  if (tab === 'package') return <Package p={p} />;
  return <Discussion p={p} update={update} />;
}

function risks(p: Project) {
  const deferred = allConcerns(p).filter((c) => c.disposition === 'deferred' || c.disposition === 'open' || c.disposition === 'change_requested');
  return [
    ...deferred.map((c) => `${c.severity.toUpperCase()} (${c.disposition.replace('_', ' ')}) — ${c.statement}${c.reason ? ` · ${c.reason}` : ''} [${specialist(c.by).name}]`),
    ...(p.discussion.conclusion?.minority ?? []).map((m) => `Minority — ${specialist(m.by).name}: ${m.point}`),
    ...(p.discussion.conclusion?.openQuestions ?? []).map((q) => `Open question — ${q}`),
    ...p.define.findings.filter((f) => f.kind === 'assumption').map((f) => `Unverified assumption — ${f.text}`),
  ];
}

function toMarkdown(p: Project) {
  const dir = p.directions.find((d) => d.id === p.chosen);
  const L: string[] = [`# ${p.title} — handover`, '', `Brief v${p.contextVersion} · exported ${new Date().toLocaleString()}`, ''];
  L.push('## Brief', `**Problem** ${p.brief.problem ?? ''}`, `**Audience** ${p.brief.audience ?? ''}`, `**Scope** ${p.brief.scope ?? ''}`, `**Exclusions** ${p.brief.exclusions || '—'}`, `**Success** ${p.brief.success || '—'}`, '', '### Acceptance criteria', ...(p.brief.acceptance ?? []).filter(Boolean).map((a) => `- ${a}`), '');
  if (p.define.journey.length) L.push('## User journey', ...p.define.journey.map((j, i) => `${i + 1}. ${j}`), '');
  if (p.define.screens.length) L.push('## Screen inventory', ...p.define.screens.map((s) => `- ${s.id} ${s.name} — ${s.purpose}`), '');
  if (dir) {
    L.push(`## Chosen direction: ${dir.id} · ${dir.title}`, dir.summary, '', `Rationale: ${p.rationale ?? ''}`, '');
    for (const s of dir.screens) {
      L.push(`### ${s.name}`, ...(s.purpose ? [s.purpose] : []), ...s.blocks.map((b) => `- ${b.label}${b.component ? ` (\`${b.component}\`)` : ''}`));
      for (const [k, v] of Object.entries(s.states ?? {})) L.push(`- _${k}:_ ${v}`);
      L.push('');
    }
  }
  if (p.design.components.length) L.push('## Component map', '| Component | Verdict | Reason |', '|---|---|---|', ...p.design.components.map((c) => `| ${c.component} | ${c.verdict} | ${c.reason} |`), '');
  L.push('## Quality review (human)', ...CHECKS.map((c) => `- [${p.design.checks[c.id] ? 'x' : ' '}] ${c.label}`), '');
  if (p.decisions.length) L.push('## Decisions', ...p.decisions.map((d) => `- ${fmtTime(d.at)} · ${stageMeta(d.stage).name} · ${d.question}: **${d.choice}** — ${d.rationale}${d.supersedes ? ' (supersedes an earlier decision)' : ''}`), '');
  const r = risks(p);
  if (r.length) L.push('## Known risks', ...r.map((x) => `- ${x}`), '');
  return L.join('\n');
}

function Package({ p }: { p: Project }) {
  const toast = useToast();
  const dir = p.directions.find((d) => d.id === p.chosen);
  const r = risks(p);
  const items: { name: string; detail: string; ok: boolean }[] = [
    { name: 'Brief', detail: p.stages.brief.status === 'approved' ? `Approved on v${p.stages.brief.approvedVersion}` : p.brief.problem ? 'Drafted, not approved' : 'Not written', ok: !!p.brief.problem },
    { name: 'Acceptance criteria', detail: `${(p.brief.acceptance ?? []).filter(Boolean).length} criteria`, ok: (p.brief.acceptance ?? []).some(Boolean) },
    { name: 'User journey', detail: `${(p.define.journey ?? []).length} steps`, ok: (p.define.journey ?? []).length > 0 },
    { name: 'Screen inventory', detail: `${(p.define.screens ?? []).length} screens`, ok: (p.define.screens ?? []).length > 0 },
    { name: 'Chosen direction & wireframe flow', detail: dir ? `${dir.id} · ${dir.title} · ${dir.screens.length} screens` : 'No direction chosen', ok: !!dir },
    { name: 'Component map', detail: `${(p.design.components ?? []).length} components`, ok: (p.design.components ?? []).length > 0 },
    { name: 'Quality review', detail: `${Object.values(p.design.checks ?? {}).filter(Boolean).length} / ${CHECKS.length} reviewed by a person`, ok: CHECKS.every((c) => p.design.checks?.[c.id]) },
    { name: 'Decision trail', detail: `${(p.decisions ?? []).length} decisions`, ok: (p.decisions ?? []).length > 0 },
  ];
  const superseded = new Set(p.decisions.map((d) => d.supersedes).filter(Boolean));
  return (
    <div className="flex flex-col gap-7">
      <section className="flex flex-col gap-3">
        <SectionTitle
          aside={
            <button
              className="btn"
              onClick={async () => {
                await copyText(toMarkdown(p));
                toast('Handover copied as Markdown');
              }}
            >
              <Copy size={14} /> Copy handover as Markdown
            </button>
          }
        >
          What the handover contains
        </SectionTitle>
        <ul className="overflow-hidden rounded-xl border border-line">
          {items.map((i) => (
            <li key={i.name} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
              <span className={`grid size-5 shrink-0 place-items-center rounded-full ${i.ok ? 'bg-accent/15 text-accent' : 'bg-hover text-muted'}`}>{i.ok ? <Check size={12} strokeWidth={2.6} /> : <Minus size={12} />}</span>
              <span className="text-[13px] font-medium">{i.name}</span>
              <span className="text-[12.5px] text-muted">{i.detail}</span>
              <span className={`ml-auto text-[11.5px] font-medium ${i.ok ? 'text-accent' : 'text-[#f5a656]'}`}>{i.ok ? 'Included' : 'Missing'}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Known risks · {r.length}</SectionTitle>
        {r.length ? (
          <ul className="flex flex-col gap-2 rounded-xl border border-[#4a3a22] bg-[#1f1c17] p-4">
            {r.map((x) => (
              <li key={x} className="flex gap-2 text-[12.5px] leading-relaxed text-ink">
                <span className="mt-[7px] size-1 shrink-0 rounded-full bg-[#f5a656]" /> {x}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[12.5px] text-muted">No open concerns, minority points, open questions or unverified assumptions.</p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Decision trail · {p.decisions.length}</SectionTitle>
        {p.decisions.length === 0 ? (
          <p className="text-[12.5px] text-muted">No decisions recorded yet.</p>
        ) : (
          <ol className="flex flex-col overflow-hidden rounded-xl border border-line">
            {[...p.decisions].reverse().map((d) => (
              <li key={d.id} className={`grid grid-cols-[120px_90px_minmax(0,1fr)] gap-4 border-b border-line px-4 py-3 text-[12.5px] last:border-0 ${superseded.has(d.id) ? 'opacity-50' : ''}`}>
                <span className="text-muted">{fmtTime(d.at)}</span>
                <span className="text-muted">{stageMeta(d.stage).name}</span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span>
                    {d.question} — <span className="font-medium text-accent">{d.choice}</span>
                    {superseded.has(d.id) && <span className="ml-2 text-[11px] text-muted">Superseded</span>}
                  </span>
                  <span className="text-muted">{d.rationale}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
