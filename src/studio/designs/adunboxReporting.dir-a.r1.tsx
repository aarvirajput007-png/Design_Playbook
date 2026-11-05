/**
 * Direction A · Adunbox Reporting · Facebook report with a Co-pilot.
 *
 * "The report stays the report." One page, four states. The table never changes shape: names in ink, one figure per
 * cell, minus signs carry losses, and colour appears only on the two or three cells the Co-pilot says need a decision.
 * The Co-pilot is a quiet docked column that leads with one sentence and one finding; the why, the confirm and the
 * undo each replace its body in place, so only one decision is ever on screen.
 *
 * Built from the Adunbox UI v1.1 stylesheet (verbatim, scoped under .adxa). New things are x- extensions from tokens.
 * All names, ids and figures are illustrative, shaped like before-1..7.
 */
import type { ReactNode } from 'react';
import {
  ArrowLeft, ArrowUp, BarChart3, Bell, Calendar, Check, ChevronDown, ChevronRight, Columns3, Ellipsis, FileText, Filter, Layers,
  LayoutDashboard, Megaphone, RefreshCw, Search, SendHorizontal, Settings, Star, Users, X, Zap, TrendingDown, Gauge,
} from 'lucide-react';
import type { FinalDesign, DesignScreen } from './types';

/* ======================================================================== */
/* Adunbox UI v1.1 — verbatim                                               */
/* ======================================================================== */

const V11 = `
:root{
  --primary:#0984E3;--primary-hover:#0773C7;--primary-50:#EAF4FD;--primary-100:#D3E8FA;--primary-ink:#05609F;
  --success:#1DB235;--success-50:#E9F8EC;--success-ink:#14812A;
  --danger:#F40202;--danger-50:#FEF0F0;--danger-ink:#B30202;
  --warning-50:#FFF6E5;--warning-ink:#9A5B00;
  --ink:#0F1B2D;--ink-2:#334155;--muted:#64748B;--faint:#94A3B8;
  --line:#E4E9F0;--line-2:#D6DDE7;--line-hover:#C3CCD8;
  --bg:#F5F7FA;--sunken:#F8FAFC;--surface:#FFFFFF;--rail:#13202F;--rail-2:#1C2B3D;
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:20px;--s6:24px;--s8:32px;--s10:40px;
  --h-lg:36px;--h-md:32px;--h-sm:28px;--h-xs:22px;
  --r-sm:6px;--r-md:8px;--r-lg:12px;--r-full:999px;
  --font:Inter,system-ui,-apple-system,sans-serif;--mono:"JetBrains Mono",ui-monospace,monospace;
  --ring:0 0 0 3px rgba(9,132,227,.16);
  --shadow-hover:0 6px 18px -8px rgba(15,27,45,.16);
  --shadow-pop:0 12px 32px -8px rgba(15,27,45,.20);
  --shadow-drawer:-20px 0 48px -16px rgba(15,27,45,.25);
  --shadow-modal:0 24px 64px -12px rgba(15,27,45,.30);
  --ease:cubic-bezier(.2,.8,.2,1);
}
*,*::before,*::after{box-sizing:border-box;margin:0}
html,body{height:100%}
body{font-family:var(--font);font-size:13px;line-height:20px;color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
input,select,textarea{font:inherit;color:inherit}
svg{display:block;flex:none}
a{color:var(--primary);text-decoration:none}a:hover{text-decoration:underline}
:focus-visible{outline:none;box-shadow:var(--ring)}
.mono{font-family:var(--mono);font-feature-settings:"zero"}
.t-page{font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.015em}
.t-title{font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em}
.t-strong{font-size:14px;line-height:20px;font-weight:600}
.t-body{font-size:13px;line-height:20px}
.t-meta{font-size:12px;line-height:16px;color:var(--muted)}
.t-lead{font-size:14px;line-height:20px;color:var(--muted)}
.t-faint{color:var(--faint)}.t-muted{color:var(--muted)}
.overline{font-size:11px;line-height:16px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--faint)}
.truncate{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.row{display:flex;align-items:center;gap:var(--s2)}
.row-3{display:flex;align-items:center;gap:var(--s3)}
.row-4{display:flex;align-items:center;gap:var(--s4)}
.stack{display:flex;flex-direction:column;gap:var(--s4)}
.stack-6{display:flex;flex-direction:column;gap:var(--s6)}
.grow{flex:1;min-width:0}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:var(--s4);align-items:start}
.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--s4);align-items:start}
.divider{height:1px;background:var(--line);border:0}
.app{display:grid;grid-template-columns:64px 1fr;height:100vh}
.rail{background:var(--rail);display:flex;flex-direction:column;align-items:center;gap:var(--s1);padding:var(--s3) 0}
.rail-item{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:#7F8EA3;position:relative;transition:background .15s,color .15s}
.rail-item:hover{background:var(--rail-2);color:#C9D3E0}
.rail-item.is-active{background:var(--rail-2);color:#fff}
.rail-item.is-active::before{content:"";position:absolute;left:-12px;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--primary)}
.main{display:flex;flex-direction:column;min-width:0;height:100vh}
.topbar{height:56px;flex:none;display:flex;align-items:center;gap:var(--s3);padding:0 var(--s6);background:var(--surface);border-bottom:1px solid var(--line)}
.content{flex:1;overflow:auto}
.page{max-width:1280px;margin:0 auto;padding:var(--s6) var(--s8) var(--s10)}
.page-header{display:flex;align-items:flex-end;gap:var(--s4);margin-bottom:var(--s6)}
.page-header .t-lead{margin-top:var(--s1)}
.tabs{display:flex;align-items:center;gap:var(--s1);padding:0 var(--s6);background:var(--surface);border-bottom:1px solid var(--line);flex:none}
.tab{height:44px;display:inline-flex;align-items:center;gap:var(--s2);padding:0 var(--s3);font-size:14px;font-weight:500;color:var(--muted);border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .15s}
.tab:hover{color:var(--ink)}
.tab.is-active{color:var(--primary);border-bottom-color:var(--primary)}
.tab .count{font-family:var(--mono);font-size:12px;line-height:16px;padding:0 6px;border-radius:var(--r-full);background:var(--sunken);border:1px solid var(--line);color:var(--muted)}
.btn{height:var(--h-lg);padding:0 var(--s4);border-radius:var(--r-md);display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:13px;font-weight:500;line-height:1;white-space:nowrap;border:1px solid transparent;transition:background .15s,border-color .15s,color .15s}
.btn-md{height:var(--h-md);padding:0 var(--s3)}
.btn-sm{height:var(--h-sm);padding:0 10px;border-radius:var(--r-sm);font-size:12px}
.btn-icon{width:var(--h-lg);padding:0}
.btn-md.btn-icon{width:var(--h-md)}.btn-sm.btn-icon{width:var(--h-sm)}
.btn-primary{background:var(--primary);color:#fff}
.btn-primary:hover{background:var(--primary-hover)}
.btn-secondary{background:var(--surface);border-color:var(--line-2);color:var(--ink-2)}
.btn-secondary:hover{background:var(--sunken);border-color:var(--line-hover)}
.btn-soft{background:var(--primary-50);color:var(--primary)}
.btn-soft:hover{background:var(--primary-100)}
.btn-ghost{color:var(--muted)}
.btn-ghost:hover{background:var(--sunken);color:var(--ink)}
.btn-danger{background:var(--surface);border-color:var(--line-2);color:var(--danger-ink)}
.btn-danger:hover{background:var(--danger-50);border-color:#F3B4B4}
.btn-link{height:auto;padding:0;border:0;color:var(--primary);font-weight:500}
.btn-link:hover{text-decoration:underline}
.btn:disabled,.btn[aria-disabled=true]{opacity:.45;cursor:not-allowed;pointer-events:none}
.btn-group{display:inline-flex;gap:var(--s2);align-items:center}
.input-group{display:flex;align-items:center;height:var(--h-lg);border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--surface);transition:border-color .15s,box-shadow .15s}
.input-group:hover{border-color:var(--line-hover)}
.input-group input{flex:1;min-width:0;height:100%;border:0;outline:none;background:none;padding:0 var(--s3);font-size:13px}
.input-group .affix{padding:0 var(--s3);color:var(--faint);font-size:12px;white-space:nowrap}
.input-group > svg{margin-left:var(--s3);color:var(--faint)}
.input-group > svg + input{padding-left:var(--s2)}
.input-group:focus-within{border-color:var(--primary);box-shadow:var(--ring)}
.check{width:16px;height:16px;border-radius:4px;border:1.5px solid #B8C2CF;background:var(--surface);display:grid;place-items:center;flex:none;transition:background .15s,border-color .15s}
.chip{display:inline-flex;align-items:center;gap:var(--s1);height:var(--h-xs);padding:0 var(--s2);border-radius:var(--r-sm);font-size:12px;line-height:1;font-weight:500;white-space:nowrap;background:var(--sunken);border:1px solid var(--line);color:var(--ink-2)}
.chip-primary{background:var(--primary-50);border-color:transparent;color:var(--primary-ink)}
.chip-success{background:var(--success-50);border-color:transparent;color:var(--success-ink)}
.chip-warning{background:var(--warning-50);border-color:transparent;color:var(--warning-ink)}
.chip-danger{background:var(--danger-50);border-color:transparent;color:var(--danger-ink)}
.chip button{width:14px;height:14px;border-radius:3px;display:grid;place-items:center;opacity:.7}
.dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg)}
.panel-muted{background:var(--sunken);border:1px solid var(--line);border-radius:var(--r-md);padding:var(--s3) var(--s4)}
.table-wrap{border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden;background:var(--surface)}
.table{width:100%;border-collapse:collapse}
.table th{height:36px;padding:0 var(--s4);text-align:left;font-size:12px;font-weight:500;color:var(--muted);background:var(--sunken);border-bottom:1px solid var(--line);white-space:nowrap}
.table td{height:48px;padding:0 var(--s4);border-bottom:1px solid var(--line);vertical-align:middle}
.table tr:last-child td{border-bottom:0}
.table tbody tr:hover td{background:var(--sunken)}
.table .num{text-align:right;font-family:var(--mono)}
`;

