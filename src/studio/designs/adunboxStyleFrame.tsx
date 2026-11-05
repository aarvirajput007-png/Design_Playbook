/**
 * Adunbox Reporting · Facebook report with a Co-pilot · STYLE FRAME for round 3 (Noor, art direction).
 *
 * One frame, not a screen: the visual language every round-3 designer builds from. Surfaces, type, colour roles,
 * elevation and four specimens (table rows, Co-pilot finding, confirm ledger, applied receipt), each labelled with
 * its value and the recipe / wall image it comes from. Values come from data/craft/recipes.md (measured from the wall).
 *
 * Built on Adunbox UI v1.1 (verbatim, scoped under .adx-sf). Everything beyond it is a marked x- EXTENSION.
 */
import type { ReactNode } from 'react';
import { BarChart3, Bell, Check, ChevronRight, Filter, FileText, Layers, LayoutDashboard, Megaphone, Settings, Sparkles, Users, Zap, Undo2 } from 'lucide-react';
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

/* EXTENSION — x- prefixed, every value from data/craft/recipes.md (EXT = breaks v1.1, owner approves):
 *  §1 surfaces: --x-shell #F3F4F6 (ΔL 3.8 measured), --x-tray #F7F8F9 (ΔL 2.5) (EXT: v1.1 --bg/--sunken are blue-slate and too faint).
 *  §2 elevation: zero blur at rest; raised sheet 0 1px 3px; popover keeps v1.1 --shadow-pop.
 *  §3 type: page title 28/36/500 and KPI figure 28/32/600 (EXT: v1.1 caps at 20); figures Inter tabular, mono for ids.
 *  §4 table: row dividers rgba(15,27,45,.06) (EXT: --line is 2x too strong on rows); 52px two-line identity rows.
 *  §5 status pills radius full (EXT: v1.1 chip radius 6 kept for metadata chips).
 *  §6 primary in ink (EXT, owner decision 1); §7 share-of-total bar; §8 Co-pilot pane, ledger, round send (EXT). */
