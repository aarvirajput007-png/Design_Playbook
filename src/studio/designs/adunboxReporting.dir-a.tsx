/**
 * Direction A · round 2 · Adunbox Reporting · Facebook report with a Co-pilot.
 *
 * "Two sheets on one desk." The report and the Co-pilot are two white sheets resting on a warm neutral shell, with the
 * nav on the same plane as the shell (no dark chrome). The report gets a real page title, proportional figures and a
 * row anchor (initials + team, and a small profit bar that turns each number into a shape). The Co-pilot speaks
 * through one crafted object per state: a finding card, an answer with one proof number, a ledger card with the
 * amount large, a receipt with Undo. The table reacts to what the Co-pilot names; nothing else moves (L1).
 *
 * Base: Adunbox UI v1.1, verbatim, scoped under .adxa. Floor, not ceiling (L8): everything added is an x- extension,
 * built from the brand's colours, Inter and component shapes; each is explained in EXT.
 * All names, ids and figures are illustrative, shaped like before-1..7.
 */
import type { ReactNode } from 'react';
import {
  ArrowLeft, ArrowUp, BarChart3, Bell, Calendar, Check, ChevronDown, ChevronRight, Columns3, Ellipsis, FileText, Filter, Layers,
  LayoutDashboard, Megaphone, Search, SendHorizontal, Settings, Users, X, Zap, TrendingDown,
} from 'lucide-react';
import type { FinalDesign, DesignScreen } from './types';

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

/* EXTENSION (L8: the system is the floor) — x- prefixed, brand colours / Inter / shapes only.
   - shell: one warm-neutral plane for nav + desk, so depth comes from value steps (shell → white sheet → tinted header),
     not dark chrome. #F1F0ED / #E7E5E0 are the two new neutrals; everything else is a v1.1 token.
   - sheet: white working surfaces with a 16px radius, a hairline and a soft two-layer shadow.
   - display type: 28px page title, 32px ledger amount, 24px proof number. v1.1 stops at 20; the page had no top level.
   - figures: Inter tabular numerals instead of mono (mono read as a terminal; L7, Arthur gap 2).
   - row anchor: initials avatar, two-line identity, a small profit bar per row.
   - Co-pilot objects: finding card, proof card, ledger card, receipt; a faint blue wash under the Co-pilot header. */