/* EXTENSION — tokens only, x- prefixed */
const EXT = `
.x-root{position:relative;overflow:hidden;display:flex;font-family:var(--font);font-size:13px;line-height:20px;color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased}
.x-main{flex:1;min-width:0;display:flex;flex-direction:column}
.x-body{flex:1;min-height:0;display:flex}
.x-work{flex:1;min-width:0;display:flex;flex-direction:column}
.x-page{flex:1;min-height:0;display:flex;flex-direction:column;padding:var(--s5) var(--s6) var(--s5)}
.x-toolbar{display:flex;align-items:center;gap:var(--s2);margin-bottom:var(--s4)}
.x-avatar{width:36px;height:36px;border-radius:var(--r-full);display:grid;place-items:center;background:var(--sunken);border:1px solid var(--line-2);font-size:12px;font-weight:600;color:var(--ink-2)}
.x-vsep{width:1px;height:20px;background:var(--line)}
.x-tbl{table-layout:fixed}
.x-tbl td{height:40px;padding:0 var(--s4);font-size:13px;color:var(--ink)}
.x-tbl th.num{text-align:right}
.x-tbl .num{font-variant-numeric:tabular-nums}
.x-tbl td.x-name{font-weight:500}
.x-tbl tr.is-sel td{background:var(--primary-50)}
.x-tbl tfoot td{height:40px;background:var(--sunken);border-top:1px solid var(--line);border-bottom:0;font-weight:600}
.x-loss{color:var(--danger-ink)}
.x-doubt{color:var(--warning-ink);text-decoration:underline dotted;text-underline-offset:4px}
.x-foot{display:flex;align-items:center;gap:var(--s3);margin-top:var(--s3);font-size:12px;line-height:20px;color:var(--muted)}
.x-pane{width:384px;flex:none;display:flex;flex-direction:column;background:var(--surface);border-left:1px solid var(--line)}
.x-pane-head{height:44px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s4) 0 var(--s6);border-bottom:1px solid var(--line)}
.x-mark{width:20px;height:20px;border-radius:var(--r-full);display:grid;place-items:center;background:linear-gradient(135deg,var(--primary),var(--primary-ink));color:#fff;box-shadow:0 0 0 3px var(--primary-50)}
.x-pane-body{flex:1;min-height:0;overflow:hidden;padding:var(--s6);display:flex;flex-direction:column;gap:var(--s6)}
.x-pane-foot{flex:none;display:flex;align-items:center;gap:var(--s2);padding:var(--s3) var(--s6);border-top:1px solid var(--line)}
.x-lead{font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.015em;color:var(--ink)}
.x-list{display:flex;flex-direction:column}
.x-item{display:flex;gap:var(--s3);align-items:flex-start;padding:var(--s4) 0;border-top:1px solid var(--line);text-align:left;width:100%}
.x-item:last-child{border-bottom:1px solid var(--line)}
.x-item .x-amt{font-family:var(--mono);font-size:13px;font-weight:500;white-space:nowrap}
.x-sub{font-size:13px;line-height:20px;color:var(--muted)}
.x-kv{display:flex;align-items:center;gap:var(--s3);padding:var(--s3) 0;border-top:1px solid var(--line)}
.x-kv:last-child{border-bottom:1px solid var(--line)}
.x-kv .k{flex:1;color:var(--muted)}
.x-kv .v{font-family:var(--mono);font-variant-numeric:tabular-nums;color:var(--ink)}
.x-bar{height:4px;border-radius:var(--r-full);background:var(--line);overflow:hidden}
.x-bar > i{display:block;height:100%;background:var(--ink-2);border-radius:inherit}
.x-figs{display:flex;align-items:flex-end;gap:var(--s4)}
.x-fig{display:flex;flex-direction:column;gap:var(--s1)}
.x-fig .mono{font-size:16px;line-height:24px;font-weight:500}
.overline{text-decoration:none}
.x-tbl th.num{font-family:var(--font)}
.x-tbl td.x-loss{color:var(--danger-ink)}
.x-tbl tr.is-sel td:first-child{box-shadow:inset 2px 0 0 var(--primary)}
.x-pane{box-shadow:-16px 0 40px -28px rgba(15,27,45,.25)}
.x-chart{display:flex;flex-direction:column;gap:var(--s2)}
.x-axis{display:flex;justify-content:space-between;font-size:11px;line-height:16px;color:var(--faint);font-family:var(--mono)}
.x-tl{display:flex;flex-direction:column}
.x-tl-row{display:flex;gap:var(--s3);align-items:flex-start;position:relative;padding-bottom:var(--s4)}
.x-tl-row:last-child{padding-bottom:0}
.x-tl-row::before{content:"";position:absolute;left:5px;top:16px;bottom:0;width:1px;background:var(--line)}
.x-tl-row:last-child::before{display:none}
.x-tl-dot{width:11px;height:11px;border-radius:var(--r-full);border:2px solid var(--line-2);background:var(--surface);margin-top:4px;flex:none}
.x-tl-dot.is-done{border-color:var(--success);background:var(--success)}
.x-ok{width:32px;height:32px;border-radius:var(--r-full);display:grid;place-items:center;background:var(--success-50);color:var(--success-ink)}
`;

