import fs from 'node:fs';
const rows = JSON.parse(fs.readFileSync('scripts/paste-qa/sweep-payloads.json', 'utf8'));
const report = [];
for (const r of rows) {
  if (!r.payload) continue;
  const flags = {};
  const add = (f, d) => { (flags[f] = flags[f] ?? []).push(d); };
  (function walk(n) {
    if (n.t === 'frame') {
      if (n.layout === 'NONE' && (n.children?.length ?? 0) > 1) add('abs-stack', n.name);
      if ((n.layout === 'H' || n.layout === 'V') && !n.wrap) {
        const main = n.layout === 'H' ? 'w' : 'h';
        const padMain = n.layout === 'H' ? n.pad[1] + n.pad[3] : n.pad[0] + n.pad[2];
        const inflow = (n.children ?? []).filter((c) => !c.abs && c[main] > 0.5);
        if (inflow.length > 1 && n.main !== 'SPACE_BETWEEN') {
          const sum = inflow.reduce((s, c) => s + c[main], 0) + n.gap * (inflow.length - 1) + padMain;
          if (sum > n[main] + 2) add('overflow', `${n.name} ${n.layout} ${Math.round(sum)}>${Math.round(n[main])}`);
        }
      }
    }
    if (n.t === 'svg' && /<foreignObject|<filter|feGaussian|<pattern|<image/i.test(n.svg)) add('svg-exotic', n.name);
    if (n.t === 'text' && (!n.runs?.length || !n.runs.some((x) => x.text.trim()))) add('empty-text', n.name);
    (n.children ?? []).forEach(walk);
  })(r.payload.root);
  if (Object.keys(flags).length) report.push({ name: r.payload.name, flags });
}
const tally = {};
for (const r of report) for (const f of Object.keys(r.flags)) tally[f] = (tally[f] ?? 0) + 1;
console.log('flagged', report.length, 'of', rows.length, JSON.stringify(tally));
for (const f of Object.keys(tally).sort((a, b) => tally[b] - tally[a])) {
  console.log('\n== ' + f + ' (' + tally[f] + ' components)');
  report.filter((r) => r.flags[f]).forEach((r) => console.log('  -', r.name, '|', r.flags[f].slice(0, 2).join(' ; ')));
}
fs.writeFileSync('scripts/paste-qa/sweep-report.json', JSON.stringify(report, null, 1));
