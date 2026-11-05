/**
 * Adunbox Reporting · Facebook report with a Co-pilot · Direction B (designer B).
 *
 * "The ledger and the margin note." The table is the page and stays almost silent: one figure per cell, ink on
 * white, colour spent on a single column (Profit, only when it is negative). The Co-pilot is a margin column that
 * says one sentence at a time: first what needs you, then why, then the one change and its cost, then the result
 * with Undo. Rows the Co-pilot talks about carry the same 6px dot in the table and in the panel; nothing else links.
 *
 * Built from Adunbox UI v1.1 (verbatim, scoped under .adx-b) plus a small x- EXTENSION from its tokens only.
 * Flex + gap throughout so every screen pastes as auto layout. Figures are illustrative, shaped like before-1..7.
 */
import type { ReactNode } from 'react';
import {
  Bell, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Columns3, Ellipsis, Filter, LayoutDashboard, Megaphone, Moon,
  PanelRightClose, RefreshCw, Search, SendHorizontal, Settings, Star, BarChart3, Layers, Zap, FileText, Users, ArrowUp, TrendingDown,
} from 'lucide-react';
import type { FinalDesign, DesignScreen } from './types';

/* ======================================================================== */
/* Adunbox UI v1.1 — verbatim                                               */
/* ======================================================================== */
const V11 = `:root{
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

/* text */
.t-page{font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.015em}
.t-title{font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em}
.t-strong{font-size:14px;line-height:20px;font-weight:600}
.t-body{font-size:13px;line-height:20px}
.t-meta{font-size:12px;line-height:16px;color:var(--muted)}
.t-lead{font-size:14px;line-height:20px;color:var(--muted)}
.t-faint{color:var(--faint)}.t-muted{color:var(--muted)}
.overline{font-size:11px;line-height:16px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--faint)}
.truncate{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}

/* layout helpers */
.row{display:flex;align-items:center;gap:var(--s2)}
.row-3{display:flex;align-items:center;gap:var(--s3)}
.row-4{display:flex;align-items:center;gap:var(--s4)}
.stack{display:flex;flex-direction:column;gap:var(--s4)}
.stack-6{display:flex;flex-direction:column;gap:var(--s6)}
.grow{flex:1;min-width:0}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:var(--s4);align-items:start}
.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--s4);align-items:start}
.divider{height:1px;background:var(--line);border:0}

/* app shell */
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

/* page tabs / wizard steps */
.tabs{display:flex;align-items:center;gap:var(--s1);padding:0 var(--s6);background:var(--surface);border-bottom:1px solid var(--line);flex:none}
.tab{height:44px;display:inline-flex;align-items:center;gap:var(--s2);padding:0 var(--s3);font-size:14px;font-weight:500;color:var(--muted);border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .15s}
.tab:hover{color:var(--ink)}
.tab.is-active{color:var(--primary);border-bottom-color:var(--primary)}
.tab .count{font-family:var(--mono);font-size:12px;line-height:16px;padding:0 6px;border-radius:var(--r-full);background:var(--sunken);border:1px solid var(--line);color:var(--muted)}
.step-num{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:600;background:var(--sunken);border:1px solid var(--line-2);color:var(--muted)}
.tab.is-active .step-num{background:var(--primary);border-color:var(--primary);color:#fff}
.tab.is-done .step-num{background:var(--success-50);border-color:transparent;color:var(--success)}

/* buttons — default size is 36 */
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

/* form controls — always 36 */
.field{display:flex;flex-direction:column;gap:var(--s2);min-width:0}
.label{display:flex;align-items:center;gap:6px;font-size:13px;line-height:20px;font-weight:500;color:var(--ink-2);white-space:nowrap}
.label .req{color:var(--danger)}
.label .opt{color:var(--faint);font-weight:400}
.label .aside{margin-left:auto;font-size:12px;font-weight:400;color:var(--faint)}
.help{font-size:12px;line-height:16px;color:var(--muted);margin-top:-2px}
.error-text{font-size:12px;line-height:16px;color:var(--danger-ink);margin-top:-2px}
.input,.select,.textarea{width:100%;height:var(--h-lg);padding:0 var(--s3);border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--surface);font-size:13px;outline:none;transition:border-color .15s,box-shadow .15s}
.input::placeholder,.textarea::placeholder{color:var(--faint)}
.input:hover,.select:hover,.textarea:hover{border-color:var(--line-hover)}
.input:focus,.select:focus,.textarea:focus,.input-group:focus-within{border-color:var(--primary);box-shadow:var(--ring)}
.input[readonly]{background:var(--sunken);color:var(--muted)}
.textarea{height:auto;min-height:72px;padding:var(--s2) var(--s3);line-height:20px;resize:vertical}
.select{appearance:none;padding-right:var(--s8);background:var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%2364748B' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4.5 6.5 8 10l3.5-3.5'/%3E%3C/svg%3E") no-repeat right 8px center}
.is-invalid .input,.is-invalid .select,.is-invalid .textarea,.is-invalid .input-group{border-color:var(--danger)}
.input-group{display:flex;align-items:center;height:var(--h-lg);border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--surface);transition:border-color .15s,box-shadow .15s}
.input-group:hover{border-color:var(--line-hover)}
.input-group input{flex:1;min-width:0;height:100%;border:0;outline:none;background:none;padding:0 var(--s3);font-size:13px}
.input-group .affix{padding:0 var(--s3);color:var(--faint);font-size:12px;white-space:nowrap}
.input-group .affix+input{padding-left:0}
.input-group > svg{margin-left:var(--s3);color:var(--faint)}
.input-group > svg + input{padding-left:var(--s2)}

/* choice controls */
.switch{position:relative;width:34px;height:20px;border-radius:var(--r-full);background:#CBD3DE;transition:background .18s;flex:none}
.switch::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(15,27,45,.2);transition:transform .18s}
.switch[aria-checked=true]{background:var(--primary)}
.switch[aria-checked=true]::after{transform:translateX(14px)}
.check{width:16px;height:16px;border-radius:4px;border:1.5px solid #B8C2CF;background:var(--surface);display:grid;place-items:center;flex:none;transition:background .15s,border-color .15s}
.check svg{opacity:0}
[aria-checked=true] > .check,.check[aria-checked=true]{background:var(--primary);border-color:var(--primary)}
[aria-checked=true] > .check svg,.check[aria-checked=true] svg{opacity:1}
.radio{width:16px;height:16px;border-radius:50%;border:1.5px solid #B8C2CF;background:var(--surface);flex:none;transition:border .15s}
[aria-checked=true] > .radio{border:5px solid var(--primary)}
.option-row{display:flex;align-items:center;gap:var(--s3);width:100%;text-align:left;padding:var(--s3) var(--s4);cursor:pointer}
.option-row + .option-row{border-top:1px solid var(--line)}
.option-row:hover{background:var(--sunken)}
.option-row[aria-checked=true]{background:var(--primary-50)}
.choice-card{display:flex;gap:var(--s3);align-items:flex-start;text-align:left;padding:var(--s3);border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--surface);transition:border-color .15s,background .15s}
.choice-card:hover{border-color:var(--line-hover)}
.choice-card[aria-checked=true]{border-color:var(--primary);background:var(--primary-50)}
.seg{display:inline-flex;height:var(--h-lg);padding:3px;gap:2px;background:var(--sunken);border:1px solid var(--line);border-radius:var(--r-md);align-self:flex-start}
.seg.seg-md{height:var(--h-md)}
.seg button{padding:0 var(--s3);border-radius:5px;font-size:13px;font-weight:500;color:var(--muted);display:inline-flex;align-items:center;gap:6px;transition:color .15s,background .15s}
.seg button:hover{color:var(--ink)}
.seg button[aria-checked=true]{background:var(--surface);color:var(--ink);box-shadow:0 0 0 1px var(--line),0 1px 2px rgba(15,27,45,.06)}
.stepper{display:inline-flex;align-items:center;height:var(--h-lg);border:1px solid var(--line-2);border-radius:var(--r-md);background:var(--surface)}
.stepper .stepper-label{padding:0 var(--s2) 0 var(--s3);color:var(--muted);white-space:nowrap}
.stepper button{width:28px;height:100%;display:grid;place-items:center;color:var(--muted)}
.stepper button:hover{color:var(--ink);background:var(--sunken)}
.stepper .stepper-value{min-width:24px;text-align:center;font-family:var(--mono);font-weight:500}

/* chips, badges, status */
.chip{display:inline-flex;align-items:center;gap:var(--s1);height:var(--h-xs);padding:0 var(--s2);border-radius:var(--r-sm);font-size:12px;line-height:1;font-weight:500;white-space:nowrap;background:var(--sunken);border:1px solid var(--line);color:var(--ink-2)}
.chip-primary{background:var(--primary-50);border-color:transparent;color:var(--primary-ink)}
.chip-success{background:var(--success-50);border-color:transparent;color:var(--success-ink)}
.chip-warning{background:var(--warning-50);border-color:transparent;color:var(--warning-ink)}
.chip-danger{background:var(--danger-50);border-color:transparent;color:var(--danger-ink)}
.chip button{width:14px;height:14px;border-radius:3px;display:grid;place-items:center;opacity:.7}
.chip button:hover{opacity:1}
.dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.score{height:24px;min-width:32px;padding:0 var(--s2);border-radius:var(--r-full);display:inline-grid;place-items:center;font-family:var(--mono);font-size:12px;font-weight:500;color:#fff;background:var(--success)}

/* surfaces */
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg)}
.card.is-hoverable{transition:border-color .15s,box-shadow .15s;cursor:pointer}
.card.is-hoverable:hover{border-color:var(--line-hover);box-shadow:var(--shadow-hover)}
.card.is-selected{border-color:var(--primary);box-shadow:0 0 0 1px var(--primary)}
.card-header{display:flex;align-items:center;gap:var(--s3);padding:var(--s4) var(--s5);border-bottom:1px solid var(--line)}
.card-body{padding:var(--s5);display:flex;flex-direction:column;gap:var(--s4)}
.card-footer{display:flex;align-items:center;gap:var(--s2);padding:var(--s3) var(--s5);border-top:1px solid var(--line)}
.section{padding:var(--s6) 0;display:flex;flex-direction:column;gap:var(--s4)}
.section + .section{border-top:1px solid var(--line)}
.section-header{display:flex;align-items:center;gap:var(--s3)}
.section-header .t-meta{margin-top:2px}
.panel-muted{background:var(--sunken);border:1px solid var(--line);border-radius:var(--r-md);padding:var(--s3) var(--s4)}

/* toolbar */
.toolbar{display:flex;align-items:center;gap:var(--s2);margin-bottom:var(--s4)}
.toolbar .input-group{max-width:480px;flex:1}
.toolbar-meta{display:flex;align-items:center;gap:var(--s3);margin-bottom:var(--s3);font-size:12px;color:var(--muted)}

/* table */
.table-wrap{border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden;background:var(--surface)}
.table{width:100%;border-collapse:collapse}
.table th{height:36px;padding:0 var(--s4);text-align:left;font-size:12px;font-weight:500;color:var(--muted);background:var(--sunken);border-bottom:1px solid var(--line);white-space:nowrap}
.table td{height:48px;padding:0 var(--s4);border-bottom:1px solid var(--line);vertical-align:middle}
.table tr:last-child td{border-bottom:0}
.table tbody tr:hover td{background:var(--sunken)}
.table .num{text-align:right;font-family:var(--mono)}

/* menus */
.menu{position:absolute;z-index:30;min-width:200px;background:var(--surface);border:1px solid var(--line-2);border-radius:var(--r-md);box-shadow:var(--shadow-pop);padding:var(--s1)}
.menu-item{display:flex;align-items:center;gap:var(--s2);width:100%;height:var(--h-md);padding:0 var(--s3);border-radius:var(--r-sm);text-align:left}
.menu-item:hover,.menu-item.is-active{background:var(--sunken)}
.menu-sep{height:1px;background:var(--line);margin:var(--s1) 0}

/* overlays */
.scrim{position:fixed;inset:0;background:rgba(15,27,45,.32);z-index:40;opacity:0;pointer-events:none;transition:opacity .2s}
.scrim.is-open{opacity:1;pointer-events:auto}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(720px,100vw);background:var(--surface);z-index:41;display:flex;flex-direction:column;box-shadow:var(--shadow-drawer);transform:translateX(100%);transition:transform .25s var(--ease)}
.drawer.is-wide{width:min(1080px,100vw)}
.drawer.is-open{transform:none}
.drawer-header{display:flex;align-items:center;gap:var(--s3);padding:var(--s4) var(--s6);border-bottom:1px solid var(--line)}
.drawer-body{flex:1;overflow:auto;padding:0 var(--s6)}
.drawer-footer{display:flex;align-items:center;gap:var(--s2);padding:var(--s3) var(--s6);border-top:1px solid var(--line)}
.drawer-footer .summary{flex:1;font-size:12px;color:var(--muted)}
.modal{position:fixed;left:50%;top:50%;transform:translate(-50%,-48%);width:min(520px,calc(100vw - 32px));background:var(--surface);border-radius:var(--r-lg);box-shadow:var(--shadow-modal);z-index:51;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}
.modal.is-open{opacity:1;pointer-events:auto;transform:translate(-50%,-50%)}
.modal-body{padding:var(--s6)}
.modal-footer{display:flex;justify-content:flex-end;gap:var(--s2);padding:var(--s3) var(--s6);border-top:1px solid var(--line)}

/* sticky action bar */
.action-bar{flex:none;display:flex;align-items:center;gap:var(--s2);padding:var(--s3) var(--s8);background:var(--surface);border-top:1px solid var(--line)}
.action-bar .summary{flex:1;display:flex;align-items:center;gap:var(--s3);font-size:13px;color:var(--muted)}
.action-bar .summary b{color:var(--ink);font-weight:500}

/* stats */
.stats{display:inline-flex;border:1px solid var(--line);border-radius:var(--r-md);background:var(--surface);overflow:hidden}
.stat{padding:var(--s2) var(--s4);text-align:right}
.stat + .stat{border-left:1px solid var(--line)}
.stat-value{display:block;font-family:var(--mono);font-size:14px;line-height:20px;font-weight:500}
.stat-label{font-size:12px;line-height:16px;color:var(--muted)}

/* feedback */
.empty{padding:var(--s8) var(--s6);text-align:center;color:var(--muted)}
.empty .t-strong{color:var(--ink);margin-bottom:var(--s1)}
.skeleton{background:linear-gradient(90deg,#EEF2F6 25%,#F6F8FA 50%,#EEF2F6 75%);background-size:200% 100%;animation:sk 1.2s linear infinite;border-radius:var(--r-sm)}
@keyframes sk{to{background-position:-200% 0}}
.spinner{width:14px;height:14px;border-radius:50%;border:2px solid var(--line-2);border-top-color:var(--primary);animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.toast{position:fixed;left:50%;bottom:88px;transform:translate(-50%,8px);background:#1E2A3B;color:#fff;font-size:13px;padding:var(--s2) var(--s4);border-radius:var(--r-md);opacity:0;transition:opacity .2s,transform .2s;z-index:60;pointer-events:none}
.toast.is-show{opacity:1;transform:translate(-50%,0)}
.progress{height:6px;border-radius:var(--r-full);background:var(--line);overflow:hidden}
.progress > i{display:block;height:100%;background:var(--success);border-radius:inherit;transition:width .3s}

@media (max-width:1024px){
  .page{padding:var(--s4)}
  .grid-2,.grid-3{grid-template-columns:1fr}
  .action-bar{padding:var(--s3) var(--s4)}
}
`;