function scopeCss(css: string, scope: string): string {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    const body = css.slice(open + 1, j - 1);
    if (head.startsWith('@')) out += `${head}{${body}}\n`;
    else {
      const sels = head
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .flatMap((s) => (s === 'html' ? [] : s === ':root' || s === 'body' ? [scope] : s === '*' ? [scope, `${scope} *`] : s.startsWith('*,') ? [scope] : s.startsWith('.x-root') ? [`${scope}${s}`] : [`${scope} ${s}`]));
      if (sels.length) out += `${sels.join(',')}{${body}}\n`;
    }
    i = j;
  }
  return out;
}
const CSS_ID = 'adx-dir-a';
function ensureCss() {
  if (typeof document === 'undefined') return;
  const css = scopeCss(V11, '.adxa') + scopeCss(EXT, '.adxa');
  const had = document.getElementById(CSS_ID);
  if (had) {
    if (had.textContent !== css) had.textContent = css;
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap';
  document.head.appendChild(link);
  const st = document.createElement('style');
  st.id = CSS_ID;
  st.textContent = css;
  document.head.appendChild(st);
}
ensureCss();

/* ======================================================================== */
/* numbers                                                                  */
/* ======================================================================== */
const MINUS = '−';
const fix = (n: number, d = 2) => Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = (n: number, plus = false) => `${n < 0 ? MINUS : plus && n > 0 ? '+' : ''}$${fix(n)}`;
const pct = (n: number) => `${n < 0 ? MINUS : n > 0 ? '+' : ''}${fix(n)}%`;
const count = (n: number) => Math.round(n).toLocaleString('en-US');

const W = 1440;
const H = 900;
const pin = (n?: number) => (n ? { 'data-pin': n } : {});

/* ======================================================================== */
/* data · today, Nov 6, 00:00 – 10:04 (UTC−04:00)                           */
/* ======================================================================== */
interface Row { name: string; spend: number; revenue: number; conv: number; epc: number; cpc: number }
const RAW: [string, number, number, number, number, number][] = [
  ['Sahil Kumar', 10854.02, 8808.73, 512, 1.92, 0.69],
  ['Rohan Verma', 4621.04, 3402.18, 233, 1.71, 0.65],
  ['Buvan Goyal', 450.62, 181.9, 26, 0.92, 0.58],
  ['Neeraj Sharma', 296.94, 112.4, 21, 1.1, 0.52],
  ['Jagjot Singh', 712.09, 590.4, 97, 2.05, 0.61],
  ['Rohit Bisht', 1432.33, 1372.0, 56, 2.66, 0.74],
  ['Aditya Rawat', 2251.9, 2205.0, 90, 7350.0, 0.71],
  ['Gatik Bhatia', 621.65, 611.5, 27, 3.07, 0.63],
  ['Vipul Thakur', 950.44, 980.0, 40, 2.38, 0.57],
  ['Divya Menon', 512.08, 569.43, 31, 2.21, 0.6],
  ['Raj Kumar', 1889.05, 1951.0, 78, 2.72, 0.66],
  ['Aman Gill', 884.01, 951.27, 44, 2.09, 0.55],
  ['Tanvi Desai', 1120.49, 1211.85, 61, 2.31, 0.62],
  ['Harsh Vardhan', 1298.03, 1406.62, 69, 2.18, 0.59],
  ['Pooja Bansal', 1540.22, 1684.39, 83, 2.42, 0.64],
  ['Nikhil Rao', 1776.0, 1941.19, 92, 2.36, 0.61],
  ['Simran Kaur', 2011.86, 2224.0, 104, 2.27, 0.58],
  ['Varun Malhotra', 2441.08, 2709.53, 121, 2.51, 0.63],
  ['Meera Joshi', 2187.04, 2510.31, 117, 2.6, 0.67],
  ['Rahul Kumar', 3648.9, 3929.95, 186, 1.52, 0.56],
  ['Kabir Mehta', 2645.02, 3011.87, 140, 2.44, 0.6],
  ['Dipak Patil', 3965.42, 4335.37, 205, 2.14, 0.62],
  ['Ananya Iyer', 2877.56, 3301.25, 158, 2.48, 0.65],
  ['Vikas Pratap', 4403.81, 4768.29, 231, 2.33, 0.6],
  ['Vishesh Bhasin', 1952.97, 2499.0, 102, 3.69, 0.71],
  ['Ishabh Popli', 3867.98, 4428.43, 195, 1.64, 0.53],
  ['Ish Anand', 7186.75, 8470.36, 412, 2.12, 0.57],
  ['Arnav Sethi', 4726.03, 5610.89, 268, 2.29, 0.62],
  ['Karan Rawat', 8087.09, 9428.95, 455, 2.44, 0.6],
];
const ROWS: Row[] = RAW.map(([name, spend, revenue, conv, epc, cpc]) => ({ name, spend, revenue, conv, epc, cpc }));
const profit = (r: Row) => r.revenue - r.spend;
const roi = (r: Row) => ((r.revenue - r.spend) / r.spend) * 100;
const TOT = (() => {
  const spend = ROWS.reduce((s, r) => s + r.spend, 0);
  const revenue = ROWS.reduce((s, r) => s + r.revenue, 0);
  const conv = ROWS.reduce((s, r) => s + r.conv, 0);
  const clicks = ROWS.reduce((s, r) => s + r.spend / r.cpc, 0);
  return { spend, revenue, conv, profit: revenue - spend, roi: ((revenue - spend) / spend) * 100, epc: revenue / clicks, cpc: spend / clicks };
})();
const VISIBLE = 15;
/** cells the Co-pilot wants a decision on — the only colour in the table */
const LOSS_FLAG = new Set(['Sahil Kumar', 'Rohan Verma']);
const DOUBT_FLAG = new Set(['Aditya Rawat']);

/* ======================================================================== */
/* shell                                                                    */
/* ======================================================================== */
const NAV = [
  { n: 'Dashboard', i: LayoutDashboard },
  { n: 'Reporting', i: BarChart3, active: true },
  { n: 'Campaigns', i: Megaphone },
  { n: 'Rule engine', i: Zap },
  { n: 'Ad accounts', i: Layers },
  { n: 'Teams', i: Users },
  { n: 'Landers', i: FileText },
  { n: 'Settings', i: Settings },
];
function Rail() {
  return (
    <nav className="rail" style={{ width: 64, flex: 'none' }} data-name="Nav rail">
      <span style={{ width: 40, height: 40, display: 'grid', placeItems: 'center', marginBottom: 8 }} data-name="Logo · Adunbox">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 19h4.5L12 10.5 16.5 19H21Z" fill="#FFFFFF" /><path d="M12 14.5 9.8 19h4.4Z" fill="#0984E3" /></svg>
      </span>
      {NAV.map(({ n, i: I, active }) => (
        <button key={n} className={`rail-item ${active ? 'is-active' : ''}`} aria-label={n} data-name={`Nav · ${n}`}>
          <I size={18} strokeWidth={1.5} />
        </button>
      ))}
    </nav>
  );
}

function Topbar() {
  return (
    <header className="topbar" data-name="Topbar">
      <span className="t-title" style={{ marginRight: 4 }} data-name="Title">Facebook report</span>
      <button className="btn btn-secondary" data-name="Button · View switcher">
        <Star size={16} strokeWidth={1.5} />
        <span>Default view</span>
        <ChevronDown size={16} strokeWidth={1.5} />
      </button>
      <span className="grow" />
      <button className="btn btn-secondary" data-name="Button · Date range">
        <Calendar size={16} strokeWidth={1.5} />
        <span>Today, Nov 6 · 00:00 – now</span>
        <span className="t-faint">UTC−04:00</span>
      </button>
      <span className="x-vsep" />
      <button className="btn btn-secondary" data-name="Button · Spend alert">
        <TrendingDown size={16} strokeWidth={1.5} />
        <span>Spend alert</span>
      </button>
      <button className="btn btn-secondary btn-icon" aria-label="Notifications" data-name="Button · Notifications"><Bell size={16} strokeWidth={1.5} /></button>
      <button className="x-avatar" aria-label="Account" data-name="Button · Account">KS</button>
    </header>
  );
}

const LEVELS: [string, string][] = [['Teams', '8'], ['Media buyers', '29'], ['Category', '12'], ['Ad accounts', '64'], ['Campaigns', '412'], ['Ad sets', '1,286'], ['Ads', '3,904']];
function Levels() {
  return (
    <nav className="tabs" data-name="Level tabs">
      {LEVELS.map(([l, n]) => (
        <button key={l} className={`tab ${l === 'Media buyers' ? 'is-active' : ''}`} data-name={`Tab · ${l}`}>
          {l}<span className="count">{n}</span>
        </button>
      ))}
    </nav>
  );
}

function Toolbar() {
  return (
    <div className="x-toolbar" data-name="Toolbar">
      <div className="input-group" style={{ width: 264 }} data-name="Input · Search">
        <Search size={16} strokeWidth={1.5} />
        <input placeholder="Search media buyers" readOnly />
      </div>
      <button className="btn btn-secondary" data-name="Button · Filters">
        <Filter size={16} strokeWidth={1.5} />
        <span>Filters</span>
        <span className="t-faint">Spend &gt; $0</span>
      </button>
      <span className="grow" />
      <button className="btn btn-ghost" data-name="Button · Benchmarks">
        <Gauge size={16} strokeWidth={1.5} />
        <span>Benchmarks hit</span>
        <span className="mono">0</span>
      </button>
      <button className="btn btn-secondary" data-name="Button · Columns"><Columns3 size={16} strokeWidth={1.5} /><span>Columns</span></button>
      <button className="btn btn-secondary btn-icon" aria-label="Refresh" data-name="Button · Refresh"><RefreshCw size={16} strokeWidth={1.5} /></button>
      <button className="btn btn-secondary btn-icon" aria-label="More: Compare periods, Show $0 spend" data-name="Button · More"><Ellipsis size={16} strokeWidth={1.5} /></button>
    </div>
  );
}

/* ======================================================================== */
/* table                                                                    */
/* ======================================================================== */
const COLS: { key: string; label: string; w: number }[] = [
  { key: 'sel', label: '', w: 44 },
  { key: 'name', label: 'Media buyer', w: 232 },
  { key: 'profit', label: 'Profit', w: 124 },
  { key: 'spend', label: 'Spend', w: 112 },
  { key: 'revenue', label: 'Revenue', w: 112 },
  { key: 'roi', label: 'ROI', w: 92 },
  { key: 'conv', label: 'Conv.', w: 76 },
  { key: 'epc', label: 'EPC', w: 76 },
  { key: 'cpc', label: 'CPC', w: 74 },
];
const ColGroup = () => (
  <colgroup>{COLS.map((c) => <col key={c.key} style={{ width: c.w }} />)}</colgroup>
);
function Box() {
  return <span className="check" aria-hidden="true" />;
}

interface TableState { sel?: string; applied?: boolean; pins?: { flag?: number; row?: number } }
function Table({ sel, applied, pins }: TableState) {
  const rows = ROWS.slice(0, VISIBLE);
  return (
    <div className="table-wrap" style={{ flex: 'none' }} data-name="Table">
      <table className="table x-tbl" data-name="Table · Head">
        <ColGroup />
        <thead>
          <tr>
            <th><Box /></th>
            <th data-name="Header · Media buyer">Media buyer</th>
            {COLS.slice(2).map((c) => (
              <th key={c.key} className="num" data-name={`Header · ${c.label}`}>
                {c.key === 'profit' ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--ink-2)' }}><ArrowUp size={12} strokeWidth={1.5} />Profit</span>
                ) : c.label}
              </th>
            ))}
          </tr>
        </thead>
      </table>
      <div style={{ height: VISIBLE * 40, overflow: 'hidden' }}>
        <table className="table x-tbl" data-name="Table · Body">
          <ColGroup />
          <tbody>
            {rows.map((r) => {
              const p = profit(r);
              const isSel = sel === r.name;
              return (
                <tr key={r.name} className={isSel ? 'is-sel' : ''} data-name={`Row · ${r.name}`} {...(isSel ? pin(pins?.row) : {})}>
                  <td><Box /></td>
                  <td className="x-name">
                    <span className="row" style={{ justifyContent: 'space-between' }}>
                      <span className="truncate">{r.name}</span>
                      {applied && r.name === 'Sahil Kumar' && (
                        <span className="chip" data-name="Chip · Budget lowered"><Check size={12} strokeWidth={1.5} />Edited</span>
                      )}
                    </span>
                  </td>
                  <td className={`num ${LOSS_FLAG.has(r.name) ? 'x-loss' : ''}`} {...(r.name === 'Sahil Kumar' ? pin(pins?.flag) : {})}>{money(p)}</td>
                  <td className="num">{money(r.spend)}</td>
                  <td className="num">{money(r.revenue)}</td>
                  <td className="num">{pct(roi(r))}</td>
                  <td className="num">{count(r.conv)}</td>
                  <td className="num"><span className={DOUBT_FLAG.has(r.name) ? 'x-doubt' : ''}>{money(r.epc)}</span></td>
                  <td className="num">{money(r.cpc)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <table className="table x-tbl" data-name="Table · Total">
        <ColGroup />
        <tfoot>
          <tr>
            <td />
            <td>Total · 29 buyers</td>
            <td className="num">{money(TOT.profit)}</td>
            <td className="num">{money(TOT.spend)}</td>
            <td className="num">{money(TOT.revenue)}</td>
            <td className="num">{pct(TOT.roi)}</td>
            <td className="num">{count(TOT.conv)}</td>
            <td className="num">{money(TOT.epc)}</td>
            <td className="num">{money(TOT.cpc)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/* ======================================================================== */
/* Co-pilot pane                                                            */
/* ======================================================================== */
function PaneHead() {
  return (
    <div className="x-pane-head" data-name="Co-pilot · Header">
      <span className="x-mark" aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6" cy="6" r="4" /><circle cx="6" cy="6" r="1" fill="currentColor" /></svg>
      </span>
      <span className="t-strong">Co-pilot</span>
      <span className="t-meta">· Media buyers, today</span>
      <span className="grow" />
      <button className="btn btn-ghost btn-sm btn-icon" aria-label="Close Co-pilot" data-name="Button · Close Co-pilot"><X size={14} strokeWidth={1.5} /></button>
    </div>
  );
}
function Composer() {
  return (
    <div className="x-pane-foot" data-name="Co-pilot · Composer">
      <div className="input-group grow" data-name="Input · Ask">
        <input placeholder="Ask about these 29 buyers" readOnly />
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Send" style={{ marginRight: 4 }} data-name="Button · Send"><SendHorizontal size={14} strokeWidth={1.5} /></button>
      </div>
    </div>
  );
}
function Back({ label, layer }: { label: string; layer: string }) {
  return (
    <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', marginLeft: -10 }} data-name={layer}>
      <ArrowLeft size={14} strokeWidth={1.5} />{label}
    </button>
  );
}

interface FindingRow { id: string; name: string; line: string; amt?: string; doubt?: boolean }
const F_SAHIL: FindingRow = { id: 'sahil', name: 'Sahil Kumar', line: 'ROI went from +9.9% last week to −18.8% today on flat spend.', amt: '−$312/hr' };
const F_ROHAN: FindingRow = { id: 'rohan', name: 'Rohan Verma', line: '4 Medicare ad sets have lost money since 06:00 and are still spending.', amt: '−$274/hr' };
const F_ADITYA: FindingRow = { id: 'aditya', name: 'Aditya Rawat', line: 'EPC of $7,350.00 is impossible next to peers near $2. Likely a tracker fault, not a win.', doubt: true };

function Item({ f, open, children }: { f: FindingRow; open?: boolean; children?: ReactNode }) {
  return (
    <div className="x-item" data-name={`Finding · ${f.name}`}>
      <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="row" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 500 }}>{f.name}</span>
          {f.amt ? <span className={`x-amt ${open ? 'x-loss' : ''}`}>{f.amt}</span> : <span className="chip chip-warning">Check data</span>}
        </span>
        <span className="x-sub">{f.line}</span>
        {children}
      </div>
      {!open && <ChevronRight size={16} strokeWidth={1.5} color="var(--faint)" style={{ marginTop: 2 }} />}
    </div>
  );
}

/* hourly losing spend, 3 flagged buyers, today */
const HOURLY = [42, 38, 31, 44, 58, 112, 248, 391, 478, 552, 586];
function HourlyLoss() {
  const w = 336, h = 56, n = HOURLY.length, gap = 6, bw = (w - gap * (n - 1)) / n, max = 600;
  return (
    <div className="x-chart" data-name="Chart · Losing spend by hour">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label="Losing spend by hour, rising since 06:00">
        {HOURLY.map((v, i) => {
          const bh = Math.max(2, (v / max) * h);
          const last = i === n - 1;
          return <rect key={i} x={i * (bw + gap)} y={h - bh} width={bw} height={bh} rx={3} fill={last ? 'var(--danger-ink)' : i >= 6 ? 'var(--line-hover)' : 'var(--line)'} />;
        })}
      </svg>
      <div className="x-axis"><span>00:00</span><span>06:00</span><span>10:00</span></div>
    </div>
  );
}

/* Sahil's daily ROI, last 7 days + today */
const ROI_DAYS = [11.2, 9.8, 10.4, 8.9, 10.6, 9.1, 9.4, -18.84];
function RoiLine() {
  const w = 336, h = 96, pad = 8, min = -24, max = 16;
  const x = (i: number) => pad + (i * (w - pad * 2)) / (ROI_DAYS.length - 1);
  const y = (v: number) => pad + ((max - v) / (max - min)) * (h - pad * 2);
  const pts = ROI_DAYS.map((v, i) => `${x(i)},${y(v)}`);
  const last = ROI_DAYS.length - 1;
  return (
    <div className="x-chart" data-name="Chart · ROI by day">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="t-meta">Last week <span className="mono" style={{ color: 'var(--ink)', fontWeight: 500 }}>+9.91%</span></span>
        <span className="t-meta">Today <span className="mono x-loss" style={{ fontWeight: 500 }}>−18.84%</span></span>
      </div>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label="ROI held near +10% all week, then fell to −18.84% today">
        <line x1={0} x2={w} y1={y(0)} y2={y(0)} stroke="var(--line-2)" strokeDasharray="2 4" />
        <polyline points={pts.slice(0, last).join(' ')} fill="none" stroke="var(--ink-2)" strokeWidth={1.5} strokeLinejoin="round" />
        <polyline points={pts.slice(last - 1).join(' ')} fill="none" stroke="var(--danger-ink)" strokeWidth={1.5} />
        <circle cx={x(last)} cy={y(ROI_DAYS[last])} r={7} fill="var(--danger-50)" />
        <circle cx={x(last)} cy={y(ROI_DAYS[last])} r={3} fill="var(--danger-ink)" />
      </svg>
      <div className="x-axis"><span>Oct 30</span><span>Nov 2</span><span>Today</span></div>
    </div>
  );
}

/* 01 · what needs attention */
function PaneFindings() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Findings">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="overline">Needs attention · 10:04</span>
          <p className="x-lead" data-pin={1}>3 buyers are losing <span className="x-loss">$586 an hour</span>. Start with Sahil.</p>
        </div>
        <HourlyLoss />
        <div className="x-list">
          <Item f={F_SAHIL} open>
            <span className="btn-group" style={{ marginTop: 8 }} data-pin={2}>
              <button className="btn btn-secondary btn-md" data-name="Finding · Sahil Kumar · Explain">Why is this happening?</button>
              <button className="btn btn-ghost btn-md" data-name="Finding · Sahil Kumar · Show rows">Show in table</button>
            </span>
          </Item>
          <Item f={F_ROHAN} />
          <Item f={F_ADITYA} />
        </div>
        <span className="t-meta">2 smaller losses under $40/hr are left out. <button className="btn-link" style={{ fontSize: 12 }} data-name="Button · Show all findings">Show all</button></span>
      </div>
      <Composer />
    </>
  );
}

/* 02 · why */
const DRIVERS = [
  { k: 'Cost per click', from: '$0.62', to: '$0.69', share: 46 },
  { k: 'Conversion rate', from: '4.10%', to: '3.30%', share: 32 },
  { k: 'Earnings per click', from: '$2.14', to: '$1.92', share: 22 },
];
function PaneWhy() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Why">
        <Back label="Needs attention" layer="Button · Back to findings" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: -12 }}>
          <span className="overline">Why Sahil’s ROI dropped</span>
          <p className="x-lead" data-pin={1}>Clicks cost more and fewer of them converted.</p>
        </div>
        <RoiLine />
        <div className="x-list" data-name="Drivers" data-pin={2}>
          {DRIVERS.map((d) => (
            <div key={d.k} className="x-kv" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }} data-name={`Driver · ${d.k}`}>
              <span className="row">
                <span className="grow" style={{ color: 'var(--ink-2)' }}>{d.k}</span>
                <span className="mono" style={{ color: 'var(--ink)' }}>{d.from} → {d.to}</span>
              </span>
              <span className="row-3">
                <span className="x-bar grow"><i style={{ width: `${d.share}%` }} /></span>
                <span className="t-meta mono" style={{ width: 32, textAlign: 'right' }}>{d.share}%</span>
              </span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} data-name="Recommendation">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="t-strong">Lower <span className="mono" style={{ fontSize: 13, fontWeight: 500 }}>Catalyst_Health_US</span> to $900/day</span>
            <span className="x-sub">One campaign holds 71% of the drop. Keeps it live while CPC settles and saves about $312 an hour.</span>
          </div>
          <span className="btn-group" data-pin={3}>
            <button className="btn btn-primary btn-md" data-name="Button · Review change">Review change</button>
            <button className="btn btn-ghost btn-md" data-name="Button · Not now">Not now</button>
          </span>
        </div>
      </div>
      <Composer />
    </>
  );
}

