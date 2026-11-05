/**
 * Final design · Adunbox Reporting · Facebook report with a Co-pilot · built by Jules.
 *
 * Inputs: Maya's brief, Kai's research, Noor's direction (docked Co-pilot, "anatomy of a move", citation ring,
 * colour only from the data) and Arjun's flows (16 states of one page, exact px at 1440×900, column plan, Iris plan).
 *
 * Built from the Adunbox UI v1.1 stylesheet: its rules and values are used verbatim, scoped under `.adx` so the
 * system's `body`/`button` resets don't leak into the Studio app around the frame. Everything new is an
 * `x-` EXTENSION built from v1.1 tokens only. Flex + gap everywhere, so every screen pastes as auto layout.
 *
 * One shell, one table, one panel: every screen is `<Report …/>` with different props. An extra column is an
 * entry in COLS; an extra finding is an entry in FINDINGS; an extra filter is a chip in the chips prop.
 * All buyers, campaigns, ids and figures are illustrative, shaped like before-1..7.
 */
import type { ReactNode } from 'react';
import {
  ArrowUp, Bell, Calendar, Check, ChevronDown, ChevronRight, ChevronLeft, ChevronUp, Clock, Columns3, CornerLeftUp, Ellipsis, ExternalLink, Filter, Gauge,
  Globe, History, LayoutDashboard, Lock, Megaphone, Moon, Pause, PanelRightClose, Play, Radar, RefreshCw, Search, SendHorizontal, Settings, Star,
  TrendingDown, TrendingUp, TriangleAlert, X, BarChart3, Layers, Zap, FileText, Users, Circle, Bookmark,
} from 'lucide-react';
import type { FinalDesign, DesignScreen } from './types';

/* ======================================================================== */
/* Adunbox UI v1.1 — verbatim, scoped under .adx                            */
/* ======================================================================== */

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

