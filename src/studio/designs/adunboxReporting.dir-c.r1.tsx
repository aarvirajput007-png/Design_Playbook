/**
 * Direction C · Adunbox Facebook report with a Co-pilot · "one voice".
 * The table is quiet (one figure per cell, ink names, red only on lost money); the Co-pilot speaks one finding at a time.
 * Adunbox UI v1.1 stylesheet verbatim (scoped under .adxc), extensions x- prefixed from v1.1 tokens only.
 * All buyers, ids and figures are illustrative.
 */
import type { ReactNode } from 'react';
import {
  ArrowUp, Bell, BellRing, BarChart3, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Columns3, Ellipsis, FileText, Filter,
  Layers, LayoutDashboard, Megaphone, Moon, PanelRightClose, RefreshCw, Compass, History, Search, Settings, ShieldCheck, Star, Undo2, Users, Zap,
} from 'lucide-react';
import type { FinalDesign, DesignScreen } from './types';

/* Adunbox UI v1.1 — verbatim subset */
const ADUNBOX_V11 = `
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
.divider{height:1px;background:var(--line);border:0}
.rail{background:var(--rail);display:flex;flex-direction:column;align-items:center;gap:var(--s1);padding:var(--s3) 0}
.rail-item{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:#7F8EA3;position:relative;transition:background .15s,color .15s}
.rail-item:hover{background:var(--rail-2);color:#C9D3E0}
.rail-item.is-active{background:var(--rail-2);color:#fff}
.rail-item.is-active::before{content:"";position:absolute;left:-12px;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--primary)}
.topbar{height:56px;flex:none;display:flex;align-items:center;gap:var(--s3);padding:0 var(--s6);background:var(--surface);border-bottom:1px solid var(--line)}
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
.label{display:flex;align-items:center;gap:6px;font-size:13px;line-height:20px;font-weight:500;color:var(--ink-2);white-space:nowrap}
.input,.select,.textarea{width:100%;height:var(--h-lg);padding:0 var(--s3);border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--surface);font-size:13px;outline:none;transition:border-color .15s,box-shadow .15s}
.input::placeholder,.textarea::placeholder{color:var(--faint)}
.input:focus,.select:focus,.textarea:focus,.input-group:focus-within{border-color:var(--primary);box-shadow:var(--ring)}
.input-group{display:flex;align-items:center;height:var(--h-lg);border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--surface);transition:border-color .15s,box-shadow .15s}
.input-group:hover{border-color:var(--line-hover)}
.input-group input{flex:1;min-width:0;height:100%;border:0;outline:none;background:none;padding:0 var(--s3);font-size:13px}
.input-group > svg{margin-left:var(--s3);color:var(--faint)}
.input-group > svg + input{padding-left:var(--s2)}
.switch{position:relative;width:34px;height:20px;border-radius:var(--r-full);background:#CBD3DE;transition:background .18s;flex:none}
.switch::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(15,27,45,.2);transition:transform .18s}
.switch[aria-checked=true]{background:var(--primary)}
.switch[aria-checked=true]::after{transform:translateX(14px)}
.check{width:16px;height:16px;border-radius:4px;border:1.5px solid #B8C2CF;background:var(--surface);display:grid;place-items:center;flex:none;transition:background .15s,border-color .15s}
.check svg{opacity:0}
[aria-checked=true] > .check,.check[aria-checked=true]{background:var(--primary);border-color:var(--primary)}
[aria-checked=true] > .check svg,.check[aria-checked=true] svg{opacity:1}
.seg{display:inline-flex;height:var(--h-lg);padding:3px;gap:2px;background:var(--sunken);border:1px solid var(--line);border-radius:var(--r-md);align-self:flex-start}
.seg.seg-md{height:var(--h-md)}
.seg button{padding:0 var(--s3);border-radius:5px;font-size:13px;font-weight:500;color:var(--muted);display:inline-flex;align-items:center;gap:6px;transition:color .15s,background .15s}
.seg button[aria-checked=true]{background:var(--surface);color:var(--ink);box-shadow:0 0 0 1px var(--line),0 1px 2px rgba(15,27,45,.06)}
.chip{display:inline-flex;align-items:center;gap:var(--s1);height:var(--h-xs);padding:0 var(--s2);border-radius:var(--r-sm);font-size:12px;line-height:1;font-weight:500;white-space:nowrap;background:var(--sunken);border:1px solid var(--line);color:var(--ink-2)}
.chip-primary{background:var(--primary-50);border-color:transparent;color:var(--primary-ink)}
.chip-success{background:var(--success-50);border-color:transparent;color:var(--success-ink)}
.chip-warning{background:var(--warning-50);border-color:transparent;color:var(--warning-ink)}
.chip-danger{background:var(--danger-50);border-color:transparent;color:var(--danger-ink)}
.chip button{width:14px;height:14px;border-radius:3px;display:grid;place-items:center;opacity:.7}
.dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.table-wrap{border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden;background:var(--surface)}
.menu{position:absolute;z-index:30;min-width:200px;background:var(--surface);border:1px solid var(--line-2);border-radius:var(--r-md);box-shadow:var(--shadow-pop);padding:var(--s1)}
.menu-item{display:flex;align-items:center;gap:var(--s2);width:100%;height:var(--h-md);padding:0 var(--s3);border-radius:var(--r-sm);text-align:left}
.menu-item:hover,.menu-item.is-active{background:var(--sunken)}
.menu-sep{height:1px;background:var(--line);margin:var(--s1) 0}
.skeleton{background:linear-gradient(90deg,#EEF2F6 25%,#F6F8FA 50%,#EEF2F6 75%);background-size:200% 100%;animation:sk 1.2s linear infinite;border-radius:var(--r-sm)}
@keyframes sk{to{background-position:-200% 0}}
.spinner{width:14px;height:14px;border-radius:50%;border:2px solid var(--line-2);border-top-color:var(--primary);animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
`;

function scopeCss(css: string, scope: string): string {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    // find the matching close brace
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    const body = css.slice(open + 1, j - 1);
    if (head.startsWith('@keyframes')) out += `${head}{${body}}\n`;
    else if (head.startsWith('@media')) out += `${head}{${scopeCss(body, scope)}}\n`;
    else {
      const sels = head
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .flatMap((s) => (s === 'html' ? [] : s === ':root' || s === 'body' ? [scope] : s === '*' ? [scope, `${scope} *`] : s.startsWith('.x-root') ? [`${scope}${s}`] : [`${scope} ${s}`]));
      if (sels.length) out += `${sels.join(',')}{${body}}\n`;
    }
    i = j;
  }
  return out;
}