/* 03 · confirm */
function PaneConfirm() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Confirm">
        <Back label="Why ROI dropped" layer="Button · Back to why" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: -12 }}>
          <span className="overline">Review before it goes to Meta</span>
          <p className="x-lead">Lower the daily budget</p>
        </div>
        <div className="panel-muted" style={{ display: 'flex', flexDirection: 'column', gap: 4 }} data-name="Entity" data-pin={1}>
          <span className="mono" style={{ fontWeight: 500 }}>Catalyst_Health_US</span>
          <span className="t-meta">Campaign · Sahil Kumar · act_1029384756</span>
        </div>
        <div className="x-list" data-name="Change">
          <div className="x-kv" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }} data-pin={2}>
            <span className="row"><span className="k">Daily budget</span><span className="v">$1,500.00 → $900.00</span></span>
            <span className="row-3"><span className="t-meta" style={{ width: 40 }}>Now</span><span className="x-bar grow" style={{ height: 6 }}><i style={{ width: '100%', background: 'var(--line-hover)' }} /></span></span>
            <span className="row-3"><span className="t-meta" style={{ width: 40 }}>After</span><span className="x-bar grow" style={{ height: 6 }}><i style={{ width: '60%', background: 'var(--primary)' }} /></span></span>
          </div>
          <div className="x-kv"><span className="k">Expected saving</span><span className="v">≈ $312/hr</span></div>
          <div className="x-kv"><span className="k">Delivery</span><span className="v" style={{ fontFamily: 'var(--font)' }}>Keeps running</span></div>
        </div>
        <span className="x-sub" data-pin={3}>Nothing changes at Meta until you confirm. You can undo it for 24 hours.</span>
      </div>
      <div className="x-pane-foot" data-name="Co-pilot · Confirm footer">
        <span className="grow" />
        <button className="btn btn-secondary" data-name="Button · Cancel">Cancel</button>
        <button className="btn btn-primary" data-name="Button · Confirm">Lower budget to $900</button>
      </div>
    </>
  );
}