/* EXTENSION — tokens only, x- prefixed (Noor §3; Arjun §2) */
const EXTENSION = `
.x-root{position:relative;overflow:hidden;display:flex;font-family:var(--font);font-size:13px;line-height:20px;color:var(--ink);background:var(--bg)}
.x-main{flex:1;min-width:0;display:flex;flex-direction:column}
.x-topbar{padding:0 var(--s6) 0 28px;gap:var(--s4)}
.x-tb-l{display:flex;align-items:center;gap:var(--s2)}
.x-tb-r{display:flex;align-items:center;gap:var(--s2);margin-left:auto}
.x-title{font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:var(--ink);white-space:nowrap}
.x-tabs{padding:0 var(--s4)}
.x-tabs .tab.is-active{color:var(--primary-ink)}
.x-tabs .count{display:inline-flex;justify-content:center}
.x-fresh{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-fresh.is-warn{color:var(--warning-ink)}
.x-toolbar{height:52px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s4)}
.x-pill{font-family:var(--mono);font-size:12px;line-height:16px;padding:0 var(--s1);min-width:20px;text-align:center;border-radius:var(--r-full);background:var(--primary-50);color:var(--primary-ink)}
.x-work{flex:1;min-height:0;display:flex}
.x-left{flex:1;min-width:0;display:flex;flex-direction:column;align-items:stretch;padding:var(--s1) var(--s4) var(--s3)}
.x-wrap{display:flex;flex-direction:column;position:relative}
.x-wrap.is-full{flex:1;min-height:0}
.x-band{display:flex;flex:none}
.x-pin{display:flex;flex-direction:column;flex:none;border-right:1px solid var(--line)}
.x-scroll{flex:1;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.x-body{overflow-y:auto;scrollbar-width:none;flex:none}
.x-body.is-full{flex:1;min-height:0}
.x-body-in{display:flex}
.x-headband{background:var(--sunken);border-bottom:1px solid var(--line)}
.x-grp{height:24px;display:flex;align-items:flex-end}
.x-grp > span{flex:none;display:flex;align-items:flex-end;padding:0 var(--s3);height:24px}
.x-grp-l{font-size:12px;line-height:16px;font-weight:600;color:var(--ink-2);white-space:nowrap}
.x-hrow{height:32px;display:flex;align-items:center}
.x-th{flex:none;height:32px;padding:0 var(--s3);font-size:12px;line-height:16px;font-weight:500;color:var(--muted);white-space:nowrap;display:flex;align-items:center;gap:var(--s1)}
.x-th.is-num{justify-content:flex-end}
.x-th.is-sorted{color:var(--ink-2)}
.x-gstart{box-shadow:inset 1px 0 0 var(--line)}
.x-tr{position:relative;display:flex;align-items:center;flex:none;border-bottom:1px solid var(--line);background:var(--surface)}
.x-tr.is-hover{background:var(--sunken)}
.x-tr.is-sel{background:var(--primary-50)}
.x-ring{position:absolute;top:0;bottom:0;box-shadow:inset 0 0 0 1px var(--primary);pointer-events:none}
.x-td{flex:none;padding:0 var(--s3);display:flex;align-items:center;min-width:0;height:100%}
.x-td.is-num{justify-content:flex-end;font-family:var(--mono);font-feature-settings:"zero";font-size:13px;line-height:20px;white-space:nowrap}
.x-td.is-pair{flex-direction:column;align-items:flex-end;justify-content:center}
.x-cell{display:inline-flex;align-items:center;gap:var(--s1);white-space:nowrap}
.x-delta{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--muted);display:inline-flex;align-items:center;gap:var(--s1)}
.x-tr.is-sel .x-delta:not(.x-gain):not(.x-loss){color:var(--ink-2)}
.x-link,.x-link span{color:var(--primary-ink)}
.x-gain{color:var(--success-ink)}
.x-loss{color:var(--danger-ink)}
.x-check{color:var(--warning-ink)}
.x-name{font-size:13px;line-height:20px;font-weight:500;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:none;max-width:156px}
.x-name.is-hover{text-decoration:underline;text-underline-offset:3px}
.x-total{background:var(--sunken);border-top:1px solid var(--line);border-bottom:0}
.x-total .x-td.is-num{font-weight:600}
.x-tlabel{font-size:13px;line-height:20px;font-weight:600;color:var(--ink);white-space:nowrap}
.x-foot{height:44px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s4);border-top:1px solid var(--line);background:var(--surface)}
.x-meta-mono{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-page{height:32px;min-width:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:var(--r-md);background:var(--primary-50);color:var(--primary-ink);font-family:var(--mono);font-size:13px;line-height:20px;font-weight:500}
.x-fade{position:absolute;top:0;right:0;bottom:0;width:24px;background:linear-gradient(90deg,rgba(255,255,255,0),#FFFFFF);pointer-events:none}
.x-marker{font-family:var(--mono);font-feature-settings:"zero"}
.x-empty{height:160px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--s2)}
.x-note-b{padding:var(--s3) var(--s3) 0;font-size:12px;line-height:16px;color:var(--ink-2)}
.x-sk{height:12px}
.x-rail-co{width:40px;flex:none;background:var(--surface);border-left:1px solid var(--line);display:flex;flex-direction:column;align-items:center;padding-top:var(--s3)}
.x-rail-btn{width:32px;display:flex;flex-direction:column;align-items:center;gap:var(--s1);border-radius:var(--r-md);color:var(--ink-2)}
.x-rail-ic{width:32px;height:32px;display:grid;place-items:center;border-radius:var(--r-md);color:var(--ink-2)}
.x-panel{width:384px;flex:none;background:var(--surface);border-left:1px solid var(--line);display:flex;flex-direction:column;padding-bottom:var(--s3);position:relative}
.x-ph{height:61px;flex:none;display:flex;align-items:flex-start;gap:var(--s3);padding:var(--s3) var(--s6) 0;border-bottom:1px solid var(--line)}
.x-ph-t{display:flex;flex-direction:column}
.x-pbody{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;padding:0 var(--s2);position:relative;display:flex;flex-direction:column}
.x-sum{height:32px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s6);border-bottom:1px solid var(--line)}
.x-sum-t{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--ink-2);white-space:nowrap}
.x-fx{display:contents}
.x-fh{flex:none;display:flex;flex-direction:column;gap:var(--s2);padding:var(--s4) var(--s4) 0;background:var(--surface)}
.x-fh.is-hover{background:var(--sunken)}
.x-fa{height:24px;display:flex;align-items:center;gap:var(--s2)}
.x-ord{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--muted)}
.x-stake{font-family:var(--mono);font-feature-settings:"zero";font-size:16px;line-height:24px;font-weight:600;white-space:nowrap}
.x-ft{font-size:14px;line-height:20px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x-fw{flex:none;padding:var(--s1) var(--s4) 0;font-size:13px;line-height:20px;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x-fw.is-mono{font-family:var(--mono);font-size:12px;line-height:20px;color:var(--muted)}
.x-fd{flex:none;display:flex;align-items:center;gap:var(--s2);padding:var(--s3) var(--s4) var(--s4)}
.x-div{height:1px;flex:none;background:var(--line)}
.x-sec{flex:none;padding:var(--s3) var(--s4) 0;display:flex;flex-direction:column;gap:var(--s2)}
.x-p{font-size:13px;line-height:20px;color:var(--ink-2)}
.x-p b{font-weight:600;color:var(--ink)}
.x-ask{font-size:13px;line-height:20px;color:var(--ink-2);display:flex;align-items:center;gap:var(--s2);white-space:nowrap}
.x-steps{display:flex;flex-direction:column;text-align:left;width:100%}
.x-step{height:28px;display:flex;align-items:center;gap:var(--s2);font-size:13px;line-height:20px;color:var(--ink-2);white-space:nowrap}
.x-sn{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--muted);width:20px;flex:none}
.x-step.is-done{color:var(--ink)}
.x-step.is-fail{color:var(--danger-ink)}
.x-bridge{flex:none;display:flex;flex-direction:column;gap:var(--s2);margin:var(--s4) var(--s4) 0;position:relative}
.x-parked{position:absolute;left:24px;width:336px;pointer-events:none}
.x-headline{display:flex;align-items:baseline;gap:var(--s2);height:28px}
.x-h20{font-family:var(--mono);font-feature-settings:"zero";font-size:20px;line-height:28px;font-weight:600}
.x-ends{display:flex;align-items:center;justify-content:space-between;height:20px}
.x-end{display:flex;align-items:baseline;gap:var(--s2)}
.x-endv{font-family:var(--mono);font-size:13px;line-height:20px;font-weight:600}
.x-bar{height:8px;display:flex;gap:2px;position:relative}
.x-seg{height:8px;background:var(--danger);flex:none}
.x-legs{position:relative;height:48px;padding-top:12px;margin-top:calc(var(--s2) * -1)}
.x-legrow{display:flex}
.x-drv{display:flex;flex-direction:column;align-items:flex-start;gap:var(--s1);white-space:nowrap;text-align:left;flex:none}
.x-drv-l1{display:flex;align-items:center;gap:var(--s1)}
.x-cite{display:inline-flex;align-items:center;gap:var(--s2);height:20px;white-space:nowrap}
.x-drv-n{font-size:12px;line-height:16px;font-weight:500;color:var(--ink);text-decoration:underline;text-decoration-color:var(--line-hover);text-underline-offset:3px}
.x-drv-v{font-family:var(--mono);font-size:12px;line-height:16px;font-weight:600;color:var(--danger-ink)}
.x-drv-x{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--muted)}
.x-how{display:flex;flex-direction:column;gap:var(--s2);background:var(--sunken);border:1px solid var(--line);border-radius:var(--r-md);padding:var(--s3) var(--s4)}
.x-how-l{font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-how-m{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--ink-2);white-space:nowrap}
.x-cframe{position:absolute;left:8px;right:8px;border:1px solid var(--line-2);border-radius:var(--r-lg);pointer-events:none;z-index:1}
.x-ct{flex:none;height:32px;padding:var(--s3) var(--s4) 0;font-size:14px;line-height:20px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x-ents{flex:none;display:flex;flex-direction:column;padding:var(--s3) var(--s4) 0}
.x-ents-h{height:16px;display:flex;align-items:center;gap:var(--s2);margin-bottom:var(--s1)}
.x-ent{height:28px;display:flex;align-items:center;gap:var(--s2);border-top:1px solid var(--line)}
.x-ent-n{font-size:13px;line-height:20px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
.x-ent-id{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-ent-s{font-size:12px;line-height:16px;white-space:nowrap;width:96px;flex:none;display:flex;align-items:center;justify-content:flex-end;gap:var(--s1);color:var(--ink-2)}
.x-cimp{flex:none;height:36px;padding:var(--s3) var(--s4) 0}
.x-cterms{flex:none;padding:var(--s2) var(--s4) 0;display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;color:var(--ink-2);white-space:nowrap}
.x-cfoot{flex:none;display:flex;align-items:center;justify-content:flex-end;gap:var(--s2);padding:var(--s4) var(--s4) var(--s4)}
.x-cres{flex:none;display:flex;flex-direction:column;gap:var(--s2);padding:var(--s3) var(--s4) var(--s4)}
.x-lock{display:flex;align-items:flex-start;gap:var(--s2);font-size:12px;line-height:16px;color:var(--ink-2)}
.x-undo{display:flex;align-items:center;gap:var(--s2);height:28px}
.x-countdown{font-family:var(--mono);font-size:12px;line-height:16px;color:var(--ink-2);white-space:nowrap}
.x-note{font-size:13px;line-height:20px;color:var(--ink-2)}
.x-note b{font-weight:600;color:var(--ink)}
.x-starters{height:40px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s6);overflow-x:auto;scrollbar-width:none;border-top:1px solid var(--line)}
.x-composer{height:44px;flex:none;display:flex;align-items:center;padding:0 var(--s6)}
.x-composer .input-group{flex:1}
.x-composer .input-group > .btn{margin-right:var(--s1)}
.x-toast{position:absolute;width:360px;display:flex;align-items:center;gap:var(--s3);height:36px;padding:0 var(--s1) 0 var(--s4);background:#1E2A3B;color:#FFFFFF;border-radius:var(--r-md);box-shadow:var(--shadow-pop);font-size:13px;line-height:20px;white-space:nowrap;z-index:50}
.x-toast .btn{color:#FFFFFF}
.x-menu{width:360px;padding:var(--s2)}
.x-menu-l{display:flex;align-items:center;justify-content:space-between;height:28px;padding:0 var(--s3);font-size:12px;line-height:16px;font-weight:600;color:var(--muted)}
.x-mi-n{flex:1;min-width:0;font-size:13px;line-height:20px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x-save{display:flex;flex-direction:column;gap:var(--s3);padding:var(--s2) var(--s3) var(--s1)}
.x-save-f{display:flex;align-items:center;justify-content:flex-end;gap:var(--s2)}
.x-calm{flex:none;display:flex;flex-direction:column;align-items:flex-start;gap:var(--s2);padding:var(--s6) var(--s4)}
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

const CSS_ID = 'adx-ui-v11';
function ensureCss() {
  if (typeof document === 'undefined') return;
  const css = scopeCss(ADUNBOX_V11, '.adx') + scopeCss(EXTENSION, '.adx');
  const had = document.getElementById(CSS_ID);
  if (had) {
    if (had.textContent !== css) had.textContent = css; // keep in step with hot reloads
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
/* numbers: US grouping, U+2212 minus before the currency, one format per column */
/* ======================================================================== */

const MINUS = '−';
const sign = (n: number, plus = false) => (n < 0 ? MINUS : plus && n > 0 ? '+' : '');
const fix = (n: number, d = 2) => Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const money = (n: number, plus = false) => `${sign(n, plus)}$${fix(n)}`;
const count = (n: number) => Math.round(n).toLocaleString('en-US');
const pct = (n: number, plus = false) => `${sign(n, plus)}${fix(n)}%`;

const W = 1440;
const H = 900;
const pin = (n?: number) => (n ? { 'data-pin': n } : {});

/* ======================================================================== */
/* data (illustrative)                                                      */
/* ======================================================================== */

type Kind = 'money' | 'pnl' | 'roi' | 'count' | 'rate' | 'epc' | 'cpc';
interface Col { key: string; label: string; w: number; kind: Kind; group: 'pnl' | 'tracker' | 'traffic' }
/** pinned key metric (a view property: swap to ROI = edit) */
const KEY_COL: Col = { key: 'profit', label: 'Profit', w: 128, kind: 'pnl', group: 'pnl' };
/** scrolling columns, grouped; a new column is one entry here */
const COLS: Col[] = [
  { key: 'spend', label: 'Spend', w: 120, kind: 'money', group: 'pnl' },
  { key: 'revenue', label: 'Revenue', w: 128, kind: 'money', group: 'pnl' },
  { key: 'roi', label: 'ROI', w: 104, kind: 'roi', group: 'pnl' },
  { key: 'conv', label: 'Conv.', w: 88, kind: 'count', group: 'tracker' },
  { key: 'epc', label: 'EPC', w: 112, kind: 'epc', group: 'tracker' },
  { key: 'cr', label: 'CR', w: 120, kind: 'rate', group: 'tracker' },
  { key: 'visits', label: 'Visits', w: 96, kind: 'count', group: 'tracker' },
  { key: 'lpctr', label: 'LP CTR', w: 88, kind: 'rate', group: 'tracker' },
  { key: 'impr', label: 'Impr.', w: 112, kind: 'count', group: 'traffic' },
  { key: 'clicks', label: 'Clicks', w: 96, kind: 'count', group: 'traffic' },
  { key: 'cpc', label: 'CPC', w: 80, kind: 'cpc', group: 'traffic' },
  { key: 'spendtax', label: 'Spend w/ tax', w: 128, kind: 'money', group: 'traffic' },
];
const GROUPS: { id: Col['group']; label: string }[] = [
  { id: 'pnl', label: 'P&L' },
  { id: 'tracker', label: 'Tracker' },
  { id: 'traffic', label: 'Traffic source' },
];
const PIN_W = { select: 36, marker: 56, name: 212 };
const PINNED_W = PIN_W.select + PIN_W.marker + PIN_W.name + KEY_COL.w; // 432
const colX = (key: string) => {
  if (key === 'profit') return { x: PIN_W.select + PIN_W.marker + PIN_W.name, w: KEY_COL.w, pinned: true };
  let x = 0;
  for (const c of COLS) {
    if (c.key === key) return { x, w: c.w, pinned: false };
    x += c.w;
  }
  return { x: 0, w: 0, pinned: false };
};

type FindingType = 'loss' | 'check' | 'scale';
interface Row {
  id: string;
  name: string;
  team: string;
  v: Record<string, number>;
  /** Δ vs the compare period, per metric (Compare on) */
  d?: Record<string, number>;
  check?: string[];
  marker?: { n: string; type: FindingType };
}

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function derive(name: string, team: string, spend: number, revenue: number, seed: number, over: Partial<Record<string, number>> = {}): Row {
  const r = rng(seed * 97 + 13);
  const cpc = 0.48 + r() * 0.9;
  const clicks = Math.round(spend / cpc);
  const visits = over.visits ?? Math.round(clicks * (0.8 + r() * 0.12));
  const conv = over.conv ?? Math.round(visits * (0.03 + r() * 0.07));
  const impr = Math.round(clicks / (0.012 + r() * 0.014));
  const v: Record<string, number> = {
    profit: revenue - spend,
    spend,
    revenue,
    roi: ((revenue - spend) / spend) * 100,
    conv,
    epc: revenue / Math.max(1, visits),
    cr: (conv / Math.max(1, visits)) * 100,
    visits,
    lpctr: (visits / clicks) * 100,
    impr,
    clicks,
    cpc: spend / clicks,
    spendtax: spend * 1.05,
  };
  return { id: name, name, team, v };
}

const RAW: [string, string, number, number][] = [
  ['Rohan Verma', 'Catalyst', 46210.4, 39288.12],
  ['Sahil Kumar', 'Catalyst', 108540.22, 104600.31],
  ['Buvan Goyal', 'Mavericks', 4506.21, 1819.03],
  ['Neeraj Sharma', 'Mavericks', 2969.4, 2174.57],
  ['Jagjot Singh', 'Sunrisers', 7120.9, 6418.61],
  ['Aditya Rawat', 'Catalyst', 22518.96, 22050.0],
  ['Gatik Bhatia', 'Sunrisers', 6216.5, 6115.0],
  ['Vipul Thakur', 'Mavericks', 9504.44, 9800.0],
  ['Raj Kumar', 'Sunrisers', 18890.48, 19210.0],
  ['Rohit Bisht', 'Trailblazers', 14323.32, 14720.0],
  ['Divya Menon', 'Mavericks', 5120.75, 5694.3],
  ['Aman Gill', 'Sunrisers', 8840.12, 9512.66],
  ['Tanvi Desai', 'Trailblazers', 11204.9, 12118.45],
  ['Harsh Vardhan', 'Arbitrage', 12980.33, 14066.2],
  ['Pooja Bansal', 'Trailblazers', 15402.18, 16843.9],
  ['Nikhil Rao', 'Sunrisers', 17760.04, 19411.85],
  ['Simran Kaur', 'Catalyst', 20118.62, 22240.01],
  ['Varun Malhotra', 'Trailblazers', 24410.77, 27095.3],
  ['Rahul Kumar', 'Trailblazers', 36488.97, 39299.5],
  ['Meera Joshi', 'Mavericks', 21870.4, 25103.12],
  ['Kabir Mehta', 'Trailblazers', 26450.18, 30118.74],
  ['Dipak Patil', 'Trailblazers', 39654.23, 43353.68],
  ['Ananya Iyer', 'Sunrisers', 28775.6, 33012.45],
  ['Vikas Pratap', 'Trailblazers', 44038.11, 47682.86],
  ['Vishesh Bhasin', 'Sunrisers', 19529.7, 24990.0],
  ['Ishabh Popli', 'Trailblazers', 38679.79, 44284.29],
  ['Ish Anand', 'Trailblazers', 71867.47, 84703.6],
  ['Karan Rawat', 'Trailblazers', 80870.9, 94289.45],
  ['Arnav Sethi', 'Sunrisers', 47260.3, 56108.92],
];
/** default sort: Profit ascending (worst first), so a losing-spend filter keeps its rows where they were */
const BUYERS: Row[] = RAW.map(([n, t, s, r], i) => derive(n, t, s, r, i + 1, n === 'Aditya Rawat' ? { visits: 3, conv: 90 } : {})).sort((a, b) => a.v.profit - b.v.profit);
const buyer = (n: string) => BUYERS.find((b) => b.name === n)!;
buyer('Sahil Kumar').marker = { n: '01', type: 'loss' };
buyer('Rohan Verma').marker = { n: '02', type: 'loss' };
buyer('Aditya Rawat').marker = { n: '03', type: 'check' };
buyer('Aditya Rawat').check = ['epc', 'cr', 'lpctr'];
const LOSERS = BUYERS.filter((b) => b.v.profit < 0);

function totals(rows: Row[]): Record<string, number> {
  const t: Record<string, number> = {};
  for (const k of ['spend', 'revenue', 'conv', 'visits', 'impr', 'clicks', 'spendtax']) t[k] = rows.reduce((s, r) => s + r.v[k], 0);
  t.profit = t.revenue - t.spend;
  t.roi = (t.profit / Math.max(1, t.spend)) * 100;
  t.epc = t.revenue / Math.max(1, t.visits);
  t.cr = (t.conv / Math.max(1, t.visits)) * 100;
  t.lpctr = (t.visits / Math.max(1, t.clicks)) * 100;
  t.cpc = t.spend / Math.max(1, t.clicks);
  return t;
}

/** Sahil Kumar's 40 campaigns vs Oct 19–25 (drill + compare) */
const PFX = ['Catalyst_Health', 'Catalyst_Medicare', 'Catalyst_Solar', 'Catalyst_AutoIns', 'Catalyst_Debt', 'Catalyst_HomeWarr', 'Catalyst_Hearing', 'Catalyst_Senior'];
const GEO = ['US', 'CA', 'UK', 'AU', 'NZ'];
const CAMPAIGNS: Row[] = (() => {
  const sahil = buyer('Sahil Kumar').v;
  const lead = { spend: 31240.18, revenue: 31240.18 * (1 - 0.1842) };
  const raw = Array.from({ length: 39 }, (_, i) => {
    const r = rng(i * 31 + 7);
    return { w: 0.3 + r() * r() * 3, roi: -0.12 + r() * 0.26, r };
  });
  const wSum = raw.reduce((a, x) => a + x.w, 0);
  const spends = raw.map((x) => Math.round(((sahil.spend - lead.spend) * x.w * 100) / wSum) / 100);
  spends[spends.length - 1] = Math.round((sahil.spend - lead.spend - spends.slice(0, -1).reduce((a, b) => a + b, 0)) * 100) / 100;
  const revRaw = spends.map((sp, i) => sp * (1 + raw[i].roi));
  const k = (sahil.revenue - lead.revenue) / revRaw.reduce((a, b) => a + b, 0);
  const revs = revRaw.map((v) => Math.round(v * k * 100) / 100);
  revs[revs.length - 1] = Math.round((sahil.revenue - lead.revenue - revs.slice(0, -1).reduce((a, b) => a + b, 0)) * 100) / 100;
  const rows = [lead, ...spends.map((sp, i) => ({ spend: sp, revenue: revs[i] }))].map((x, i) => {
    const name = `${PFX[i % 8]}_${GEO[Math.floor(i / 8)]}`;
    const row = derive(name, 'Catalyst', x.spend, x.revenue, i + 101);
    const r = i === 0 ? rng(3) : raw[i - 1].r;
    const d: Record<string, number> = {};
    for (const c of [KEY_COL, ...COLS]) d[c.key] = (r() - 0.55) * 30;
    if (i === 0) Object.assign(d, { profit: -9880.42, roi: -31.24, spend: 4.1, revenue: -24.6, cpc: 18.2, cr: -21.4, epc: -11.8 });
    else d.profit = (r() - 0.62) * 900;
    row.d = d;
    return row;
  });
  return rows.sort((a, b) => (a.d!.profit ?? 0) - (b.d!.profit ?? 0));
})();
CAMPAIGNS[0].marker = { n: '01', type: 'loss' };

/* ======================================================================== */
/* primitives                                                               */
/* ======================================================================== */

function Tri({ up }: { up: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d={up ? 'M6 3 10 9H2Z' : 'M6 9 2 3h8Z'} fill="currentColor" />
    </svg>
  );
}
function CheckBox({ name }: { name: string }) {
  return (
    <span className="check" aria-checked="false" data-name={name}>
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="2"><path d="m2.5 6.2 2.3 2.3 4.7-5" /></svg>
    </span>
  );
}
const TYPE_CHIP: Record<FindingType, { cls: string; word: string; icon: ReactNode }> = {
  loss: { cls: 'chip chip-danger', word: 'Losing', icon: <TrendingDown size={12} strokeWidth={1.5} /> },
  check: { cls: 'chip chip-warning', word: 'Check', icon: <TriangleAlert size={12} strokeWidth={1.5} /> },
  scale: { cls: 'chip chip-success', word: 'Scale', icon: <TrendingUp size={12} strokeWidth={1.5} /> },
};
/** the same ordinal chip in the table's marker column and in the Co-pilot (similarity) */
function Marker({ m }: { m: NonNullable<Row['marker']> }) {
  const t = TYPE_CHIP[m.type];
  return (
    <span className={`${t.cls} x-marker`} title={`Finding ${m.n} · ${t.word}`} data-name={`Marker · ${m.n}`}>
      {t.icon}
      <span>{m.n}</span>
    </span>
  );
}

function fmt(c: Col, v: number) {
  switch (c.kind) {
    case 'pnl':
      return money(v, true);
    case 'money':
    case 'epc':
    case 'cpc':
      return money(v);
    case 'roi':
      return pct(v, true);
    case 'rate':
      return pct(v);
    default:
      return count(v);
  }
}
/** one figure in one format, by column kind; performance figures carry sign + glyph + ink; a data issue is amber + icon */
function Fig({ c, v, check }: { c: Col; v: number; check?: boolean }) {
  if (check)
    return (
      <span className="x-cell x-check" title="Likely a tracking gap · ~3,500× the peer median">
        <TriangleAlert size={12} strokeWidth={1.5} />
        <span>{fmt(c, v)}</span>
      </span>
    );
  if (c.kind === 'pnl' || c.kind === 'roi')
    return (
      <span className={`x-cell ${v < 0 ? 'x-loss' : 'x-gain'}`}>
        <span>{fmt(c, v)}</span>
        <Tri up={v >= 0} />
      </span>
    );
  return <span>{fmt(c, v)}</span>;
}
function Delta({ c, d }: { c: Col; d: number }) {
  const perf = c.kind === 'pnl' || c.kind === 'roi';
  const cls = perf ? (d < 0 ? 'x-loss' : 'x-gain') : '';
  const text = c.kind === 'pnl' ? money(d, true) : c.kind === 'roi' ? `${sign(d, true)}${fix(d)} pts` : pct(d, true);
  return (
    <span className={`x-delta ${cls}`}>
      <Tri up={d >= 0} />
      <span>{text}</span>
    </span>
  );
}

/* ======================================================================== */
/* the report table (one component; every state is props)                  */
/* ======================================================================== */

interface TableProps {
  level: 'buyers' | 'campaigns';
  rows: Row[];
  /** fill the frame (16 rows + a peek) or hug a short result */
  hug?: boolean;
  compare?: boolean;
  /** rows tinted --primary-50 with a 1px ring on the cited cells */
  cited?: Record<string, string[]>;
  hover?: string;
  /** trailing state chip in the name cell */
  rowChip?: Record<string, { icon: ReactNode; text: string }>;
  loading?: boolean;
  empty?: boolean;
  totalLabel: string;
  footLeft: ReactNode;
  pins?: { group?: number; peek?: number; signifier?: number; alignment?: number };
  /** a quiet line under a short (hugging) table */
  note?: string;
}

const ROW_H = 36;
const ROW_H_COMPARE = 48;
const SKELETON_ROWS = 17;

function Ring({ row, col }: { row: string; col: string }) {
  const c = colX(col);
  const label = col === 'profit' ? 'Profit' : COLS.find((x) => x.key === col)?.label ?? col;
  return <span className="x-ring" style={{ left: c.x, width: c.w }} data-name={`Ring · ${row} · ${label}`} aria-hidden="true" />;
}

function Table(p: TableProps) {
  const rh = p.compare ? ROW_H_COMPARE : ROW_H;
  const scrollW = COLS.reduce((s, c) => s + c.w, 0);
  const t = totals(p.rows);
  const nameHead = p.level === 'buyers' ? 'Media buyer' : 'Campaign';
  const groupW = (g: Col['group']) => COLS.filter((c) => c.group === g).reduce((s, c) => s + c.w, 0);
  const rowBg = (r: Row) => (p.cited?.[r.name] ? 'is-sel' : p.hover === r.name ? 'is-hover' : '');
  const rows = p.loading ? Array.from({ length: SKELETON_ROWS }, (_, i) => ({ ...BUYERS[0], id: `sk${i}`, name: `Skeleton ${String(i + 1).padStart(2, '0')}` })) : p.rows;
  return (
    <div className={`table-wrap x-wrap ${p.hug ? '' : 'is-full'}`} data-name="Table">
      {/* header: column groups + column labels (sticky) */}
      <div className="x-band x-headband" data-name="Table · Header" {...pin(p.pins?.group)}>
        <div className="x-pin" style={{ width: PINNED_W }} data-name="Header · Pinned">
          <div className="x-grp" data-name="Groups · Pinned">
            <span style={{ width: PINNED_W - KEY_COL.w }} />
            <span className="x-grp-l" style={{ width: KEY_COL.w }}>P&amp;L</span>
          </div>
          <div className="x-hrow" data-name="Headers · Pinned">
            <span className="x-th" style={{ width: PIN_W.select }}>
              <CheckBox name="Checkbox · Select all" />
            </span>
            <span className="x-th" style={{ width: PIN_W.marker }} />
            <button className="x-th" style={{ width: PIN_W.name }} data-name="Header · Name">{nameHead}</button>
            <button className="x-th is-num is-sorted" style={{ width: KEY_COL.w }} data-name="Header · Profit" title="Sorted by Profit, lowest first">
              <ArrowUp size={12} strokeWidth={1.5} />
              <span>Profit</span>
            </button>
          </div>
        </div>
        <div className="x-scroll" data-name="Header · Columns">
          <div style={{ width: scrollW }}>
            <div className="x-grp" data-name="Groups · Columns">
              {GROUPS.map((g) => (
                <span key={g.id} className={`x-grp-l ${g.id === 'pnl' ? '' : 'x-gstart'}`} style={{ width: groupW(g.id) }}>{g.id === 'pnl' ? '' : g.label}</span>
              ))}
            </div>
            <div className="x-hrow" data-name="Headers · Columns">
              {COLS.map((c) => (
                <button key={c.key} className={`x-th is-num ${COLS.find((x) => x.group === c.group) === c && c.group !== 'pnl' ? 'x-gstart' : ''}`} style={{ width: c.w }} data-name={`Header · ${c.label}`}>{c.label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* body */}
      {p.empty ? (
        <div className="x-empty" data-name="Table · Empty">
          <span className="t-strong">No buyers are losing money right now</span>
          <span className="x-p">Everyone in this view is at or above break-even since 10:00.</span>
          <button className="btn btn-secondary btn-md" data-name="Button · Clear filters">Clear filters</button>
        </div>
      ) : (
        <div className={`x-body ${p.hug ? '' : 'is-full'}`} style={{ height: p.hug ? p.rows.length * rh : undefined }} data-name="Table · Viewport" {...pin(p.pins?.alignment)}>
          <div className="x-body-in" data-name="Table · Rows">
            <div className="x-pin" style={{ width: PINNED_W }} data-name="Table · Pinned">
              {rows.map((r) => (
                <div key={r.id} className={`x-tr ${rowBg(r)}`} style={{ height: rh }} data-name={`Row · ${r.name}`} {...(p.hover === r.name ? pin(p.pins?.signifier) : {})}>
                  <span className="x-td" style={{ width: PIN_W.select }} data-name={p.loading ? 'Skeleton · Select' : 'Cell · Select'}>
                    {p.loading ? <span className="skeleton" style={{ width: 16, height: 16 }} /> : <CheckBox name="Checkbox · Row" />}
                  </span>
                  <span className="x-td" style={{ width: PIN_W.marker }} data-name={p.loading ? 'Skeleton · Marker' : r.marker ? 'Cell · Marker' : 'Cell · Marker · Empty'}>{!p.loading && r.marker ? <Marker m={r.marker} /> : null}</span>
                  <span className="x-td" style={{ width: PIN_W.name, gap: 8 }} data-name={p.loading ? 'Skeleton · Name' : 'Cell · Name'}>
                    {p.loading ? (
                      <span className="skeleton x-sk" style={{ width: 120 }} />
                    ) : (
                      <>
                        <span className={`x-name ${p.hover === r.name ? 'is-hover' : ''}`} title={`${r.name} · ${r.team}`}>{r.name}</span>
                        {p.hover === r.name && <ChevronRight size={14} strokeWidth={1.5} color="var(--muted)" />}
                        {p.rowChip?.[r.name] && (
                          <span className="chip" data-name={`Chip · Row status · ${r.name}`}>
                            {p.rowChip[r.name].icon}
                            <span>{p.rowChip[r.name].text}</span>
                          </span>
                        )}
                        {p.hover === r.name && (
                          <span className="row" style={{ marginLeft: 'auto', gap: 4 }} data-name="Row actions">
                            <button className="btn btn-ghost btn-sm btn-icon" aria-label="Explain this row" title="Explain this row" data-name="Row action · Explain"><Radar size={14} strokeWidth={1.5} /></button>
                            <button className="btn btn-ghost btn-sm btn-icon" aria-label="Geo breakdown" title="Geo breakdown" data-name="Row action · Geo"><Globe size={14} strokeWidth={1.5} /></button>
                            <button className="btn btn-ghost btn-sm btn-icon" aria-label="History" title="History" data-name="Row action · History"><History size={14} strokeWidth={1.5} /></button>
                          </span>
                        )}
                      </>
                    )}
                  </span>
                  <Cell r={r} c={KEY_COL} p={p} />
                  {p.cited?.[r.name]?.includes('profit') && <Ring row={r.name} col="profit" />}
                </div>
              ))}
            </div>
            <div className="x-scroll" data-name="Table · Columns" {...pin(p.pins?.peek)}>
              <div style={{ width: scrollW }} data-name="Columns · Rows">
                {rows.map((r) => (
                  <div key={r.id} className={`x-tr ${rowBg(r)}`} style={{ height: rh }} data-name={`Row values · ${r.name}`}>
                    {COLS.map((c) => (
                      <Cell key={c.key} r={r} c={c} p={p} />
                    ))}
                    {(p.cited?.[r.name] ?? []).filter((k) => k !== 'profit').map((k) => (
                      <Ring key={k} row={r.name} col={k} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* total (sticky) */}
      {!p.empty && (
        <div className="x-band x-tr x-total" style={{ height: ROW_H }} data-name={p.loading ? 'Table · Total · Loading' : 'Table · Total'}>
          <div className="x-pin" style={{ width: PINNED_W, flexDirection: 'row', height: '100%' }} data-name={p.loading ? 'Skeleton · Total · Pinned' : 'Total · Pinned'}>
            <span className="x-td" style={{ width: PINNED_W - KEY_COL.w, paddingLeft: PIN_W.select + PIN_W.marker + 12 }} data-name={p.loading ? 'Skeleton · Total · Label' : 'Total · Label'}>
              {p.loading ? <span className="skeleton x-sk" style={{ width: 120 }} /> : <span className="x-tlabel">{p.totalLabel}</span>}
            </span>
            <span className="x-td is-num" style={{ width: KEY_COL.w }} data-name={p.loading ? 'Skeleton · Total · Profit' : 'Total · Profit'}>{p.loading ? <span className="skeleton x-sk" style={{ width: 80 }} /> : <Fig c={KEY_COL} v={t.profit} />}</span>
          </div>
          <div className="x-scroll" data-name={p.loading ? 'Skeleton · Total · Columns' : 'Total · Columns'}>
            <div style={{ width: scrollW, display: 'flex', height: ROW_H }}>
              {COLS.map((c) => (
                <span key={c.key} className="x-td is-num" style={{ width: c.w }} data-name={p.loading ? `Skeleton · Total · ${c.label}` : `Total · ${c.label}`}>{p.loading ? <span className="skeleton x-sk" style={{ width: c.w - 40 }} /> : <Fig c={c} v={t[c.key]} />}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* footer: pagination, or the selection bar in the same 44 slot */}
      <div className="x-foot" data-name="Table · Footer">
        <span className="row" data-name="Footer · Range">{p.footLeft}</span>
        <span className="grow" />
        <button className="btn btn-secondary btn-md" data-name="Select · Page size">
          <span className="mono">50</span>
          <span>/ page</span>
          <ChevronDown size={16} strokeWidth={1.5} />
        </button>
        <button className="btn btn-ghost btn-md btn-icon" aria-label="Previous page" data-name="Button · Previous page"><ChevronLeft size={16} strokeWidth={1.5} /></button>
        <span className="x-page" aria-current="page" data-name="Footer · Page">1</span>
        <button className="btn btn-ghost btn-md btn-icon" aria-label="Next page" data-name="Button · Next page"><ChevronRight size={16} strokeWidth={1.5} /></button>
      </div>
      {!p.hug && !p.loading && <span className="x-fade" aria-hidden="true" />}
    </div>
  );
}

function Cell({ r, c, p }: { r: Row; c: Col; p: TableProps }) {
  const name = `Cell · ${c.label}`;
  if (p.loading)
    return (
      <span className="x-td is-num" style={{ width: c.w }} data-name={`Skeleton · ${c.label}`}>
        <span className="skeleton x-sk" style={{ width: Math.max(32, c.w - 48) }} />
      </span>
    );
  return (
    <span className={`x-td is-num ${p.compare ? 'is-pair' : ''}`} style={{ width: c.w }} data-name={name}>
      <Fig c={c} v={r.v[c.key]} check={r.check?.includes(c.key)} />
      {p.compare && r.d && <Delta c={c} d={r.d[c.key]} />}
    </span>
  );
}

/* ======================================================================== */
/* shell: rail · topbar · level tabs · toolbar (identical in every state)  */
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
function NavRail() {
  return (
    <nav className="rail" style={{ width: 64, flex: 'none' }} data-name="Nav rail">
      <span style={{ width: 40, height: 40, display: 'grid', placeItems: 'center', marginBottom: 8 }} data-name="Logo · Adunbox">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 19h4.5L12 10.5 16.5 19H21Z" fill="#FFFFFF" /><path d="M12 14.5 9.8 19h4.4Z" fill="#0984E3" /></svg>
      </span>
      {NAV.map(({ n, i: I, active }) => (
        <button key={n} className={`rail-item ${active ? 'is-active' : ''}`} aria-label={n} title={n} data-name={`Nav · ${n}`}>
          <I size={18} strokeWidth={1.5} />
        </button>
      ))}
    </nav>
  );
}

const TABS: { id: string; label: string; n: string }[] = [
  { id: 'teams', label: 'Teams', n: '8' },
  { id: 'buyers', label: 'Media buyers', n: '29' },
  { id: 'category', label: 'Category', n: '12' },
  { id: 'accounts', label: 'Ad accounts', n: '64' },
  { id: 'campaigns', label: 'Campaigns', n: '412' },
  { id: 'adsets', label: 'Ad sets', n: '1,286' },
  { id: 'ads', label: 'Ads', n: '3,904' },
];
/** a count pill keeps the width of the level's full count, so a filtered count never moves the next tab */
const countW = (n: string) => Math.ceil(n.length * 7.2) + 14;

interface Chip { label: string; by?: 'copilot'; drill?: boolean; layer: string; pinN?: number }
const CHIP_SPEND: Chip = { label: 'Spend > $0', layer: 'Chip · Filter · Spend > $0' };
const CHIP_TEAM: Chip = { label: 'Team ≠ Internal', layer: 'Chip · Filter · Team ≠ Internal' };
const CHIP_PROFIT: Chip = { label: 'Profit < $0', by: 'copilot', layer: 'Chip · Filter · Profit < $0' };
const USER_CHIPS = [CHIP_SPEND, CHIP_TEAM];

interface ShellProps {
  view: string;
  starred?: boolean;
  modified?: boolean;
  tab: string;
  tabCount?: string;
  chips: Chip[];
  filterCount: number;
  fresh?: 'ok' | 'error' | 'checking';
  pins?: { firstLast?: number; readingPath?: number; loudAccent?: number; familiar?: number };
}

function Topbar(p: ShellProps) {
  return (
    <header className="topbar x-topbar" data-name="Topbar" {...pin(p.pins?.readingPath)}>
      <span className="x-tb-l" data-name="Topbar · Left">
        <span className="x-title" data-name="Title" style={{ marginRight: 8 }}>Facebook report</span>
        <button className="btn btn-secondary" data-name="Button · View switcher" title={p.view}>
          <Star size={16} strokeWidth={1.5} fill={p.starred ? '#9A5B00' : 'none'} color={p.starred ? '#9A5B00' : 'currentColor'} />
          <span>{p.view}</span>
          <ChevronDown size={16} strokeWidth={1.5} />
        </button>
        {p.modified && (
          <button className="chip chip-primary" data-name="Chip · Modified" title="This view differs from its saved version · Save or Save as new">
            <span className="dot" style={{ color: 'var(--primary)' }} />
            <span>Modified</span>
          </button>
        )}
      </span>
      <span className="x-tb-r" data-name="Topbar · Right">
        <button className="btn btn-secondary" data-name="Button · Spend Alert">
          <TrendingDown size={16} strokeWidth={1.5} />
          <span>Spend alert</span>
        </button>
        <button className="btn btn-secondary btn-icon" aria-label="Notifications" data-name="Button · Notifications"><Bell size={16} strokeWidth={1.5} /></button>
        <button className="btn btn-secondary btn-icon" aria-label="Dark mode" data-name="Button · Theme"><Moon size={16} strokeWidth={1.5} /></button>
        <button className="btn btn-secondary btn-icon" aria-label="Account" data-name="Button · Account" style={{ borderRadius: 999 }}>
          <span style={{ fontSize: 12, fontWeight: 600, lineHeight: '16px', color: 'var(--ink-2)' }}>AM</span>
        </button>
      </span>
    </header>
  );
}

function LevelTabs(p: ShellProps) {
  return (
    <nav className="tabs x-tabs" data-name="Level tabs" {...pin(p.pins?.firstLast)}>
      {TABS.map((t) => {
        const active = t.id === p.tab;
        return (
          <button key={t.id} role="tab" aria-selected={active} className={`tab ${active ? 'is-active' : ''}`} data-name={`Tab · ${t.label}`}>
            <span>{t.label}</span>
            <span className="count" style={{ width: countW(t.n) }} data-name={`Count · ${t.label}`}>{active && p.tabCount ? p.tabCount : t.n}</span>
          </button>
        );
      })}
      <span className="grow" />
      <span className="row" data-name="Freshness">
        {p.fresh === 'error' ? (
          <>
            <TriangleAlert size={12} strokeWidth={1.5} color="var(--warning-ink)" />
            <span className="x-fresh is-warn" data-name="Freshness · Text">Data as of 10:12 · Meta sync failed 10:38</span>
            <button className="btn btn-secondary btn-sm" data-name="Button · Retry sync">
              <RefreshCw size={14} strokeWidth={1.5} />
              <span>Retry</span>
            </button>
          </>
        ) : (
          <>
            <span className="x-fresh" data-name="Freshness · Text">{p.fresh === 'checking' ? 'Checking… · UTC−04:00' : 'Data as of 10:42 · UTC−04:00'}</span>
            <button className="btn btn-ghost btn-sm btn-icon" aria-label="Refresh" title="Refresh" data-name="Button · Refresh"><RefreshCw size={14} strokeWidth={1.5} /></button>
          </>
        )}
      </span>
    </nav>
  );
}

function Toolbar(p: ShellProps) {
  return (
    <div className="x-toolbar" data-name="Toolbar">
      <div className="input-group" style={{ width: 240, flex: 'none' }} data-name="Input · Search">
        <Search size={16} strokeWidth={1.5} />
        <input placeholder={p.tab === 'campaigns' ? 'Search campaigns' : 'Search media buyers'} aria-label="Search" />
      </div>
      <button className="btn btn-secondary" data-name="Button · Filters">
        <Filter size={16} strokeWidth={1.5} />
        <span>Filters</span>
        <span className="x-pill" data-name="Filters · Count">{p.filterCount}</span>
      </button>
      <span className="row" data-name="Filter chips">
        {p.chips.map((c) =>
          c.drill ? (
            <button key={c.layer} className="chip chip-primary" data-name={c.layer} title="Back to Media buyers" {...pin(c.pinN)}>
              <CornerLeftUp size={12} strokeWidth={1.5} />
              <span>{c.label}</span>
              <X size={12} strokeWidth={1.5} />
            </button>
          ) : (
            <span key={c.layer} className="chip" data-name={c.layer} title={c.by ? 'Added by Co-pilot' : undefined}>
              {c.by && <Radar size={12} strokeWidth={1.5} />}
              <span>{c.label}</span>
            </span>
          ),
        )}
      </span>
      <span className="grow" />
      <button className="btn btn-secondary" data-name="Chip · Benchmarks" title="Benchmarks hit: CPC ≤ $0.90 and ROI ≥ 5% of 5 set">
        <Gauge size={16} strokeWidth={1.5} />
        <span className="mono">2/5</span>
        <span>hit</span>
      </button>
      <button className="btn btn-secondary" style={{ width: 360, flex: 'none' }} data-name="Button · Date range" {...pin(p.pins?.familiar)}>
        <Calendar size={16} strokeWidth={1.5} />
        <span className="mono">Oct 26, 2026 00:00 → Nov 01, 2026 24:00</span>
      </button>
      <button className="btn btn-secondary" data-name="Button · Columns">
        <Columns3 size={16} strokeWidth={1.5} />
        <span>Columns</span>
      </button>
      <button className="btn btn-secondary btn-icon" aria-label="More: Show $0 spend, Export" data-name="Button · More"><Ellipsis size={16} strokeWidth={1.5} /></button>
    </div>
  );
}

/* ======================================================================== */
/* Co-pilot: panel, findings, answer, confirm (one component per job)      */
/* ======================================================================== */

interface FindingData {
  n: string;
  type: FindingType;
  stake: string;
  title: string;
  why: string;
  actions: { label: string; layer: string; icon?: ReactNode }[];
}
const EXPLAIN_ICON = <Radar size={14} strokeWidth={1.5} />;
const FINDINGS: FindingData[] = [
  {
    n: '01',
    type: 'loss',
    stake: `${MINUS}$312/hr`,
    title: 'Sahil Kumar: ROI fell from +9.9% to −3.6%',
    why: 'Same spend, costlier clicks on Catalyst_Health_US',
    actions: [
      { label: 'Explain', layer: 'Finding 01 · Explain', icon: EXPLAIN_ICON },
      { label: 'Show rows', layer: 'Finding 01 · Show rows' },
    ],
  },
  {
    n: '02',
    type: 'loss',
    stake: `${MINUS}$274/hr`,
    title: 'Rohan Verma: 4 ad sets losing on Medicare',
    why: 'ROI −41% on 4 ad sets since 06:00, spend still on',
    actions: [
      { label: 'Pause 4 ad sets', layer: 'Finding 02 · Pause 4 ad sets', icon: <Pause size={14} strokeWidth={1.5} /> },
      { label: 'Explain', layer: 'Finding 02 · Explain', icon: EXPLAIN_ICON },
      { label: 'Show rows', layer: 'Finding 02 · Show rows' },
    ],
  },
  {
    n: '03',
    type: 'check',
    stake: '$22,050.00',
    title: 'Aditya Rawat: EPC $7,350.00 is not possible',
    why: '3 visits tracked for 12,000+ clicks: a tracker gap',
    actions: [
      { label: 'Show rows', layer: 'Finding 03 · Show rows' },
      { label: 'Explain', layer: 'Finding 03 · Explain', icon: EXPLAIN_ICON },
    ],
  },
];
/* the panel's vertical rhythm, in px: every finding is the same 149 (148 + divider) when folded */
const F_HEAD = 68;
const F_WHY = 24;
const F_ACT = 56;
const F_FOLDED = F_HEAD + F_WHY + F_ACT + 1;

function FindingHead({ f, hover, pinStake }: { f: FindingData; hover?: boolean; pinStake?: number }) {
  const t = TYPE_CHIP[f.type];
  return (
    <div className={`x-fh ${hover ? 'is-hover' : ''}`} data-name={`Finding ${f.n} · Head`} {...pin(pinStake)}>
      <div className="x-fa">
        <span className="x-ord">{f.n}</span>
        <span className={t.cls}>
          {t.icon}
          <span>{t.word}</span>
        </span>
        <span className="grow" />
        <span className={`x-stake ${f.type === 'check' ? 'x-check' : 'x-loss'}`}>{f.stake}</span>
      </div>
      <div className="x-ft">{f.title}</div>
    </div>
  );
}
function FindingActions({ f, actions, pinN }: { f: FindingData; actions?: FindingData['actions']; pinN?: number }) {
  return (
    <div className="x-fd" data-name={`Finding ${f.n} · Actions`} {...pin(pinN)}>
      {(actions ?? f.actions).map((a) => (
        <button key={a.layer} className="btn btn-secondary btn-sm" data-name={a.layer}>
          {a.icon}
          <span>{a.label}</span>
        </button>
      ))}
    </div>
  );
}

/** a finding, folded: Head (ordinal · type · $ at stake → title) → Why → Actions → Divider. The wrapper is
 *  display:contents, so the finding grows by adding siblings, never by resizing a named parent (Elena R1). */
function Finding({ f, line, actions, hover, pinStake }: { f: FindingData; line?: ReactNode; actions?: FindingData['actions']; hover?: boolean; pinStake?: number }) {
  return (
    <div className="x-fx" data-name={`Finding ${f.n}`}>
      <FindingHead f={f} hover={hover} pinStake={pinStake} />
      {line ?? (
        <div className="x-fw" data-name={`Finding ${f.n} · Why`}>
          {f.why}
        </div>
      )}
      <FindingActions f={f} actions={actions} />
      <div className="x-div" data-name={`Divider · ${f.n}`} />
    </div>
  );
}

function Summary({ children, pinN }: { children: ReactNode; pinN?: number }) {
  return (
    <div className="x-sum" data-name="Co-pilot · Summary" {...pin(pinN)}>
      {children}
    </div>
  );
}
const SUMMARY_DEFAULT = (
  <>
    <span className="x-sum-t" data-name="Summary · Text">5 findings · {MINUS}$586/hr losing</span>
    <span className="grow" />
    <button className="btn btn-ghost btn-sm" data-name="Button · Filter table to losing spend">
      <Filter size={14} strokeWidth={1.5} />
      <span>Filter table</span>
    </button>
  </>
);

interface PanelProps {
  context: string;
  summary: ReactNode;
  summaryPin?: number;
  body: ReactNode;
  starters?: { label: string; layer: string }[];
  placeholder?: string;
}
const STARTERS = [
  { label: 'Why did Sahil’s ROI drop?', layer: "Chip · Starter · Why did Sahil's ROI drop" },
  { label: 'Who’s over CPC benchmark?', layer: "Chip · Starter · Who's over CPC benchmark" },
  { label: 'Compare with last week', layer: 'Chip · Starter · Compare with last week' },
];
const FOLLOW_UPS = [
  { label: 'Which ad sets drove it?', layer: 'Chip · Follow-up 1' },
  { label: 'Is Catalyst_Health_US still losing now?', layer: 'Chip · Follow-up 2' },
];
function Panel(p: PanelProps) {
  return (
    <aside className="x-panel" data-name="Co-pilot · Panel" aria-label="Co-pilot">
      <header className="x-ph" data-name="Co-pilot · Header">
        <Radar size={16} strokeWidth={1.5} color="var(--ink-2)" style={{ marginTop: 4 }} />
        <div className="x-ph-t grow" data-name="Co-pilot · Heading">
          <span className="x-title">Co-pilot</span>
          <span className="t-meta" style={{ whiteSpace: 'nowrap' }} data-name="Co-pilot · Context">{p.context}</span>
        </div>
        <button className="btn btn-ghost btn-md btn-icon" aria-label="Collapse Co-pilot" title="Collapse Co-pilot (Esc)" data-name="Button · Collapse Co-pilot"><PanelRightClose size={16} strokeWidth={1.5} /></button>
      </header>
      <Summary pinN={p.summaryPin}>{p.summary}</Summary>
      <div className="x-pbody" data-name="Co-pilot · Body">{p.body}</div>
      <div className="x-starters" data-name="Co-pilot · Starters">
        {(p.starters ?? STARTERS).map((s) => (
          <button key={s.layer} className="btn btn-secondary btn-sm" data-name={s.layer}>{s.label}</button>
        ))}
      </div>
      <div className="x-composer" data-name="Co-pilot · Composer">
        <div className="input-group" data-name="Input · Ask">
          <input placeholder={p.placeholder ?? 'Ask about these 29 buyers…'} aria-label="Ask the Co-pilot" />
          <button className="btn btn-ghost btn-sm btn-icon" aria-label="Send" data-name="Button · Send"><SendHorizontal size={14} strokeWidth={1.5} /></button>
        </div>
      </div>
    </aside>
  );
}

function CoRail() {
  return (
    <aside className="x-rail-co" data-name="Co-pilot · Rail">
      <button className="x-rail-btn" aria-label="Open Co-pilot · 3 findings" title="Co-pilot · 3 findings" data-name="Rail · Co-pilot">
        <span className="x-rail-ic"><Radar size={16} strokeWidth={1.5} /></span>
        <span className="chip chip-danger x-marker" style={{ padding: '0 4px' }} data-name="Rail · Count">3</span>
      </button>
    </aside>
  );
}

function MoreFindings() {
  return (
    <div style={{ padding: '8px 16px' }} data-name="Findings · More">
      <button className="btn btn-ghost btn-sm" data-name="Button · Show more findings">
        <ChevronDown size={14} strokeWidth={1.5} />
        <span>Show 2 more findings</span>
      </button>
    </div>
  );
}

/* --- explain thread: question, steps, answer, bridge --- */

/** the signature: one move split into its named ingredients, each a citation (Noor §1) */
const DRIVERS = [
  { id: 'cpc', name: 'CPC', move: '+$0.07', pts: 6.1 },
  { id: 'cr', name: 'CR', move: `${MINUS}0.80 pts`, pts: 4.2 },
  { id: 'epc', name: 'EPC', move: `${MINUS}$0.09`, pts: 3.24 },
];
const BRIDGE_W = 336;
const BAR_H = 8;
const BAR_TOP = 28 + 8 + 20 + 8;
const LEG_COL = BRIDGE_W / DRIVERS.length;
const BRIDGE_H = BAR_TOP + BAR_H + 12 + 36;
function bridgeGeometry() {
  const total = DRIVERS.reduce((s, d) => s + d.pts, 0);
  const gaps = (DRIVERS.length - 1) * 2;
  const widths = DRIVERS.map((d) => Math.round(((BRIDGE_W - gaps) * d.pts) / total));
  widths[widths.length - 1] = BRIDGE_W - gaps - widths.slice(0, -1).reduce((a, b) => a + b, 0);
  const lefts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0) + i * 2);
  return { widths, lefts, mids: widths.map((w, i) => lefts[i] + w / 2) };
}
/** the anatomy of a move: before → the parts of the change (each sized by its share, each a citation) → after.
 *  Dimension-line leaders run from each part's middle to its label column; they never cross a label. */
function Bridge({ pinN }: { pinN?: number }) {
  const { widths, mids } = bridgeGeometry();
  return (
    <div className="x-bridge" style={{ width: BRIDGE_W, height: BRIDGE_H }} data-name="Bridge 01" {...pin(pinN)}>
      <div className="x-headline" data-name="Bridge · Headline">
        <span className="x-h20 x-loss">{MINUS}13.54 pts</span>
        <span className="t-meta">ROI, week over week</span>
      </div>
      <div className="x-ends" data-name="Bridge · Ends">
        <span className="x-end" data-name="Bridge · Before">
          <span className="x-endv">+9.91%</span>
          <span className="t-meta">Oct 19–25</span>
        </span>
        <span className="x-end" data-name="Bridge · After">
          <span className="t-meta">Oct 26–Nov 01</span>
          <span className="x-endv x-loss">{MINUS}3.63%</span>
        </span>
      </div>
      <div className="x-bar" data-name="Bridge · Bar" aria-hidden="true">
        {widths.map((w, i) => (
          <span key={i} className="x-seg" style={{ width: w }} data-name={`Bridge · Segment · ${DRIVERS[i].name}`} />
        ))}
      </div>
      <div className="x-legs" data-name="Bridge · Labels">
        <svg width={BRIDGE_W} height={12} style={{ position: 'absolute', left: 0, top: 0 }} aria-hidden="true" data-name="Bridge · Leaders">
          {mids.map((m, i) => {
            const x0 = Math.round(m) + 0.5;
            const x1 = Math.round(i * LEG_COL) + 0.5;
            return <path key={i} d={`M${x0} 0V5H${x1}V12`} fill="none" stroke="#C3CCD8" strokeWidth="1" />;
          })}
        </svg>
        <div className="x-legrow">
          {DRIVERS.map((d) => (
            <button key={d.id} className="x-drv" style={{ width: LEG_COL }} data-name={`Driver · ${d.name}`} title={`Highlight ${d.name} in the table`}>
              <span className="x-drv-l1">
                <span className="x-drv-n">{d.name}</span>
                <span className="x-drv-x">{d.move}</span>
              </span>
              <span className="x-drv-v">{MINUS}{d.pts.toFixed(2)} pts</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
/** the bridge parked on 03: the same box as on 04, holding only the bar segments, 1px and transparent, so
 *  03 → 04 (smart 400) plays the segments coming apart into the bar (Elena Decision 3, R6) */
function ParkedBridge() {
  const { lefts } = bridgeGeometry();
  return (
    <div className="x-parked" style={{ top: Q_TOP + F_HEAD + 32 + 52 + 16, height: BRIDGE_H }} data-name="Bridge 01" aria-hidden="true">
      <div style={{ position: 'absolute', left: 0, top: BAR_TOP, width: BRIDGE_W, height: BAR_H }} data-name="Bridge · Bar">
        {DRIVERS.map((d, i) => (
          <span key={d.id} className="x-seg" style={{ position: 'absolute', left: lefts[0] + i * 0, top: 0, width: 1, opacity: 0 }} data-name={`Bridge · Segment · ${d.name}`} />
        ))}
      </div>
    </div>
  );
}
/** body-relative top of finding 01 (it is the first thing in the body) */
const Q_TOP = 0;

function Question() {
  return (
    <div className="x-sec" data-name="Answer 01 · Question">
      <span className="x-ask">
        <Radar size={14} strokeWidth={1.5} color="var(--muted)" />
        <span>Why did Sahil’s ROI drop?</span>
      </span>
    </div>
  );
}

function WorkingThread({ pinSteps }: { pinSteps?: number }) {
  const f = FINDINGS[0];
  const steps: { s: 'done' | 'run' | 'todo'; t: string }[] = [
    { s: 'done', t: 'Read 40 campaigns' },
    { s: 'done', t: 'Compared Oct 26–Nov 01 with Oct 19–25' },
    { s: 'run', t: 'Splitting the ROI change into CPC, CR, EPC' },
    { s: 'todo', t: 'Check tracking on the top 3 campaigns' },
  ];
  return (
    <div className="x-fx" data-name="Finding 01">
      <FindingHead f={f} />
      <Question />
      <div className="x-sec" style={{ paddingTop: 8 }} data-name="Steps · Explain 01 · Area">
        <button className="x-steps" data-name="Steps · Explain 01" title="Reading… (click stands in for done)" {...pin(pinSteps)}>
          {steps.map((s, i) => (
            <span key={i} className={`x-step ${s.s === 'done' ? 'is-done' : ''}`} data-name={`Step · ${i + 1}`}>
              <span className="x-sn">{String(i + 1).padStart(2, '0')}</span>
              {s.s === 'done' ? <Check size={14} strokeWidth={1.5} color="var(--success-ink)" /> : s.s === 'run' ? <span className="spinner" /> : <Circle size={14} strokeWidth={1.5} color="var(--muted)" />}
              <span>{s.t}</span>
            </span>
          ))}
        </button>
      </div>
      <div className="x-fd" data-name="Steps · Actions">
        <button className="btn btn-ghost btn-sm" data-name="Button · Stop">
          <X size={14} strokeWidth={1.5} />
          <span>Stop</span>
        </button>
      </div>
      <div className="x-div" data-name="Divider · 01" />
    </div>
  );
}

function AnswerThread({ how, drilled, pins }: { how: boolean; drilled?: boolean; pins?: { scale?: number; disclosure?: number; motion?: number } }) {
  const f = FINDINGS[0];
  return (
    <div className="x-fx" data-name="Finding 01">
      <FindingHead f={f} />
      <Question />
      <div className="x-sec" style={{ height: 52 }} data-name="Answer 01 · Text">
        <p className="x-p">
          ROI fell <b>13.54 pts</b> on flat spend: clicks cost more and fewer converted. <b>Catalyst_Health_US</b> carries 71%.
        </p>
      </div>
      <Bridge pinN={pins?.scale} />
      <div className="x-sec" data-name="Answer 01 · Driver">
        <button className="x-cite" style={{ alignSelf: 'flex-start' }} data-name="Driver · Catalyst_Health_US" title="Show this campaign in the table" {...pin(pins?.motion)}>
          <span className="x-drv-n">Catalyst_Health_US</span>
          <span className="x-drv-x">profit vs Oct 19–25</span>
          <span className="x-drv-v">{money(-9880.42, true)}</span>
        </button>
      </div>
      <div className="x-sec" data-name="Answer 01 · How I got this" {...pin(pins?.disclosure)}>
        <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', marginLeft: -10 }} data-name="Toggle · How I got this">
          {how ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
          <span>How I got this</span>
        </button>
        {how && (
          <div className="x-how" data-name="How · Detail">
            <span className="x-how-l">vs Oct 19–25 · 40 campaigns · 3 ad accounts</span>
            <span className="x-how-m">ROI = (Revenue − Spend) / Spend</span>
          </div>
        )}
      </div>
      {drilled && (
        <div className="x-fw is-mono" style={{ paddingTop: 8 }} data-name="Answer 01 · Scope">
          Showing Sahil’s 40 campaigns in the table
        </div>
      )}
      <div className="x-fd" data-name="Answer 01 · Actions">
        <button className="btn btn-primary btn-sm" data-name="Button · Show in table">Show in table</button>
        <button className="btn btn-secondary btn-sm" data-name="Button · Save as view">
          <Bookmark size={14} strokeWidth={1.5} />
          <span>Save as view</span>
        </button>
        <button className="btn btn-ghost btn-sm" data-name="Button · Close answer">Close</button>
      </div>
      <div className="x-div" data-name="Divider · 01" />
    </div>
  );
}

/* --- the confirm card: finding 02 grown in place --- */

const ENTITIES = [
  { n: 'MED_65+_Broad', id: '120207448391' },
  { n: 'MED_LAL2_Female', id: '120207448417' },
  { n: 'MED_Int_Seniors', id: '120207448522' },
  { n: 'MED_Retarget_7d', id: '120207448560' },
];
type CardMode = 'confirm' | 'blocked' | 'applied' | 'pending';
const C_TITLE = 32;
const C_ENTS = 12 + 16 + 4 + ENTITIES.length * 28;
const C_IMPACT = 36;
const C_TERMS = 24;
const C_FOOT = 64;
const C_RESULT = 12 + 32 + 8 + 28 + 8 + 28 + 16;
const C_REQUEST = 12 + 40 + 8 + 28 + 8 + 32 + 16;
const cardH = (m: CardMode) =>
  F_HEAD + C_TITLE + (m === 'pending' ? C_REQUEST : C_ENTS + (m === 'applied' ? C_RESULT : C_IMPACT + C_TERMS + (m === 'blocked' ? C_TERMS : 0) + C_FOOT));

function EntityRows({ mode, pinN }: { mode: CardMode; pinN?: number }) {
  return (
    <div className="x-ents" style={{ height: C_ENTS }} data-name="Card · Entities" {...pin(pinN)}>
      <div className="x-ents-h" data-name="Entities · Head">
        <span className="t-meta grow">4 ad sets · Catalyst_Medicare_US</span>
        <span className="t-meta">{mode === 'applied' ? 'At Meta, 10:44' : 'Active → Paused'}</span>
      </div>
      {ENTITIES.map((e, i) => {
        const ok = i < 3;
        return (
          <span key={e.id} className="x-ent" data-name={`Entity · ${e.id}`}>
            <span className="x-ent-n" data-name="Entity · Name">{e.n}</span>
            <span className="x-ent-id" data-name="Entity · Id">{e.id}</span>
            {mode === 'applied' ? (
              <span className={`x-ent-s ${ok ? 'x-gain' : 'x-loss'}`} data-name={ok ? 'Entity · Status · Paused' : 'Entity · Status · Failed'}>
                {ok ? <Check size={12} strokeWidth={1.5} /> : <X size={12} strokeWidth={1.5} />}
                <span>{ok ? 'Paused' : 'Not paused'}</span>
              </span>
            ) : (
              <span className="x-ent-s" data-name="Entity · Status · Active">
                <span className="dot" style={{ color: 'var(--success)' }} />
                <span>Active</span>
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function ConfirmCard({ mode, pins }: { mode: CardMode; pins?: { isolation?: number; region?: number; primary?: number; peak?: number; feedback?: number } }) {
  const f = FINDINGS[1];
  const title = mode === 'applied' ? 'Paused 3 of 4 ad sets' : mode === 'pending' ? 'Approval requested to pause 4 ad sets' : 'Pause 4 ad sets in Catalyst_Medicare_US';
  return (
    <div className="x-fx" data-name="Finding 02">
      <FindingHead f={f} pinStake={pins?.isolation} />
      <div className="x-ct" data-name="Card · Title 02">{title}</div>
      {mode === 'pending' ? (
        <div className="x-cres" style={{ height: C_REQUEST }} data-name="Card · Request">
          <span className="x-note" style={{ height: 40 }}>
            Sent to <b>Priya Nair</b>, Team lead on Catalyst, at <span className="mono">10:44</span>. Nothing changes at Meta until she approves.
          </span>
          <div className="row" style={{ height: 28 }}>
            <span className="chip" data-name="Chip · Pending">
              <Clock size={12} strokeWidth={1.5} />
              <span>Pending approval</span>
            </span>
            <span className="grow" />
            <span className="t-meta">Notify me</span>
            <button className="switch" role="switch" aria-checked="true" aria-label="Notify me" data-name="Switch · Notify me" />
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-md" data-name="Button · Cancel request">Cancel request</button>
            <button className="btn btn-secondary btn-md" data-name="Button · Back to findings">Back to findings</button>
          </div>
        </div>
      ) : (
        <>
          <EntityRows mode={mode} pinN={pins?.region} />
          {mode === 'applied' ? (
            <div className="x-cres" style={{ height: C_RESULT }} data-name="Card · Result" {...pin(pins?.peak)}>
              <span className="x-lock" style={{ height: 32 }}>
                <TriangleAlert size={14} strokeWidth={1.5} color="var(--warning-ink)" />
                <span>
                  MED_Retarget_7d: Advantage campaign budget is on.{' '}
                  <a href="#ads-manager" className="x-link" data-name="Link · Ads Manager">Change it in Ads Manager ↗</a>
                </span>
              </span>
              <div className="x-undo" data-name="Card · Undo" {...pin(pins?.feedback)}>
                <span className="x-countdown">Saving ~$235/hr · undo 29:41</span>
                <span className="grow" />
                <button className="btn btn-secondary btn-sm" data-name="Button · Undo pause">
                  <History size={14} strokeWidth={1.5} />
                  <span>Undo</span>
                </button>
              </div>
              <div className="row" data-name="Card · Next">
                <span className="t-meta">Next</span>
                <button className="btn btn-secondary btn-sm" data-name="Chip · Next · Find similar losers in Mavericks">Find similar losers in Mavericks</button>
              </div>
            </div>
          ) : (
            <>
              <div className="x-cimp" data-name="Card · Impact">
                <span className="x-stake">Saves ~$274/hr · ~$6,576/day</span>
              </div>
              <div className="x-cterms" data-name="Card · Terms">
                <Clock size={14} strokeWidth={1.5} />
                <span>Applies to Meta now · undo for 30 min</span>
              </div>
              {mode === 'blocked' && (
                <div className="x-cterms" data-name="Card · Role">
                  <Lock size={14} strokeWidth={1.5} />
                  <span>Pausing needs a Team lead on Catalyst · you’re a Buyer</span>
                </div>
              )}
              <div className="x-cfoot" data-name="Card · Footer">
                <button className="btn btn-secondary btn-md" data-name="Button · Cancel pause">Cancel</button>
                {mode === 'blocked' ? (
                  <button className="btn btn-primary btn-md" data-name="Button · Request approval" {...pin(pins?.primary)}>Request approval from Team lead</button>
                ) : (
                  <button className="btn btn-primary btn-md" data-name="Button · Pause 4 ad sets" {...pin(pins?.primary)}>
                    <Pause size={16} strokeWidth={1.5} />
                    <span>Pause 4 ad sets</span>
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}
      <div className="x-div" style={{ marginTop: 8 }} data-name="Divider · 02" />
    </div>
  );
}
/** the card's border: a leaf rect over the finding's own layers, so growth never scales a named parent (Elena R1) */
function CardFrame({ mode }: { mode: CardMode }) {
  return <span className="x-cframe" style={{ top: F_FOLDED, height: cardH(mode) }} data-name="Card · Frame 02" tabIndex={-1} />;
}

function Toast({ text, textLayer, undo }: { text: string; textLayer: string; undo?: boolean }) {
  return (
    <div className="x-toast" style={{ left: 96, top: 840 }} data-name="Toast" role="status">
      <Check size={16} strokeWidth={1.5} color="#FFFFFF" />
      <span className="grow" data-name={textLayer}>{text}</span>
      {undo ? (
        <button className="btn btn-ghost btn-sm" data-name="Toast · Undo">Undo</button>
      ) : (
        <span style={{ width: 8 }} />
      )}
    </div>
  );
}

/* ======================================================================== */
/* the one page                                                             */
/* ======================================================================== */

interface ReportProps {
  shell: ShellProps;
  table: TableProps;
  panel?: PanelProps;
  overlay?: ReactNode;
  toast?: ReactNode;
  pins?: ReactNode;
}
function Report({ shell, table, panel, overlay, toast, pins }: ReportProps) {
  ensureCss();
  return (
    <div className="adx x-root" style={{ width: W, height: H }} data-name="Facebook report">
      <NavRail />
      <div className="x-main" data-name="Main">
        <Topbar {...shell} />
        <LevelTabs {...shell} />
        <Toolbar {...shell} />
        <div className="x-work" data-name="Workspace">
          <div className="x-left" data-name="Report area">
            <Table {...table} />
            {table.note && <span className="x-note-b" data-name="Table · Note">{table.note}</span>}
          </div>
          {panel ? <Panel {...panel} /> : <CoRail />}
        </div>
      </div>
      {overlay}
      {toast}
      {pins}
    </div>
  );
}
/** a pin over a region that has no element of its own (placed at its measured box) */
const PinBox = ({ n, x, y, w, h }: { n: number; x: number; y: number; w: number; h: number }) => (
  <span data-pin={n} style={{ position: 'absolute', left: x, top: y, width: w, height: h, pointerEvents: 'none' }} aria-hidden="true" />
);

/* --- shared state presets --- */
const SHELL: ShellProps = { view: 'Default view', starred: true, tab: 'buyers', chips: USER_CHIPS, filterCount: 2 };
const FOOT_29 = <span className="x-meta-mono">1–29 of 29</span>;
const TABLE_29: TableProps = { level: 'buyers', rows: BUYERS, totalLabel: 'Total · 29 buyers', footLeft: FOOT_29 };
const CONTEXT = 'Media buyers · Oct 26–Nov 01 · 2 filters';
const FILTERED_SHELL: ShellProps = { ...SHELL, modified: true, chips: [...USER_CHIPS, CHIP_PROFIT], filterCount: 3, tabCount: String(LOSERS.length) };
const SAVED_SHELL: ShellProps = { ...FILTERED_SHELL, view: 'Losing spend · buyers', modified: false };
const FILTERED_TABLE: TableProps = { level: 'buyers', rows: LOSERS, hug: true, totalLabel: `Total · ${LOSERS.length} buyers`, footLeft: <span className="x-meta-mono">1–7 of 7</span>, note: `${LOSERS.length} of 29 buyers are losing money and still spending · 22 at or above break-even are hidden by Profit < $0` };
const ROHAN_CITED = { 'Rohan Verma': ['profit', 'spend'] };
const SAHIL_CITED = { 'Sahil Kumar': ['profit', 'roi'] };

function FindingsBody({ hover02, pending, pins }: { hover02?: boolean; pending?: boolean; pins?: { dividers?: number; size?: number; status?: number } }) {
  return (
    <>
      <Finding f={FINDINGS[0]} pinStake={pins?.size} />
      <Finding
        f={FINDINGS[1]}
        hover={hover02}
        pinStake={pins?.dividers}
        line={pending ? <div className="x-fw is-mono" data-name="Finding 02 · Request">Approval requested · Priya Nair · 10:44</div> : undefined}
        actions={pending ? [{ label: 'View request', layer: 'Finding 02 · View request', icon: <Clock size={14} strokeWidth={1.5} /> }, FINDINGS[1].actions[1], FINDINGS[1].actions[2]] : undefined}
      />
      <Finding f={FINDINGS[2]} pinStake={pins?.status} />
      <MoreFindings />
    </>
  );
}
const FINDINGS_PANEL = (body: ReactNode, extra: Partial<PanelProps> = {}): PanelProps => ({ context: CONTEXT, summary: SUMMARY_DEFAULT, body, ...extra });

/* ======================================================================== */
/* screens                                                                  */
/* ======================================================================== */

function S01() {
  return (
    <Report
      shell={{ ...SHELL, pins: { firstLast: 3, readingPath: 4 } }}
      table={{ ...TABLE_29, hover: 'Gatik Bhatia', pins: { group: 2, peek: 5, signifier: 6, alignment: 1 } }}
      pins={<PinBox n={7} x={180} y={56} w={164} h={44} />}
    />
  );
}
function S02() {
  return <Report shell={SHELL} table={TABLE_29} panel={FINDINGS_PANEL(<FindingsBody pins={{ dividers: 2, size: 3, status: 5 }} />, { summaryPin: 4 })} pins={<PinBox n={1} x={80 + 1 + 36} y={213 + 36 * 0} w={56} h={36 * 6} />} />;
}
function S02Cite() {
  return (
    <Report
      shell={SHELL}
      table={{ ...TABLE_29, cited: ROHAN_CITED }}
      panel={FINDINGS_PANEL(<FindingsBody hover02 />)}
      pins={<PinBox n={1} x={80} y={213} w={960} h={36} />}
    />
  );
}
function S03() {
  return (
    <Report
      shell={SHELL}
      table={{ ...TABLE_29, cited: SAHIL_CITED }}
      panel={FINDINGS_PANEL(
        <>
          <WorkingThread pinSteps={1} />
          <Finding f={FINDINGS[1]} />
          <Finding f={FINDINGS[2]} />
          <ParkedBridge />
        </>,
      )}
    />
  );
}
function S04() {
  return (
    <Report
      shell={SHELL}
      table={{ ...TABLE_29, cited: SAHIL_CITED }}
      panel={FINDINGS_PANEL(
        <>
          <AnswerThread how pins={{ scale: 1, disclosure: 2, motion: 3 }} />
          <Finding f={FINDINGS[1]} />
        </>,
        { starters: FOLLOW_UPS, placeholder: 'Ask a follow-up about Sahil…' },
      )}
    />
  );
}
function S05() {
  return (
    <Report
      shell={{ ...SHELL, modified: true, tab: 'campaigns', tabCount: '40', filterCount: 4, chips: [{ label: 'Catalyst › Sahil Kumar', drill: true, layer: 'Chip · Drill path', pinN: 1 }, { label: 'vs Oct 19–25', layer: 'Chip · Filter · vs Oct 19–25' }] }}
      table={{ level: 'campaigns', rows: CAMPAIGNS, compare: true, cited: { Catalyst_Health_US: ['profit', 'spend', 'revenue', 'roi'] }, totalLabel: 'Total · 40 campaigns', footLeft: <span className="x-meta-mono">1–40 of 40 · vs Oct 19–25</span> }}
      panel={{
        context: 'Campaigns · Sahil Kumar · vs Oct 19–25',
        summary: SUMMARY_DEFAULT,
        placeholder: 'Ask about Sahil’s 40 campaigns…',
        starters: FOLLOW_UPS,
        body: (
          <>
            <AnswerThread how={false} drilled />
            <Finding f={FINDINGS[1]} />
          </>
        ),
      }}
    />
  );
}
function appliedSummary(undo: boolean) {
  return (
    <>
      <span className="x-sum-t" data-name="Summary · Text">Applied to table · 7 losing</span>
      <span className="grow" />
      {undo && (
        <button className="btn btn-ghost btn-sm" data-name="Button · Undo filter">
          <History size={14} strokeWidth={1.5} />
          <span>Undo</span>
        </button>
      )}
    </>
  );
}
function filteredPanel(undo: boolean): PanelProps {
  return { context: 'Media buyers · Oct 26–Nov 01 · 3 filters', summary: appliedSummary(undo), placeholder: 'Ask about these 7 buyers…', body: <FindingsBody /> };
}
function S06() {
  return <Report shell={FILTERED_SHELL} table={FILTERED_TABLE} panel={filteredPanel(true)} />;
}
const VIEWS_STARRED = ['Default view', 'Losing spend · buyers', 'Mid-day pause check'];
const VIEWS_ALL: [string, string][] = [
  ['Paused ad sets · today', 'Shared'],
  ['Clone candidates', 'Personal'],
  ['Catalyst · hourly', 'Locked'],
];
function ViewMenu({ mode, current }: { mode: 'save' | 'switch'; current: string }) {
  const starred = mode === 'save' ? VIEWS_STARRED.filter((v) => v !== 'Losing spend · buyers') : VIEWS_STARRED;
  return (
    <div className="menu x-menu" style={{ left: 64 + 28 + 141, top: 52 }} data-name="Menu · Views" role="dialog" aria-label="Views">
      <div className="input-group" data-name="Input · Search views">
        <Search size={16} strokeWidth={1.5} />
        <input placeholder="Search 30 views" aria-label="Search views" />
      </div>
      <div className="x-menu-l" style={{ marginTop: 4 }} data-name="Menu · Starred">
        <span>Starred</span>
      </div>
      {starred.map((v) => (
        <button key={v} className={`menu-item ${v === current ? 'is-active' : ''}`} data-name={`Menu · View · ${v}`}>
          <Star size={14} strokeWidth={1.5} fill="#9A5B00" color="#9A5B00" />
          <span className="x-mi-n">{v}</span>
          {v === current && <Check size={14} strokeWidth={1.5} color="var(--ink-2)" />}
        </button>
      ))}
      <div className="x-menu-l" data-name="Menu · All views">
        <span>All views</span>
        <span className="x-meta-mono">30</span>
      </div>
      {VIEWS_ALL.map(([v, k]) => (
        <button key={v} className="menu-item" data-name={`Menu · View · ${v}`}>
          <Bookmark size={14} strokeWidth={1.5} color="var(--muted)" />
          <span className="x-mi-n">{v}</span>
          <span className="chip">
            {k === 'Locked' && <Lock size={12} strokeWidth={1.5} />}
            <span>{k}</span>
          </span>
        </button>
      ))}
      <div className="menu-sep" />
      {mode === 'save' ? (
        <div className="x-save" data-name="Menu · Save as new">
          <span className="label">Save as new view</span>
          <div className="input-group" style={{ borderColor: 'var(--primary)', boxShadow: 'var(--ring)' }} data-name="Input · View name">
            <input defaultValue="Losing spend · buyers" aria-label="View name" />
            <span className="x-meta-mono" style={{ paddingRight: 12 }}>21 / 32</span>
          </div>
          <div className="row" data-name="Save · Options">
            <div className="seg seg-md" role="radiogroup" data-name="Segmented · Personal / Shared">
              <button role="radio" aria-checked="true">Personal</button>
              <button role="radio" aria-checked="false">Shared</button>
            </div>
            <span className="t-meta">Filters, columns and sort</span>
          </div>
          <div className="x-save-f" data-name="Save · Footer">
            <button className="btn btn-secondary btn-md" data-name="Button · Cancel save">Cancel</button>
            <button className="btn btn-primary btn-md" data-name="Button · Save view">Save view</button>
          </div>
        </div>
      ) : (
        <button className="menu-item" data-name="Button · Manage views">
          <Settings size={14} strokeWidth={1.5} color="var(--muted)" />
          <span className="x-mi-n">Manage views</span>
        </button>
      )}
    </div>
  );
}
function S07() {
  return <Report shell={FILTERED_SHELL} table={FILTERED_TABLE} panel={filteredPanel(true)} overlay={<ViewMenu mode="save" current="Default view" />} pins={<><PinBox n={1} x={233} y={52} w={360} h={24} /><PinBox n={2} x={233} y={600} w={360} h={40} /></>} />;
}
function S08() {
  return <Report shell={SAVED_SHELL} table={FILTERED_TABLE} panel={filteredPanel(false)} toast={<Toast text="View saved · Personal" textLayer="Toast · Text · View saved" />} />;
}
function S08Switch() {
  return <Report shell={SAVED_SHELL} table={FILTERED_TABLE} panel={filteredPanel(false)} overlay={<ViewMenu mode="switch" current="Losing spend · buyers" />} />;
}
function cardPanel(mode: CardMode, pins?: Parameters<typeof ConfirmCard>[0]['pins']): PanelProps {
  return FINDINGS_PANEL(
    <>
      <Finding f={FINDINGS[0]} />
      <ConfirmCard mode={mode} pins={pins} />
      <Finding f={FINDINGS[2]} />
      <CardFrame mode={mode} />
    </>,
  );
}
const PAUSED_CHIP = { 'Rohan Verma': { icon: <Pause size={12} strokeWidth={1.5} />, text: '3 paused' } };
const PENDING_CHIP = { 'Rohan Verma': { icon: <Clock size={12} strokeWidth={1.5} />, text: 'Pending' } };
function S09() {
  return <Report shell={SHELL} table={{ ...TABLE_29, cited: ROHAN_CITED }} panel={cardPanel('confirm', { isolation: 1, region: 2, primary: 3 })} />;
}
function S10() {
  return (
    <Report
      shell={SHELL}
      table={{ ...TABLE_29, rowChip: PAUSED_CHIP }}
      panel={cardPanel('applied', { peak: 1, feedback: 2 })}
      toast={<Toast text="Paused 3 of 4 ad sets" textLayer="Toast · Text · Paused 3 of 4" undo />}
    />
  );
}
function S11() {
  return (
    <Report
      shell={SHELL}
      table={TABLE_29}
      panel={FINDINGS_PANEL(
        <>
          <Finding f={FINDINGS[0]} />
          <Finding f={FINDINGS[1]} line={<div className="x-fw is-mono" data-name="Finding 02 · History">Paused 10:44 · undone 10:46 · still {MINUS}$274/hr</div>} />
          <Finding f={FINDINGS[2]} />
          <MoreFindings />
        </>,
      )}
      toast={<Toast text="Resumed 3 ad sets" textLayer="Toast · Text · Resumed 3" />}
    />
  );
}
function S12() {
  return <Report shell={SHELL} table={{ ...TABLE_29, cited: ROHAN_CITED }} panel={cardPanel('blocked')} />;
}
function S13() {
  return <Report shell={SHELL} table={{ ...TABLE_29, rowChip: PENDING_CHIP }} panel={cardPanel('pending')} />;
}
function S13Back() {
  return <Report shell={SHELL} table={{ ...TABLE_29, rowChip: PENDING_CHIP }} panel={FINDINGS_PANEL(<FindingsBody pending />)} />;
}
function S14() {
  return (
    <Report
      shell={{ ...SHELL, fresh: 'checking' }}
      table={{ ...TABLE_29, loading: true, footLeft: <span className="x-meta-mono">Loading 29 buyers…</span> }}
      panel={{
        context: CONTEXT,
        summary: (
          <>
            <span className="x-sum-t" data-name="Summary · Text">Checking…</span>
            <span className="grow" />
            <button className="btn btn-ghost btn-sm" data-name="Button · Stop reading">Stop</button>
          </>
        ),
        body: (
          <div className="x-sec" style={{ paddingTop: 16 }} data-name="Co-pilot · Reading">
            <button className="x-steps" data-name="Steps · Reading" title="Reading… (click stands in for done)">
              {[
                ['done', 'Read 29 buyers'],
                ['run', 'Reading 64 ad accounts'],
                ['todo', 'Compare with Oct 19–25'],
                ['todo', 'Rank losing spend and data issues'],
              ].map(([s, t], i) => (
                <span key={t} className={`x-step ${s === 'done' ? 'is-done' : ''}`} data-name={`Step · ${i + 1}`}>
                  <span className="x-sn">{String(i + 1).padStart(2, '0')}</span>
                  {s === 'done' ? <Check size={14} strokeWidth={1.5} color="var(--success-ink)" /> : s === 'run' ? <span className="spinner" /> : <Circle size={14} strokeWidth={1.5} color="var(--muted)" />}
                  <span>{t}</span>
                </span>
              ))}
            </button>
            <span className="t-meta">Findings appear when the read is done; nothing is guessed meanwhile.</span>
          </div>
        ),
      }}
    />
  );
}
function S15() {
  return (
    <Report
      shell={{ ...SHELL, fresh: 'error' }}
      table={TABLE_29}
      panel={{
        context: CONTEXT,
        summary: <span className="x-sum-t x-check" data-name="Summary · Text">Findings use data from 10:12</span>,
        body: (
          <>
            <div className="x-sec" style={{ paddingBottom: 16 }} data-name="Co-pilot · Failure">
              <span className="x-step is-fail">
                <X size={14} strokeWidth={1.5} />
                <span>Read Meta spend · token expired on 2 ad accounts</span>
              </span>
              <div className="row">
                <button className="btn btn-secondary btn-sm" data-name="Co-pilot · Retry">
                  <RefreshCw size={14} strokeWidth={1.5} />
                  <span>Retry</span>
                </button>
                <button className="btn btn-ghost btn-sm x-link" role="link" data-name="Link · Reconnect">
                  <span>Reconnect accounts</span>
                  <ExternalLink size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
            <div className="x-div" data-name="Divider · Failure" />
            <Finding f={FINDINGS[0]} />
            <Finding f={FINDINGS[1]} />
          </>
        ),
      }}
    />
  );
}
function S16() {
  return (
    <Report
      shell={{ ...SAVED_SHELL, tabCount: '0' }}
      table={{
        ...FILTERED_TABLE,
        rows: [],
        empty: true,
        note: '0 of 29 buyers match · 22 at or above break-even and 7 with no spend since 10:00 are hidden by these filters',
        footLeft: (
          <>
            <span className="x-meta-mono">14 buyers with $0 spend hidden</span>
            <button className="btn btn-link" style={{ color: 'var(--primary-ink)' }} data-name="Button · Show $0 spend">Show</button>
          </>
        ),
      }}
      panel={{
        context: 'Media buyers · Oct 26–Nov 01 · 3 filters',
        summary: <span className="x-sum-t" data-name="Summary · Text">0 findings in this view</span>,
        placeholder: 'Ask about this view…',
        body: (
          <div className="x-calm" data-name="Co-pilot · Empty">
            <span className="t-strong">Nothing losing money in this view</span>
            <span className="x-meta-mono">Checked 10:42</span>
            <span className="x-p">2 findings sit outside these filters: Sahil Kumar’s ROI drop and a tracker gap on Aditya Rawat.</span>
            <button className="btn btn-secondary btn-sm" data-name="Co-pilot · Clear filters">Clear filters</button>
          </div>
        ),
      }}
      pins={<><PinBox n={1} x={80} y={212} w={960} h={160} /><PinBox n={2} x={1056} y={245} w={384} h={176} /></>}
    />
  );
}

/* ======================================================================== */
/* before (today's product)                                                 */
/* ======================================================================== */
const before = (n: number) => () => (
  <div style={{ width: W, height: H, background: '#FFFFFF', overflow: 'hidden' }}>
    <img src={`/studio/adunbox-reporting/before-${n}.png`} alt={`Today's report (before-${n})`} style={{ width: W, height: 'auto', display: 'block' }} />
  </div>
);