const EXT = `
.x-root{position:relative;overflow:hidden;display:flex;font-family:var(--font);font-size:13px;line-height:20px;color:var(--ink);background:#F1F0ED;-webkit-font-smoothing:antialiased;font-feature-settings:"tnum" 1,"cv11" 1}
.overline{text-decoration:none}
.x-rail{width:64px;flex:none;display:flex;flex-direction:column;align-items:center;gap:var(--s1);padding:var(--s3) 0}
.x-logo{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--rail);margin-bottom:var(--s4);box-shadow:0 4px 12px -4px rgba(15,27,45,.35)}
.x-nav{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:var(--muted);transition:background .15s,color .15s}
.x-nav:hover{color:var(--ink)}
.x-nav.is-active{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(15,27,45,.06),0 0 0 1px #E7E5E0}
.x-rail .x-avatar{margin-top:auto}
.x-desk{flex:1;min-width:0;display:flex;gap:var(--s3);padding:var(--s3) var(--s3) var(--s3) 0}
.x-sheet{background:var(--surface);border-radius:16px;box-shadow:0 0 0 1px #E7E5E0,0 1px 2px rgba(15,27,45,.04),0 16px 40px -24px rgba(15,27,45,.18);display:flex;flex-direction:column;min-height:0;overflow:hidden}
.x-report{flex:1;min-width:0}
.x-head{display:flex;align-items:flex-end;gap:var(--s2);padding:var(--s8) var(--s6) var(--s5)}
.x-crumb{font-size:12px;line-height:16px;color:var(--faint);font-weight:500}
.x-display{font-size:28px;line-height:36px;font-weight:600;letter-spacing:-.025em;color:var(--ink)}
.x-tabs{display:flex;gap:var(--s1);padding:0 var(--s6);border-bottom:1px solid var(--line)}
.x-tabs .tab:first-child{padding-left:0}
.x-toolbar{display:flex;align-items:center;gap:var(--s2);padding:var(--s4) var(--s6)}
.x-avatar{width:28px;height:28px;border-radius:var(--r-full);display:grid;place-items:center;flex:none;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--ink-2);background:#F1F0ED;box-shadow:inset 0 0 0 1px #E7E5E0}
.x-avatar.is-lg{width:36px;height:36px;font-size:12px}
.x-tbl{table-layout:fixed;width:100%;border-collapse:collapse}
.x-tbl th{height:36px;padding:0 var(--s4);text-align:left;font-size:12px;font-weight:500;color:var(--muted);background:#FAFAF9;border-top:1px solid var(--line);border-bottom:1px solid var(--line);white-space:nowrap}
.x-tbl td{height:44px;padding:0 var(--s4);border-bottom:1px solid var(--line);vertical-align:middle;font-size:13px;color:var(--ink);white-space:nowrap}
.x-tbl th:first-child,.x-tbl td:first-child{padding-left:var(--s6);padding-right:0}
.x-tbl th:last-child,.x-tbl td:last-child{padding-right:var(--s6)}
.x-tbl .num{text-align:right;font-variant-numeric:tabular-nums}
.x-tbl tr.is-sel td{background:var(--primary-50)}
.x-tbl tr.is-sel td.is-cited{background:var(--primary-100)}
.x-tbl tr.is-done td{background:#F6FBF7}
.x-tbl tfoot td{height:44px;border-top:1px solid var(--line);border-bottom:0;font-weight:600;background:#FAFAF9}
.x-id{display:flex;align-items:center;gap:var(--s3);min-width:0}
.x-id-t{display:flex;flex-direction:column;min-width:0}
.x-id-n{font-size:13px;line-height:16px;font-weight:500;color:var(--ink)}
.x-id-s{font-size:12px;line-height:16px;color:var(--muted)}
.x-id-s.is-ok{color:var(--success-ink);display:inline-flex;align-items:center;gap:var(--s1)}
.x-pbar{display:inline-block;width:48px;height:6px;position:relative;flex:none;border-radius:3px;background:#F1F0ED}
.x-pbar::before{content:"";position:absolute;left:23.5px;top:-3px;bottom:-3px;width:1px;background:var(--line-2)}
.x-pbar i{position:absolute;top:0;height:6px;background:var(--line-hover)}
.x-pbar i.is-neg{border-radius:3px 0 0 3px}
.x-pbar i.is-pos{border-radius:0 3px 3px 0}
.x-pbar.is-loss i{background:var(--danger-ink)}
.x-profit{display:flex;align-items:center;justify-content:flex-end;gap:var(--s3);height:20px;line-height:20px}
.x-loss{color:var(--danger-ink);font-weight:500}
.x-doubt{color:var(--warning-ink);font-weight:500}
.x-tfoot-meta{display:flex;align-items:center;gap:var(--s3);padding:var(--s3) var(--s6);border-top:1px solid var(--line);font-size:12px;line-height:16px;color:var(--muted)}
.x-pane{width:376px;flex:none}
.x-pane-head{height:56px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s4) 0 var(--s5);background:linear-gradient(180deg,var(--primary-50) 0%,rgba(234,244,253,0) 100%)}
.x-mark{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:linear-gradient(135deg,var(--primary),var(--primary-ink));color:#fff;box-shadow:0 4px 10px -4px rgba(9,132,227,.6)}
.x-pane-body{flex:1;min-height:0;overflow:hidden;padding:var(--s2) var(--s5) var(--s5);display:flex;flex-direction:column;gap:var(--s5)}
.x-pane-foot{flex:none;display:flex;align-items:center;gap:var(--s2);padding:var(--s3) var(--s5) var(--s4)}
.x-prov{display:flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:var(--muted)}
.x-card{border-radius:var(--r-lg);background:var(--surface);box-shadow:0 0 0 1px var(--line),0 1px 2px rgba(15,27,45,.04),0 8px 24px -16px rgba(15,27,45,.16);padding:var(--s4);display:flex;flex-direction:column;gap:var(--s4)}
.x-card.is-sunk{background:#FAFAF9;box-shadow:0 0 0 1px var(--line)}
.x-big{display:flex;align-items:baseline;gap:var(--s1)}
.x-big b{font-size:28px;line-height:36px;font-weight:600;letter-spacing:-.025em;color:var(--ink)}
.x-big span{font-size:14px;line-height:20px;color:var(--muted)}
.x-proof{font-size:24px;line-height:32px;font-weight:600;letter-spacing:-.02em;color:var(--ink)}
.x-ledger{font-size:32px;line-height:40px;font-weight:600;letter-spacing:-.03em;color:var(--ink)}
.x-was{font-size:20px;line-height:28px;font-weight:500;color:var(--faint);text-decoration:line-through;text-decoration-thickness:1px}
.x-answer{font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:var(--ink)}
.x-sub{font-size:13px;line-height:20px;color:var(--muted)}
.x-redot{width:6px;height:6px;border-radius:50%;background:var(--danger);flex:none}
.x-amberdot{width:6px;height:6px;border-radius:50%;background:var(--warning-ink);flex:none}
.x-ent{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 var(--s2) 0 2px;border-radius:var(--r-full);background:var(--surface);box-shadow:inset 0 0 0 1px var(--line-2);font-size:12px;font-weight:500;color:var(--ink-2);white-space:nowrap;vertical-align:middle}
.x-ent .x-avatar{width:20px;height:20px;font-size:11px;letter-spacing:0}
.x-ent.is-sq{padding-left:var(--s2);border-radius:var(--r-sm)}
.x-list{display:flex;flex-direction:column}
.x-row{display:flex;align-items:center;gap:var(--s3);height:48px;border-top:1px solid var(--line);width:100%;text-align:left}
.x-row:last-child{border-bottom:1px solid var(--line)}
.x-row .x-amt{font-size:13px;font-weight:500;color:var(--ink);white-space:nowrap}
.x-ok{width:40px;height:40px;border-radius:var(--r-full);display:grid;place-items:center;background:var(--success-50);color:var(--success-ink);box-shadow:0 0 0 6px rgba(29,178,53,.06)}
.x-ask{display:flex;align-items:center;height:36px;width:100%;border-radius:var(--r-lg);background:#FAFAF9;box-shadow:inset 0 0 0 1px var(--line);padding:0 var(--s1) 0 var(--s3);color:var(--faint)}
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
const money = (n: number) => `${n < 0 ? MINUS : ''}$${fix(n)}`;
const pct = (n: number) => `${n < 0 ? MINUS : n > 0 ? '+' : ''}${fix(n)}%`;
const count = (n: number) => Math.round(n).toLocaleString('en-US');

const W = 1440;
const H = 900;

/* ======================================================================== */
/* data · today, Nov 6, 00:00 – 10:04 (UTC−04:00)                           */
/* ======================================================================== */
interface Row { name: string; team: string; spend: number; revenue: number; conv: number; epc: number; cpc: number }
const RAW: [string, string, number, number, number, number, number][] = [
  ['Sahil Kumar', 'Catalyst', 10854.02, 8808.73, 512, 1.92, 0.69],
  ['Rohan Verma', 'Catalyst', 4621.04, 3402.18, 233, 1.71, 0.65],
  ['Buvan Goyal', 'Mavericks', 450.62, 181.9, 26, 0.92, 0.58],
  ['Neeraj Sharma', 'Mavericks', 296.94, 112.4, 21, 1.1, 0.52],
  ['Jagjot Singh', 'Sunrisers', 712.09, 590.4, 97, 2.05, 0.61],
  ['Rohit Bisht', 'Trailblazers', 1432.33, 1372.0, 56, 2.66, 0.74],
  ['Aditya Rawat', 'Catalyst', 2251.9, 2205.0, 90, 7350.0, 0.71],
  ['Gatik Bhatia', 'Sunrisers', 621.65, 611.5, 27, 3.07, 0.63],
  ['Vipul Thakur', 'Mavericks', 950.44, 980.0, 40, 2.38, 0.57],
  ['Divya Menon', 'Mavericks', 512.08, 569.43, 31, 2.21, 0.6],
  ['Raj Kumar', 'Sunrisers', 1889.05, 1951.0, 78, 2.72, 0.66],
  ['Aman Gill', 'Sunrisers', 884.01, 951.27, 44, 2.09, 0.55],
  ['Tanvi Desai', 'Trailblazers', 1120.49, 1211.85, 61, 2.31, 0.62],
  ['Harsh Vardhan', 'Arbitrage', 1298.03, 1406.62, 69, 2.18, 0.59],
  ['Pooja Bansal', 'Trailblazers', 1540.22, 1684.39, 83, 2.42, 0.64],
  ['Nikhil Rao', 'Sunrisers', 1776.0, 1941.19, 92, 2.36, 0.61],
  ['Simran Kaur', 'Catalyst', 2011.86, 2224.0, 104, 2.27, 0.58],
  ['Varun Malhotra', 'Trailblazers', 2441.08, 2709.53, 121, 2.51, 0.63],
  ['Meera Joshi', 'Mavericks', 2187.04, 2510.31, 117, 2.6, 0.67],
  ['Rahul Kumar', 'Trailblazers', 3648.9, 3929.95, 186, 1.52, 0.56],
  ['Kabir Mehta', 'Trailblazers', 2645.02, 3011.87, 140, 2.44, 0.6],
  ['Dipak Patil', 'Trailblazers', 3965.42, 4335.37, 205, 2.14, 0.62],
  ['Ananya Iyer', 'Sunrisers', 2877.56, 3301.25, 158, 2.48, 0.65],
  ['Vikas Pratap', 'Trailblazers', 4403.81, 4768.29, 231, 2.33, 0.6],
  ['Vishesh Bhasin', 'Sunrisers', 1952.97, 2499.0, 102, 3.69, 0.71],
  ['Ishabh Popli', 'Trailblazers', 3867.98, 4428.43, 195, 1.64, 0.53],
  ['Ish Anand', 'Trailblazers', 7186.75, 8470.36, 412, 2.12, 0.57],
  ['Arnav Sethi', 'Sunrisers', 4726.03, 5610.89, 268, 2.29, 0.62],
  ['Karan Rawat', 'Trailblazers', 8087.09, 9428.95, 455, 2.44, 0.6],
];
const ROWS: Row[] = RAW.map(([name, team, spend, revenue, conv, epc, cpc]) => ({ name, team, spend, revenue, conv, epc, cpc }));
const profit = (r: Row) => r.revenue - r.spend;
const roi = (r: Row) => ((r.revenue - r.spend) / r.spend) * 100;
const TOT = (() => {
  const spend = ROWS.reduce((s, r) => s + r.spend, 0);
  const revenue = ROWS.reduce((s, r) => s + r.revenue, 0);
  const conv = ROWS.reduce((s, r) => s + r.conv, 0);
  const clicks = ROWS.reduce((s, r) => s + r.spend / r.cpc, 0);
  return { spend, revenue, conv, profit: revenue - spend, roi: ((revenue - spend) / spend) * 100, epc: revenue / clicks, cpc: spend / clicks };
})();
const VISIBLE = 12;
const MAX_ABS = Math.max(...ROWS.map((r) => Math.abs(profit(r))));
const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2);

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
    <nav className="x-rail" data-name="Nav rail">
      <span className="x-logo" data-name="Logo · Adunbox">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 19h4.5L12 10.5 16.5 19H21Z" fill="#FFFFFF" /><path d="M12 14.5 9.8 19h4.4Z" fill="#0984E3" /></svg>
      </span>
      {NAV.map(({ n, i: I, active }) => (
        <button key={n} className={`x-nav ${active ? 'is-active' : ''}`} aria-label={n} data-name={`Nav · ${n}`}>
          <I size={18} strokeWidth={1.5} />
        </button>
      ))}
      <button className="x-avatar is-lg" aria-label="Account" data-name="Button · Account">KS</button>
    </nav>
  );
}

function Head() {
  return (
    <div className="x-head" data-name="Page header">
      <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="x-crumb">Reporting</span>
        <h1 className="x-display" data-name="Title">Facebook report</h1>
      </div>
      <button className="btn btn-secondary" data-name="Button · View switcher"><span>Default view</span><ChevronDown size={16} strokeWidth={1.5} /></button>
      <button className="btn btn-secondary" data-name="Button · Date range"><Calendar size={16} strokeWidth={1.5} /><span>Today, to 10:04</span></button>
      <button className="btn btn-secondary btn-icon" aria-label="Spend alert" title="Spend alert" data-name="Button · Spend alert"><TrendingDown size={16} strokeWidth={1.5} /></button>
      <button className="btn btn-secondary btn-icon" aria-label="Notifications" data-name="Button · Notifications"><Bell size={16} strokeWidth={1.5} /></button>
    </div>
  );
}

const LEVELS = ['Teams', 'Media buyers', 'Category', 'Ad accounts', 'Campaigns', 'Ad sets', 'Ads'];
function Levels() {
  return (
    <nav className="x-tabs" data-name="Level tabs">
      {LEVELS.map((l) => (
        <button key={l} className={`tab ${l === 'Media buyers' ? 'is-active' : ''}`} data-name={`Tab · ${l}`}>{l}</button>
      ))}
    </nav>
  );
}

function Toolbar() {
  return (
    <div className="x-toolbar" data-name="Toolbar">
      <div className="input-group" style={{ width: 280 }} data-name="Input · Search">
        <Search size={16} strokeWidth={1.5} />
        <input placeholder="Search 29 media buyers" readOnly />
      </div>
      <button className="btn btn-secondary" data-name="Button · Filters"><Filter size={16} strokeWidth={1.5} /><span>Filters · 1</span></button>
      <span className="grow" />
      <button className="btn btn-secondary" data-name="Button · Columns"><Columns3 size={16} strokeWidth={1.5} /><span>Columns</span></button>
      <button className="btn btn-secondary btn-icon" aria-label="More: compare periods, show $0 spend, benchmarks, refresh" data-name="Button · More"><Ellipsis size={16} strokeWidth={1.5} /></button>
    </div>
  );
}

/* ======================================================================== */
/* table                                                                    */
/* ======================================================================== */
const COLS: { key: string; label: string; w: number }[] = [
  { key: 'sel', label: '', w: 52 },
  { key: 'name', label: 'Media buyer', w: 224 },
  { key: 'profit', label: 'Profit', w: 148 },
  { key: 'spend', label: 'Spend', w: 112 },
  { key: 'revenue', label: 'Revenue', w: 112 },
  { key: 'roi', label: 'ROI', w: 84 },
  { key: 'conv', label: 'Conv.', w: 72 },
  { key: 'epc', label: 'EPC', w: 80 },
  { key: 'cpc', label: 'CPC', w: 92 },
];
const ColGroup = () => <colgroup>{COLS.map((c) => <col key={c.key} style={{ width: c.w }} />)}</colgroup>;
const Box = () => <span className="check" aria-hidden="true" />;

function PBar({ v, loss }: { v: number; loss?: boolean }) {
  const w = Math.max(2, Math.round(Math.sqrt(Math.abs(v) / MAX_ABS) * 24));
  return (
    <span className={`x-pbar ${loss ? 'is-loss' : ''}`} aria-hidden="true">
      <i className={v < 0 ? 'is-neg' : 'is-pos'} style={v < 0 ? { right: 24, width: w } : { left: 24, width: w }} />
    </span>
  );
}

/** what the table shows on each state: the Co-pilot's focus, nothing else */
interface TableState { flags?: boolean; sel?: string; cited?: string[]; done?: boolean }
function Table({ flags, sel, cited = [], done }: TableState) {
  const rows = ROWS.slice(0, VISIBLE);
  const lossRow = (n: string) => flags && (n === 'Sahil Kumar' || n === 'Rohan Verma');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }} data-name="Table">
      <table className="x-tbl" data-name="Table · Head">
        <ColGroup />
        <thead>
          <tr>
            <th><Box /></th>
            <th data-name="Header · Media buyer">Media buyer</th>
            {COLS.slice(2).map((c) => (
              <th key={c.key} className="num" data-name={`Header · ${c.label}`}>
                {c.key === 'profit' ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--ink-2)' }}><ArrowUp size={12} strokeWidth={1.5} />Profit</span> : c.label}
              </th>
            ))}
          </tr>
        </thead>
      </table>
      <div style={{ height: VISIBLE * 44, overflow: 'hidden', flex: 'none' }}>
        <table className="x-tbl" data-name="Table · Body">
          <ColGroup />
          <tbody>
            {rows.map((r) => {
              const p = profit(r);
              const isSel = sel === r.name;
              const isDone = done && r.name === 'Sahil Kumar';
              const c = (k: string) => (isSel && cited.includes(k) ? 'is-cited' : '');
              return (
                <tr key={r.name} className={isDone ? 'is-done' : isSel ? 'is-sel' : ''} data-name={`Row · ${r.name}`}>
                  <td><Box /></td>
                  <td>
                    <span className="x-id">
                      <span className="x-avatar">{initials(r.name)}</span>
                      <span className="x-id-t">
                        <span className="x-id-n truncate">{r.name}</span>
                        {isDone ? (
                          <span className="x-id-s is-ok" data-name="Mark · Edited"><Check size={12} strokeWidth={2} />Budget $900/day · 10:06</span>
                        ) : (
                          <span className="x-id-s">{r.team}</span>
                        )}
                      </span>
                    </span>
                  </td>
                  <td className={`num ${c('profit')}`}>
                    <span className="x-profit">
                      <PBar v={p} loss={lossRow(r.name)} />
                      <span className={lossRow(r.name) ? 'x-loss' : ''} style={{ minWidth: 72, textAlign: 'right' }}>{money(p)}</span>
                    </span>
                  </td>
                  <td className="num">{money(r.spend)}</td>
                  <td className="num">{money(r.revenue)}</td>
                  <td className={`num ${c('roi')}`}>{pct(roi(r))}</td>
                  <td className="num">{count(r.conv)}</td>
                  <td className="num"><span className={flags && r.name === 'Aditya Rawat' ? 'x-doubt' : ''}>{money(r.epc)}</span></td>
                  <td className={`num ${c('cpc')}`}>{money(r.cpc)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <table className="x-tbl" data-name="Table · Total">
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
      <div className="x-tfoot-meta" data-name="Table · Footer">
        <span>1–29 of 29 · 50 per page</span>
        <span className="grow" />
        <span>Updated 10:04 · UTC−04:00</span>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* Co-pilot                                                                 */
/* ======================================================================== */
function PaneHead() {
  return (
    <div className="x-pane-head" data-name="Co-pilot · Header">
      <span className="x-mark" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="7" cy="7" r="4.5" /><circle cx="7" cy="7" r="1.25" fill="currentColor" stroke="none" /></svg>
      </span>
      <span className="t-strong">Co-pilot</span>
      <span className="grow" />
      <button className="btn btn-ghost btn-sm btn-icon" aria-label="Close Co-pilot" data-name="Button · Close Co-pilot"><X size={14} strokeWidth={1.5} /></button>
    </div>
  );
}
function Composer() {
  return (
    <div className="x-pane-foot" data-name="Co-pilot · Composer">
      <div className="x-ask" data-name="Input · Ask">
        <span className="grow">Ask about these buyers…</span>
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Send" data-name="Button · Send"><SendHorizontal size={14} strokeWidth={1.5} /></button>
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
function Ent({ name, sq }: { name: string; sq?: boolean }) {
  return (
    <span className={`x-ent ${sq ? 'is-sq' : ''}`} data-name={`Entity · ${name}`}>
      {!sq && <span className="x-avatar">{initials(name)}</span>}
      {name}
    </span>
  );
}

/** finding rows 2+: name and $/hr only */
function MoreRows() {
  return (
    <div className="x-list">
      <button className="x-row" data-name="Finding · Rohan Verma">
        <span className="x-avatar">RV</span>
        <span className="grow" style={{ fontWeight: 500 }}>Rohan Verma</span>
        <span className="x-amt">−$274/hr</span>
        <ChevronRight size={16} strokeWidth={1.5} color="var(--faint)" />
      </button>
      <button className="x-row" data-name="Finding · Aditya Rawat">
        <span className="x-avatar">AR</span>
        <span className="grow" style={{ fontWeight: 500 }}>Aditya Rawat</span>
        <span className="row" style={{ gap: 6 }}><span className="x-amberdot" /><span className="x-doubt" style={{ fontSize: 13 }}>Check tracking</span></span>
        <ChevronRight size={16} strokeWidth={1.5} color="var(--faint)" />
      </button>
    </div>
  );
}

/* 01 · which loss first */
function PaneFindings() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Findings">
        <span className="x-prov"><Check size={12} strokeWidth={2} />Checked 29 buyers and 412 campaigns · 10:04</span>
        <div className="x-card" data-name="Finding · Sahil Kumar" data-pin={1}>
          <div className="row-3">
            <span className="x-avatar is-lg">SK</span>
            <div className="grow" style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="t-strong">Sahil Kumar</span>
              <span className="t-meta">Catalyst · losing the most right now</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div className="x-big"><b>−$312</b><span>an hour</span></div>
            <span className="x-sub">ROI fell from +9.9% to −18.8% today on flat spend.</span>
          </div>
          <span className="btn-group" data-pin={2}>
            <button className="btn btn-primary btn-md" data-name="Finding · Sahil Kumar · Explain">Why is this happening?</button>
            <button className="btn btn-secondary btn-md" data-name="Finding · Sahil Kumar · Show rows">Show in table</button>
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="overline">Also needs you</span>
          <MoreRows />
          <button className="btn-link" style={{ alignSelf: 'flex-start', fontSize: 12, marginTop: 8 }} data-name="Button · Show all findings">Show 2 smaller losses</button>
        </div>
      </div>
      <Composer />
    </>
  );
}

/* 02 · why */
function PaneWhy() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Why">
        <Back label="All findings" layer="Button · Back to findings" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: -8 }}>
          <span className="row"><Ent name="Sahil Kumar" /><span className="t-meta">ROI since last week</span></span>
          <p className="x-answer" data-pin={1}>Clicks got 11% dearer and fewer of them converted, mostly in <Ent name="Catalyst_Health_US" sq />.</p>
        </div>
        <div className="x-card is-sunk" style={{ gap: 4 }} data-name="Proof" data-pin={2}>
          <span className="t-meta">Cost per click · last week → today</span>
          <span className="row" style={{ alignItems: 'baseline', gap: 12 }}>
            <span className="x-proof">$0.62 → $0.69</span>
            <span className="x-loss" style={{ fontSize: 13 }}>+11%</span>
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="x-sub">Lowering that campaign’s budget keeps it live while CPC settles.</span>
          <span className="btn-group" data-pin={3}>
            <button className="btn btn-primary btn-md" data-name="Button · Review change">Review budget change</button>
            <button className="btn btn-secondary btn-md" data-name="Button · Not now">Not now</button>
          </span>
          <button className="btn-link" style={{ alignSelf: 'flex-start', fontSize: 12 }} data-name="Button · How I got this">How I got this</button>
        </div>
      </div>
      <Composer />
    </>
  );
}

/* 03 · confirm before Meta */
function PaneConfirm() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Confirm">
        <Back label="Why ROI dropped" layer="Button · Back to why" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: -8 }}>
          <span className="x-prov">Suggested by Co-pilot · 10:04</span>
          <p className="x-answer">Lower the daily budget</p>
        </div>
        <div className="x-card" data-name="Ledger" data-pin={1}>
          <div className="row">
            <Ent name="Catalyst_Health_US" sq />
            <span className="t-meta truncate">Sahil Kumar · Catalyst Ads 04</span>
          </div>
          <div className="divider" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="t-meta">Daily budget</span>
            <span className="row" style={{ alignItems: 'baseline', gap: 12 }}>
              <span className="x-was">$1,500</span>
              <ChevronRight size={16} strokeWidth={1.5} color="var(--faint)" />
              <span className="x-ledger">$900</span>
              <span className="x-sub">/ day</span>
            </span>
            <span className="x-sub">Saves about $312 an hour at today’s ROI.</span>
          </div>
        </div>
        <span className="t-meta" data-pin={2}>Nothing reaches Meta until you confirm · 30 min undo</span>
      </div>
      <div className="x-pane-foot" data-name="Co-pilot · Confirm footer">
        <button className="btn btn-secondary" data-name="Button · Cancel">Cancel</button>
        <button className="btn btn-primary grow" data-name="Button · Confirm">Lower to $900/day</button>
      </div>
    </>
  );
}

/* 04 · applied, with undo */
function PaneApplied() {
  return (
    <>
      <div className="x-pane-body" data-name="Co-pilot · Applied">
        <div className="x-card" style={{ alignItems: 'flex-start' }} data-name="Receipt" data-pin={1}>
          <span className="x-ok"><Check size={20} strokeWidth={2} /></span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <p className="x-answer">Budget lowered to $900/day</p>
            <span className="x-sub">Saving about $312/hr · Meta confirmed 10:06</span>
          </div>
          <span className="row-3" data-pin={2}>
            <button className="btn btn-secondary btn-md" data-name="Button · Undo">Undo</button>
            <span className="t-meta">until 10:36</span>
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="overline">Still needs you</span>
          <MoreRows />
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
      <div className="x-desk">
        <main className="x-sheet x-report" data-name="Report">
          <Head />
          <Levels />
          <Toolbar />
          <Table {...table} />
        </main>
        <aside className="x-sheet x-pane" data-name="Co-pilot">
          <PaneHead />
          {pane}
        </aside>
      </div>
    </div>
  );
}

const screens: DesignScreen[] = [
  {
    id: 'attention',
    name: '01 · Which loss to deal with first',
    short: 'Attention',
    page: 'report',
    C: () => <Report table={{ flags: true }} pane={<PaneFindings />} />,
    pins: [
      { n: 1, tech: 'isolation', what: 'The top finding is the one raised card in the Co-pilot: who, how much an hour, one sentence.', why: 'One thing speaks; the next two findings are single lines below it.', against: 'v1: five equal findings, each with chips and three buttons.' },
      { n: 2, tech: 'one-primary', what: 'One filled button, on the finding that matters.', why: 'The first action is to understand, not to change spend.', against: 'Pause buttons on every finding.' },
    ],
  },
  {
    id: 'why',
    name: '02 · Why Sahil’s ROI dropped',
    short: 'Why',
    page: 'report',
    C: () => <Report table={{ sel: 'Sahil Kumar', cited: ['roi', 'cpc'] }} pane={<PaneWhy />} />,
    pins: [
      { n: 1, tech: 'similarity', what: 'The answer names entities as chips; the same buyer is selected in the table and the cited cells (ROI, CPC) carry one tint.', why: 'The claim and its evidence read as one thing (AC 12).', against: 'Plain-text names that link to nothing.' },
      { n: 2, tech: 'scale-contrast', what: 'One proof number, large: CPC $0.62 → $0.69.', why: 'The single number that proves the sentence is the only big figure.', against: 'A delta, a chart, and a driver table at once.' },
      { n: 3, tech: 'one-primary', what: 'Review budget change is the one filled button.', why: 'The next step follows the answer.', against: 'Three actions under an answer.' },
    ],
  },
  {
    id: 'confirm',
    name: '03 · Approve the change before it reaches Meta',
    short: 'Confirm',
    page: 'report',
    C: () => <Report table={{ sel: 'Sahil Kumar' }} pane={<PaneConfirm />} />,
    pins: [
      { n: 1, tech: 'common-region', what: 'A ledger card: the campaign chip, then $1,500 → $900 / day at 32px.', why: 'The money change is the object; provenance sits above it (Mercury).', against: 'Label/value rows at 13px.' },
      { n: 2, tech: 'familiar-convention', what: 'One line: nothing changes on Meta until you confirm · undo for 30 min.', why: 'Confirm-before-write with stated undo terms.', against: 'Auto-apply.' },
    ],
  },
  {
    id: 'applied',
    name: '04 · Applied at Meta, with undo',
    short: 'Applied',
    page: 'report',
    C: () => <Report table={{ done: true }} pane={<PaneApplied />} />,
    pins: [
      { n: 1, tech: 'peak-end', what: 'A receipt card: green tick, "Budget lowered to $900/day", Meta’s confirmation time.', why: 'Ends the decision with certainty; the table row says the same in green.', against: 'A toast repeating the panel.' },
      { n: 2, tech: 'instant-feedback', what: 'Undo inside the receipt, with its deadline written as a time.', why: 'Reversal is one click.', against: 'Undo buried in a log, or countdown digits.' },
    ],
  },
];

export const ADUNBOX_DIR_A: FinalDesign = {
  kit: '',
  frame: { w: W, h: H },
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'One crafted object speaks per state (finding card, proof, ledger, receipt); everything else is quiet.' },
    { op: 'group', text: 'The Co-pilot and the table refer to the same things: entity chips, the selected row, the cited cells, the edited row.' },
    { op: 'sequence', text: 'Which loss → why → approve → applied, one decision at a time in the same pane.' },
    { op: 'infer', text: 'What changes at Meta, by how much, who suggested it, and how to undo it are visible before and after.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'elevation', why: 'Two white sheets on a warm shell; only the speaking Co-pilot card is raised further.', example: 'one-thing' },
    { op: 'differentiate', technique: 'scale-contrast', why: '28px page title, one large figure per Co-pilot state.', example: 'less-but-louder' },
    { op: 'differentiate', technique: 'status-colour', why: 'Red only on named Profit cells and their bars; amber on the doubtful EPC; green only on the applied row and receipt.', example: 'badge' },
    { op: 'group', technique: 'similarity', why: 'Entity chips and initials avatars are the same object in pane and table.', example: 'place-for-everything' },
    { op: 'sequence', technique: 'progressive-disclosure', why: 'Findings 2+ are single lines; method sits behind How I got this.', example: 'ai-reasoning' },
    { op: 'infer', technique: 'peak-end', why: 'Receipt with Meta confirmation and timed Undo.', example: 'toast' },
  ],
  screens,
  handover: {
    served: ['Which loss first', 'Why for one finding', 'Approve before Meta', 'Applied with undo'],
    open: [
      'Raised against v1.1 (L8): warm shell neutrals #F1F0ED/#E7E5E0, light nav on the shell plane, 24/28/32px display sizes, Inter tabular figures instead of mono, 40px composer.',
      'Brand primary #0984E3 kept as the one filled button (white text 3.9:1); Arthur suggests near-black, which conflicts with the brand constraint.',
      'Views menu, date picker, filters and columns popovers not redrawn here.',
    ],
  },
  components: [
    { component: 'data-table', verdict: 'adapt', reason: 'Full-bleed in a white sheet; two-line identity with initials; profit bar per row; proportional tabular figures; 44px rows, 12 visible with the Co-pilot open; sticky total.' },
    { component: 'ai-insight-card', verdict: 'new', reason: 'Finding card (raised) for the top finding; single-line rows for the rest.' },
    { component: 'confirm-dialog', verdict: 'adapt', reason: 'Ledger card in the pane: entity chip, struck-through before, large after, saving, undo terms, one primary.' },
  ],
  prototype: {
    start: 'attention',
    flowName: 'Which loss → why → approve → undo',
    links: [
      { from: { screen: 'attention', layer: 'Finding · Sahil Kumar · Explain' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Only the pane body and the table focus change.' },
      { from: { screen: 'why', layer: 'Button · Back to findings' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Back to the list.' },
      { from: { screen: 'why', layer: 'Button · Not now' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Dismiss.' },
      { from: { screen: 'why', layer: 'Button · Review change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Proposal becomes a ledger in place.' },
      { from: { screen: 'confirm', layer: 'Button · Back to why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Back to the reasoning.' },
      { from: { screen: 'confirm', layer: 'Button · Cancel' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Nothing sent to Meta.' },
      { from: { screen: 'confirm', layer: 'Button · Confirm' }, action: 'navigate', to: 'applied', animation: { type: 'dissolve', ms: 250, easing: 'ease-out' }, why: 'Applied and confirmed.' },
      { from: { screen: 'applied', layer: 'Button · Undo' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 250, easing: 'ease-out' }, why: 'Undo restores the budget; the finding returns.' },
    ],
    by: 'elena',
  },
};