/* EXTENSION — tokens only, x- prefixed */
const EXT = `
.x-root{width:1440px;height:900px;display:flex;overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--font);font-size:13px;line-height:20px}
.x-main{flex:1;min-width:0;display:flex;flex-direction:column}
.x-body{flex:1;min-height:0;display:flex;gap:var(--s4);padding:var(--s4)}
.x-work{flex:1;min-width:0;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden}
.x-tabs{padding:0 var(--s4)}
.x-toolbar{display:flex;align-items:center;gap:var(--s2);padding:var(--s4);flex:none}
.x-search{width:220px;flex:none}
.x-faint{color:var(--faint)}
.x-ink2{color:var(--ink-2)}
.x-table{flex:1;min-height:0;display:flex;flex-direction:column}
.x-tr{display:flex;align-items:center;height:36px;border-bottom:1px solid var(--line);flex:none}
.x-th{height:36px;background:var(--sunken);border-top:1px solid var(--line);font-size:12px;line-height:16px;font-weight:500;color:var(--muted)}
.x-rows{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.x-td{padding:0 var(--s3);display:flex;align-items:center;gap:var(--s2);min-width:0;flex:none;height:100%}
.x-num{justify-content:flex-end;font-family:var(--mono);font-feature-settings:"zero","tnum";color:var(--ink-2)}
.x-name{flex:1;min-width:0;color:var(--ink);font-weight:500}
.x-sel{width:40px;padding:0 var(--s3)}
.x-loss{color:var(--danger-ink)}
.x-row-focus{background:var(--primary-50)}
.x-total{background:var(--sunken);font-weight:600;color:var(--ink);border-bottom:0;border-top:1px solid var(--line)}
.x-total .x-num{color:var(--ink);font-weight:500}
.x-tfoot{display:flex;align-items:center;gap:var(--s2);height:48px;flex:none;border-top:1px solid var(--line);padding:0 var(--s4)}
.x-dotslot{width:6px;height:6px;flex:none}
.x-dot-loss{color:var(--danger)}
.x-dot-check{color:#E59A1A}
.x-panel{width:384px;flex:none;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden;box-shadow:var(--shadow-hover)}
.x-phead{height:44px;flex:none;display:flex;align-items:center;gap:var(--s2);padding:0 var(--s3) 0 var(--s6);border-bottom:1px solid var(--line)}
.x-pbody{flex:1;min-height:0;overflow:hidden;padding:var(--s6);display:flex;flex-direction:column;gap:var(--s6)}
.x-pfoot{flex:none;display:flex;align-items:center;gap:var(--s2);padding:var(--s3) var(--s6);border-top:1px solid var(--line)}
.x-say{display:flex;flex-direction:column;gap:var(--s2)}
.x-list{display:flex;flex-direction:column;border-top:1px solid var(--line)}
.x-item{display:flex;align-items:flex-start;gap:var(--s3);width:100%;padding:var(--s4) 0;border-bottom:1px solid var(--line);text-align:left}
.x-item-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:var(--s1)}
.x-item-top{display:flex;align-items:center;gap:var(--s3)}
.x-item .dot{margin-top:7px}
.x-item-title{font-size:13px;line-height:20px;font-weight:600;color:var(--ink)}
.x-amount{font-family:var(--mono);font-feature-settings:"zero","tnum";font-size:13px;color:var(--ink-2);white-space:nowrap}
.x-back{display:inline-flex;align-items:center;gap:var(--s1);color:var(--muted);font-size:12px;line-height:16px;font-weight:500;align-self:flex-start}
.x-ev{display:flex;flex-direction:column}
.x-ev-row{display:flex;align-items:center;height:36px;border-bottom:1px solid var(--line);gap:var(--s3)}
.x-ev-head{height:28px;font-size:12px;line-height:16px;color:var(--muted)}
.x-ev-label{flex:1;min-width:0;color:var(--ink-2)}
.x-ev-num{width:96px;text-align:right;font-family:var(--mono);font-feature-settings:"zero","tnum";color:var(--ink-2)}
.x-ev-head .x-ev-num{font-family:var(--font);color:var(--muted)}
.x-block{display:flex;flex-direction:column;gap:var(--s3)}
.x-facts{display:flex;flex-direction:column;border-top:1px solid var(--line)}
.x-fact{display:flex;align-items:flex-start;gap:var(--s3);padding:var(--s3) 0;border-bottom:1px solid var(--line)}
.x-fact-label{flex:1;min-width:0;display:flex;flex-direction:column;gap:var(--s1);color:var(--ink-2)}
.x-fact-value{font-family:var(--mono);font-feature-settings:"zero","tnum";color:var(--ink);white-space:nowrap}
.x-big{font-family:var(--mono);font-feature-settings:"zero","tnum";font-size:20px;line-height:28px;font-weight:500;color:var(--ink)}
.x-ok{width:24px;height:24px;border-radius:var(--r-full);background:var(--success-50);color:var(--success-ink);display:grid;place-items:center;flex:none}
.x-avatar{width:32px;height:32px;border-radius:var(--r-full);background:var(--rail-2);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:600}
.x-logo{width:32px;height:32px;border-radius:var(--r-md);background:var(--primary);display:grid;place-items:center;color:#fff;margin-bottom:var(--s3)}
.x-crumb{font-size:12px;line-height:16px;color:var(--faint)}
.x-btn-full{flex:1}
.x-tr > .x-td:first-child{padding-left:var(--s4)}
.x-tr > .x-td:last-child{padding-right:var(--s4)}
.x-th{border-top:0}
.x-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:var(--muted)}
.x-live .dot{color:var(--success);box-shadow:0 0 0 3px var(--success-50)}
.x-hero{display:flex;flex-direction:column;gap:var(--s4);padding:var(--s5);margin:0;border-radius:var(--r-lg);background:linear-gradient(180deg,var(--sunken),var(--surface));border:1px solid var(--line)}
.x-hero-fig{display:flex;align-items:baseline;gap:var(--s2)}
.x-bars{display:flex;align-items:flex-end;gap:var(--s1);height:40px}
.x-bars i{flex:1;border-radius:2px 2px 0 0;background:var(--line-2)}
.x-bars i.is-hot{background:var(--danger);opacity:.85}
.x-bars-axis{display:flex;justify-content:space-between;font-family:var(--mono);font-size:11px;line-height:16px;color:var(--faint)}
.x-chart{display:flex;flex-direction:column;gap:var(--s2)}

`;