/* ======================================================================== */
/* the design                                                               */
/* ======================================================================== */

const PAGE = 'report';
const screens: DesignScreen[] = [
  {
    id: 'report',
    name: '01 Report · Co-pilot closed',
    short: 'Report',
    page: PAGE,
    C: S01,
    before: before(2),
    changes: {
      added: ['A docked Co-pilot rail with the number of findings waiting (3); opening it costs width, never rows.', 'Finding ordinals (01–03) in a marker column: the same chip the Co-pilot uses.', 'Freshness and timezone always visible next to Refresh.'],
      changed: [
        'Two rows of truncated saved-view chips → one view switcher in the topbar with the full name.',
        'Three stacked toolbars (~260px) → level tabs + one toolbar (96px); Search and the date never truncate.',
        'Names are ink, not 29 blue links; blue only means "you can click this".',
        'US number grouping ($196,843.39), −$2,045.29, % on every rate, tabular mono figures, right-aligned.',
        'Profit pinned next to the name and the default sort (worst first); P&L / Tracker / Traffic source column groups.',
        'An impossible EPC / CR is amber with an icon ("Check"), never red.',
        '16 rows + a peek visible, all 29 on one page of 50 (was 16–17 of a 20-row page).',
      ],
      kept: ['Every level tab, search, filters, date range, columns, ⋯ (Compare, Show $0 spend), Refresh, Spend alert, bell, theme, account, row select, geo and history row actions, sortable columns, total row, pagination with page size.'],
    },
    pins: [
      { n: 1, tech: 'alignment', what: 'Numbers right-aligned in tabular mono, text left; one container edge (x80) from search to table, one content line (x92) from title text to checkbox.', why: 'A buyer reads a column top to bottom: decimals line up, so −$6,922.28 and $13,418.55 compare at a glance.', against: 'An icon before a figure would break the right edge; glyphs sit after the figure, warnings before it in a fixed slot.' },
      { n: 2, tech: 'chunking', what: 'Column groups P&L · Tracker · Traffic source over 13 metrics.', why: 'Thirteen metrics become three named sets, and the decision set (P&L) comes first.', against: 'A metric that fits two groups (Spend w/ tax) lives in one; Columns lets a buyer move it.' },
      { n: 3, tech: 'first-last', what: 'Level tabs keep the drill order: Teams first, Ads last, counts in mono.', why: 'Leads start at Teams and drill right; the order is the hierarchy.', against: 'A new level in the middle would move muscle memory; it goes where it sits in the hierarchy.' },
      { n: 4, tech: 'reading-path', what: 'Topbar: report name → view (identity) left; account tools right.', why: 'The eye reads what am I looking at, then the level, then the rows, landing on the worst loss in row 1.', against: 'A long view name crowds the topbar; past 24 characters it truncates in the switcher only.' },
      { n: 5, tech: 'peek', what: 'Row 17 shows 20px at the bottom and Impr. peeks under a 24px fade at the right.', why: 'More rows and columns are inferred without scrollbars shouting.', against: 'A peek can read as clipping; the fade and the sticky total make the continuation clear.' },
      { n: 6, tech: 'signifier', what: 'Hover a row: the name underlines with a drill chevron, and Explain · Geo · History (28px ghost) appear, on every row.', why: 'Today globe and history show on some rows only; here every row has the same actions, shown on hover, so the name column keeps its rhythm.', against: 'Hover is invisible on touch; focus shows them too and the row menu holds them.' },
      { n: 7, tech: 'loud-accent', what: 'Blue appears only on what you can click: the active tab, the Filters count, page 1, focus and selection.', why: 'All colour on the screen is gain, loss or interaction (pallet-ross: the content is the colour).', against: 'A second accent for "AI" would break it; the Co-pilot has no hue of its own.' },
    ],
  },
  {
    id: 'findings',
    name: '02 Co-pilot · Findings',
    short: 'Findings',
    page: PAGE,
    C: S02,
    pins: [
      { n: 1, tech: 'similarity', what: 'Findings 01–03 wear the same chips as the table’s marker column (01 Sahil, 02 Rohan, 03 Aditya).', why: 'A finding and its rows read as one thing without a line drawn between them.', against: 'Ordinals renumber when findings re-rank; the chip follows the finding until the next check.' },
      { n: 2, tech: 'dividers', what: 'Findings are separated by hairlines, not boxed.', why: 'A ranked list stays calm and dense; only the confirm card gets a box.', against: 'With 8 findings the list scrolls under the sticky summary; Show N more keeps the first view decisive.' },
      { n: 3, tech: 'size-hierarchy', what: '$ at stake mono 16 → title 14/600 → why 13: three levels only.', why: 'The money is read first, then what, then why (less-but-louder).', against: 'A long title clamps to one line with a tooltip, so the $ figure never moves.' },
      { n: 4, tech: 'smart-default', what: 'The panel opens on ranked findings for this level, date and filters, with one ghost action: Filter table.', why: 'No greeting and no empty "Ask me anything": its first words are about the 29 rows on screen.', against: 'A wrong ranking rule would mislead; the rule shows in How I got this and in the chip it adds.' },
      { n: 5, tech: 'status-colour', what: 'Losing = danger chip + ▼ + word; Check = amber chip + triangle + word; the $ in the matching ink.', why: 'A tracker gap (EPC $7,350) must never read as a loss, and colour is never the only signal.', against: 'Amber beside red can blur for some users; the words Losing and Check carry it.' },
    ],
  },
  {
    id: 'findings-cite',
    name: '02h Findings · citation ring (hover)',
    short: 'Cite',
    page: PAGE,
    C: S02Cite,
    pins: [{ n: 1, tech: 'motion-signal', what: 'Hovering finding 02 rings Rohan Verma’s Profit and Spend cells and tints his row; nothing moves.', why: 'Every claim points at the cells it came from; the table stays the source of truth.', against: 'A ring on a scrolled-off column is invisible; production scrolls it into view first.' }],
  },
  {
    id: 'working',
    name: '03 Co-pilot · Working',
    short: 'Working',
    page: PAGE,
    C: S03,
    pins: [{ n: 1, tech: 'step-indicator', what: 'A numbered step list: ✓ read, ✓ compared, ◌ splitting, ○ check tracking; Stop below.', why: 'The buyer sees what the answer will rest on and how far it is (first-next-then; Linear agent guidelines).', against: 'A slow step needs a time hint; after 10s the running step shows elapsed seconds.' }],
  },
  {
    id: 'answer',
    name: '04 Co-pilot · Answer + how I got this',
    short: 'Answer',
    page: PAGE,
    C: S04,
    pins: [
      { n: 1, tech: 'scale-contrast', what: 'The anatomy of a move: −13.54 pts in mono 20 (the only 20px figure), then +9.91% → −3.63% split into CPC, CR and EPC with leader-lined labels.', why: 'The size of the move is read before its parts, and each part is named like an ingredient (T1’s exploded view).', against: 'Drivers that don’t add up would mislead; the segments sum to the headline and the formula is shown.' },
      { n: 2, tech: 'progressive-disclosure', what: 'How I got this is open on the first answer: period, rows read, formula.', why: 'Grounded like Stripe Sigma’s View SQL; it folds to one row afterwards (05).', against: 'If nobody opens it, trust rests on citations alone; the cited cells ring in the table either way.' },
      { n: 3, tech: 'motion-signal', what: 'Catalyst_Health_US is a citation: it rings in the table and Show in table drills to it.', why: 'The eye goes to exactly what the Co-pilot is talking about.', against: 'A citation to a hidden column needs the scroll-into-view production behaviour.' },
    ],
  },
  {
    id: 'drill',
    name: '05 Drill to driver · Compare on',
    short: 'Drill',
    page: PAGE,
    C: S05,
    pins: [{ n: 1, tech: 'proximity', what: 'The drill path is a chip in the filter-chip slot (↰ Catalyst › Sahil Kumar ✕), beside vs Oct 19–25.', why: 'A drill scope is a filter, so it sits with filters; Search and Filters never shift when you drill.', against: 'Deep drills make a long chip; past 2 levels the middle collapses to "…".' }],
  },
  { id: 'filtered', name: '06 Table filtered by Co-pilot', short: 'Filtered', page: PAGE, C: S06, pins: [] },
  {
    id: 'save-view',
    name: '07 Save as view',
    short: 'Save view',
    page: PAGE,
    C: S07,
    pins: [
      { n: 1, tech: 'elevation', what: 'Only the view menu floats (shadow-pop); the docked Co-pilot stays flush with a hairline.', why: 'Temporary surfaces float and places don’t, so nothing reads as covering the table for good.', against: 'The menu covers part of the page; Esc, Cancel and an outside click close it.' },
      { n: 2, tech: 'familiar-convention', what: 'One switcher, Starred then All views, a Modified chip, Save as new with Personal / Shared.', why: 'Views behave like Airtable and Linear views, which buyers already know.', against: 'With 30 views the list scrolls inside (max 360) under an always-on search.' },
    ],
  },
  { id: 'saved', name: '08 View saved', short: 'Saved', page: PAGE, C: S08, pins: [] },
  { id: 'switch-view', name: '08b Back to Default view', short: 'Switch', page: PAGE, C: S08Switch, pins: [] },
  {
    id: 'confirm',
    name: '09 Confirm · Pause 4 ad sets',
    short: 'Confirm',
    page: PAGE,
    C: S09,
    pins: [
      { n: 1, tech: 'isolation', what: 'Finding 02 grows in place into the one bordered card in the panel; its ordinal, $ and title don’t move.', why: 'The money decision is the only boxed thing in view (one-thing).', against: 'A tall card pushes finding 03 down; it peeks below so the list isn’t lost.' },
      { n: 2, tech: 'common-region', what: 'The 4 ad sets by name and Meta id with their status; Rohan’s row rings in the table.', why: 'What changes at Meta is visibly tied to what it acts on (Shopify Sidekick confirm-before-write).', against: 'Over 5 entities the list collapses to "+N more ad sets"; the impact still totals all.' },
      { n: 3, tech: 'one-primary', what: 'Cancel · Pause 4 ad sets: one filled button, verb + count.', why: 'Findings carry no primary, so nothing pushes a spend change until this card.', against: 'A filled button could invite haste; the undo terms sit right above it.' },
    ],
  },
  {
    id: 'applied',
    name: '10 Applied · Verified · Undo',
    short: 'Applied',
    page: PAGE,
    C: S10,
    pins: [
      { n: 1, tech: 'peak-end', what: 'Per ad set: ✓ 3 paused, ✕ 1 with the reason and where to fix it; then a next step.', why: 'The flow ends on what is true at Meta and what to do next, never a dead end (Datadog Verify).', against: 'A partial failure can read as success; the title says 3 of 4 and the failed row says why.' },
      { n: 2, tech: 'instant-feedback', what: 'Saving ~$235/hr · undo 29:41 with Undo; the row chip and the toast appear at once.', why: 'The effect shows in the panel, the table and the toast immediately.', against: 'A countdown can pressure; it stays a quiet mono line, and after expiry Resume becomes a new confirmed action.' },
    ],
  },
  { id: 'undone', name: '11 Undone', short: 'Undone', page: PAGE, C: S11, pins: [] },
  { id: 'blocked', name: '12 Confirm · View-only role', short: 'Blocked', page: PAGE, C: S12, pins: [] },
  { id: 'pending', name: '13 Approval requested', short: 'Pending', page: PAGE, C: S13, pins: [] },
  { id: 'findings-pending', name: '13b Findings · approval pending', short: 'Pending · findings', page: PAGE, C: S13Back, pins: [] },
  { id: 'loading', name: '14 Loading', short: 'Loading', page: PAGE, C: S14, pins: [] },
  { id: 'error', name: '15 Sync error', short: 'Error', page: PAGE, C: S15, pins: [] },
  {
    id: 'empty',
    name: '16 Empty · nothing losing',
    short: 'Empty',
    page: PAGE,
    C: S16,
    pins: [
      { n: 1, tech: 'empty-guidance', what: 'Table: "No buyers are losing money right now" + Clear filters, and "14 buyers with $0 spend hidden · Show".', why: 'It says what is true and gives the next step, with the filters still visible as chips above.', against: 'An empty state that hides why reads as a bug.' },
      { n: 2, tech: 'empty-guidance', what: 'Co-pilot: "Nothing losing money in this view", when it checked, and the 2 findings outside the filters.', why: 'The Co-pilot never goes blank: it points at where the money question still has an answer.', against: 'If the outside findings are stale they must say so; they carry the same freshness as the table.' },
    ],
  },
];