/* 04 · applied */
function PaneApplied() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Applied">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} data-pin={1}>
          <span className="x-ok"><Check size={16} strokeWidth={1.5} /></span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <p className="x-lead">Budget lowered to $900/day</p>
            <span className="x-sub">Saving about $312 an hour from now.</span>
          </div>
        </div>
        <div className="x-list" data-name="Result">
          <div className="x-kv"><span className="k mono" style={{ color: 'var(--ink)' }}>Catalyst_Health_US</span><span className="v">$1,500.00 → $900.00</span></div>
        </div>
        <div className="x-tl" data-name="Timeline">
          {[['10:04', 'Co-pilot proposed the change'], ['10:05', 'You confirmed'], ['10:06', 'Meta applied it · budget verified']].map(([t, l]) => (
            <div key={t} className="x-tl-row">
              <span className="x-tl-dot is-done" />
              <span className="mono t-meta" style={{ width: 40, lineHeight: '20px' }}>{t}</span>
              <span style={{ color: 'var(--ink-2)' }}>{l}</span>
            </div>
          ))}
        </div>
        <span className="row-3" data-pin={2}>
          <button className="btn btn-secondary btn-md" data-name="Button · Undo">Undo change</button>
          <span className="t-meta">Until tomorrow, 10:06</span>
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="overline" style={{ marginBottom: 4 }}>Still needs attention</span>
          <div className="x-list">
            <Item f={F_ROHAN} />
            <Item f={F_ADITYA} />
          </div>
        </div>
      </div>
      <Composer />
    </>
  );
}