function scopeCss(css: string, scope: string): string {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const head = css.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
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
const CSS_ID = 'adx-ui-v11-dir-b';
function ensureCss() {
  if (typeof document === 'undefined') return;
  const css = scopeCss(V11, '.adx-b') + scopeCss(EXT, '.adx-b');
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
const int = (n: number) => Math.round(n).toLocaleString('en-US');
const pct = (n: number) => `${n < 0 ? MINUS : ''}${fix(n)}%`;
const pin = (n?: number) => (n ? { 'data-pin': n } : {});

/* ======================================================================== */
/* data                                                                     */
/* ======================================================================== */
interface Row { name: string; v: Record<string, number> }
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function derive(name: string, spend: number, revenue: number, seed: number, over: Partial<Record<string, number>> = {}): Row {
  const r = rng(seed * 7919 + 104729);
  r(); r(); r();
  const cpc = 0.48 + r() * 0.9;
  const clicks = Math.round(spend / cpc);
  const visits = over.visits ?? Math.round(clicks * (0.8 + r() * 0.12));
  const conv = over.conv ?? Math.round(visits * (0.03 + r() * 0.07));
  return {
    name,
    v: { profit: revenue - spend, spend, revenue, roi: ((revenue - spend) / spend) * 100, conv, epc: revenue / Math.max(1, visits), cpc: spend / clicks },
  };
}
const RAW: [string, number, number][] = [
  ['Rohan Verma', 46210.4, 39288.12],
  ['Sahil Kumar', 108540.22, 104600.31],
  ['Buvan Goyal', 4506.21, 2460.92],
  ['Neeraj Sharma', 2969.4, 2174.57],
  ['Jagjot Singh', 7120.9, 6418.61],
  ['Aditya Rawat', 22518.96, 22050.0],
  ['Gatik Bhatia', 6216.5, 6115.0],
  ['Vipul Thakur', 9504.44, 9800.0],
  ['Raj Kumar', 18890.48, 19210.0],
  ['Rohit Bisht', 14323.32, 14720.0],
  ['Divya Menon', 5120.75, 5694.3],
  ['Aman Gill', 8840.12, 9512.66],
  ['Tanvi Desai', 11204.9, 12118.45],
  ['Harsh Vardhan', 12980.33, 14066.2],
  ['Pooja Bansal', 15402.18, 16843.9],
  ['Nikhil Rao', 17760.04, 19411.85],
  ['Simran Kaur', 20118.62, 22240.01],
  ['Varun Malhotra', 24410.77, 27095.3],
  ['Rahul Kumar', 36488.97, 39299.5],
  ['Meera Joshi', 21870.4, 25103.12],
  ['Kabir Mehta', 26450.18, 30118.74],
  ['Dipak Patil', 39654.23, 43353.68],
  ['Ananya Iyer', 28775.6, 33012.45],
  ['Vikas Pratap', 44038.11, 47682.86],
  ['Vishesh Bhasin', 19529.7, 24990.0],
  ['Ishabh Popli', 38679.79, 44284.29],
  ['Ish Anand', 71867.47, 84703.6],
  ['Karan Rawat', 80870.9, 94289.45],
  ['Arnav Sethi', 47260.3, 56108.92],
];
const BUYERS: Row[] = RAW.map(([n, s, r], i) => derive(n, s, r, i + 1, n === 'Aditya Rawat' ? { visits: 3, conv: 90 } : {})).sort((a, b) => a.v.profit - b.v.profit);
const TOTAL: Record<string, number> = (() => {
  const t: Record<string, number> = { spend: 0, revenue: 0, conv: 0, clicks: 0, visits: 0 };
  BUYERS.forEach((b) => {
    t.spend += b.v.spend;
    t.revenue += b.v.revenue;
    t.conv += b.v.conv;
    t.clicks += b.v.spend / b.v.cpc;
    t.visits += b.v.revenue / b.v.epc;
  });
  return { ...t, profit: t.revenue - t.spend, roi: ((t.revenue - t.spend) / t.spend) * 100, epc: t.revenue / t.visits, cpc: t.spend / t.clicks };
})();

type Kind = 'loss' | 'check';
const DOTS: Record<string, Kind> = { 'Buvan Goyal': 'loss', 'Rohan Verma': 'loss', 'Aditya Rawat': 'check' };

interface Col { key: string; label: string; w: number; f: (n: number) => string }
const COLS: Col[] = [
  { key: 'profit', label: 'Profit', w: 120, f: (n) => money(n) },
  { key: 'spend', label: 'Spend', w: 120, f: (n) => money(n) },
  { key: 'revenue', label: 'Revenue', w: 120, f: (n) => money(n) },
  { key: 'roi', label: 'ROI', w: 88, f: pct },
  { key: 'conv', label: 'Conv.', w: 72, f: int },
  { key: 'epc', label: 'EPC', w: 96, f: (n) => money(n) },
  { key: 'cpc', label: 'CPC', w: 72, f: (n) => money(n) },
];

/* ======================================================================== */
/* shell                                                                    */
/* ======================================================================== */
const NAV: [string, ReactNode, boolean?][] = [
  ['Dashboard', <LayoutDashboard size={18} strokeWidth={1.5} />],
  ['Reporting', <BarChart3 size={18} strokeWidth={1.5} />, true],
  ['Campaigns', <Megaphone size={18} strokeWidth={1.5} />],
  ['Rule engine', <Zap size={18} strokeWidth={1.5} />],
  ['Ad accounts', <Layers size={18} strokeWidth={1.5} />],
  ['Teams', <Users size={18} strokeWidth={1.5} />],
  ['Landers', <FileText size={18} strokeWidth={1.5} />],
];
function Rail() {
  return (
    <nav className="rail" style={{ width: 64 }} data-name="Nav rail">
      <div className="x-logo" aria-label="Adunbox"><BarChart3 size={16} strokeWidth={2} /></div>
      {NAV.map(([n, icon, on]) => (
        <button key={n} className={`rail-item${on ? ' is-active' : ''}`} aria-label={n} data-name={`Nav · ${n}`}>{icon}</button>
      ))}
      <div className="grow" />
      <button className="rail-item" aria-label="Settings" data-name="Nav · Settings"><Settings size={18} strokeWidth={1.5} /></button>
    </nav>
  );
}

function Topbar() {
  return (
    <header className="topbar" data-name="Topbar">
      <div className="row">
        <span className="x-crumb">Reporting</span>
        <ChevronRight size={12} strokeWidth={1.5} className="x-faint" />
        <span className="t-title">Facebook report</span>
      </div>
      <button className="btn btn-secondary" data-name="Button · View switcher">
        <Star size={16} strokeWidth={1.5} />Default view<ChevronDown size={16} strokeWidth={1.5} className="x-faint" />
      </button>
      <div className="grow" />
      <button className="btn btn-secondary" data-name="Button · Spend alert"><TrendingDown size={16} strokeWidth={1.5} />Spend alert</button>
      <button className="btn btn-secondary btn-icon" aria-label="Notifications" data-name="Button · Notifications"><Bell size={16} strokeWidth={1.5} /></button>
      <button className="btn btn-secondary btn-icon" aria-label="Theme" data-name="Button · Theme"><Moon size={16} strokeWidth={1.5} /></button>
      <span className="x-avatar" data-name="Button · Account">KS</span>
    </header>
  );
}

const TABS = ['Teams', 'Media buyers', 'Category', 'Ad accounts', 'Campaigns', 'Ad sets', 'Ads'];
function Tabs() {
  return (
    <nav className="tabs x-tabs" data-name="Level tabs">
      {TABS.map((t) => (
        <button key={t} className={`tab${t === 'Media buyers' ? ' is-active' : ''}`} data-name={`Tab · ${t}`}>
          {t}
          {t === 'Media buyers' && <span className="count">29</span>}
        </button>
      ))}
    </nav>
  );
}

function Toolbar() {
  return (
    <div className="x-toolbar" data-name="Toolbar">
      <div className="input-group x-search" data-name="Input · Search">
        <Search size={16} strokeWidth={1.5} />
        <input placeholder="Search media buyers" readOnly />
      </div>
      <button className="btn btn-secondary" data-name="Button · Filters"><Filter size={16} strokeWidth={1.5} />Filters</button>
      <div className="grow" />
      <button className="btn btn-secondary" data-name="Button · Date range">
        <Calendar size={16} strokeWidth={1.5} />
        <span className="mono">Oct 30 – Nov 05, 2026</span>
        <span className="x-faint">UTC−04:00</span>
      </button>
      <button className="btn btn-secondary" data-name="Button · Columns"><Columns3 size={16} strokeWidth={1.5} />Columns</button>
      <button className="btn btn-secondary btn-icon" aria-label="Refresh" data-name="Button · Refresh"><RefreshCw size={16} strokeWidth={1.5} /></button>
      <button className="btn btn-secondary btn-icon" aria-label="More: compare periods, show $0 spend, benchmarks" data-name="Button · More"><Ellipsis size={16} strokeWidth={1.5} /></button>
    </div>
  );
}

interface TableProps { focus?: string; changed?: boolean; dots: Record<string, Kind> }
function Dot({ kind }: { kind?: Kind }) {
  if (!kind) return <span className="x-dotslot" />;
  return <span className={`dot ${kind === 'loss' ? 'x-dot-loss' : 'x-dot-check'}`} title={kind === 'loss' ? 'Co-pilot: losing spend' : 'Co-pilot: check data'} />;
}
function Table(p: TableProps) {
  return (
    <div className="x-table" data-name="Table">
      <div className="x-tr x-th" data-name="Table · Header">
        <div className="x-td x-sel"><span className="check" aria-checked="false" /></div>
        <div className="x-td x-name" style={{ color: 'var(--muted)', fontWeight: 500 }}>
          <span className="x-dotslot" />Media buyer
        </div>
        {COLS.map((c) => (
          <div key={c.key} className="x-td" style={{ width: c.w, justifyContent: 'flex-end', color: c.key === 'profit' ? 'var(--ink-2)' : undefined }} data-name={`Header · ${c.label}`}>
            {c.key === 'profit' && <ArrowUp size={12} strokeWidth={1.5} />}
            {c.label}
          </div>
        ))}
      </div>
      <div className="x-rows">
        {BUYERS.map((b) => {
          const focus = p.focus === b.name;
          return (
            <div key={b.name} className={`x-tr${focus ? ' x-row-focus' : ''}`} data-name={`Row · ${b.name}`} {...(focus ? pin(1) : {})}>
              <div className="x-td x-sel"><span className="check" aria-checked="false" /></div>
              <div className="x-td x-name">
                <Dot kind={p.dots[b.name]} />
                <span className="truncate">{b.name}</span>
                {focus && p.changed && <span className="chip" data-name="Chip · Budget changed">$600/day</span>}
              </div>
              {COLS.map((c) => (
                <div key={c.key} className={`x-td x-num${c.key === 'profit' && b.v.profit < 0 ? ' x-loss' : ''}`} style={{ width: c.w }}>
                  {c.f(b.v[c.key])}
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div className="x-tr x-total" data-name="Table · Total">
        <div className="x-td x-sel" />
        <div className="x-td x-name"><span className="x-dotslot" />Total · 29</div>
        {COLS.map((c) => (
          <div key={c.key} className="x-td x-num" style={{ width: c.w }}>{c.f(TOTAL[c.key])}</div>
        ))}
      </div>
      <div className="x-tfoot" data-name="Table · Footer">
        <span className="t-meta">Updated <span className="mono">10:42</span> · 6 more columns</span>
        <div className="grow" />
        <span className="t-meta"><span className="mono">1–20</span> of <span className="mono">29</span></span>
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Previous page" data-name="Button · Previous page"><ChevronLeft size={14} strokeWidth={1.5} /></button>
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Next page" data-name="Button · Next page"><ChevronRight size={14} strokeWidth={1.5} /></button>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* Co-pilot                                                                 */
/* ======================================================================== */
interface Finding { n: number; who: string; kind: Kind; title: string; meta: ReactNode; amount: string }
const FINDINGS: Finding[] = [
  { n: 1, who: 'Buvan Goyal', kind: 'loss', title: 'Buvan Goyal is losing faster', meta: <>ROI <span className="mono">−45.39%</span> · losing <span className="mono">$84/hr</span> since 06:00</>, amount: money(-2045.29) },
  { n: 2, who: 'Rohan Verma', kind: 'loss', title: 'Rohan Verma: 4 ad sets losing', meta: <>Below <span className="mono">−40%</span> ROI, still spending <span className="mono">$71/hr</span></>, amount: money(-6922.28) },
  { n: 3, who: 'Aditya Rawat', kind: 'check', title: 'Aditya Rawat: EPC looks wrong', meta: <>EPC <span className="mono">$7,350.00</span> vs <span className="mono">$1.90</span> for peers</>, amount: 'Check' },
];
function Item({ f, pinN }: { f: Finding; pinN?: number }) {
  return (
    <button className="x-item" data-name={`Finding ${f.n}`} {...pin(pinN)}>
      <Dot kind={f.kind} />
      <span className="x-item-text">
        <span className="x-item-top">
          <span className="x-item-title truncate grow">{f.title}</span>
          <span className="x-amount">{f.amount}</span>
        </span>
        <span className="t-meta truncate">{f.meta}</span>
      </span>
      <ChevronRight size={16} strokeWidth={1.5} className="x-faint" style={{ marginTop: 2 }} />
    </button>
  );
}

function PanelHead() {
  return (
    <div className="x-phead" data-name="Co-pilot · Header">
      <span className="t-strong">Co-pilot</span>
      <span className="t-meta grow truncate">Media buyers · Last 7 days</span>
      <span className="x-live"><span className="dot" />Live</span>
      <button className="btn btn-ghost btn-md btn-icon" aria-label="Collapse Co-pilot" data-name="Button · Collapse Co-pilot"><PanelRightClose size={16} strokeWidth={1.5} /></button>
    </div>
  );
}
function Composer({ hint }: { hint: string }) {
  return (
    <div className="x-pfoot" data-name="Co-pilot · Composer">
      <div className="input-group grow" data-name="Input · Ask">
        <input placeholder={hint} readOnly />
      </div>
      <button className="btn btn-secondary btn-icon" aria-label="Send" data-name="Button · Send"><SendHorizontal size={16} strokeWidth={1.5} /></button>
    </div>
  );
}
function Panel({ children, foot, pinN }: { children: ReactNode; foot: ReactNode; pinN?: number }) {
  return (
    <aside className="x-panel" data-name="Co-pilot · Panel" {...pin(pinN)}>
      <PanelHead />
      <div className="x-pbody">{children}</div>
      {foot}
    </aside>
  );
}

/* panel states ---------------------------------------------------------- */
const HOURLY = [22, 18, 15, 12, 10, 14, 58, 96, 121, 140, 155];
function Brief() {
  const max = Math.max(...HOURLY);
  return (
    <>
      <div className="x-say">
        <div className="t-title">Three things need you</div>
        <p className="t-body t-muted">I checked 29 buyers at <span className="mono">10:42</span>. Two are losing money right now; one number looks wrong.</p>
      </div>
      <div className="x-hero" data-name="Co-pilot · Losing now" {...pin(2)}>
        <div className="x-say" style={{ gap: 4 }}>
          <span className="t-meta">Losing right now</span>
          <div className="x-hero-fig">
            <span className="x-big">$155</span>
            <span className="t-meta">per hour, up from <span className="mono">$10</span> at 04:00</span>
          </div>
        </div>
        <div className="x-say" style={{ gap: 4 }}>
          <div className="x-bars" aria-label="Spend lost per hour today">
            {HOURLY.map((h, i) => <i key={i} className={i >= 6 ? 'is-hot' : ''} style={{ height: `${Math.round((h / max) * 100)}%` }} />)}
          </div>
          <div className="x-bars-axis"><span>00:00</span><span>06:00</span><span>10:42</span></div>
        </div>
      </div>
      <div className="x-list" data-name="Findings">
        {FINDINGS.map((f) => <Item key={f.n} f={f} pinN={f.n === 1 ? 3 : undefined} />)}
      </div>
      <p className="t-meta x-faint">The other 26 buyers are inside your rules.</p>
    </>
  );
}

const CPC_DAYS = [0.6, 0.62, 0.61, 0.59, 0.62, 0.6, 0.61, 0.63, 0.66, 0.72, 0.77, 0.8, 0.83, 0.84];
function CpcChart() {
  const W = 336, H = 64, lo = 0.55, hi = 0.88;
  const pts = CPC_DAYS.map((v, i) => [Math.round((i / (CPC_DAYS.length - 1)) * W), Math.round(H - ((v - lo) / (hi - lo)) * H)]);
  const d = (a: number[][]) => a.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const split = 7;
  return (
    <div className="x-chart" data-name="Chart · CPC">
      <div className="row">
        <span className="t-meta grow truncate">Cost per click · Mavericks_Solar_US</span>
        <span className="t-meta mono">$0.61 → <span className="x-loss">$0.84</span></span>
      </div>
      <svg width={W} height={H + 20} viewBox={`0 0 ${W} ${H + 20}`} aria-label="Cost per click, last 14 days">
        <line x1={pts[split][0]} x2={pts[split][0]} y1={0} y2={H} stroke="var(--line-2)" strokeDasharray="2 3" />
        <path d={`${d(pts.slice(split))} L${W} ${H} L${pts[split][0]} ${H} Z`} fill="var(--danger-50)" />
        <path d={d(pts.slice(0, split + 1))} fill="none" stroke="var(--faint)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <path d={d(pts.slice(split))} fill="none" stroke="var(--danger)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={pts[pts.length - 1][0] - 4} cy={pts[pts.length - 1][1] + 1} r={3} fill="var(--surface)" stroke="var(--danger)" strokeWidth={1.5} />
        <line x1={0} x2={W} y1={H} y2={H} stroke="var(--line)" />
        <text x={0} y={H + 16} fontSize={11} fontFamily="var(--mono)" fill="var(--faint)">Oct 23</text>
        <text x={pts[split][0]} y={H + 16} fontSize={11} fontFamily="var(--mono)" fill="var(--faint)" textAnchor="middle">Tue Oct 30</text>
        <text x={W} y={H + 16} fontSize={11} fontFamily="var(--mono)" fill="var(--faint)" textAnchor="end">Nov 05</text>
      </svg>
    </div>
  );
}

function Why() {
  return (
    <>
      <button className="x-back" data-name="Button · All findings"><ChevronLeft size={14} strokeWidth={1.5} />All findings</button>
      <div className="x-say">
        <div className="t-title">Why Buvan is losing faster</div>
        <p className="t-body x-ink2" {...pin(2)}>
          One campaign carries 81% of the loss. Since Tuesday its clicks cost 38% more as the creative tires, and conversions didn’t follow.
        </p>
      </div>
      <CpcChart />
      <div className="x-ev" data-name="Evidence">
        <div className="x-ev-row x-ev-head">
          <span className="x-ev-label t-meta truncate">Same campaign</span>
          <span className="x-ev-num">Oct 23–29</span>
          <span className="x-ev-num">Oct 30–Nov 05</span>
        </div>
        <div className="x-ev-row"><span className="x-ev-label">Conversion rate</span><span className="x-ev-num">4.20%</span><span className="x-ev-num">3.10%</span></div>
        <div className="x-ev-row"><span className="x-ev-label">Profit</span><span className="x-ev-num">$212.40</span><span className="x-ev-num x-loss">{money(-1656.71)}</span></div>
      </div>
      <div className="x-block" {...pin(3)}>
        <span className="t-meta">Suggested</span>
        <p className="t-body">Halve the daily budget on Mavericks_Solar_US until a fresh creative is live.</p>
        <div className="row">
          <button className="btn btn-primary" data-name="Button · Review budget change">Review budget change</button>
          <button className="btn btn-secondary" data-name="Button · Show campaigns">Show campaigns</button>
        </div>
      </div>
      <button className="x-back" data-name="Toggle · How I got this"><ChevronDown size={14} strokeWidth={1.5} />How I got this</button>
    </>
  );
}

function Confirm() {
  return (
    <>
      <button className="x-back" data-name="Button · Back to why"><ChevronLeft size={14} strokeWidth={1.5} />Why Buvan is losing faster</button>
      <div className="x-say">
        <div className="t-title">Lower daily budget</div>
        <p className="t-meta">Mavericks_Solar_US · Campaign <span className="mono">120211847503</span></p>
      </div>
      <div className="x-hero" data-name="Co-pilot · Budget change" {...pin(2)}>
        <div className="x-say" style={{ gap: 4 }}>
          <span className="t-meta">Daily budget</span>
          <div className="x-hero-fig">
            <span className="x-big x-faint">$1,200</span>
            <ChevronRight size={16} strokeWidth={1.5} className="x-faint" />
            <span className="x-big">$600</span>
            <span className="t-meta">per day</span>
          </div>
        </div>
        <div className="input-group" data-name="Input · New budget" style={{ background: 'var(--surface)' }}>
          <span className="affix">$</span>
          <input className="mono" value="600.00" readOnly />
          <span className="affix">USD / day</span>
        </div>
      </div>
      <div className="x-facts" data-name="Impact" {...pin(3)}>
        <div className="x-fact"><span className="x-fact-label">Daily spend</span><span className="x-fact-value">{money(-600)}</span></div>
        <div className="x-fact">
          <span className="x-fact-label">Profit, per day<span className="t-meta">I assume this week’s ROI holds</span></span>
          <span className="x-fact-value">≈ +$270.00</span>
        </div>
        <div className="x-fact"><span className="x-fact-label">Undo</span><span className="x-fact-value" style={{ fontFamily: 'var(--font)' }}>Within 30 minutes</span></div>
      </div>
      <p className="t-meta">Nothing is sent to Meta until you confirm.</p>
    </>
  );
}
function ConfirmFoot() {
  return (
    <div className="x-pfoot" data-name="Co-pilot · Confirm footer">
      <button className="btn btn-secondary" data-name="Button · Cancel">Cancel</button>
      <button className="btn btn-primary x-btn-full" data-name="Button · Lower budget">Lower to $600/day at Meta</button>
    </div>
  );
}

function Applied() {
  return (
    <>
      <div className="x-say">
        <div className="t-title">Done. One down, two to go</div>
        <p className="t-body t-muted">Buvan’s campaign now spends half as much while the creative is refreshed.</p>
      </div>
      <div className="x-hero" data-name="Co-pilot · Applied" {...pin(2)}>
        <div className="x-say" style={{ gap: 4 }}>
          <div className="row">
            <span className="x-ok"><Check size={14} strokeWidth={2} /></span>
            <span className="t-meta">Confirmed by Meta at <span className="mono">10:44</span></span>
          </div>
          <div className="x-hero-fig">
            <span className="x-big x-faint">$1,200</span>
            <ChevronRight size={16} strokeWidth={1.5} className="x-faint" />
            <span className="x-big">$600</span>
            <span className="t-meta">per day</span>
          </div>
        </div>
        <div className="row">
          <button className="btn btn-secondary" data-name="Button · Undo">Undo</button>
          <span className="t-meta">Available until <span className="mono">11:14</span></span>
        </div>
      </div>
      <div className="x-block">
        <span className="t-meta">Two more need you</span>
        <div className="x-list" data-name="Findings">
          {FINDINGS.slice(1).map((f) => <Item key={f.n} f={f} pinN={f.n === 2 ? 3 : undefined} />)}
        </div>
      </div>
    </>
  );
}

/* ======================================================================== */
/* screens                                                                  */
/* ======================================================================== */
function Report({ panel, table }: { panel: ReactNode; table: TableProps }) {
  return (
    <div className="adx-b x-root">
      <Rail />
      <div className="x-main">
        <Topbar />
        <div className="x-body">
          <div className="x-work">
            <Tabs />
            <Toolbar />
            <Table {...table} />
          </div>
          {panel}
        </div>
      </div>
    </div>
  );
}
const HINT = 'Ask about these 29 buyers';
const DOTS_AFTER: Record<string, Kind> = { 'Rohan Verma': 'loss', 'Aditya Rawat': 'check' };

const screens: DesignScreen[] = [
  {
    id: 'attention',
    name: '01 · Report with what needs attention',
    short: 'Needs you',
    page: 'adx-b-report',
    C: () => <Report table={{ dots: DOTS }} panel={<Panel foot={<Composer hint={HINT} />}><Brief /></Panel>} />,
    pins: [
      { n: 2, tech: 'isolation', what: 'One sentence leads the Co-pilot: how many things need you and how much is being lost per hour.', why: 'L7: one thing speaks. The buyer reads a count and a rate before any detail.', against: 'v1 stacked headline, chart, drivers and three actions at once.' },
      { n: 3, tech: 'dividers', what: 'Findings are one-line rows split by hairlines, ranked by money lost now.', why: 'A ranked list scans like the table it sits beside; no cards, no chips.', against: 'Card stacks with coloured type chips.' },
    ],
  },
  {
    id: 'why',
    name: '02 · Co-pilot explains why',
    short: 'Why',
    page: 'adx-b-report',
    C: () => <Report table={{ dots: DOTS, focus: 'Buvan Goyal' }} panel={<Panel foot={<Composer hint="Ask about Buvan Goyal" />}><Why /></Panel>} />,
    pins: [
      { n: 1, tech: 'alignment', what: 'The row the answer is about is tinted; nothing else in the table moves.', why: 'Grounding without a second visual language: the citation is the row itself.', against: 'Rings and markers on many cells.' },
      { n: 2, tech: 'size-hierarchy', what: 'Two sentences answer the question before any number.', why: 'The why is read, then checked in a three-row before/after.', against: 'A chart plus drivers plus citation shown by default.' },
      { n: 3, tech: 'one-primary', what: 'One suggestion with one filled button.', why: 'The decision is singular; Show campaigns is the only alternative.', against: 'Three equal actions under every answer.' },
    ],
  },
  {
    id: 'confirm',
    name: '03 · Confirm the spend change',
    short: 'Confirm',
    page: 'adx-b-report',
    C: () => <Report table={{ dots: DOTS, focus: 'Buvan Goyal' }} panel={<Panel foot={<ConfirmFoot />}><Confirm /></Panel>} />,
    pins: [
      { n: 2, tech: 'smart-default', what: 'The new budget is prefilled at half and editable, with today’s value under it.', why: 'The buyer adjusts a number, not a form.', against: 'A modal over the table.' },
      { n: 3, tech: 'status-colour', what: 'Impact in three lines: spend, estimated profit (labelled as an assumption), undo window.', why: 'Money moves at Meta only after this; the footer replaces the composer so the only way forward is Confirm or Cancel.', against: 'Auto-apply (Google Ads backlash, Shopify Sidekick rule).' },
    ],
  },
  {
    id: 'applied',
    name: '04 · Applied, with undo',
    short: 'Applied',
    page: 'adx-b-report',
    C: () => <Report table={{ dots: DOTS_AFTER, focus: 'Buvan Goyal', changed: true }} panel={<Panel foot={<Composer hint={HINT} />}><Applied /></Panel>} />,
    pins: [
      { n: 1, tech: 'instant-feedback', what: 'The row carries a quiet "Budget $600/day" chip and loses its dot.', why: 'The table, the source of truth, shows the change in place.', against: 'A toast that disappears.' },
      { n: 2, tech: 'peak-end', what: 'Confirmed by Meta with the time, and Undo with its deadline.', why: 'The ending says it worked and how to take it back.', against: 'A green banner with no undo.' },
      { n: 3, tech: 'dividers', what: 'The two remaining findings return in the same rows.', why: 'The next step is already there; the list shrinks as work is done.', against: 'A dead-end success screen.' },
    ],
  },
];

export const ADUNBOX_DIR_B_R1: FinalDesign = {
  kit: '',
  frame: { w: 1440, h: 900 },
  direction: 'B',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'Only money being lost speaks: Profit is the one column that turns red, and the Co-pilot says one sentence at a time.' },
    { op: 'group', text: 'A finding and its row share one 6px dot; the Co-pilot is a margin column beside the table, never over it.' },
    { op: 'sequence', text: 'What needs you → why → the one change and its cost → confirmed, with undo and the next finding.' },
    { op: 'infer', text: 'Without being told, the buyer knows what the Co-pilot read, when, what will change at Meta, and how to take it back.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'isolation', why: 'Each panel state leads with one sentence in white space.', example: 'one-thing' },
    { op: 'differentiate', technique: 'status-colour', why: 'Loss is red with a minus sign; a data doubt is amber with the word Check.', example: 'badge' },
    { op: 'group', technique: 'dividers', why: 'Findings and impact lines are hairline rows, the same language as the table.', example: 'divider' },
    { op: 'group', technique: 'alignment', why: 'Numbers right in mono, text left; panel header rule meets the tab rule.', example: 'table' },
    { op: 'sequence', technique: 'one-primary', why: 'One filled button per panel state, none on the brief.', example: 'action-in-context' },
    { op: 'sequence', technique: 'progressive-disclosure', why: 'Evidence, method and more columns sit behind one click.', example: 'ai-reasoning' },
    { op: 'sequence', technique: 'peak-end', why: 'Applied ends on Undo and the next finding.', example: 'toast' },
    { op: 'infer', technique: 'smart-default', why: 'Budget prefilled at half; Co-pilot opens on the current level and date.', example: 'ai-suggestions' },
    { op: 'infer', technique: 'instant-feedback', why: 'The row chip shows the change in the table.', example: 'toast' },
  ],
  screens,
  handover: {
    served: ['Four states of one page; the table, toolbar and tabs never move.', 'Co-pilot opens on findings, not a greeting; every action confirms before Meta and offers undo.'],
    open: ['Benchmarks hit, Compare periods and Show $0 spend live in the ⋯ menu (one click), not drawn here.', 'White on brand primary is 3.9:1 (locked brand colour).'],
  },
  components: [
    { component: 'data-table', verdict: 'adapt', reason: 'One figure per cell; colour only on negative Profit; 6px finding dot in the name cell.' },
    { component: 'ai-insight-card', verdict: 'new', reason: 'Finding row: dot, title, one meta line, amount, chevron. More findings = more rows.' },
  ],
  prototype: {
    start: 'attention',
    flowName: 'Find → why → confirm → applied',
    links: [
      { from: { screen: 'attention', layer: 'Finding 1' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'The panel content crossfades; the table only tints the cited row.' },
      { from: { screen: 'why', layer: 'Button · All findings' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Back is quicker than forward.' },
      { from: { screen: 'why', layer: 'Button · Review budget change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Review, not commit: the footer becomes Cancel / Confirm.' },
      { from: { screen: 'confirm', layer: 'Button · Cancel' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Cancel returns to the answer.' },
      { from: { screen: 'confirm', layer: 'Button · Back to why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Same as Cancel.' },
      { from: { screen: 'confirm', layer: 'Co-pilot · Panel' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Escape is Cancel, never Confirm.' },
      { from: { screen: 'confirm', layer: 'Button · Lower budget' }, action: 'navigate', to: 'applied', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'The result replaces the review in the same place; the row gets its chip.' },
      { from: { screen: 'applied', layer: 'Button · Undo' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Undo restores the budget and the finding.' },
    ],
    by: 'elena',
  },
};