/* EXTENSION — v1.1 tokens only, x- prefixed. Rules copied verbatim from v1.1 where the scoped subset lacked them. */
const EXT = `
.input-group .affix{padding:0 var(--s3);color:var(--faint);font-size:12px;white-space:nowrap}
.input-group .affix+input{padding-left:0}
.panel-muted{background:var(--sunken);border:1px solid var(--line);border-radius:var(--r-md);padding:var(--s3) var(--s4)}
.x-field{display:flex;flex-direction:column;gap:var(--s2);min-width:0}
.x-field .input-group{width:100%}
.x-label{font-size:13px;line-height:20px;font-weight:500;color:var(--ink-2);white-space:nowrap}
.x-help{font-size:12px;line-height:16px;color:var(--muted)}
.x-root{position:relative;overflow:hidden;display:flex;font-family:var(--font);font-size:13px;line-height:20px;color:var(--ink);background:var(--bg)}
.x-main{flex:1;min-width:0;display:flex;flex-direction:column}
.x-top{gap:var(--s3)}
.x-avatar{width:32px;height:32px;border-radius:var(--r-full);background:var(--sunken);border:1px solid var(--line);display:grid;place-items:center;font-size:12px;line-height:16px;font-weight:600;color:var(--ink-2);flex:none}
.x-work{flex:1;min-height:0;display:flex}
.x-left{flex:1;min-width:0;display:flex;flex-direction:column}
.x-tabs{padding:0 var(--s4)}
.x-tabs .tab.is-active{color:var(--primary-ink)}
.x-toolbar{height:52px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s4)}
.x-upd{font-size:12px;line-height:16px;color:var(--faint);white-space:nowrap;padding:0 var(--s2)}
.x-tw{flex:1;min-height:0;margin:0 var(--s4) var(--s4);display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden}
.x-grid{display:grid;align-items:center}
.x-th{height:36px;background:var(--sunken);border-bottom:1px solid var(--line)}
.x-th > span{padding:0 var(--s3);font-size:12px;line-height:16px;font-weight:500;color:var(--muted);white-space:nowrap;display:flex;align-items:center;gap:var(--s1)}
.x-th > span.is-num{justify-content:flex-end}
.x-th > span.is-sort{color:var(--ink-2)}
.x-body{flex:1;min-height:0;overflow:hidden}
.x-tr{height:36px;border-bottom:1px solid var(--line);position:relative}
.x-tr.is-focus{background:var(--primary-50)}
.x-tr.is-focus::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--primary)}
.x-td{padding:0 var(--s3);white-space:nowrap;overflow:hidden;min-width:0;display:flex;align-items:center;gap:var(--s2)}
.x-td.is-num{justify-content:flex-end;font-family:var(--mono);font-feature-settings:"zero";color:var(--ink-2)}
.x-td.is-key{color:var(--ink);font-weight:500}
.x-loss{color:var(--danger-ink)}
.x-nm{font-weight:500;color:var(--ink);overflow:hidden;text-overflow:ellipsis}
.x-total{height:36px;background:var(--sunken);border-top:1px solid var(--line);flex:none}
.x-total .x-td.is-num{font-weight:500;color:var(--ink)}
.x-foot{height:40px;flex:none;display:flex;align-items:center;gap:var(--s3);padding:0 var(--s4);border-top:1px solid var(--line);font-size:12px;line-height:16px;color:var(--muted)}
.x-panel{width:376px;flex:none;background:var(--surface);border-left:1px solid var(--line);display:flex;flex-direction:column}
.x-ph{height:52px;flex:none;display:flex;align-items:center;gap:var(--s3);padding:0 var(--s4) 0 var(--s6);border-bottom:1px solid var(--line)}
.x-ph-t{display:flex;flex-direction:column}
.x-pb{flex:1;min-height:0;overflow:hidden;padding:var(--s4);display:flex;flex-direction:column;background:var(--sunken)}
.x-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:var(--shadow-hover);padding:var(--s5);display:flex;flex-direction:column}
.x-flat{padding:0 var(--s1)}
.x-mark{width:28px;height:28px;border-radius:var(--r-md);background:var(--rail);color:#FFFFFF;display:grid;place-items:center;flex:none}
.x-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-live .dot{color:var(--success);box-shadow:0 0 0 3px var(--success-50)}
.x-figrow{display:flex;align-items:flex-end;justify-content:space-between;gap:var(--s3);margin-top:var(--s2)}
.x-log{display:flex;align-items:flex-start;gap:var(--s2);font-size:12px;line-height:16px;color:var(--muted);padding:var(--s2) 0}
.x-log svg{color:var(--faint);margin-top:1px}
.x-log b{font-weight:500;color:var(--ink-2)}
.x-kpi{flex:none;display:flex;align-items:center;gap:var(--s8);margin:0 var(--s4) var(--s3);padding:var(--s3) var(--s5);background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg)}
.x-kv{display:flex;flex-direction:column;white-space:nowrap}
.x-kv-l{font-size:12px;line-height:16px;color:var(--muted)}
.x-kv-v{font-family:var(--mono);font-feature-settings:"zero";font-size:16px;line-height:24px;font-weight:500;color:var(--ink)}
.x-kspark{margin-left:auto;display:flex;align-items:center;gap:var(--s3)}

.x-pf{flex:none;display:flex;align-items:center;gap:var(--s2);padding:var(--s4) var(--s6);border-top:1px solid var(--line)}
.x-pf .input-group{flex:1}
.x-pf .input-group > .btn{margin-right:var(--s1)}
.x-who{font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-fig{display:flex;align-items:baseline;gap:var(--s2);margin-top:var(--s2)}
.x-big{font-family:var(--mono);font-feature-settings:"zero";font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.01em;white-space:nowrap}
.x-say{font-size:14px;line-height:20px;color:var(--ink-2);margin-top:var(--s2)}
.x-acts{display:flex;align-items:center;gap:var(--s2);margin-top:var(--s5)}
.x-card .x-acts{padding-top:var(--s4);border-top:1px solid var(--line)}
.x-sep{height:var(--s6);flex:none}
.x-next{display:flex;align-items:center;gap:var(--s3);width:100%;text-align:left;padding:var(--s3) 0;border-bottom:1px solid var(--line)}
.x-next:last-of-type{border-bottom:0}
.x-next-t{display:flex;flex-direction:column;flex:1;min-width:0}
.x-next-n{font-weight:500;color:var(--ink);white-space:nowrap}
.x-next-l{font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x-next-v{font-family:var(--mono);font-feature-settings:"zero";color:var(--ink-2);white-space:nowrap}
.x-calm{font-size:12px;line-height:16px;color:var(--muted);margin-top:var(--s4)}
.x-q{font-size:12px;line-height:16px;color:var(--muted);margin-top:var(--s4)}
.x-ans{font-size:14px;line-height:20px;color:var(--ink);margin-top:var(--s1)}
.x-chart{margin-top:var(--s5);display:flex;flex-direction:column;gap:var(--s2)}
.x-bars{height:88px;display:flex;align-items:stretch;gap:var(--s1);position:relative}
.x-bar{flex:1;display:flex;flex-direction:column}
.x-bar > i{display:block;border-radius:2px}
.x-zero{position:absolute;left:0;right:0;height:1px;background:var(--line-2)}
.x-axis{display:flex;justify-content:space-between;font-family:var(--mono);font-size:12px;line-height:16px;color:var(--faint)}
.x-legend{font-size:12px;line-height:16px;color:var(--muted)}
.x-mt{margin-top:var(--s5);display:flex;flex-direction:column}
.x-mh,.x-mr{display:grid;grid-template-columns:1fr 88px 88px;align-items:center}
.x-mh{height:24px;font-size:12px;line-height:16px;color:var(--faint);border-bottom:1px solid var(--line)}
.x-mr{height:36px;border-bottom:1px solid var(--line)}
.x-mr:last-child{border-bottom:0}
.x-mh > span:not(:first-child),.x-mr > span:not(:first-child){text-align:right}
.x-mr .mono{color:var(--muted)}
.x-mr .mono.is-now{color:var(--ink)}
.x-mr.is-cause .mono.is-now{font-weight:600}
.x-src{font-size:12px;line-height:16px;color:var(--muted);margin-top:var(--s4);display:flex;flex-direction:column;gap:var(--s1);align-items:flex-start}
.x-src .btn-link{font-size:12px;line-height:16px}
.x-back{align-self:flex-start;margin-left:calc(var(--s2) * -1)}
.x-ct{margin-top:var(--s3)}
.x-cm{font-size:12px;line-height:16px;color:var(--muted);margin-top:var(--s1);white-space:nowrap}
.x-was{display:flex;align-items:center;justify-content:space-between;height:36px;border-bottom:1px solid var(--line);margin-top:var(--s5)}
.x-was-v{font-family:var(--mono);color:var(--muted)}
.x-imp{margin-top:var(--s5);display:flex;flex-direction:column;gap:var(--s1)}
.x-imp b{font-weight:600;color:var(--ink)}
.x-terms{margin-top:var(--s5);display:flex;flex-direction:column;gap:var(--s2)}
.x-term{display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;color:var(--ink-2)}
.x-term svg{color:var(--faint)}
.x-done{display:flex;align-items:center;gap:var(--s3)}
.x-done-i{width:32px;height:32px;border-radius:var(--r-full);background:var(--success-50);color:var(--success-ink);display:grid;place-items:center;flex:none}
.x-done-t{display:flex;flex-direction:column}
.x-undo{display:flex;align-items:center;gap:var(--s3);margin-top:var(--s5)}
`;