/* ---- continuity exceptions (Noor accepts each) ---- */

/** findings below an expanded one are pushed down (an accordion); the expanding finding's own head never moves */
function findingKeys(f: FindingData): string[] {
  const head = `‹Finding ${f.n} · Head < Finding ${f.n}›`;
  const keys = [f.n, TYPE_CHIP[f.type].word, f.stake, f.title].map((t) => `${t} ${head}`);
  keys.push(`${f.why} ‹Finding ${f.n} · Why < Finding ${f.n}›`);
  for (const a of f.actions) keys.push(`${a.label} ‹${a.layer} < Finding ${f.n} · Actions›`);
  keys.push(`Show 2 more findings ‹Button · Show more findings < Findings · More›`);
  return keys;
}
const allowShift: NonNullable<FinalDesign['allowShift']> = [
  ...FINDINGS.flatMap(findingKeys).map((text) => ({
    text,
    why: 'Pushed down by the finding above it growing in place (working, answer, confirm card) or by the sync-failure step on 15: an accordion. The expanding finding’s own head and everything outside the panel body stay put.',
  })),
  ...['Show in table ‹Button · Show in table < Answer 01 · Actions›', 'Save as view ‹Button · Save as view < Answer 01 · Actions›', 'Close ‹Button · Close answer < Answer 01 · Actions›'].map((text) => ({
    text,
    why: 'How I got this is open on the first answer (04) and folded to one row once the table shows the drill (05), so the answer’s actions sit 72px higher. 04 ↔ 05 is a dissolve; the head and bridge don’t move.',
  })),
  ...['Mid-day pause check ‹Menu · View · Mid-day pause check < Menu · Views›', 'All views ‹Menu · All views < Menu · Views›', '30 ‹Menu · All views < Menu · Views›', 'Paused ad sets · today ‹Menu · View · Paused ad sets · today < Menu · Views›', 'Shared ‹Menu · View · Paused ad sets · today < Menu · Views›', 'Clone candidates ‹Menu · View · Clone candidates < Menu · Views›', 'Personal ‹Menu · View · Clone candidates < Menu · Views›', 'Catalyst · hourly ‹Menu · View · Catalyst · hourly < Menu · Views›', 'Locked ‹Menu · View · Catalyst · hourly < Menu · Views›'].map((text) => ({
    text,
    why: 'The view menu before (07) and after (08b) "Losing spend · buyers" is saved: the new starred view takes one 32px row, so the rows below it move down. Both are separate openings of the menu, never animated into each other.',
  })),
  {
    text: 'Cancel ‹Button · Cancel pause < Card · Footer›',
    why: 'The view-only card (12) adds the role line and a wider primary ("Request approval from Team lead"), so its right-aligned Cancel sits lower and further left than on 09. 09 and 12 are different users’ cards, never linked.',
  },
  {
    text: '01 ‹Marker · 01 < Cell · Marker›',
    why: 'Drill (05) re-scopes the table from buyers to Sahil’s campaigns: finding 01’s marker moves from Sahil’s row to Catalyst_Health_US, row 1 of the new level. Reached by dissolve, never animated.',
  },
  ...['50 ‹Select · Page size < Table · Footer›', '/ page ‹Select · Page size < Table · Footer›', '1 ‹Footer · Page < Table · Footer›'].map((text) => ({
    text,
    why: 'Arjun’s allowShift 1: the table hugs its rows below 16 (7 filtered, 0 empty), so the footer’s y follows the row count. Nothing above the table moves.',
  })),
];