const EXT = `
.x-root{--x-shell:#F3F4F6;--x-tray:#F7F8F9;--x-hair:rgba(15,27,45,.06);--x-edge:rgba(15,27,45,.07);--x-raised:0 1px 3px rgba(15,27,45,.04),0 0 0 1px rgba(15,27,45,.05);
  width:1440px;height:900px;display:flex;overflow:hidden;background:var(--x-shell);color:var(--ink);font-family:var(--font);font-size:13px;line-height:20px;font-feature-settings:"tnum","cv11";padding:var(--s3) var(--s3) var(--s3) 0}
.x-nav{width:64px;flex:none;display:flex;flex-direction:column;align-items:center;gap:var(--s1);padding:var(--s1) 0}
.x-nav-item{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:var(--muted)}
.x-nav-item.is-active{background:var(--surface);color:var(--ink);box-shadow:var(--x-raised)}
.x-logo{width:32px;height:32px;border-radius:8px;background:var(--primary);display:grid;place-items:center;color:#fff;margin-bottom:var(--s4)}
.x-me{width:32px;height:32px;border-radius:var(--r-full);background:var(--ink);color:#fff;display:grid;place-items:center;font-size:11px;font-weight:600;margin-top:var(--s2)}
.x-sheet{flex:1;min-width:0;background:var(--surface);border-radius:12px;box-shadow:var(--x-raised);display:flex;overflow:hidden}
.x-main{flex:1;min-width:0;padding:var(--s5) var(--s6) var(--s6);display:flex;flex-direction:column;gap:var(--s5)}
.x-head{display:flex;align-items:flex-end;gap:var(--s4)}
.x-crumb{font-size:12px;line-height:16px;color:var(--faint)}
.x-display{font-size:28px;line-height:36px;font-weight:500;letter-spacing:-.02em;color:var(--ink)}
.x-kpi{font-size:28px;line-height:32px;font-weight:600;letter-spacing:-.01em;color:var(--ink)}
.x-section{font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:var(--ink)}
.x-block{display:flex;flex-direction:column;gap:var(--s3);min-width:0}
.x-block-head{display:flex;align-items:baseline;gap:var(--s2)}
.x-block-head .t-meta{color:var(--faint)}
.x-cite{font-size:12px;line-height:16px;color:var(--faint)}
.x-cite b{font-weight:500;color:var(--muted)}
.x-dec{display:inline-flex;align-items:center;height:20px;padding:0 var(--s2);border-radius:var(--r-full);background:var(--surface);border:1px solid var(--ink);color:var(--ink);font-size:11px;line-height:16px;font-weight:600;letter-spacing:.01em;flex:none}
.x-band{display:grid;gap:var(--s6);align-items:start}
/* surfaces */
.x-sw{display:flex;flex-direction:column;gap:var(--s2);min-width:0}
.x-sw-fill{height:56px;border-radius:8px;border:1px solid var(--x-edge);position:relative;overflow:hidden}
.x-sw-name{font-size:12px;line-height:16px;font-weight:500;color:var(--ink)}
.x-sw-val{font-size:12px;line-height:16px;color:var(--muted)}
.x-sw-inner{position:absolute;left:12px;right:12px;top:12px;bottom:-1px;background:var(--surface);border:1px solid var(--x-edge);border-bottom:0;border-radius:6px 6px 0 0}
.x-sw-sel{box-shadow:inset 2px 0 0 var(--primary)}
.x-sw-alt{position:absolute;right:6px;bottom:6px;width:20px;height:20px;border-radius:var(--r-full);background:#F1F0ED;border:1px solid var(--x-edge)}
/* elevation */
.x-el{height:56px;border-radius:8px;background:var(--x-shell);display:flex;align-items:center;justify-content:center;padding:0 var(--s3)}
.x-el > div{width:100%;height:32px;border-radius:6px;background:var(--surface)}
.x-el-rest{border:1px solid var(--x-hair)}
.x-el-raised{box-shadow:var(--x-raised)}
.x-el-pop{box-shadow:var(--shadow-pop);border:1px solid var(--line-2);display:flex;align-items:center;padding:0 var(--s2);white-space:nowrap;font-size:12px;line-height:16px;color:var(--ink-2)}
/* type */
.x-type{display:flex;flex-direction:column}
.x-type-row{display:grid;grid-template-columns:96px 1fr 132px;align-items:baseline;gap:var(--s4);padding:6px 0;border-bottom:1px solid var(--x-hair)}
.x-type-row:last-child{border-bottom:0}
.x-type-role{font-size:12px;line-height:16px;color:var(--muted)}
.x-type-spec{font-size:12px;line-height:16px;color:var(--faint);text-align:right;white-space:nowrap}
.x-was{color:var(--faint);font-weight:500}
/* colour roles */
.x-roles{display:flex;flex-direction:column}
.x-role{display:flex;flex-direction:column;gap:var(--s2);padding:var(--s3) 0;border-bottom:1px solid var(--x-hair)}
.x-role:first-child{padding-top:0}
.x-role:last-child{border-bottom:0}
.x-role-head{display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;font-weight:500;color:var(--ink-2)}
.x-role-head .t-meta{font-weight:400;color:var(--faint)}
.x-focus{width:148px;flex:none;border-color:var(--primary);box-shadow:var(--ring)}
.x-pair{display:grid;grid-template-columns:1fr 1fr;gap:var(--s3)}
.x-opt{display:flex;flex-direction:column;gap:var(--s2);align-items:flex-start}
.btn.x-btn-ink{background:var(--ink);color:#fff;border-color:var(--ink)}
.btn.x-btn-ink:hover{background:var(--ink-2)}
.chip.x-pill{border-radius:var(--r-full);gap:6px;padding:0 var(--s2)}
.chip.x-pill .dot{width:6px;height:6px}
.x-pill-check .dot{color:#E59A1A}
.x-pill-paused{color:var(--muted);background:var(--x-tray)}
.x-pill-paused .dot{color:var(--faint)}
/* table specimen */
.x-tray{background:var(--x-tray);border:1px solid var(--x-hair);border-radius:12px;padding:0 var(--s2) var(--s2);display:flex;flex-direction:column}
.x-tray-head{height:44px;display:flex;align-items:center;gap:var(--s2);padding:0 0 0 var(--s2)}
.x-count{font-size:12px;line-height:16px;font-weight:500;color:var(--muted);background:var(--surface);border:1px solid var(--x-hair);border-radius:var(--r-full);padding:0 var(--s2)}
.x-tcard{background:var(--surface);border:1px solid var(--x-hair);border-radius:8px;overflow:hidden}
.x-tr{display:flex;align-items:center;height:52px;border-bottom:1px solid var(--x-hair)}
.x-tr:last-child{border-bottom:0}
.x-th{height:36px;background:var(--x-tray);font-size:12px;line-height:16px;font-weight:500;color:var(--muted)}
.x-td{padding:0 var(--s4);display:flex;align-items:center;gap:var(--s3);min-width:0;flex:none;height:100%;position:relative}
.x-num{justify-content:flex-end;color:var(--ink)}
.x-grow{flex:1;min-width:0}
.x-tr.is-sel{background:var(--primary-50)}
.x-tr.is-sel > .x-td:first-child{box-shadow:inset 2px 0 0 var(--primary)}
.x-tr.is-hover{background:var(--x-tray)}
.x-ini{width:28px;height:28px;border-radius:var(--r-full);background:var(--x-tray);border:1px solid var(--x-edge);color:var(--ink-2);display:grid;place-items:center;font-size:11px;font-weight:600;flex:none}
.x-who{display:flex;flex-direction:column;min-width:0}
.x-who b{font-weight:500;color:var(--ink)}
.x-who span{font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-pace{display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;color:var(--muted)}
.x-pace-track{width:56px;height:4px;border-radius:var(--r-full);background:var(--line);overflow:hidden}
.x-pace-track i{display:block;height:100%;border-radius:inherit;background:var(--success)}
.x-pace-track i.is-ahead{background:#E59A1A}
.x-on-track{font-size:12px;line-height:16px;color:var(--muted)}
.x-tfoot{display:flex;align-items:center;gap:var(--s2);padding:var(--s2) var(--s2) 0}
/* Co-pilot pane */
.x-pane{width:392px;flex:none;border-left:1px solid var(--line);display:flex;flex-direction:column;gap:var(--s3);padding:var(--s4) var(--s4) var(--s4)}
.x-pane-head{display:flex;align-items:center;gap:var(--s2);height:32px}
.x-mark{width:24px;height:24px;border-radius:6px;background:var(--ink);color:#fff;display:grid;place-items:center}
.x-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:var(--muted)}
.x-live .dot{color:var(--success)}
.x-card{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:var(--s4);display:flex;flex-direction:column;gap:var(--s3)}
.x-worked{display:flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:var(--muted)}
.x-worked svg{color:var(--success)}
.x-claim{font-size:13px;line-height:20px;font-weight:600;color:var(--ink)}
.x-finds{display:flex;flex-direction:column;gap:var(--s1);color:var(--ink-2)}
.x-finds b{font-weight:600;color:var(--ink)}
.x-ent{font-family:var(--mono);font-feature-settings:"zero"}
.x-eyebrow{font-size:12px;line-height:16px;font-weight:500;color:var(--muted);display:flex;align-items:center;gap:6px}
.x-fig{display:flex;align-items:baseline;gap:var(--s2)}
.x-fig-unit{font-size:14px;line-height:20px;color:var(--muted)}
.x-fig-was{font-size:13px;line-height:20px;color:var(--faint);text-decoration:line-through}
.x-ledger{background:var(--x-tray);border-radius:8px;padding:0 var(--s3);display:flex;flex-direction:column}
.x-lr{display:flex;align-items:center;height:32px;border-bottom:1px solid var(--x-hair);gap:var(--s3)}
.x-lr:last-child{border-bottom:0}
.x-lr > span:first-child{flex:1;color:var(--muted)}
.x-lr > span:last-child{color:var(--ink);font-weight:500}
.x-tick{width:20px;height:20px;border-radius:var(--r-full);background:var(--success);color:#fff;display:grid;place-items:center;flex:none}
.x-log{display:flex;align-items:center;gap:var(--s2);padding-top:var(--s3);border-top:1px solid var(--x-hair);font-size:12px;line-height:16px;color:var(--muted)}
.x-log b{font-weight:500;color:var(--ink-2)}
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
const CSS_ID = 'adx-ui-v11-style-frame';
function ensureCss() {
  if (typeof document === 'undefined') return;
  const css = scopeCss(V11, '.adx-sf') + scopeCss(EXT, '.adx-sf');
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
/* frame                                                                    */
/* ======================================================================== */
const ic = (C: typeof Check, s = 16) => <C size={s} strokeWidth={1.5} />;

function Nav() {
  const items: [string, typeof Check, boolean?][] = [
    ['Dashboard', LayoutDashboard], ['Reporting', BarChart3, true], ['Campaigns', Megaphone], ['Rule engine', Zap],
    ['Ad accounts', Layers], ['Teams', Users], ['Landers', FileText],
  ];
  return (
    <nav className="x-nav" data-name="Nav rail">
      <div className="x-logo" aria-label="Adunbox">{ic(BarChart3)}</div>
      {items.map(([n, I, on]) => (
        <button key={n} className={`x-nav-item${on ? ' is-active' : ''}`} aria-label={n} data-name={`Nav · ${n}`}>{ic(I, 18)}</button>
      ))}
      <div className="grow" />
      <button className="x-nav-item" aria-label="Notifications">{ic(Bell, 18)}</button>
      <button className="x-nav-item" aria-label="Settings">{ic(Settings, 18)}</button>
      <span className="x-me">KS</span>
    </nav>
  );
}

function BlockHead({ title, spec, dec }: { title: string; spec: string; dec?: string }) {
  return (
    <div className="x-block-head">
      <span className="t-strong">{title}</span>
      <span className="t-meta">{spec}</span>
      {dec && <span className="x-dec" style={{ marginLeft: 'auto' }}>{dec}</span>}
    </div>
  );
}

function Surfaces() {
  const sw = (name: string, val: string, fill: ReactNode | string, extra = '') => (
    <div className="x-sw" key={name}>
      {typeof fill === 'string' ? <div className={`x-sw-fill ${extra}`} style={{ background: fill }} /> : fill}
      <span className="x-sw-name">{name}</span>
      <span className="x-sw-val">{val}</span>
    </div>
  );
  return (
    <div className="x-block" data-name="Surfaces">
      <BlockHead title="Surfaces" spec="ΔL 2.5 tray · 3.8 shell · dot = warm option #F1F0ED · §1" dec="Decision 2" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12 }}>
        {sw('Shell', '#F3F4F6', <div className="x-sw-fill" style={{ background: '#F3F4F6' }}><span className="x-sw-alt" title="Warm option #F1F0ED" /></div>)}
        {sw('Sheet', '#FFFFFF', '#FFFFFF')}
        {sw('Tray', '#F7F8F9', '#F7F8F9')}
        {sw('Card in tray', 'white, r 8', <div className="x-sw-fill" style={{ background: '#F7F8F9' }}><div className="x-sw-inner" /></div>)}
        {sw('Hover row', '#F7F8F9', '#F7F8F9')}
        {sw('Selected row', '#EAF4FD', '#EAF4FD', 'x-sw-sel')}
      </div>
    </div>
  );
}

function Elevation() {
  return (
    <div className="x-block" data-name="Elevation">
      <BlockHead title="Elevation" spec="zero blur at rest · §2" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
        <div className="x-sw"><div className="x-el"><div className="x-el-rest" /></div><span className="x-sw-name">Resting</span><span className="x-sw-val">hairline only</span></div>
        <div className="x-sw"><div className="x-el"><div className="x-el-raised" /></div><span className="x-sw-name">Raised panel</span><span className="x-sw-val">0 1px 3px · .04</span></div>
        <div className="x-sw"><div className="x-el"><div className="x-el-pop">Pause ad set</div></div><span className="x-sw-name">Popover</span><span className="x-sw-val">0 12px 32px · .20</span></div>
      </div>
    </div>
  );
}

function TypeScale() {
  const row = (role: string, sample: ReactNode, spec: string) => (
    <div className="x-type-row" key={role}><span className="x-type-role">{role}</span><span className="truncate">{sample}</span><span className="x-type-spec">{spec}</span></div>
  );
  return (
    <div className="x-block" data-name="Type scale">
      <BlockHead title="Type" spec="Inter · tabular figures · §3" dec="Decision 3" />
      <div className="x-type">
        {row('Page title', <span className="x-display">Facebook report</span>, '28 / 36 · 500')}
        {row('KPI figure', <span className="x-kpi">$842,316.40 <span className="x-fig-unit">today</span></span>, '28 / 32 · 600')}
        {row('Section title', <span className="x-section">Media buyers</span>, '16 / 24 · 600')}
        {row('Body', <span style={{ color: 'var(--ink-2)' }}>Click cost rose 38% since 06:00.</span>, '13 / 20 · 400')}
        {row('Cell', <span><b style={{ fontWeight: 500 }}>Sahil Kumar</b><span style={{ marginLeft: 16 }}>$108,540.22</span></span>, '13 / 20 · 500 / 400')}
        {row('Meta', <span className="t-meta">Catalyst · 6 campaigns · updated 10:42</span>, '12 / 16 · 400')}
      </div>
    </div>
  );
}

function ColourRoles() {
  return (
    <div className="x-block" data-name="Colour roles">
      <BlockHead title="Colour" spec="colour only where it means something · §5 §6" />
      <div className="x-roles">
        <div className="x-role">
          <div className="x-role-head">Brand blue has one job<span className="t-meta">selection, focus, links</span></div>
          <div className="row-3">
            <input className="input x-focus" defaultValue="easyfindly" aria-label="Focused input" />
            <a href="#" onClick={(e) => e.preventDefault()}>View in Ads Manager</a>
          </div>
        </div>
        <div className="x-role">
          <div className="x-role-head">Primary action<span className="t-meta">one per region</span><span className="x-dec" style={{ marginLeft: 'auto' }}>Decision 1</span></div>
          <div className="x-pair">
            <div className="x-opt"><button className="btn x-btn-ink">Lower budget</button><span className="x-cite"><b>Ink</b> · owner refs · recommended</span></div>
            <div className="x-opt"><button className="btn btn-primary">Lower budget</button><span className="x-cite"><b>Brand blue</b> · v1.1, Mercury</span></div>
          </div>
        </div>
        <div className="x-role">
          <div className="x-role-head">Status<span className="t-meta">colour + word, h 22, full radius</span></div>
          <div className="row">
            <span className="chip chip-danger x-pill"><span className="dot" />Losing</span>
            <span className="chip chip-warning x-pill x-pill-check"><span className="dot" />Check</span>
            <span className="chip chip-primary x-pill"><span className="dot" />Edited</span>
            <span className="chip x-pill x-pill-paused"><span className="dot" />Paused</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const ROWS = [
  { n: 'Buvan Goyal', i: 'BG', team: 'Mavericks', spend: 4506.21, rev: '$2,460.92', profit: '−$2,045.29', roi: '−45.39%', st: 'loss', cls: 'is-sel', pace: 92 },
  { n: 'Aditya Rawat', i: 'AR', team: 'Catalyst', spend: 22518.96, rev: '$22,050.00', profit: '−$468.96', roi: '−2.08%', st: 'check', cls: '', pace: 48 },
  { n: 'Arnav Sethi', i: 'AS', team: 'Sunrisers', spend: 47260.3, rev: '$56,108.92', profit: '$8,848.62', roi: '18.72%', st: 'ok', cls: 'is-hover', pace: 51 },
];
const W = { spend: 128, rev: 128, profit: 128, roi: 96, pace: 132, st: 112 };
const fmt = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function TableSpecimen() {
  return (
    <div className="x-block" data-name="Table specimen">
      <div className="x-tray">
        <div className="x-tray-head">
          <span className="x-section">Media buyers</span>
          <span className="x-count">29</span>
          <div className="grow" />
          <button className="btn btn-secondary btn-md">{ic(Filter)}Filter</button>
        </div>
        <div className="x-tcard">
          <div className="x-tr x-th">
            <div className="x-td x-grow">Buyer</div>
            <div className="x-td x-num" style={{ width: W.spend }}>Spend</div>
            <div className="x-td x-num" style={{ width: W.rev }}>Revenue</div>
            <div className="x-td x-num" style={{ width: W.profit }}>Profit</div>
            <div className="x-td x-num" style={{ width: W.roi }}>ROI</div>
            <div className="x-td" style={{ width: W.pace }}>Budget used</div>
            <div className="x-td" style={{ width: W.st }}>Status</div>
          </div>
          {ROWS.map((r) => (
            <div className={`x-tr ${r.cls}`} key={r.n} data-name={`Row · ${r.n}`}>
              <div className="x-td x-grow"><span className="x-ini">{r.i}</span><span className="x-who"><b>{r.n}</b><span>{r.team}</span></span></div>
              <div className="x-td x-num" style={{ width: W.spend }}>
                {fmt(r.spend)}
              </div>
              <div className="x-td x-num" style={{ width: W.rev }}>{r.rev}</div>
              <div className="x-td x-num" style={{ width: W.profit }}>{r.profit}</div>
              <div className="x-td x-num" style={{ width: W.roi }}>{r.roi}</div>
              <div className="x-td" style={{ width: W.pace }}><span className="x-pace"><span style={{ width: 28, textAlign: 'right' }}>{r.pace}%</span><span className="x-pace-track"><i className={r.pace > 80 ? 'is-ahead' : ''} style={{ width: `${r.pace}%` }} /></span></span></div>
              <div className="x-td" style={{ width: W.st }}>
                {r.st === 'loss' && <span className="chip chip-danger x-pill"><span className="dot" />Losing</span>}
                {r.st === 'check' && <span className="chip chip-warning x-pill x-pill-check"><span className="dot" />Check</span>}
                {r.st === 'ok' && <span className="x-on-track">On track</span>}
              </div>
            </div>
          ))}
        </div>
        <div className="x-tfoot">
          <span className="x-cite"><b>Rows 52</b> · selected / resting / hover · one red signal per fact · amber only when ahead of the day · §4 §7 · <b>owner-brightly</b> · <b>owner-taskory-tasks</b></span>
        </div>
      </div>
    </div>
  );
}

function Copilot() {
  return (
    <aside className="x-pane" data-name="Co-pilot specimens">
      <div className="x-pane-head">
        <span className="x-mark">{ic(Sparkles, 14)}</span>
        <span className="t-strong">Co-pilot</span>
        <div className="grow" />
        <span className="x-live"><span className="dot" />Watching 29 buyers · 10:44</span>
      </div>

      <article className="x-card" data-name="Finding card">
        <span className="chip" style={{ alignSelf: 'flex-start' }}>{ic(Users, 12)}Buyer · Buvan Goyal</span>
        <span className="x-worked">{ic(Check, 14)}Worked 40s · read 14 hourly rows</span>
        <span className="x-claim">Buvan is losing about $84 an hour since 06:00.</span>
        <div className="x-finds">
          <span><b>Click cost</b> rose from $0.61 to $0.84 on <span className="chip x-ent">easyfindly.com-camp</span></span>
          <span><b>Sales</b> held at 31, so each costs more than it earns.</span>
        </div>
        <div className="row"><button className="btn btn-secondary btn-md">Show the fix{ic(ChevronRight)}</button></div>
        <span className="x-cite">§8 · <b>datadog-bits-ai</b> findings · <b>amplitude-agent</b> anchor</span>
      </article>

      <article className="x-card" data-name="Confirm ledger card">
        <span className="x-eyebrow">{ic(Sparkles, 12)}Proposed by Co-pilot · 10:43</span>
        <div className="x-fig"><span className="x-kpi">$600</span><span className="x-fig-unit">a day</span><span className="x-fig-was">$1,200</span></div>
        <div className="x-ledger">
          <div className="x-lr"><span>Campaign</span><span>easyfindly.com-camp</span></div>
          <div className="x-lr"><span>Buyer</span><span>Buvan Goyal</span></div>
          <div className="x-lr"><span>Should save</span><span>about $270 a day</span></div>
          <div className="x-lr"><span>Undo</span><span>until 11:14</span></div>
        </div>
        <span className="t-meta">Nothing changes on Meta until you confirm.</span>
        <div className="row"><button className="btn btn-secondary">Cancel</button><button className="btn x-btn-ink grow">Lower budget to $600/day</button></div>
        <span className="x-cite">§8 ledger · <b>mercury-agent-approve-transfer</b></span>
      </article>

      <article className="x-card" data-name="Applied receipt">
        <div className="row-3">
          <span className="x-tick"><Check size={12} strokeWidth={2} /></span>
          <div className="x-who grow"><b>Budget now $600/day on Meta</b><span>easyfindly.com-camp · 10:44</span></div>
          <button className="btn btn-secondary btn-sm">{ic(Undo2, 14)}Undo</button>
        </div>
        <div className="x-log"><b>Today</b><span className="truncate">10:44 · You lowered Buvan to $600/day</span></div>
        <span className="x-cite">§8 · <b>mercury-bulk-edit</b> receipt · <b>linear-restore</b> · <b>mercury-log</b></span>
      </article>

    </aside>
  );
}

function StyleFrame() {
  return (
    <div className="adx-sf x-root" data-name="Style frame">
        <Nav />
        <section className="x-sheet" data-name="Sheet">
          <div className="x-main">
            <header className="x-head">
              <div className="grow">
                <div className="x-crumb">Reporting · Facebook report · round 3</div>
                <h1 className="x-display">Style frame</h1>
              </div>
              <span className="x-cite">Noor · 06 Nov · values measured from the wall (data/craft) · approve before round 3</span>
            </header>
            <div className="x-band" style={{ gridTemplateColumns: '1.62fr 1fr' }}><Surfaces /><Elevation /></div>
            <div className="x-band" style={{ gridTemplateColumns: '1.3fr 1fr' }}><TypeScale /><ColourRoles /></div>
            <TableSpecimen />
          </div>
          <Copilot />
        </section>
    </div>
  );
}

const screens: DesignScreen[] = [
  { id: 'style-frame', name: 'Style frame · round 3', short: 'Style frame', C: () => <StyleFrame />, pins: [] },
];

export const ADUNBOX_STYLE_FRAME: FinalDesign = {
  kit: '',
  frame: { w: 1440, h: 900 },
  direction: 'B',
  by: 'noor',
  intents: [
    { op: 'group', text: 'Shell → sheet → tray → card: four tone levels carry depth; shadows only on floating things.' },
    { op: 'differentiate', text: 'One thing speaks per region: 28px title or figure, one ink primary, one status pill per fact.' },
  ],
  screens,
  handover: {
    served: ['Visual language for round 3: surfaces, type, colour roles, elevation and four specimens, each cited to a recipe or wall image.'],
    open: ['Decision 1: ink vs brand-blue primary.', 'Decision 2: neutral #F3F4F6 vs warm #F1F0ED shell.', 'Decision 3: Inter tabular figures in the table vs v1.1 JetBrains Mono for data.'],
  },
  components: [],
};