/* ======================================================================== */
/* page                                                                     */
/* ======================================================================== */
function Report({ table, pane }: { table: TableState; pane: ReactNode }) {
  ensureCss();
  return (
    <div className="adxa x-root" style={{ width: W, height: H }} data-name="Facebook report">
      <Rail />
      <div className="x-main" data-name="Main">
        <Topbar />
        <div className="x-body">
          <div className="x-work" data-name="Report">
            <Levels />
            <div className="x-page">
              <Toolbar />
              <Table {...table} />
              <div className="x-foot" data-name="Table · Footer">
                <span>Showing 1–29 of 29 · 50 per page</span>
                <span className="grow" />
                <span>Updated 10:04</span>
              </div>
            </div>
          </div>
          <aside className="x-pane" data-name="Co-pilot">
            <PaneHead />
            {pane}
          </aside>
        </div>
      </div>
    </div>
  );
}

const screens: DesignScreen[] = [
  {
    id: 'attention',
    name: '01 · Report with the Co-pilot: what needs attention',
    short: 'Attention',
    page: 'report',
    C: () => <Report table={{ pins: { flag: 3 } }} pane={<PaneFindings />} />,
    pins: [
      { n: 1, tech: 'one-primary', what: 'One sentence leads the Co-pilot: how much is leaking and where to start.', why: 'A buyer at 10am needs the conclusion, not a dashboard; everything else in the pane is quieter than this line.', against: 'v1 stacked a summary strip, five findings with chips and three actions each.' },
      { n: 2, tech: 'progressive-disclosure', what: 'Only the first finding is open, with one question to ask; the rest are one-line rows.', why: 'Calm before complete (L7): options appear on the finding the buyer is looking at.', against: 'Every finding showing Explain / Show rows / Pause at once.' },
      { n: 3, tech: 'status-colour', what: 'Red appears only on the two Profit cells the Co-pilot flags; other losses are written with a minus in ink.', why: 'Colour means "decide here", so the table stays quiet while the action is still findable.', against: 'v1 and today: red and green on nearly every row.' },
    ],
  },
  {
    id: 'why',
    name: '02 · The Co-pilot explains why Sahil’s ROI dropped',
    short: 'Why',
    page: 'report',
    C: () => <Report table={{ sel: 'Sahil Kumar', pins: { row: 4 } }} pane={<PaneWhy />} />,
    pins: [
      { n: 1, tech: 'size-hierarchy', what: 'The answer is one plain sentence at the largest size in the pane.', why: 'The buyer reads the cause first; numbers back it up below.', against: 'A 20px delta figure plus chart plus citations in v1.' },
      { n: 2, tech: 'chunking', what: 'Three drivers, each a before → after and a neutral share bar.', why: 'Shows what moved and how much each mattered without red/green.', against: 'Coloured waterfall with pts labels.' },
      { n: 3, tech: 'one-primary', what: 'One recommendation, one filled button: Review change.', why: 'The only spend decision on screen is the one the answer leads to.', against: 'Three competing actions under an answer.' },
      { n: 4, tech: 'similarity', what: 'Sahil’s row is selected in the table while the pane talks about him.', why: 'Grounds the answer in the table without rebuilding it.', against: 'Overlaying or re-scoping the table.' },
    ],
  },
  {
    id: 'confirm',
    name: '03 · Confirm the budget change before it touches Meta',
    short: 'Confirm',
    page: 'report',
    C: () => <Report table={{ sel: 'Sahil Kumar' }} pane={<PaneConfirm />} />,
    pins: [
      { n: 1, tech: 'common-region', what: 'The exact campaign and Meta account id in one box.', why: 'The buyer sees precisely what will change.', against: 'Vague "4 ad sets" with no ids.' },
      { n: 2, tech: 'isolation', what: 'Before → after budget is the one figure that matters.', why: 'A money change is read as a before/after, nothing else competes.', against: 'Impact estimates in multiple formats.' },
      { n: 3, tech: 'familiar-convention', what: 'Says nothing goes to Meta until confirm, and how long undo lasts.', why: 'Confirm-before-write, as in Shopify Sidekick.', against: 'Auto-apply.' },
    ],
  },
  {
    id: 'applied',
    name: '04 · Applied at Meta, with undo',
    short: 'Applied',
    page: 'report',
    C: () => <Report table={{ sel: 'Sahil Kumar', applied: true }} pane={<PaneApplied />} />,
    pins: [
      { n: 1, tech: 'peak-end', what: 'A quiet confirmation from Meta, with time.', why: 'Ends the decision with certainty, not celebration.', against: 'Toasts and confetti.' },
      { n: 2, tech: 'instant-feedback', what: 'Undo sits right under the result with its deadline.', why: 'A wrong budget change is reversible in one click.', against: 'Undo hidden in an activity log.' },
    ],
  },
];