const CSS_ID = 'adx-dir-c';
function ensureCss() {
  if (typeof document === 'undefined') return;
  const css = scopeCss(ADUNBOX_V11, '.adxc') + scopeCss(EXT, '.adxc');
  const had = document.getElementById(CSS_ID);
  if (had) {
    if (had.textContent !== css) had.textContent = css;
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap';
  document.head.appendChild(link);
  const st = document.createElement('style');
  st.id = CSS_ID;
  st.textContent = css;
  document.head.appendChild(st);
}
ensureCss();

/* ======================================================================== */
/* Data — illustrative, today 00:00–10:14 ET, shaped like before-1..7       */
/* ======================================================================== */

const MINUS = '−';
const fix = (n: number, d = 2) => Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = (n: number) => `${n < 0 ? MINUS : ''}$${fix(n)}`;
const signed = (n: number) => `${n < 0 ? MINUS : '+'}$${fix(n)}`;
const pct = (n: number) => `${n < 0 ? MINUS : ''}${fix(n)}%`;
const count = (n: number) => Math.round(n).toLocaleString('en-US');

interface Row { name: string; spend: number; rev: number; profit: number; roi: number; conv: number; epc: number; cpc: number }
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function row(name: string, spend: number, rev: number, seed: number, over: Partial<Row> = {}): Row {
  const r = rng(seed * 7919 + 104729);
  r(); r();
  const cpc = over.cpc ?? 0.58 + r() * 0.42;
  const visits = (spend / cpc) * (0.82 + r() * 0.1);
  const conv = Math.round(visits * (0.035 + r() * 0.04));
  return { name, spend, rev, profit: rev - spend, roi: ((rev - spend) / spend) * 100, conv, epc: over.epc ?? rev / visits, cpc };
}
const RAW: [string, number, number][] = [
  ['Sahil Kumar', 8412.6, 6367.31],
  ['Rohan Verma', 5904.18, 4691.78],
  ['Buvan Goyal', 2106.4, 1787.63],
  ['Neeraj Sharma', 1488.2, 1392.08],
  ['Gatik Bhatia', 1240.5, 1262.1],
  ['Jagjot Singh', 2210.9, 2274.35],
  ['Vipul Thakur', 1904.44, 1998.2],
  ['Aditya Rawat', 3920.55, 4116.4],
  ['Divya Menon', 1320.75, 1404.3],
  ['Raj Kumar', 3890.48, 4161.92],
  ['Rohit Bisht', 2923.32, 3188.6],
  ['Aman Gill', 2240.12, 2512.66],
  ['Tanvi Desai', 2804.9, 3118.45],
  ['Harsh Vardhan', 3180.33, 3566.2],
  ['Pooja Bansal', 3402.18, 3843.9],
  ['Nikhil Rao', 3760.04, 4251.85],
  ['Simran Kaur', 4118.62, 4690.01],
  ['Varun Malhotra', 4410.77, 5085.3],
  ['Meera Joshi', 3870.4, 4553.12],
  ['Rahul Kumar', 5488.97, 6239.5],
  ['Kabir Mehta', 4450.18, 5218.74],
  ['Dipak Patil', 5654.23, 6553.68],
  ['Ananya Iyer', 4775.6, 5712.45],
  ['Vishesh Bhasin', 3529.7, 4490.0],
  ['Vikas Pratap', 6038.11, 7182.86],
  ['Ishabh Popli', 5679.79, 6884.29],
  ['Arnav Sethi', 6260.3, 7608.92],
  ['Ish Anand', 7867.47, 9503.6],
  ['Karan Rawat', 9120.4, 10960.62],
];
const BUYERS: Row[] = RAW.map(([n, s, r], i) =>
  row(n, s, r, i + 1, n === 'Aditya Rawat' ? { epc: 7350 } : n === 'Sahil Kumar' ? { cpc: 0.84 } : {}),
).sort((a, b) => a.profit - b.profit);
const TOT = (() => {
  const spend = BUYERS.reduce((a, b) => a + b.spend, 0);
  const rev = BUYERS.reduce((a, b) => a + b.rev, 0);
  const conv = BUYERS.reduce((a, b) => a + b.conv, 0);
  return { spend, rev, profit: rev - spend, roi: ((rev - spend) / spend) * 100, conv };
})();
const ON_TRACK = BUYERS.filter((b) => b.profit >= 0).length;

/* ======================================================================== */
/* Shell — identical on every screen                                         */
/* ======================================================================== */

const W = 1440;
const H = 900;
const pin = (n?: number) => (n ? { 'data-pin': n } : {});
const COLS = '40px minmax(0,1fr) 116px 108px 108px 84px 72px 96px 80px';

const NAV: [string, ReactNode][] = [
  ['Dashboard', <LayoutDashboard size={18} strokeWidth={1.5} />],
  ['Reporting', <BarChart3 size={18} strokeWidth={1.5} />],
  ['Campaigns', <Megaphone size={18} strokeWidth={1.5} />],
  ['Rule engine', <Zap size={18} strokeWidth={1.5} />],
  ['Teams', <Users size={18} strokeWidth={1.5} />],
  ['Landers', <FileText size={18} strokeWidth={1.5} />],
  ['Settings', <Settings size={18} strokeWidth={1.5} />],
];
function NavRail() {
  return (
    <nav className="rail" style={{ width: 64, flex: 'none' }} data-name="Nav rail">
      <div className="rail-item" style={{ color: '#FFFFFF', marginBottom: 8 }} data-name="Logo">
        <Layers size={20} strokeWidth={1.5} />
      </div>
      {NAV.map(([n, ic]) => (
        <button key={n} className={`rail-item${n === 'Reporting' ? ' is-active' : ''}`} aria-label={n} data-name={`Nav · ${n}`}>
          {ic}
        </button>
      ))}
    </nav>
  );
}

function Topbar() {
  return (
    <header className="topbar x-top" data-name="Topbar">
      <div className="t-title" style={{ whiteSpace: 'nowrap' }}>Facebook report</div>
      <button className="btn btn-secondary" data-name="Button · View switcher">
        <Star size={16} strokeWidth={1.5} />
        Default view
        <ChevronDown size={16} strokeWidth={1.5} />
      </button>
      <div className="grow" />
      <button className="btn btn-secondary" data-name="Button · Spend alert">
        <BellRing size={16} strokeWidth={1.5} />
        Spend alert
      </button>
      <button className="btn btn-ghost btn-icon" aria-label="Notifications" data-name="Button · Notifications">
        <Bell size={16} strokeWidth={1.5} />
      </button>
      <button className="btn btn-ghost btn-icon" aria-label="Theme" data-name="Button · Theme">
        <Moon size={16} strokeWidth={1.5} />
      </button>
      <div className="x-avatar" data-name="Account">KS</div>
    </header>
  );
}

const TABS: [string, string][] = [
  ['Teams', '8'],
  ['Media buyers', '29'],
  ['Category', '6'],
  ['Ad accounts', '41'],
  ['Campaigns', '312'],
  ['Ad sets', '1,208'],
  ['Ads', '4,116'],
];
function LevelTabs() {
  return (
    <nav className="tabs x-tabs" data-name="Level tabs">
      {TABS.map(([t, n]) => (
        <button key={t} className={`tab${t === 'Media buyers' ? ' is-active' : ''}`} data-name={`Tab · ${t}`}>
          {t}
          <span className="count">{n}</span>
        </button>
      ))}
    </nav>
  );
}

function Toolbar() {
  return (
    <div className="x-toolbar" data-name="Toolbar">
      <div className="input-group" style={{ width: 220 }} data-name="Input · Search">
        <Search size={16} strokeWidth={1.5} />
        <input placeholder="Search media buyers" />
      </div>
      <button className="btn btn-secondary" data-name="Button · Date range">
        <Calendar size={16} strokeWidth={1.5} />
        Today · 00:00 – 10:14 ET
      </button>
      <button className="btn btn-secondary" data-name="Button · Filters">
        <Filter size={16} strokeWidth={1.5} />
        Filters
      </button>
      <div className="grow" />
      <span className="x-upd">Updated 10:14</span>
      <button className="btn btn-secondary btn-icon" aria-label="Columns" data-name="Button · Columns">
        <Columns3 size={16} strokeWidth={1.5} />
      </button>
      <button className="btn btn-secondary btn-icon" aria-label="Refresh" data-name="Button · Refresh">
        <RefreshCw size={16} strokeWidth={1.5} />
      </button>
      <button className="btn btn-secondary btn-icon" aria-label="More" data-name="Button · More">
        <Ellipsis size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}

const ACCT = [0, 1100, 2350, 3600, 4900, 6200, 7300, 8400, 9900, 11300, 12646.39];
function Spark({ pts, w, h, split, lossFrom }: { pts: number[]; w: number; h: number; split?: boolean; lossFrom?: number }) {
  const lo = Math.min(0, ...pts);
  const hi = Math.max(0, ...pts);
  const x = (i: number) => (i / (pts.length - 1)) * (w - 4) + 2;
  const y = (v: number) => 2 + ((hi - v) / (hi - lo || 1)) * (h - 4);
  const path = (a: number[], o = 0) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i + o).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const cut = lossFrom ?? pts.length;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden>
      {split && <line x1={2} x2={w - 2} y1={y(0)} y2={y(0)} stroke="var(--line-2)" strokeDasharray="2 3" />}
      {!split && <path d={`${path(pts)} L${x(pts.length - 1)},${h} L${x(0)},${h} Z`} fill="var(--primary-50)" />}
      <path d={path(pts.slice(0, cut))} stroke={split ? 'var(--faint)' : 'var(--primary)'} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      {cut < pts.length && <path d={path(pts.slice(cut - 1), cut - 1)} stroke="var(--danger-ink)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />}
      <circle cx={x(pts.length - 1)} cy={y(pts[pts.length - 1])} r={2.5} fill={cut < pts.length ? 'var(--danger-ink)' : 'var(--primary)'} />
    </svg>
  );
}
function KpiBand() {
  return (
    <div className="x-kpi" data-name="Today at a glance">
      <div className="x-kv">
        <span className="x-kv-l">Profit today</span>
        <span className="x-kv-v">{signed(TOT.profit)}</span>
      </div>
      <div className="x-kv">
        <span className="x-kv-l">Spend</span>
        <span className="x-kv-v">{money(TOT.spend)}</span>
      </div>
      <div className="x-kv">
        <span className="x-kv-l">Revenue</span>
        <span className="x-kv-v">{money(TOT.rev)}</span>
      </div>
      <div className="x-kv">
        <span className="x-kv-l">ROI</span>
        <span className="x-kv-v">{pct(TOT.roi)}</span>
      </div>
      <div className="x-kspark">
        <span className="x-kv-l">Profit by hour</span>
        <Spark pts={ACCT} w={160} h={32} />
      </div>
    </div>
  );
}

function Table({ applied, p }: { applied?: boolean; p?: { focus?: number; quiet?: number } }) {
  return (
    <div className="x-tw" data-name="Report table">
      <div className="x-grid x-th" style={{ gridTemplateColumns: COLS }} data-name="Header">
        <span>
          <span className="check" />
        </span>
        <span>Media buyer</span>
        <span className="is-num is-sort">
          <ArrowUp size={12} strokeWidth={1.5} />
          Profit
        </span>
        <span className="is-num">Spend</span>
        <span className="is-num">Revenue</span>
        <span className="is-num">ROI</span>
        <span className="is-num">Conv.</span>
        <span className="is-num">EPC</span>
        <span className="is-num">CPC</span>
      </div>
      <div className="x-body" data-name="Rows">
        {BUYERS.map((b, i) => (
          <div
            key={b.name}
            className={`x-grid x-tr${i === 0 ? ' is-focus' : ''}`}
            style={{ gridTemplateColumns: COLS }}
            data-name={`Row · ${b.name}`}
            {...(i === 0 ? pin(p?.focus) : {})}
          >
            <span className="x-td">
              <span className="check" />
            </span>
            <span className="x-td">
              <span className="x-nm">{b.name}</span>
              {i === 0 && applied && (
                <span className="chip" data-name="Chip · Budget lowered">
                  <Check size={12} strokeWidth={1.5} />
                  Budget lowered
                </span>
              )}
            </span>
            <span className={`x-td is-num is-key${b.profit < 0 ? ' x-loss' : ''}`} {...(i === 1 ? pin(p?.quiet) : {})}>
              {money(b.profit)}
            </span>
            <span className="x-td is-num">{money(b.spend)}</span>
            <span className="x-td is-num">{money(b.rev)}</span>
            <span className="x-td is-num">{pct(b.roi)}</span>
            <span className="x-td is-num">{count(b.conv)}</span>
            <span className="x-td is-num">{money(b.epc)}</span>
            <span className="x-td is-num">{money(b.cpc)}</span>
          </div>
        ))}
      </div>
      <div className="x-grid x-total" style={{ gridTemplateColumns: COLS }} data-name="Total">
        <span className="x-td" />
        <span className="x-td" style={{ fontWeight: 600 }}>
          Total · 29 buyers
        </span>
        <span className="x-td is-num">{money(TOT.profit)}</span>
        <span className="x-td is-num">{money(TOT.spend)}</span>
        <span className="x-td is-num">{money(TOT.rev)}</span>
        <span className="x-td is-num">{pct(TOT.roi)}</span>
        <span className="x-td is-num">{count(TOT.conv)}</span>
        <span className="x-td is-num" />
        <span className="x-td is-num" />
      </div>
      <div className="x-foot" data-name="Footer">
        <span>Showing 1–29 of 29</span>
        <div className="grow" />
        <span>Sorted by profit, worst first</span>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* Co-pilot panel — header and composer fixed; the body is the one voice     */
/* ======================================================================== */

function PanelHead() {
  return (
    <div className="x-ph" data-name="Co-pilot · Header">
      <span className="x-mark">
        <Compass size={16} strokeWidth={1.5} />
      </span>
      <div className="x-ph-t grow">
        <div className="t-strong">Co-pilot</div>
        <span className="x-live">
          <span className="dot" />
          Watching 29 buyers · checked 10:14
        </span>
      </div>
      <button className="btn btn-ghost btn-icon" aria-label="Close Co-pilot" data-name="Button · Collapse Co-pilot">
        <PanelRightClose size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}
function Composer() {
  return (
    <div className="x-pf" data-name="Co-pilot · Composer">
      <div className="input-group" data-name="Input · Ask">
        <input placeholder="Ask about these 29 buyers" />
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Send" data-name="Button · Send">
          <ArrowUp size={14} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

const NEXT = [
  { name: 'Rohan Verma', line: '4 ad sets losing since 06:00', v: money(-1212.4) },
  { name: 'Aditya Rawat', line: 'EPC $7,350.00 looks like a tracking error', v: 'Check' },
];
function NextList({ pinN, label }: { pinN?: number; label: string }) {
  return (
    <div className="x-flat" data-name="Co-pilot · Next">
      <div className="t-meta" {...pin(pinN)}>
        {label}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 4 }}>
        {NEXT.map((n) => (
          <button key={n.name} className="x-next" data-name={`Next · ${n.name}`}>
            <span className="x-next-t">
              <span className="x-next-n">{n.name}</span>
              <span className="x-next-l">{n.line}</span>
            </span>
            <span className="x-next-v">{n.v}</span>
            <ChevronRight size={16} strokeWidth={1.5} color="var(--faint)" />
          </button>
        ))}
      </div>
      <div className="x-calm">{ON_TRACK - 1} other buyers are in profit. Best so far: Karan Rawat, {signed(1840.22)}.</div>
    </div>
  );
}
function Log({ extra }: { extra?: boolean }) {
  return (
    <div className="x-flat" data-name="Co-pilot · Earlier today" style={{ marginTop: 'auto' }}>
      <div className="t-meta" style={{ marginBottom: 4 }}>
        Earlier today
      </div>
      {extra && (
        <div className="x-log">
          <History size={12} strokeWidth={1.5} />
          <span>
            <b>Budget lowered</b> · Catalyst_Health_US · 10:16 · you
          </span>
        </div>
      )}
      <div className="x-log">
        <History size={12} strokeWidth={1.5} />
        <span>
          <b>Paused 3 ad sets</b> · Meera Joshi · 08:42 · you
        </span>
      </div>
      <div className="x-log">
        <History size={12} strokeWidth={1.5} />
        <span>
          <b>Spend alert</b> · Mavericks over $9,000.00 · 07:15
        </span>
      </div>
    </div>
  );
}
const SAHIL = [0, 42, 103, 141, 196, 216, 228, 40, -391, -880, -1520, -2045.29];

function Shell({ children, foot, applied, p }: { children: ReactNode; foot?: ReactNode; applied?: boolean; p?: { focus?: number; quiet?: number } }) {
  ensureCss();
  return (
    <div className="adxc x-root" style={{ width: W, height: H }} data-name="Facebook report">
      <NavRail />
      <div className="x-main">
        <Topbar />
        <div className="x-work">
          <div className="x-left">
            <LevelTabs />
            <Toolbar />
            <KpiBand />
            <Table applied={applied} p={p} />
          </div>
          <aside className="x-panel" data-name="Co-pilot · Panel">
            <PanelHead />
            <div className="x-pb" data-name="Co-pilot · Body">
              {children}
            </div>
            {foot ?? <Composer />}
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ---------- 01 · The brief: one thing needs you ---------- */
function S01() {
  return (
    <Shell p={{ focus: 4, quiet: 5 }}>
      <div className="x-card" data-name="Co-pilot · Lead finding" {...pin(1)}>
        <div className="overline">Needs you now</div>
        <div className="x-who" style={{ marginTop: 8 }}>
          Sahil Kumar · Catalyst_Health_US
        </div>
        <div className="x-figrow" {...pin(2)}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="x-big x-loss">{money(-2045.29)}</span>
            <span className="t-meta">since midnight</span>
          </div>
          <Spark pts={SAHIL} w={112} h={44} split lossFrom={8} />
        </div>
        <p className="x-say">Spending about $820 an hour at {pct(-24.31)} ROI since 06:00, and not recovering.</p>
        <div className="x-acts" {...pin(3)}>
          <button className="btn btn-primary" data-name="Button · Review budget change">
            Lower its budget
          </button>
          <button className="btn btn-secondary" data-name="Button · Why">
            Why is it losing?
          </button>
        </div>
      </div>
      <div className="x-sep" />
      <NextList label="Also worth a look" />
      <Log />
    </Shell>
  );
}

/* ---------- 02 · Why: the answer, its evidence, then the same action ---------- */
const HOURS = [42, 61, 38, 55, 20, 12, -188, -431, -489, -640, -525.29];
function HourChart() {
  const max = 640;
  const posH = 24; // px above zero for the largest gain
  const negH = 60; // px below zero for the largest loss
  return (
    <div className="x-chart" data-name="Chart · Hourly profit">
      <div className="x-legend">Profit by hour, today</div>
      <div className="x-bars">
        <div className="x-zero" style={{ top: posH }} />
        {HOURS.map((v, i) => (
          <div key={i} className="x-bar">
            <div style={{ height: posH, display: 'flex', alignItems: 'flex-end' }}>
              {v > 0 && <i style={{ width: '100%', height: Math.max(2, (v / 61) * (posH - 4)), background: 'var(--line-hover)' }} />}
            </div>
            <div style={{ height: negH + 4, display: 'flex', alignItems: 'flex-start' }}>
              {v < 0 && <i style={{ width: '100%', height: (Math.abs(v) / max) * negH, background: 'var(--danger-ink)', marginTop: 1 }} />}
            </div>
          </div>
        ))}
      </div>
      <div className="x-axis">
        <span>00:00</span>
        <span>06:00</span>
        <span>10:00</span>
      </div>
    </div>
  );
}
function BackBtn({ label, layer }: { label: string; layer: string }) {
  return (
    <button className="btn btn-ghost btn-sm x-back" data-name={layer}>
      <ChevronLeft size={14} strokeWidth={1.5} />
      {label}
    </button>
  );
}
function S02() {
  return (
    <Shell p={{ focus: 5 }}>
      <BackBtn label="Brief" layer="Button · Back to brief" />
      <div className="x-card" style={{ marginTop: 8 }} data-name="Co-pilot · Answer">
        <div className="x-q" style={{ marginTop: 0 }}>Why is Catalyst_Health_US losing?</div>
        <p className="x-ans" {...pin(1)}>
          Clicks got 31% more expensive at 06:00 and earnings didn’t follow. Each visit now costs $0.93 and earns $0.70.
        </p>
        <div {...pin(2)}>
          <HourChart />
        </div>
        <div className="x-mt" {...pin(3)} data-name="What changed">
          <div className="x-mh">
            <span>Metric</span>
            <span>Before 06:00</span>
            <span>Since</span>
          </div>
          <div className="x-mr is-cause">
            <span>Cost per click</span>
            <span className="mono">$0.71</span>
            <span className="mono is-now">$0.93</span>
          </div>
          <div className="x-mr">
            <span>Conversion rate</span>
            <span className="mono">4.20%</span>
            <span className="mono is-now">4.10%</span>
          </div>
          <div className="x-mr">
            <span>Earnings per visit</span>
            <span className="mono">$0.73</span>
            <span className="mono is-now">$0.70</span>
          </div>
        </div>
        <div className="x-src" {...pin(4)}>
          <span>From 11 hourly rows of Catalyst_Health_US, today.</span>
          <button className="btn btn-link" data-name="Button · Show in table">
            Show these rows in the table
          </button>
        </div>
        <div className="x-acts">
          <button className="btn btn-primary" data-name="Button · Review budget change">
            Lower its budget
          </button>
          <button className="btn btn-secondary" data-name="Button · Pause campaign">
            Pause campaign
          </button>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 03 · Confirm before anything reaches Meta ---------- */
function S03() {
  const foot = (
    <div className="x-pf" data-name="Co-pilot · Confirm footer">
      <div className="grow" />
      <button className="btn btn-secondary" data-name="Button · Cancel">
        Cancel
      </button>
      <button className="btn btn-primary" data-name="Button · Confirm on Meta" {...pin(3)}>
        Lower budget on Meta
      </button>
    </div>
  );
  return (
    <Shell foot={foot} p={{ focus: 4 }}>
      <BackBtn label="Why" layer="Button · Back to why" />
      <div className="x-card" style={{ marginTop: 8 }} data-name="Co-pilot · Confirm">
        <div className="t-title">Lower daily budget</div>
        <div className="x-cm">Catalyst_Health_US · Sahil Kumar · act_2047719305</div>
        <div className="x-was">
          <span className="t-muted">Current budget</span>
          <span className="x-was-v">$20,000.00 / day</span>
        </div>
        <div className="x-field" style={{ marginTop: 16 }} {...pin(1)}>
          <span className="x-label">New daily budget</span>
          <div className="input-group" data-name="Input · New budget">
            <span className="affix">$</span>
            <input className="mono" defaultValue="10,000.00" />
            <span className="affix">USD / day</span>
          </div>
          <span className="x-help">Spent so far today: $8,412.60</span>
        </div>
        <div className="panel-muted x-imp" {...pin(2)} data-name="Impact">
          <span>
            Spend left today: <b className="mono">$1,587.40</b>
          </span>
          <span className="t-meta">At today’s ROI that avoids about $2,400 of further loss.</span>
        </div>
        <div className="x-terms">
          <span className="x-term">
            <ShieldCheck size={14} strokeWidth={1.5} />
            Nothing changes on Meta until you confirm.
          </span>
          <span className="x-term">
            <Undo2 size={14} strokeWidth={1.5} />
            You can undo it for 30 minutes.
          </span>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 04 · Applied, with undo; the brief moves on ---------- */
function S04() {
  return (
    <Shell applied p={{ focus: 3 }}>
      <div className="x-card" data-name="Co-pilot · Applied">
        <div className="x-done" {...pin(1)}>
          <span className="x-done-i">
            <Check size={16} strokeWidth={1.5} />
          </span>
          <span className="x-done-t">
            <span className="t-strong">Budget lowered on Meta</span>
            <span className="x-who">Catalyst_Health_US · 10:16 ET</span>
          </span>
        </div>
        <div className="x-was">
          <span className="t-muted">Daily budget</span>
          <span className="x-was-v">
            $20,000.00 → <span style={{ color: 'var(--ink)' }}>$10,000.00</span>
          </span>
        </div>
        <div className="x-undo" {...pin(2)}>
          <button className="btn btn-secondary" data-name="Button · Undo">
            <Undo2 size={16} strokeWidth={1.5} />
            Undo
          </button>
          <span className="t-meta">Until 10:46 ET</span>
        </div>
      </div>
      <div className="x-sep" />
      <NextList label="Next" pinN={4} />
      <Log extra />
    </Shell>
  );
}

const PAGE = 'report';
const screens: DesignScreen[] = [
  {
    id: 'brief',
    name: '01 Report · Co-pilot brief',
    short: 'Brief',
    page: PAGE,
    C: S01,
    pins: [
      { n: 1, tech: 'isolation', what: 'The Co-pilot opens on one finding only, under a faint "Needs you now", with space around it.', why: 'L7: one thing speaks. A buyer at 10am needs the single worst leak, not a ranked feed.', against: 'A second urgent leak waits one row lower; "Also worth a look" keeps it one glance away.' },
      { n: 2, tech: 'scale-contrast', what: '−$2,045.29 is the only 20px figure and the only red on the panel.', why: 'The money is read first; nothing else on the screen competes with it.', against: 'If two leaks are close in size, the second looks less urgent than it is.' },
      { n: 3, tech: 'one-primary', what: 'One filled button (Lower its budget) and one plain (Why is it losing?).', why: 'The decision is offered straight away; the explanation is there for whoever wants it.', against: 'A buyer may act without reading why; the confirm step shows the impact before Meta is touched.' },
      { n: 4, tech: 'common-region', what: 'Sahil’s row is tinted with a 2px primary edge, the only tinted row.', why: 'The finding and its row read as one thing without arrows or rings.', against: 'The tint must clear when the finding is dismissed, or it becomes noise.' },
      { n: 5, tech: 'loud-accent', what: 'The table has one figure per cell, ink names, and red only on negative Profit (with a minus).', why: 'L7: no deltas, arrows or green by default; colour is spent where money is lost.', against: 'Gains are no longer green; a buyer scanning for winners sorts by Profit descending.' },
    ],
  },
  {
    id: 'why',
    name: '02 Co-pilot · Why it is losing',
    short: 'Why',
    page: PAGE,
    C: S02,
    pins: [
      { n: 1, tech: 'reading-path', what: 'The answer is one plain sentence before any figure.', why: 'The cause is understood in one read; the evidence below only confirms it.', against: 'A one-line answer hides nuance; the table under it carries the rest.' },
      { n: 2, tech: 'visual-association', what: 'Hourly profit bars: grey above zero, red below, turning at 06:00.', why: 'The moment it broke is visible without reading numbers.', against: 'Eleven bars can’t show sub-hour moves; Show these rows opens the hourly rows.' },
      { n: 3, tech: 'size-hierarchy', what: 'Three metrics, before and since; only the cause (CPC $0.93) is bold.', why: 'Emphasis goes to the one figure that explains the loss.', against: 'If two metrics both drove it, both get bold, never more.' },
      { n: 4, tech: 'progressive-disclosure', what: 'The source is one quiet line with a link to the rows.', why: 'Grounded without stacking method, citations and charts at once (L7).', against: 'Some buyers want the formula; it lives behind the link, not on the panel.' },
      { n: 5, tech: 'common-region', what: 'Sahil’s row stays tinted while the answer is open.', why: 'The table stays the source of truth for what is being explained.', against: '—' },
    ],
  },
  {
    id: 'confirm',
    name: '03 Confirm budget change',
    short: 'Confirm',
    page: PAGE,
    C: S03,
    pins: [
      { n: 1, tech: 'smart-default', what: 'New budget prefilled at $10,000.00 / day, current budget above it.', why: 'Half the budget caps the leak today while the buyer can still type any figure.', against: 'A default can be accepted without thought; the impact line beneath makes its cost explicit.' },
      { n: 2, tech: 'common-region', what: 'The impact sits in one muted panel: spend cap in bold, loss avoided below.', why: 'The money consequence is grouped and read before confirming.', against: 'An estimate can be wrong; it is worded as "about" and based on today’s ROI.' },
      { n: 3, tech: 'one-primary', what: 'The confirm button names the outcome and the place: Lower budget on Meta.', why: 'Nobody confirms a spend change without knowing it leaves Adunbox.', against: '—' },
      { n: 4, tech: 'common-region', what: 'The row tint holds; the table is not dimmed or covered.', why: 'The buyer sees the row they are changing while they confirm.', against: 'A modal would focus harder, but would hide the evidence (Kai F9).' },
    ],
  },
  {
    id: 'applied',
    name: '04 Applied · Undo',
    short: 'Applied',
    page: PAGE,
    C: S04,
    pins: [
      { n: 1, tech: 'instant-feedback', what: 'A green check and "Budget lowered on Meta · 10:16 ET".', why: 'The buyer knows it happened, where, and when.', against: 'Meta may reject a change; the failed state reuses this block with a danger icon and Retry.' },
      { n: 2, tech: 'signifier', what: 'Undo is a plain button with its deadline beside it.', why: 'Taking it back is as easy as doing it, and its time limit is visible.', against: 'After 10:46 Undo becomes "Restore budget", a new confirm.' },
      { n: 3, tech: 'similarity', what: 'Sahil’s row gets a neutral "Budget lowered" chip.', why: 'The change is visible in the table, not only in the panel.', against: 'Many changes would mean many chips; they clear at midnight and live in row history.' },
      { n: 4, tech: 'peak-end', what: 'The panel ends on "Next": the same two findings as the brief.', why: 'The job doesn’t end at one fix; the next decision is one click away.', against: '—' },
    ],
  },
];

export const ADUNBOX_DIR_C_R1: FinalDesign = {
  kit: '',
  direction: 'A',
  by: 'jules',
  frame: { w: 1440, h: 900 },
  intents: [
    { op: 'differentiate', text: 'Only money being lost speaks: one red figure in the Co-pilot and red only on negative Profit in the table. Everything else is ink and grey.' },
    { op: 'group', text: 'A finding and its row read as one thing through a single tinted row; the impact of a change sits in one panel.' },
    { op: 'sequence', text: 'Brief → why → confirm → applied, one decision per screen, each ending on the next step.' },
    { op: 'infer', text: 'Without being told, a buyer can see what the Co-pilot read, what will change on Meta, and how to take it back.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'isolation', why: 'The brief shows one finding with space around it; the rest is a quiet list.', example: 'one-thing' },
    { op: 'differentiate', technique: 'scale-contrast', why: 'One 20px figure per screen at most.', example: 'less-but-louder' },
    { op: 'differentiate', technique: 'loud-accent', why: 'Blue is only for what you click; red only for money lost.', example: 'one-thing' },
    { op: 'group', technique: 'common-region', why: 'One tinted row ties the finding to the table; one muted panel holds the impact.' },
    { op: 'sequence', technique: 'one-primary', why: 'Every screen has one filled button naming the outcome.' },
    { op: 'sequence', technique: 'peak-end', why: 'Applied ends on the next findings, not a dead end.' },
    { op: 'infer', technique: 'progressive-disclosure', why: 'Evidence and method behind one link, not stacked by default.' },
  ],
  screens,
  handover: {
    served: ['Co-pilot opens on a finding about the data on screen', 'Explain a move', 'Confirm before Meta with impact and undo terms', 'Applied state with Undo and next step', 'Table: 17 rows visible with the Co-pilot open, one figure per cell'],
    open: ['Benchmarks hit and Compare periods moved into ⋯ More', 'Apply-as-filter / save-as-view not drawn in this 4-screen proposal', 'Rail (closed Co-pilot) state not drawn'],
  },
  components: [
    { component: 'data-table', verdict: 'adapt', reason: 'Grid rows, one figure per cell, 36px rows, sticky total; a column is one grid track.' },
    { component: 'tabs', verdict: 'reuse', reason: 'Level tabs with counts.' },
    { component: 'ai-insight-card', verdict: 'new', reason: 'Brief: one lead finding (who, figure, one sentence, two actions) + quiet next list.' },
    { component: 'confirm-dialog', verdict: 'adapt', reason: 'Inline confirm in the panel: current → new, impact panel, terms, footer with one primary.' },
  ],
  prototype: {
    start: 'brief',
    flowName: 'Find the leak → why → lower budget → undo',
    links: [
      { from: { screen: 'brief', layer: 'Button · Why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Only the panel body changes; the page stays solid.' },
      { from: { screen: 'brief', layer: 'Button · Review budget change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Straight to the decision, for a buyer who already knows why.' },
      { from: { screen: 'why', layer: 'Button · Review budget change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Same action as on the brief.' },
      { from: { screen: 'why', layer: 'Button · Back to brief' }, action: 'back', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Back is quicker than forward.' },
      { from: { screen: 'confirm', layer: 'Button · Back to why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Re-read the evidence before deciding.' },
      { from: { screen: 'confirm', layer: 'Button · Cancel' }, action: 'navigate', to: 'brief', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Nothing was sent; the brief is as it was.' },
      { from: { screen: 'confirm', layer: 'Co-pilot · Panel' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'brief', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Escape is Cancel, never Confirm.' },
      { from: { screen: 'confirm', layer: 'Button · Confirm on Meta' }, action: 'navigate', to: 'applied', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'The result replaces the form in place; the row chip fades in.' },
      { from: { screen: 'applied', layer: 'Button · Undo' }, action: 'navigate', to: 'brief', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Undo restores the budget and the brief returns as it was.' },
    ],
    static: [
      { layer: 'Button · Pause campaign', why: 'Uses the same confirm block as the budget change.' },
      { layer: 'Button · Show in table', why: 'Opens the campaign’s hourly rows; outside this 4-screen proposal.' },
      { layer: 'Next · Rohan Verma', why: 'Opens his finding in the same brief layout.' },
      { layer: 'Next · Aditya Rawat', why: 'Opens the tracking check in the same brief layout.' },
      { layer: 'Input · Ask', why: 'Typed questions land in the same answer layout as Why.' },
    ],
    by: 'elena',
  },
};