export const ADUNBOX_REPORTING_DESIGN: FinalDesign = {
  kit: '',
  frame: { w: W, h: H },
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'Money being lost and data in doubt stand out from everything else and never look alike: loss is danger-ink with − and ▼, a tracking problem is amber "Check", and blue only ever means "you can click this".' },
    { op: 'group', text: 'A finding and the rows it is about read as one thing (same ordinal, same chip, citation ring), and the controls above govern the table and the Co-pilot together.' },
    { op: 'sequence', text: 'Finding → why → confirm → verified → undo, in that order, one decision at a time, with an ending that always offers the next step.' },
    { op: 'infer', text: 'Without being told, a buyer can see what the Co-pilot read, how fresh it is, what will change at Meta, and how to take it back.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'status-colour', why: 'Loss, gain and a data issue each carry colour + sign/icon + word; an impossible EPC is amber "Check", never red, so a tracking break is not read as a loss (1 in 12 men can’t rely on red/green).', example: 'badge' },
    { op: 'differentiate', technique: 'loud-accent', why: '--primary does one job (interaction): active tab, focus, links, the one filled button per region, selection and the citation ring. Row names are ink, not 29 blue links as today.', example: 'one-thing' },
    { op: 'differentiate', technique: 'scale-contrast', why: 'The anatomy headline delta is the only 20px figure on the page, used once per answer, so the size of the move is read before its parts.', example: 'less-but-louder' },
    { op: 'differentiate', technique: 'motion-signal', why: 'The citation ring fades in on the cited cells and the applied row chip crossfades, so the eye goes to exactly what the Co-pilot is talking about or just changed; never looped.', example: 'loading' },
    { op: 'differentiate', technique: 'isolation', why: 'The confirm card is the one bordered region in the panel, with space around it and the other findings pushed away, so the money decision is the only thing in view.', example: 'one-thing' },
    { op: 'differentiate', technique: 'elevation', why: 'Only temporary surfaces float (view menu, date, filters, columns, toast); the docked Co-pilot is flush with a hairline, so nothing reads as covering the table.', example: 'popover' },
    { op: 'group', technique: 'alignment', why: 'Numbers right in mono, text left; one x80 container edge and one x92 content line from title to checkbox; the panel header rule meets the table header rule at y212.', example: 'action-in-context' },
    { op: 'group', technique: 'similarity', why: 'Finding 02’s ordinal chip is the same chip in the table’s marker column; Co-pilot filters are ordinary filter chips; one chip style per meaning everywhere.', example: 'place-for-everything' },
    { op: 'group', technique: 'common-region', why: 'The selection bar owns the footer slot and the confirm card is the one boxed region, so an action is visibly tied to what it acts on.', example: 'action-in-context' },
    { op: 'group', technique: 'dividers', why: 'Findings are separated by hairlines, not cards, so a dense ranked list stays calm and scannable.', example: 'divider' },
    { op: 'group', technique: 'proximity', why: 'Freshness, timezone and Refresh sit together; the drill path sits with the filters it behaves like; the toolbar sits directly above both table and Co-pilot because it governs both.', example: 'list-row' },
    { op: 'group', technique: 'chunking', why: 'The P&L / Tracker / Traffic source column groups break 13 metrics into three named sets, and the confirm card breaks an action into entities, change, impact and undo.', example: 'table' },
    { op: 'sequence', technique: 'size-hierarchy', why: 'Inside every finding: $ at stake (mono 16) → title (14/600) → why (13), three levels only, so the money is read first.', example: 'less-but-louder' },
    { op: 'sequence', technique: 'progressive-disclosure', why: '"How I got this" opens on the first answer and folds to one row afterwards; more findings, filters and entities sit behind "Show N more", so the first screen stays decisive.', example: 'ai-reasoning' },
    { op: 'sequence', technique: 'one-primary', why: 'One filled button per region: Show in table (answer), Pause 4 ad sets (confirm), Save view (menu). Findings themselves carry no primary, so nothing pushes spend changes.', example: 'action-in-context' },
    { op: 'sequence', technique: 'peak-end', why: 'Applied ends in per-entity verified results, a live Undo and a next step; failure, undo, empty and pending each end with a next action, never a dead end.', example: 'toast' },
    { op: 'sequence', technique: 'reading-path', why: 'Down the left: view → level → search/filters → names; across the top-right: date → Co-pilot; findings are ranked top-down by $ at stake, so the 10am scan ends on the worst loss.', example: 'order-interruption' },
    { op: 'sequence', technique: 'step-indicator', why: 'The working state is a numbered step list (read, compare, split, check tracking) with failures kept, so the buyer sees progress and what the answer rests on.', example: 'first-next-then' },
    { op: 'sequence', technique: 'first-last', why: 'Level tabs keep Teams first and Ads last (the drill order); the most-used Media buyers sits second; in the topbar the view (first) and the account (last) are the anchors.', example: 'tabs' },
    { op: 'infer', technique: 'instant-feedback', why: 'Confirm turns into "Applying…" in place within 100ms, then per-entity Verified; Apply as filter shows the chips and the row count at once.', example: 'ai-tool-call' },
    { op: 'infer', technique: 'signifier', why: 'Names show a chevron and underline on hover (drill), row actions are labelled 28px ghost icons on every row, drivers on the bridge are underlined citations; nothing clickable has to be guessed.', example: 'dropdown' },
    { op: 'infer', technique: 'empty-guidance', why: '"Nothing losing money in this view · checked 10:42" and "No buyers are losing money right now · Clear filters · 14 with $0 spend hidden · Show" say what is true and give the next step.', example: 'empty-state' },
    { op: 'infer', technique: 'smart-default', why: 'The Co-pilot opens on findings for the current level, date and filters; the save-view name is prefilled; Profit is pinned by default and ranking uses the losing-spend rule, all visible and changeable.', example: 'ai-suggestions' },
    { op: 'infer', technique: 'familiar-convention', why: 'Views behave like Airtable/Linear views (one switcher, Modified, Save / Save as new); confirm-before-write follows Shopify Sidekick; date presets and compare follow the Stripe/Vercel picker.', example: 'date-picker' },
    { op: 'infer', technique: 'peek', why: 'Row 17 and the next column show 20–48px under a fade, and the next finding peeks under an open answer, so more rows, columns and findings are inferred without scrollbars shouting.', example: 'table' },
  ],
  screens,
  allowShift,
  handover: {
    served: [
      'Differentiate: all colour is gain (success-ink + ▲ + "+"), loss (danger-ink + ▼ + "−"), data issue (amber + triangle + "Check") or interaction (one blue). The Co-pilot has no hue, gradient or sparkle.',
      'Group: one ordinal chip per finding in the table’s marker column and the panel; citations ring the exact cells; the toolbar governs table and Co-pilot together; the panel’s header rule meets the table’s header rule.',
      'Sequence: finding → explain (steps → anatomy bridge → drill) and finding → confirm card → verified per ad set → undo, each ending on a next step; the role-blocked branch ends on a pending request that stays visible.',
      'Infer: freshness and timezone always visible; How I got this under every answer; the confirm card names entities, Meta ids, the $ impact and the undo terms before anything is sent.',
      'Growth: one Report shell, one Table (columns = COLS entries, groups as a property, pinned key metric as a property, 7 / 29 / 40 rows and empty and loading as props), one Finding (folded, working, answer, card states), one view menu (3 or 30 views).',
    ],
    open: [
      'Brand contrast: white text on the locked primary #0984E3 is 3.9:1, below the brief’s 4.5:1 for 12–13px button labels (waived, owner to decide: keep the brand blue or fill primaries with --primary-hover #0773C7, 4.9:1). Active tab and links already use --primary-ink.',
      'Adunbox v1.1 has no dark-mode tokens; the theme toggle stays and the design is light only (Noor’s flag).',
      'Owner questions from Arjun: who approves a blocked action and for how long; how long Undo lasts (30 min assumed); whether the Co-pilot opens on load.',
      'Prototype limits (Elena P1/P2): no after-delay trigger, so working → answer is a click on the steps; the panel opens by dissolve because the Player scales containers.',
    ],
  },
  components: [
    { component: 'data-table', verdict: 'adapt', reason: 'Report table: pinned select · marker · name · key metric (a view property), grouped scrolling columns from COLS (a new column is one entry, a new group a property), 36px rows (48 with Compare), sticky total, footer slot shared with the selection bar. Grows: 7 rows hug, 29 fit one page, 40 scroll, 300 paginate at 50; loading skeleton matches column widths; empty block with Clear filters.' },
    { component: 'tabs', verdict: 'reuse', reason: 'Level tabs (.tabs/.tab 44) with mono count pills of a fixed width per level, so a filtered count never moves the next tab; past ~x1100 the rest go under "More".' },
    { component: 'chip', verdict: 'reuse', reason: 'Filter chips (the drill path is one; Co-pilot chips carry a radar icon and a tooltip), type chips (Losing / Check / Scale), the ordinal marker chip, row-state chips (Paused, Pending approval). Chip slot shows 3, then "+N more".' },
    { component: 'ai-insight-card', verdict: 'new', reason: 'Finding: Head (ordinal, type chip, $ at stake, title) → Why → Actions → Divider, as flat siblings so it grows by siblings (working steps, answer, card). Actions wrap to ⋯ after 3; titles clamp to 1 line; 0 findings = the calm empty state; 8 findings scroll with Show N more.' },
    { component: 'ai-reasoning', verdict: 'new', reason: 'Explain thread: question echo, numbered steps (failures kept), answer text ≤ 2 lines, the anatomy bridge (any number of drivers: segment widths from their share, labels alternate left/right of the midpoint), a citation line, How I got this (open on first answer, folded after).' },
    { component: 'confirm-dialog', verdict: 'adapt', reason: 'Inline confirm card (finding 02 grown in place): title, entity rows by name and Meta id with status, $ impact, undo terms, role note, footer with one primary. New action types (budget, alert, rule) reuse it with before → after as a property; >5 entities collapse to "+N more".' },
    { component: 'dropdown', verdict: 'adapt', reason: 'View menu: search, Starred, All views with Personal / Shared / Locked chips and a count, Save as new with name and Personal / Shared. The same component with 3 or 30 views (list scrolls at 360).' },
    { component: 'toast', verdict: 'reuse', reason: 'Toast (#1E2A3B, fixed 360) with an optional Undo; message text is a slot.' },
    { component: 'skeleton', verdict: 'reuse', reason: 'Loading rows and totals match the column widths, so the data replaces them without a shift.' },
    { component: 'ai-composer', verdict: 'reuse', reason: 'Composer (36) + up to 3 starters (28) that scroll sideways, scoped to the level; after an answer the starters become follow-ups.' },
  ],
  prototype: {
    start: 'report',
    flowName: 'Co-pilot at 10am: find, explain, act, save (flows a–d)',
    flows: [
      { start: 'blocked', name: 'View-only buyer: request approval (flow c, role-blocked)' },
      { start: 'loading', name: 'State: first load (Co-pilot reading)' },
      { start: 'error', name: 'State: Meta sync failed' },
      { start: 'empty', name: 'State: nothing losing in a saved view' },
    ],
    links: [
      // ---------- (a) open the Co-pilot → losing-spend findings for this level ----------
      { from: { screen: 'report', layer: 'Rail · Co-pilot' }, action: 'navigate', to: 'findings', animation: { type: 'dissolve', ms: 250, easing: 'ease-out' }, why: 'Fades: the 40px rail out; the panel in over the right-hand columns, which go under it; the table’s right edge moves from x1384 to x1040 under the fade. Still: topbar, tabs, toolbar, column header, rows 1–16, total and footer y, identical pixels that never dim. Dissolve, not smart: our Player resizes by scale(), which would stretch every cell 36% while the table narrows.' },
      { from: { screen: 'findings', layer: 'Button · Collapse Co-pilot' }, action: 'navigate', to: 'report', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Reverse of opening, a step faster: the panel fades and the columns it covered come back; the rail and its "3" fade in. Nothing above the table moves.' },
      { from: { screen: 'findings', layer: 'Co-pilot · Panel' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'report', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Escape closes the panel exactly like the collapse button, so the keyboard has the same way out.' },
      { from: { screen: 'findings', layer: 'Finding 02 · Head' }, trigger: 'hover', action: 'navigate', to: 'findings-cite', animation: { type: 'smart', ms: 150, easing: 'ease-out' }, why: 'The citation ring: hovering the finding’s $ figure and title fades a 1px --primary ring onto Rohan Verma’s Profit and Spend cells, and his row fill blends to --primary-50. Nothing moves. 150 is Noor’s hover speed; leaving reverts at once.' },
      { from: { screen: 'findings-cite', layer: 'Finding 02 · Head' }, action: 'navigate', to: 'confirm', animation: { type: 'smart', ms: 250, easing: 'ease-out' }, why: 'Clicking a finding opens its review, the same card as "Pause 4 ad sets" (review, not commit: Cancel is there). The head holds; the card body fades in below; finding 03 is pushed down; the ring stays on Rohan’s row.' },

      // ---------- (b) ask / explain why a row moved → drill to the driver ----------
      { from: { screen: 'findings', layer: 'Finding 01 · Explain' }, action: 'navigate', to: 'working', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'Moves: findings 02 and 03 slide down to make room (translate only). Holds: finding 01’s head (ordinal, chip, $ figure, title) at y244, to the pixel. Fades: 01’s why and actions out; the question echo and the step list in. In the table, Sahil’s row blends to --primary-50 and his ring fades in.' },
      { from: { screen: 'findings', layer: "Chip · Starter · Why did Sahil's ROI drop" }, action: 'navigate', to: 'working', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'The starter asks the same question as Explain, so it lands in the same thread with the same motion. The starter row holds; the chip itself does not travel.' },
      { from: { screen: 'working', layer: 'Steps · Explain 01' }, action: 'navigate', to: 'answer', animation: { type: 'smart', ms: 400, easing: 'ease-out' }, why: 'The signature settle. The bridge bars (parked on 03 as 1px shapes at the before bar’s end) come apart to their places, while the leaders, the mono labels and the answer text fade in. The step list fades out; the question echo holds; findings 02–03 move down to the peek. 400 is the top of the scale and Noor’s "finish within 400". A click stands in for "done" until there is a delay trigger (P1).' },
      { from: { screen: 'working', layer: 'Button · Stop' }, action: 'navigate', to: 'findings', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'Stop puts finding 01 back as it was: the steps and echo fade, the why and actions fade back, findings 02–03 rise, and Sahil’s ring fades out. Same 200 as going in.' },
      { from: { screen: 'answer', layer: 'Driver · Catalyst_Health_US' }, action: 'navigate', to: 'drill', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'A drill changes the table’s entities (29 buyers → 40 campaigns) and its row height (36 → 48), so nothing should travel: the new table, with Catalyst_Health_US ringed, fades in over the old one. The topbar, tabs bar, toolbar and Co-pilot frame are identical, so they stay solid; only the active tab, the chips and the rows change.' },
      { from: { screen: 'answer', layer: 'Button · Show in table' }, action: 'navigate', to: 'drill', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Same destination and the same motion as clicking the driver: Show in table is the answer’s one primary.' },
      { from: { screen: 'drill', layer: 'Chip · Drill path' }, action: 'navigate', to: 'answer', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'The ✕ on the drill chip goes back to Media buyers with the answer kept. Faster than going in (150), because going back should feel immediate.' },
      { from: { screen: 'answer', layer: 'Button · Close answer' }, action: 'navigate', to: 'findings', animation: { type: 'smart', ms: 250, easing: 'ease-out' }, why: 'Finding 01 folds back in place: the answer, bridge and How I got this fade out; findings 02–03 rise from the peek to y392/540; the head never moves. Sahil’s ring fades out.' },
      { from: { screen: 'answer', layer: 'Co-pilot · Panel' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'findings', animation: { type: 'smart', ms: 250, easing: 'ease-out' }, why: 'Escape closes the answer, not the panel: one level at a time, the same fold as Close.' },

      // ---------- (c) propose → review impact → confirm → result + Undo ----------
      { from: { screen: 'findings', layer: 'Finding 02 · Pause 4 ad sets' }, action: 'navigate', to: 'confirm', animation: { type: 'smart', ms: 250, easing: 'ease-out' }, why: 'Growth in place (Noor T2): finding 02’s head holds at y392; its why and actions fade; the card frame, entities, impact and footer fade in below; finding 03 is pushed down out of view. In the table, Rohan’s row blends to --primary-50 and is ringed. The card is the one new bordered region, so the eye goes to it.' },
      { from: { screen: 'confirm', layer: 'Button · Cancel pause' }, action: 'navigate', to: 'findings', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'Cancel folds the card back into the finding: the card fades out, the why and actions fade back, finding 03 rises. Nothing was sent to Meta.' },
      { from: { screen: 'confirm', layer: 'Card · Frame 02' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'findings', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'Escape is Cancel on the confirm card, never Confirm.' },
      { from: { screen: 'confirm', layer: 'Button · Pause 4 ad sets' }, action: 'navigate', to: 'applied', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'The card becomes its result in the same place. The 4 entity rows hold (same names and ids); only each row’s status word swaps (Active → Paused becomes ✓ Paused, ✕ Failed). The footer fades; Undo · 29:41 and the next step fade in; the frame eases to its new height. In the table, Rohan’s name chip "3 ad sets paused" fades in, and the toast fades in. Short (200), because Applying should feel instant.' },
      { from: { screen: 'applied', layer: 'Button · Undo pause' }, action: 'navigate', to: 'undone', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'Undo folds the result back into finding 02, with its history line added (fades in); the name chip fades out; the toast message swaps to "Resumed 3 ad sets" inside the same fixed-width toast.' },
      { from: { screen: 'applied', layer: 'Toast · Undo' }, action: 'navigate', to: 'undone', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'The toast’s Undo is the same action as the card’s, with the same motion.' },
      { from: { screen: 'undone', layer: 'Finding 02 · Pause 4 ad sets' }, action: 'navigate', to: 'confirm', animation: { type: 'smart', ms: 250, easing: 'ease-out' }, why: 'Pause is offered again and grows the same card in place; the history line fades out under it.' },
      { from: { screen: 'blocked', layer: 'Button · Request approval' }, action: 'navigate', to: 'pending', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'The card collapses to one request line in place (frame eases shorter, entities fade); Rohan’s name chip "Pending approval" fades in.' },
      { from: { screen: 'blocked', layer: 'Button · Cancel pause' }, action: 'navigate', to: 'findings', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'The same Cancel as on confirm: the card folds back into finding 02.' },
      { from: { screen: 'blocked', layer: 'Card · Frame 02' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'findings', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'Escape is Cancel here too.' },
      { from: { screen: 'pending', layer: 'Button · Cancel request' }, action: 'navigate', to: 'blocked', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'Withdrawing the request reopens the blocked card in place; the Pending chip fades out of the row.' },
      // I2 resolved (coordinator): Back to findings keeps the Pending chip — a findings state for the waiting buyer
      { from: { screen: 'pending', layer: 'Button · Back to findings' }, action: 'navigate', to: 'findings-pending', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'I2 resolved: the card folds back into finding 02, whose line now reads "Approval requested · Priya Nair · 10:44", and Rohan’s Pending approval chip stays in the row (the table is identical, so smart only folds the card). The request is still live, so nothing about it may vanish.' },
      { from: { screen: 'findings-pending', layer: 'Finding 02 · View request' }, action: 'navigate', to: 'pending', animation: { type: 'smart', ms: 200, easing: 'ease-out' }, why: 'View request grows the same card back in place, showing the request line; the head never moves.' },

      // ---------- (d) apply a finding as a filter → save as a view ----------
      { from: { screen: 'findings', layer: 'Button · Filter table to losing spend' }, action: 'navigate', to: 'filtered', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'A filter is a query: 29 rows become 7, the table hugs, two chips and Modified appear, and the tab count reads 7. The rows don’t slide; the new result fades in over the old in 150, as Linear and Airtable views swap. Smart would scale the table-wrap as it hugs and squash every row.' },
      { from: { screen: 'filtered', layer: 'Button · Undo filter' }, action: 'navigate', to: 'findings', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'The exact reverse, at the same speed: undoing a filter is as cheap as applying it.' },
      { from: { screen: 'filtered', layer: 'Chip · Modified' }, action: 'navigate', to: 'save-view', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'The view menu fades in under the switcher in place, as Figma’s own popovers appear (no drop, no scale). The page under it is identical and stays solid.' },
      { from: { screen: 'filtered', layer: 'Button · View switcher' }, action: 'navigate', to: 'save-view', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'The switcher opens the same menu at "Save as new", with the same motion as the Modified chip.' },
      { from: { screen: 'save-view', layer: 'Button · Save view' }, action: 'navigate', to: 'saved', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'The menu fades away, the switcher’s name crossfades to "Losing spend · buyers", Modified fades out and the toast fades in. Dissolve, because the switcher hugs its name and smart would scale it.' },
      { from: { screen: 'save-view', layer: 'Button · Cancel save' }, action: 'navigate', to: 'filtered', animation: { type: 'dissolve', ms: 100, easing: 'ease-out' }, why: 'Closing a menu is the quickest motion in the set (100): it should feel instant without a cut.' },
      { from: { screen: 'save-view', layer: 'Menu · Views' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'filtered', animation: { type: 'dissolve', ms: 100, easing: 'ease-out' }, why: 'Escape closes the menu and only the menu, like Cancel.' },
      // I1 resolved with Elena's option (a): the continuous path returns to Default view before (c)
      { from: { screen: 'saved', layer: 'Button · View switcher' }, action: 'navigate', to: 'switch-view', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'I1 (a): to act on Rohan’s finding in one sitting the buyer goes back to Default view first. The switcher opens the same view menu (list mode, no save form), fading in place like on 06.' },
      { from: { screen: 'switch-view', layer: 'Menu · View · Default view' }, action: 'navigate', to: 'findings', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Picking Default view swaps the query back (7 → 29 rows, Profit < $0 chip off): a dissolve, so no row flies. The Co-pilot stays open on its findings; from there Pause 4 ad sets continues into (c).' },
      { from: { screen: 'switch-view', layer: 'Menu · Views' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'saved', animation: { type: 'dissolve', ms: 100, easing: 'ease-out' }, why: 'Escape closes the menu and stays in the saved view.' },

      // ---------- states (playable flows, each with a way out) ----------
      { from: { screen: 'loading', layer: 'Steps · Reading' }, action: 'navigate', to: 'findings', animation: { type: 'dissolve', ms: 250, easing: 'ease-out' }, why: 'Skeleton → data: the real rows and the first findings fade in over the skeleton, which matches the column widths, so nothing shifts. A click stands in for "done" (P1: delay 1,500).' },
      { from: { screen: 'loading', layer: 'Button · Stop reading' }, action: 'navigate', to: 'report', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Stopping the read closes the Co-pilot to its rail; the panel fades as on Collapse.' },
      { from: { screen: 'error', layer: 'Button · Retry sync' }, action: 'navigate', to: 'loading', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Retry starts a read, so it goes to the reading state (Arjun had → report; a retry that skips straight to fresh data would be a lie). The warning freshness line crossfades to "Checking…".' },
      { from: { screen: 'error', layer: 'Co-pilot · Retry' }, action: 'navigate', to: 'loading', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'The Co-pilot’s Retry on its failed step is the same retry as the freshness line’s.' },
      { from: { screen: 'empty', layer: 'Button · Clear filters' }, action: 'navigate', to: 'findings', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Clearing the filters brings back the 29 buyers and the findings. It goes to 02 (Arjun had → report) because clearing filters must not close the Co-pilot the buyer has open.' },
      { from: { screen: 'empty', layer: 'Co-pilot · Clear filters' }, action: 'navigate', to: 'findings', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: '"2 findings outside this filter → Clear filters" in the panel goes to the same place with the same motion.' },
    ],
    static: [
      // chrome
      { layer: 'Button · Spend Alert', why: 'Existing capability, unchanged; shown on the components sheet.' },
      { layer: 'Button · Notifications', why: 'App chrome; outside this feature.' },
      { layer: 'Button · Theme', why: 'App chrome; light only is delivered (Noor’s v1.1 gap).' },
      { layer: 'Button · Account', why: 'App chrome; outside this feature.' },
      { layer: 'Button · View switcher', why: 'Wired on 06 and 08; on other screens it opens the same menu, which 07 and 08b show.' },
      { layer: 'Chip · Modified', why: 'Wired on 06; on 05 drill it opens the same Save menu that (d) proves.' },
      ...['Dashboard', 'Reporting', 'Campaigns', 'Rule engine', 'Ad accounts', 'Teams', 'Landers', 'Settings'].map((n) => ({ layer: `Nav · ${n}`, why: 'App navigation; outside this feature.' })),
      // level tabs and freshness
      { layer: 'Tab · Teams', why: 'Level switch: an existing capability with no change in flow.' },
      { layer: 'Tab · Media buyers', why: 'The active level on most screens; elsewhere a level switch with no change in flow.' },
      { layer: 'Tab · Category', why: 'Level switch, as above.' },
      { layer: 'Tab · Ad accounts', why: 'Level switch, as above.' },
      { layer: 'Tab · Campaigns', why: 'Active on 05 (drill scope); elsewhere a level switch.' },
      { layer: 'Tab · Ad sets', why: 'Level switch, as above.' },
      { layer: 'Tab · Ads', why: 'Level switch, as above.' },
      { layer: 'Button · Refresh', why: 'Refresh is proven by the error → Retry → loading path.' },
      // toolbar
      { layer: 'Input · Search', why: 'Existing capability, unchanged.' },
      { layer: 'Button · Filters', why: 'The Filters popover is unchanged capability, shown on the components sheet.' },
      { layer: 'Chip · Filter · Spend > $0', why: 'Removing a filter chip is ordinary filtering; Undo filter proves the Co-pilot’s chips come off.' },
      { layer: 'Chip · Filter · Team ≠ Internal', why: 'As above.' },
      { layer: 'Chip · Filter · Profit < $0', why: 'As above.' },
      { layer: 'Chip · Filter · vs Oct 19–25', why: 'Removing Compare on 05 is the date popover’s job; the drill chip is the wired way back.' },
      { layer: 'Chip · More filters', why: 'Opens the Filters popover (components sheet).' },
      { layer: 'Chip · Benchmarks', why: 'Opens the benchmarks list; existing capability.' },
      { layer: 'Button · Date range', why: 'The date and Compare popover is unchanged capability (components sheet).' },
      { layer: 'Button · Columns', why: 'The Columns popover is unchanged capability (components sheet).' },
      { layer: 'Button · More', why: 'Show $0 spend and Export; existing capability.' },
      // table
      { layer: 'Checkbox · Select all', why: 'Selection bar is a footer-slot variant on the components sheet.' },
      ...['Name', 'Profit', ...COLS.map((c) => c.label)].map((l) => ({ layer: `Header · ${l}`, why: 'Sorting is an existing capability.' })),
      { layer: 'Name · Drill', why: 'Row drill by name is proven by the driver → drill path (b).' },
      { layer: 'Row action · Explain', why: 'Asks the same question as Finding 01 · Explain, which (b) proves.' },
      { layer: 'Row action · Geo', why: 'Existing capability (the old globe icon), unchanged.' },
      { layer: 'Row action · History', why: 'Opens the row timeline in the panel, which reuses the answer component.' },
      { layer: 'Select · Page size', why: 'Pagination is existing capability.' },
      { layer: 'Button · Previous page', why: 'Pagination, as above.' },
      { layer: 'Button · Next page', why: 'Pagination, as above.' },
      // Co-pilot panel
      { layer: 'Button · Collapse Co-pilot', why: 'Wired on 02; from later states the rail state after an action isn’t drawn (01 is the 10am state), so collapsing there would appear to undo the result.' },
      { layer: 'Finding 01 · Explain', why: 'Wired on 02; on other states it starts the same explain thread (b).' },
      { layer: 'Finding 01 · Show rows', why: 'Selects the finding’s rows; the citation ring (02h) and drill prove grounding.' },
      { layer: 'Finding 02 · Explain', why: 'Same explain thread as finding 01; one explain path is enough.' },
      { layer: 'Finding 02 · Show rows', why: 'As Finding 01 · Show rows.' },
      { layer: 'Finding 02 · Pause 4 ad sets', why: 'Wired on 02 and 11; on 06 and 08 (the saved 7-row view) it opens the same card as 09, after the view returns to Default (I1).' },
      { layer: 'Finding 03 · Explain', why: 'Same explain thread; one explain path is enough.' },
      { layer: 'Finding 03 · Show rows', why: 'As Finding 01 · Show rows.' },
      { layer: 'Button · Show more findings', why: 'Reveals findings 04–05 in the same list (growth case).' },
      { layer: 'Button · Filter table to losing spend', why: 'Wired on 02; repeated in the summary strip on other states.' },
      { layer: 'Button · Undo filter', why: 'Wired on 06; on 07 the view menu is open over the page, and Esc or Cancel returns to 06 where it is wired.' },
      { layer: "Chip · Starter · Why did Sahil's ROI drop", why: 'Wired on 02; on other states it asks the same question.' },
      { layer: "Chip · Starter · Who's over CPC benchmark", why: 'Opens a new question; the explain path (b) proves the question path.' },
      { layer: 'Chip · Starter · Compare with last week', why: 'As above; Compare itself is shown on 05.' },
      { layer: 'Input · Ask', why: 'The composer is shown empty; typed questions land in the same working → answer thread.' },
      { layer: 'Button · Send', why: 'Needs typed text; the result is the same working → answer thread.' },
      { layer: 'Toggle · How I got this', why: 'Open on 04 and folded on 05: both states are drawn; toggling is in-screen.' },
      { layer: 'Driver · CPC', why: 'CPC is a scrolled-off column with the panel open; its ring is a production behaviour (scroll into view), not prototyped.' },
      { layer: 'Driver · CR', why: 'As Driver · CPC.' },
      { layer: 'Driver · EPC', why: 'As Driver · CPC (Jules: the third ingredient of the move is EPC; Catalyst_Health_US is the separate "where" citation below the bridge).' },
      { layer: 'Driver · Catalyst_Health_US', why: 'Wired on 04; on 05 the driver is already the ringed row.' },
      { layer: 'Button · Show in table', why: 'Wired on 04; on 05 the table already shows it.' },
      { layer: 'Button · Close answer', why: 'Wired on 04; on 05 the drill chip is the way back.' },
      { layer: 'Button · Save as view', why: 'Same save path as (d), which proves it.' },
      { layer: 'Chip · Follow-up 1', why: 'Opens a new question; (b) proves the question path.' },
      { layer: 'Chip · Follow-up 2', why: 'As above.' },
      { layer: 'Chip · Next · Find similar losers in Mavericks', why: 'Opens a new question; the explain path (b) proves the question path.' },
      { layer: 'Link · Ads Manager', why: 'Opens Meta Ads Manager in a new tab; outside the prototype.' },
      { layer: 'Link · Reconnect', why: 'Opens Meta’s reconnect flow; outside the prototype.' },
      { layer: 'Button · Show $0 spend', why: 'Toggles hidden $0 rows, an existing capability.' },
      { layer: 'Switch · Notify me', why: 'A preference on the pending request; nothing to navigate to.' },
      // view menu (07, 08b)
      { layer: 'Input · Search views', why: 'Search in the view menu; the same component with 3 or 30 views (components sheet).' },
      { layer: 'Input · View name', why: 'Prefilled "Losing spend · buyers"; Save view is the wired action.' },
      { layer: 'Segmented · Personal / Shared', why: 'Personal is preselected; sharing is a property of the same save.' },
      { layer: 'Menu · View · Default view', why: 'Wired on 08b; on 07 switching views would discard the unsaved filter, which this flow is saving.' },
      ...['Losing spend · buyers', 'Mid-day pause check', 'Paused ad sets · today', 'Clone candidates', 'Catalyst · hourly'].map((v) => ({ layer: `Menu · View · ${v}`, why: 'Switching to another saved view is an existing capability (one menu); Default view is the wired example.' })),
      { layer: 'Button · Manage views', why: 'Existing capability; outside this flow.' },
    ],
    offFlow: [
      { screen: 'findings-cite', why: 'The hover state of 02 (citation ring on Rohan Verma’s cells). It is reached by hovering Finding 02 · Head and is left by moving off it (instant revert) or by clicking the head (→ confirm). Its other controls can’t be reached without leaving the hover, so they aren’t steps.' },
    ],
    by: 'elena',
  },
  waivers: [
    { check: 'craft', match: 'words on screen', why: 'A data report: the table carries 16 rows × 9 figures by design (brief acceptance 7: ≥15 rows visible). The Co-pilot’s own copy stays ≤ 60 words per state.' },
    { check: 'craft', match: 'share of words at ≤12px', why: 'Column headers, tab counts, chips and the Compare Δ lines are 12px meta on the Adunbox v1.1 scale; every value a buyer acts on is 13px or larger.' },
    { check: 'craft', match: 'largest text', why: 'Adunbox v1.1 caps type at 20px (t-page) and Noor reserves 20px for the one anatomy headline; an ops table gets its hierarchy from weight, mono and colour, not a 24px heading.' },
    { check: 'craft', match: 'low-contrast text: 1 (target 0 (WCAG AA)) — Show in table', why: 'White on the locked brand primary #0984E3 is 3.9:1. Brand constraint from the Adunbox team; flagged to the owner in handover.open (alternative: --primary-hover fill at 4.9:1).' },
    { check: 'craft', match: 'Pause 4 ad sets (3.9)', why: 'As above: the locked brand primary under a 13px label (3.9:1); flagged to the owner.' },
    { check: 'craft', match: 'Request approval from Team lea', why: 'As above: the locked brand primary (3.9:1); flagged to the owner.' },
    { check: 'craft', match: 'Save view (3.9)', why: 'As above: the locked brand primary (3.9:1); flagged to the owner.' },
    { check: 'grid', match: ': gap 6px', why: 'Adunbox v1.1 locked stylesheet: icon ↔ text inside .btn and .label is 6, "the only exception" in §2. The stylesheet is used verbatim.' },
    { check: 'grid', match: ': padding 6px', why: 'Adunbox v1.1 locked stylesheet: the tab count pill (.tab .count) is padded 0 6px.' },
    { check: 'grid', match: ': padding 10px', why: 'Adunbox v1.1 locked stylesheet: .btn-sm is padded 0 10px (§9: "10 only inside .btn-sm").' },
    { check: 'grid', match: ': padding 3px', why: 'Adunbox v1.1 locked stylesheet: .seg is padded 3px (§9: "3 only inside .seg").' },
    { check: 'component', match: 'Cell · ', why: 'Table cells are 35px inside a 36px row (1px divider) and 47px inside the 48px Compare row (05), Noor’s one sanctioned row-height change; type is the same.' },
  ],
};