export const ADUNBOX_DIR_A_R1: FinalDesign = {
  kit: '',
  frame: { w: W, h: H },
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'Only what needs a decision is emphasised: one lead sentence in the Co-pilot, colour on the two or three flagged cells, one filled button per state.' },
    { op: 'sequence', text: 'Attention → why → confirm → applied, one decision at a time, each replacing the last in the same pane.' },
    { op: 'infer', text: 'The buyer can tell what will change at Meta, by how much, and how to undo it, before and after confirming.' },
    { op: 'group', text: 'The Co-pilot and the table talk about the same row: the finding’s buyer is selected while the pane discusses it.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'status-colour', why: 'Red only on flagged loss cells, amber dotted for doubtful data; losses elsewhere carry a minus sign in ink.', example: 'badge' },
    { op: 'differentiate', technique: 'isolation', why: 'The confirm state is the only content in the pane: entity, before → after, undo terms.', example: 'one-thing' },
    { op: 'sequence', technique: 'progressive-disclosure', why: 'One open finding; why, confirm and applied reveal in place on demand.', example: 'ai-reasoning' },
    { op: 'sequence', technique: 'one-primary', why: 'Findings have no primary; the primary appears only when a spend change is proposed and confirmed.', example: 'action-in-context' },
    { op: 'group', technique: 'dividers', why: 'Findings and key/value rows separated by hairlines, no cards in cards.', example: 'divider' },
    { op: 'infer', technique: 'peak-end', why: 'Applied ends on Meta’s confirmation and a timed Undo, then the next finding.', example: 'toast' },
  ],
  screens,
  handover: {
    served: ['Report + Co-pilot findings', 'Why for one finding', 'Confirm before Meta', 'Applied with undo'],
    open: ['Views menu, date picker, filters and columns popovers not redrawn in this direction (unchanged capability).', 'Brand primary #0984E3 with white text is 3.9:1.'],
  },
  components: [
    { component: 'data-table', verdict: 'adapt', reason: 'One figure per cell, mono numbers, ink names, colour only on flagged cells; 40px rows, 15 visible with the Co-pilot open, sticky total.' },
    { component: 'ai-insight-card', verdict: 'new', reason: 'Finding row: name, $/hr, one line; opens in place to show one question.' },
    { component: 'confirm-dialog', verdict: 'adapt', reason: 'Inline in the Co-pilot pane: entity, before → after, saving, undo terms, one primary.' },
  ],
  prototype: {
    start: 'attention',
    flowName: 'Find → why → confirm → undo',
    links: [
      { from: { screen: 'attention', layer: 'Finding · Sahil Kumar · Explain' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Only the pane body changes; the page stays still.' },
      { from: { screen: 'why', layer: 'Button · Back to findings' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Back to the list.' },
      { from: { screen: 'why', layer: 'Button · Not now' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Dismisses the recommendation.' },
      { from: { screen: 'why', layer: 'Button · Review change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Proposal becomes a confirm in place.' },
      { from: { screen: 'confirm', layer: 'Button · Back to why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Back to the reasoning.' },
      { from: { screen: 'confirm', layer: 'Button · Cancel' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Nothing sent to Meta.' },
      { from: { screen: 'confirm', layer: 'Button · Confirm' }, action: 'navigate', to: 'applied', animation: { type: 'dissolve', ms: 250, easing: 'ease-out' }, why: 'The change is applied and confirmed.' },
      { from: { screen: 'applied', layer: 'Button · Undo' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 250, easing: 'ease-out' }, why: 'Undo restores the budget and the finding returns.' },
    ],
    by: 'elena',
  },
};
