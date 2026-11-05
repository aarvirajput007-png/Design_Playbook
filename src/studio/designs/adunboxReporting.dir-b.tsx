/**
 * Adunbox Reporting · Facebook report with a Co-pilot · Direction B, round 2 (designer B).
 *
 * "Two trays on one sheet." Following the owner's references (Taskory, Brightly) and L8: a soft neutral shell with
 * the nav on the same plane, one white working sheet with a real page title, and inside it two tinted trays — the
 * report tray holding a white table card, the Co-pilot tray holding one white card that speaks. Rows get an anchor
 * (initials + team) and a picture (a quiet profit bar); colour lands only on the rows the Co-pilot names. The
 * Co-pilot's card is a ledger: provenance, one big number, the action. The table answers back (tint, "Edited").
 *
 * Built on Adunbox UI v1.1 (verbatim, scoped under .adx-b). Everything beyond it is a marked x- EXTENSION; the
 * deliberate departures from v1.1 (raised per L8) are listed in the EXTENSION header. Flex + gap throughout.
 */
import type { ReactNode } from 'react';
import {
  Bell, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Columns3, Ellipsis, Filter, LayoutDashboard, Megaphone, Moon,
  Search, SendHorizontal, Settings, Star, BarChart3, Layers, Zap, FileText, Users, ArrowUp, TrendingDown, CircleCheck,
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


/* EXTENSION — x- prefixed. Beyond v1.1, raised per L8 (the system is the floor):
 *  1. Surfaces: a soft neutral shell (--x-shell) with the nav on the same plane instead of the navy rail; a white
 *     sheet (radius 16, soft shadow); tinted trays (--x-tray, radius 14) holding white cards (radius 12). Depth from
 *     value steps, as in Taskory/Brightly. v1.1 has no shell/tray tokens and caps radius at 12.
 *  2. Type above the 20px cap: page title 28/500, hero figures 32/500 and 28/500, panel sentences 16/500.
 *  3. Figures in Inter with tabular numerals (aligned like mono, read like a product); mono kept for ids only.
 *  4. Primary action in navy ink (--ink) instead of brand blue, and the active tab underlined in ink: blue stays the
 *     colour of links, focus and selection. Owner to confirm; one-line revert (.x-btn-ink → .btn-primary).
 *  5. Row anchor (initials + team) and a quiet in-row profit bar (grey; red only on rows the Co-pilot names). */
const EXT = `
.x-root{--x-shell:#EFEFEC;--x-tray:#F6F6F4;--x-tray-line:#E7E7E3;--x-shadow-sheet:0 1px 2px rgba(15,27,45,.04),0 12px 32px -16px rgba(15,27,45,.12);--x-shadow-card:0 1px 2px rgba(15,27,45,.05),0 8px 20px -12px rgba(15,27,45,.16);
  width:1440px;height:900px;display:flex;overflow:hidden;background:var(--x-shell);color:var(--ink);font-family:var(--font);font-size:13px;line-height:20px;font-feature-settings:"tnum","cv11"}
.x-nav{width:64px;flex:none;display:flex;flex-direction:column;align-items:center;gap:var(--s1);padding:var(--s3) 0}
.x-nav-item{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:var(--muted)}
.x-nav-item.is-active{background:var(--surface);color:var(--ink);box-shadow:var(--x-shadow-card)}
.x-logo{width:36px;height:36px;border-radius:10px;background:var(--primary);display:grid;place-items:center;color:#fff;margin-bottom:var(--s4);box-shadow:0 6px 14px -6px rgba(9,132,227,.6)}
.x-avatar{width:32px;height:32px;border-radius:var(--r-full);background:var(--ink);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:600}
.x-sheet{flex:1;min-width:0;margin:var(--s3) var(--s3) var(--s3) 0;background:var(--surface);border:1px solid var(--x-tray-line);border-radius:16px;box-shadow:var(--x-shadow-sheet);display:flex;flex-direction:column;padding:var(--s5) var(--s6) var(--s6)}
.x-head{display:flex;align-items:flex-end;gap:var(--s2);flex:none}
.x-crumb{font-size:12px;line-height:16px;color:var(--faint)}
.x-display{font-size:28px;line-height:36px;font-weight:500;letter-spacing:-.025em;color:var(--ink)}
.x-body{flex:1;min-height:0;display:flex;gap:var(--s4);margin-top:var(--s4)}
.x-left{flex:1;min-width:0;display:flex;flex-direction:column}
.x-tabs{display:flex;gap:var(--s1);border-bottom:1px solid var(--line);flex:none;margin-bottom:var(--s3)}
.x-tabs .tab{padding:0 var(--s3)}
.x-tabs .tab:first-child{padding-left:0}
.x-tabs .tab.is-active{color:var(--ink);border-bottom-color:var(--ink)}
.x-tray{background:var(--x-tray);border:1px solid var(--x-tray-line);border-radius:14px;padding:var(--s1) var(--s1) var(--s1);display:flex;flex-direction:column;min-height:0}
.x-tray-head{display:flex;align-items:center;gap:var(--s2);padding:var(--s2) var(--s2) var(--s2) var(--s3);flex:none}
.x-section{font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:var(--ink)}
.x-count{font-size:12px;line-height:16px;font-weight:500;color:var(--muted);background:var(--surface);border:1px solid var(--x-tray-line);border-radius:var(--r-full);padding:0 var(--s2)}
.x-search{width:200px;flex:none}
.x-card{background:var(--surface);border:1px solid var(--x-tray-line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;min-height:0}
.x-tr{display:flex;align-items:center;height:44px;border-bottom:1px solid var(--line);flex:none}
.x-th{height:36px;background:var(--x-tray);font-size:12px;line-height:16px;font-weight:500;color:var(--muted)}
.x-td{padding:0 var(--s3);display:flex;align-items:center;gap:var(--s3);min-width:0;flex:none;height:100%}
.x-tr > .x-td:first-child{padding-left:var(--s4)}
.x-tr > .x-td:last-child{padding-right:var(--s4)}
.x-num{justify-content:flex-end;color:var(--ink-2)}
.x-name{flex:1;min-width:0}
.x-sel{width:44px}
.x-who{display:flex;flex-direction:column;min-width:0}
.x-who b{font-weight:500;color:var(--ink);font-size:13px;line-height:18px}
.x-who span{font-size:12px;line-height:16px;color:var(--muted)}
.x-ini{width:28px;height:28px;border-radius:var(--r-full);background:var(--x-tray);border:1px solid var(--x-tray-line);color:var(--ink-2);display:grid;place-items:center;font-size:11px;font-weight:600;flex:none;letter-spacing:.02em}
.x-ini.is-loss{background:var(--danger-50);border-color:#F8D4D4;color:var(--danger-ink)}
.x-ini.is-check{background:var(--warning-50);border-color:#F3DFB8;color:var(--warning-ink)}
.x-loss{color:var(--danger-ink)}
.x-row-focus{background:#F3F8FE}
.x-row-focus .x-td:first-child{box-shadow:inset 2px 0 0 var(--primary)}
.x-bar{width:68px;height:6px;position:relative;flex:none}
.x-bar::before{content:"";position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:var(--line-2)}
.x-bar i{position:absolute;top:0;bottom:0;border-radius:3px;background:#D9DDE3}
.x-bar i.is-loss{background:var(--danger);opacity:.75}
.x-total{background:var(--x-tray);font-weight:600;color:var(--ink);border-bottom:0;border-top:1px solid var(--line);height:40px}
.x-total .x-num{color:var(--ink);font-weight:600}
.x-rows{display:flex;flex-direction:column}
.x-edited{color:var(--primary-ink)}
.btn.x-btn-ink{background:var(--ink);color:#fff;border-color:var(--ink)}
.btn.x-btn-ink:hover{background:var(--ink-2)}
.x-co{width:368px;flex:none;display:flex;flex-direction:column;background:var(--x-tray);border:1px solid var(--x-tray-line);border-radius:14px;overflow:hidden}
.x-co-head{display:flex;align-items:center;gap:var(--s2);height:56px;padding:0 var(--s4);flex:none}
.x-mark{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:linear-gradient(145deg,#2E9BEE,var(--primary-hover));color:#fff;box-shadow:0 4px 10px -4px rgba(9,132,227,.55)}
.x-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:var(--muted)}
.x-live .dot{color:var(--success);box-shadow:0 0 0 3px var(--success-50)}
.x-co-body{flex:1;min-height:0;padding:0 var(--s2);display:flex;flex-direction:column;gap:var(--s4)}
.x-co-foot{flex:none;padding:var(--s2)}
.x-compose{display:flex;align-items:center;height:44px;border-radius:12px;background:var(--surface);border:1px solid var(--x-tray-line);padding:0 var(--s1) 0 var(--s4);gap:var(--s2);color:var(--faint)}
.x-hero{background:var(--surface);border:1px solid var(--x-tray-line);border-radius:12px;box-shadow:var(--x-shadow-card);padding:var(--s5);display:flex;flex-direction:column;gap:var(--s4);position:relative;overflow:hidden}
.x-hero.is-loss::before{content:"";position:absolute;right:-60px;top:-80px;width:220px;height:180px;background:radial-gradient(closest-side,rgba(244,2,2,.07),rgba(244,2,2,0));pointer-events:none}
.x-hero.is-ok::before{content:"";position:absolute;right:-60px;top:-80px;width:220px;height:180px;background:radial-gradient(closest-side,rgba(29,178,53,.10),rgba(29,178,53,0));pointer-events:none}
.x-eyebrow{display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;font-weight:500;color:var(--muted)}
.x-entity{display:inline-flex;align-items:center;gap:var(--s2);align-self:flex-start;height:28px;padding:0 var(--s3) 0 var(--s1);border-radius:var(--r-full);background:var(--x-tray);border:1px solid var(--x-tray-line);font-size:13px;font-weight:500;color:var(--ink)}
.x-entity .x-ini{width:20px;height:20px;font-size:11px}
.x-entity.is-plain{padding:0 var(--s3)}
.x-fig{display:flex;align-items:baseline;gap:var(--s2);flex-wrap:wrap}
.x-fig-big{font-size:32px;line-height:40px;font-weight:500;letter-spacing:-.03em;color:var(--ink)}
.x-fig-mid{font-size:28px;line-height:36px;font-weight:500;letter-spacing:-.03em;color:var(--ink)}
.x-fig-was{color:var(--faint)}
.x-fig-unit{font-size:14px;line-height:20px;color:var(--muted)}
.x-sentence{font-size:16px;line-height:24px;font-weight:500;letter-spacing:-.01em;color:var(--ink)}
.x-quiet{font-size:13px;line-height:20px;color:var(--muted)}
.x-proof{display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;color:var(--muted)}
.x-proof svg{color:var(--success)}
.x-actions{display:flex;align-items:center;gap:var(--s3)}
.x-link{font-size:13px;font-weight:500;color:var(--muted);display:inline-flex;align-items:center;gap:var(--s1)}
.x-back{display:inline-flex;align-items:center;gap:var(--s1);font-size:12px;line-height:16px;font-weight:500;color:var(--muted);align-self:flex-start;padding:0 var(--s2)}
.x-also{display:flex;flex-direction:column;padding:0 var(--s2)}
.x-also-label{font-size:12px;line-height:16px;font-weight:500;color:var(--muted);padding:0 0 var(--s2)}
.x-also-row{display:flex;align-items:center;gap:var(--s3);height:48px;border-top:1px solid var(--x-tray-line);text-align:left;width:100%}
.x-also-row .x-ini{width:24px;height:24px;font-size:11px}
.x-also-name{flex:1;min-width:0;font-weight:500;color:var(--ink)}
.x-also-val{font-size:13px;color:var(--ink-2);white-space:nowrap}
.x-also-val.is-check{color:var(--warning-ink)}
.x-ledger{display:flex;flex-direction:column;border-top:1px solid var(--line)}
.x-ledger-row{display:flex;align-items:center;gap:var(--s3);height:40px;border-bottom:1px solid var(--line)}
.x-ledger-row > span:first-child{flex:1;color:var(--muted)}
.x-ledger-row > span:last-child{color:var(--ink);font-weight:500}
.x-tick{width:28px;height:28px;border-radius:var(--r-full);background:var(--success);color:#fff;display:grid;place-items:center;flex:none;box-shadow:0 0 0 4px var(--success-50)}
.x-grow{flex:1}
.x-tfoot{display:flex;align-items:center;gap:var(--s2);height:36px;padding:var(--s1) var(--s2) 0 var(--s3);flex:none;font-size:12px;line-height:16px;color:var(--muted)}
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
const money = (n: number) => `${n < 0 ? MINUS : ''}$${fix(n)}`;
const int = (n: number) => Math.round(n).toLocaleString('en-US');
const pct = (n: number) => `${n < 0 ? MINUS : ''}${fix(n)}%`;
const pin = (n?: number) => (n ? { 'data-pin': n } : {});

/* ======================================================================== */
/* data                                                                     */
/* ======================================================================== */
interface Row { name: string; team: string; v: Record<string, number> }
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function derive(name: string, team: string, spend: number, revenue: number, seed: number, over: Partial<Record<string, number>> = {}): Row {
  const r = rng(seed * 7919 + 104729);
  r(); r(); r();
  const cpc = 0.48 + r() * 0.9;
  const clicks = Math.round(spend / cpc);
  const visits = over.visits ?? Math.round(clicks * (0.8 + r() * 0.12));
  const conv = over.conv ?? Math.round(visits * (0.03 + r() * 0.07));
  return { name, team, v: { profit: revenue - spend, spend, revenue, roi: ((revenue - spend) / spend) * 100, conv, epc: revenue / Math.max(1, visits) } };
}
const RAW: [string, string, number, number][] = [
  ['Rohan Verma', 'Catalyst', 46210.4, 39288.12],
  ['Sahil Kumar', 'Catalyst', 108540.22, 104600.31],
  ['Buvan Goyal', 'Mavericks', 4506.21, 2460.92],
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
const BUYERS: Row[] = RAW.map(([n, t, s, r], i) => derive(n, t, s, r, i + 1, n === 'Aditya Rawat' ? { visits: 3, conv: 90 } : {})).sort((a, b) => a.v.profit - b.v.profit);
const TOTAL: Record<string, number> = (() => {
  let spend = 0, revenue = 0, conv = 0, visits = 0;
  BUYERS.forEach((b) => { spend += b.v.spend; revenue += b.v.revenue; conv += b.v.conv; visits += b.v.revenue / b.v.epc; });
  return { profit: revenue - spend, spend, revenue, roi: ((revenue - spend) / spend) * 100, conv, epc: revenue / visits };
})();
const MAX_ABS = Math.max(...BUYERS.map((b) => Math.abs(b.v.profit)));
const ini = (n: string) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);

type Kind = 'loss' | 'check';
const NAMED_1: Record<string, Kind> = { 'Buvan Goyal': 'loss', 'Rohan Verma': 'loss', 'Aditya Rawat': 'check' };
const NAMED_FOCUS: Record<string, Kind> = { 'Buvan Goyal': 'loss' };

interface Col { key: string; label: string; w: number; f: (n: number) => string }
const COLS: Col[] = [
  { key: 'spend', label: 'Spend', w: 112, f: money },
  { key: 'revenue', label: 'Revenue', w: 112, f: money },
  { key: 'roi', label: 'ROI', w: 84, f: pct },
  { key: 'conv', label: 'Conv.', w: 72, f: int },
  { key: 'epc', label: 'EPC', w: 96, f: money },
];
const PROFIT_W = 180;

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
function Nav() {
  return (
    <nav className="x-nav" data-name="Nav rail">
      <div className="x-logo" aria-label="Adunbox"><BarChart3 size={18} strokeWidth={2} /></div>
      {NAV.map(([n, icon, on]) => (
        <button key={n} className={`x-nav-item${on ? ' is-active' : ''}`} aria-label={n} data-name={`Nav · ${n}`}>{icon}</button>
      ))}
      <div className="grow" />
      <button className="x-nav-item" aria-label="Notifications" data-name="Button · Notifications"><Bell size={18} strokeWidth={1.5} /></button>
      <button className="x-nav-item" aria-label="Settings" data-name="Nav · Settings"><Settings size={18} strokeWidth={1.5} /></button>
      <span className="x-avatar" data-name="Button · Account" style={{ marginTop: 8 }}>KS</span>
    </nav>
  );
}

function Head() {
  return (
    <header className="x-head" data-name="Page header">
      <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="x-crumb">Reporting</span>
        <h1 className="x-display">Facebook report</h1>
      </div>
      <button className="btn btn-secondary" data-name="Button · View switcher">
        <Star size={16} strokeWidth={1.5} />Default view<ChevronDown size={16} strokeWidth={1.5} className="t-faint" />
      </button>
      <button className="btn btn-secondary" data-name="Button · Spend alert"><TrendingDown size={16} strokeWidth={1.5} />Spend alert</button>
      <button className="btn btn-secondary btn-icon" aria-label="Theme" data-name="Button · Theme"><Moon size={16} strokeWidth={1.5} /></button>
    </header>
  );
}

const TABS = ['Teams', 'Media buyers', 'Category', 'Ad accounts', 'Campaigns', 'Ad sets', 'Ads'];
function Tabs() {
  return (
    <nav className="x-tabs" data-name="Level tabs">
      {TABS.map((t) => <button key={t} className={`tab${t === 'Media buyers' ? ' is-active' : ''}`} data-name={`Tab · ${t}`}>{t}</button>)}
    </nav>
  );
}

interface TableProps { named: Record<string, Kind>; focus?: string; edited?: boolean }
function Bar({ v, loss }: { v: number; loss: boolean }) {
  const w = Math.max(3, Math.round(Math.sqrt(Math.abs(v) / MAX_ABS) * 32));
  return <span className="x-bar" aria-hidden="true"><i className={loss ? 'is-loss' : ''} style={v < 0 ? { right: '50%', width: w } : { left: '50%', width: w }} /></span>;
}
function Report(p: TableProps) {
  return (
    <section className="x-tray grow" data-name="Report tray">
      <div className="x-tray-head" data-name="Toolbar">
        <span className="x-section">Media buyers</span>
        <span className="x-count">29</span>
        <div className="grow" />
        <div className="input-group x-search" data-name="Input · Search"><Search size={16} strokeWidth={1.5} /><input placeholder="Search buyers" readOnly /></div>
        <button className="btn btn-secondary" data-name="Button · Filters"><Filter size={16} strokeWidth={1.5} />Filters</button>
        <button className="btn btn-secondary" data-name="Button · Date range"><Calendar size={16} strokeWidth={1.5} />Last 7 days</button>
        <button className="btn btn-secondary btn-icon" aria-label="Columns" data-name="Button · Columns"><Columns3 size={16} strokeWidth={1.5} /></button>
        <button className="btn btn-secondary btn-icon" aria-label="More: compare periods, show $0 spend, benchmarks, refresh" data-name="Button · More"><Ellipsis size={16} strokeWidth={1.5} /></button>
      </div>
      <div className="x-card" data-name="Table">
        <div className="x-tr x-th" data-name="Table · Header">
          <div className="x-td x-sel"><span className="check" aria-checked="false" /></div>
          <div className="x-td x-name">Media buyer</div>
          <div className="x-td" style={{ width: PROFIT_W, justifyContent: 'flex-end', gap: 4, color: 'var(--ink-2)' }} data-name="Header · Profit"><ArrowUp size={12} strokeWidth={1.5} />Profit</div>
          {COLS.map((c) => <div key={c.key} className="x-td" style={{ width: c.w, justifyContent: 'flex-end' }} data-name={`Header · ${c.label}`}>{c.label}</div>)}
        </div>
        <div className="x-rows">
          {BUYERS.slice(0, 12).map((b) => {
            const kind = p.named[b.name];
            const focus = p.focus === b.name;
            return (
              <div key={b.name} className={`x-tr${focus ? ' x-row-focus' : ''}`} data-name={`Row · ${b.name}`} {...(focus ? pin(1) : {})}>
                <div className="x-td x-sel"><span className="check" aria-checked="false" /></div>
                <div className="x-td x-name">
                  <span className={`x-ini${kind ? ` is-${kind}` : ''}`}>{ini(b.name)}</span>
                  <span className="x-who">
                    <b className="truncate">{b.name}</b>
                    {focus && p.edited ? <span className="x-edited truncate">Edited · $600/day</span> : <span className="truncate">{b.team}</span>}
                  </span>
                </div>
                <div className={`x-td x-num${kind === 'loss' ? ' x-loss' : ''}`} style={{ width: PROFIT_W, fontWeight: kind === 'loss' ? 500 : 400 }}>
                  <Bar v={b.v.profit} loss={kind === 'loss'} />
                  <span style={{ width: 80, textAlign: 'right' }}>{money(b.v.profit)}</span>
                </div>
                {COLS.map((c) => (
                  <div key={c.key} className={`x-td x-num${kind === 'check' && c.key === 'epc' ? ' x-check-cell' : ''}`} style={{ width: c.w, color: kind === 'check' && c.key === 'epc' ? 'var(--warning-ink)' : undefined }}>{c.f(b.v[c.key])}</div>
                ))}
              </div>
            );
          })}
        </div>
        <div className="x-tr x-total" data-name="Table · Total">
          <div className="x-td x-sel" />
          <div className="x-td x-name">Total · 29 buyers</div>
          <div className="x-td x-num" style={{ width: PROFIT_W }}>{money(TOTAL.profit)}</div>
          {COLS.map((c) => <div key={c.key} className="x-td x-num" style={{ width: c.w }}>{c.f(TOTAL[c.key])}</div>)}
        </div>
      </div>
      <div className="x-tfoot" data-name="Table · Footer">
        <span>20 per page</span>
        <div className="grow" />
        <span>1–20 of 29</span>
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Previous page" data-name="Button · Previous page"><ChevronLeft size={14} strokeWidth={1.5} /></button>
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Next page" data-name="Button · Next page"><ChevronRight size={14} strokeWidth={1.5} /></button>
      </div>
    </section>
  );
}

/* ======================================================================== */
/* Co-pilot                                                                 */
/* ======================================================================== */
function Copilot({ children, foot = true, pinN }: { children: ReactNode; foot?: boolean; pinN?: number }) {
  return (
    <aside className="x-co" data-name="Co-pilot · Panel" {...pin(pinN)}>
      <div className="x-co-head" data-name="Co-pilot · Header">
        <span className="x-mark" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2.5 11.5a6 6 0 0 1 11 0" /><path d="M5.2 11.5a3 3 0 0 1 5.6 0" /><circle cx="8" cy="11.5" r="0.9" fill="currentColor" stroke="none" /></svg>
        </span>
        <span className="t-strong">Co-pilot</span>
        <span className="t-meta grow truncate">Watching 29 buyers</span>
        <span className="x-live"><span className="dot" />Live</span>
      </div>
      <div className="x-co-body">{children}</div>
      {foot && (
        <div className="x-co-foot" data-name="Co-pilot · Composer">
          <div className="x-compose" data-name="Input · Ask">
            <span className="grow">Ask about these buyers</span>
            <button className="btn btn-ghost btn-md btn-icon" aria-label="Send" data-name="Button · Send"><SendHorizontal size={16} strokeWidth={1.5} /></button>
          </div>
        </div>
      )}
    </aside>
  );
}
function Entity({ name, kind }: { name: string; kind?: Kind }) {
  return <span className="x-entity" data-name={`Entity · ${name}`}><span className={`x-ini${kind ? ` is-${kind}` : ''}`}>{ini(name)}</span>{name}</span>;
}
function Also({ label, rows }: { label: string; rows: { name: string; kind: Kind; val: string }[] }) {
  return (
    <div className="x-also" data-name="Findings · More">
      <span className="x-also-label">{label}</span>
      {rows.map((r) => (
        <button key={r.name} className="x-also-row" data-name={`Finding · ${r.name}`}>
          <span className="x-ini">{ini(r.name)}</span>
          <span className="x-also-name truncate">{r.name}</span>
          <span className={`x-also-val${r.kind === 'check' ? ' is-check' : ''}`}>{r.val}</span>
          <ChevronRight size={16} strokeWidth={1.5} className="t-faint" />
        </button>
      ))}
    </div>
  );
}
const MORE = [
  { name: 'Rohan Verma', kind: 'loss' as Kind, val: '$71/hr' },
  { name: 'Aditya Rawat', kind: 'check' as Kind, val: 'EPC looks wrong' },
];

function S1() {
  return (
    <>
      <article className="x-hero is-loss" data-name="Finding · Buvan Goyal" {...pin(2)}>
        <span className="x-eyebrow"><span className="dot" style={{ color: 'var(--danger)' }} />Deal with this first</span>
        <Entity name="Buvan Goyal" kind="loss" />
        <div className="x-say" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div className="x-fig"><span className="x-fig-big">$84</span><span className="x-fig-unit">an hour, being lost</span></div>
          <span className="x-quiet">Since 06:00, at an ROI of −45%.</span>
        </div>
        <div className="x-actions">
          <button className="btn x-btn-ink" data-name="Button · Show me why">Show me why</button>
        </div>
      </article>
      <Also label="Also needs you" rows={MORE} />
      <button className="x-back" data-name="Link · Fine buyers">26 buyers are inside your rules</button>
    </>
  );
}
function S2() {
  return (
    <>
      <button className="x-back" data-name="Button · All findings"><ChevronLeft size={14} strokeWidth={1.5} />All findings</button>
      <article className="x-hero is-loss" data-name="Answer · Why" {...pin(2)}>
        <span className="x-eyebrow">Why Buvan Goyal is losing</span>
        <p className="x-sentence">Clicks on one campaign got 38% dearer since Tuesday, and conversions didn’t follow.</p>
        <div className="x-fig"><span className="x-fig-mid x-fig-was">$0.61</span><ChevronRight size={18} strokeWidth={1.5} className="t-faint" /><span className="x-fig-mid">$0.84</span><span className="x-fig-unit">per click</span></div>
        <span className="x-entity is-plain" data-name="Entity · Mavericks_Solar_US">Mavericks_Solar_US</span>
        <span className="x-proof"><CircleCheck size={14} strokeWidth={1.5} />Compared 12 campaigns over 14 days</span>
        <div className="x-actions" {...pin(3)}>
          <button className="btn x-btn-ink" data-name="Button · Review budget change">Review budget change</button>
          <button className="x-link" data-name="Link · How I got this">How I got this</button>
        </div>
      </article>
    </>
  );
}
function S3() {
  return (
    <>
      <button className="x-back" data-name="Button · Back to why"><ChevronLeft size={14} strokeWidth={1.5} />Why Buvan Goyal is losing</button>
      <article className="x-hero" data-name="Confirm · Budget" {...pin(2)}>
        <span className="x-eyebrow">Proposed by Co-pilot · 10:43</span>
        <span className="x-section">Lower the daily budget</span>
        <div className="x-fig"><span className="x-fig-big x-fig-was">$1,200</span><ChevronRight size={20} strokeWidth={1.5} className="t-faint" /><span className="x-fig-big">$600</span><span className="x-fig-unit">a day</span></div>
        <div className="x-ledger" {...pin(3)}>
          <div className="x-ledger-row"><span>Campaign</span><span>Mavericks_Solar_US</span></div>
          <div className="x-ledger-row"><span>Buyer</span><span>Buvan Goyal</span></div>
          <div className="x-ledger-row"><span>Should save</span><span>about $270 a day</span></div>
          <div className="x-ledger-row"><span>Undo</span><span>for 30 minutes</span></div>
        </div>
        <span className="t-meta">Nothing changes on Meta until you confirm.</span>
        <div className="x-actions">
          <button className="btn btn-secondary" data-name="Button · Cancel">Cancel</button>
          <button className="btn x-btn-ink x-grow" data-name="Button · Lower budget">Lower to $600 a day</button>
        </div>
      </article>
    </>
  );
}
function S4() {
  return (
    <>
      <article className="x-hero is-ok" data-name="Applied · Budget" {...pin(2)}>
        <span className="x-tick"><Check size={16} strokeWidth={2.2} /></span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="x-sentence">Budget lowered to $600 a day</span>
          <span className="x-quiet">Confirmed by Meta at 10:44. Saving about $270 a day.</span>
        </div>
        <div className="x-actions">
          <button className="btn btn-secondary" data-name="Button · Undo">Undo</button>
          <span className="t-meta">until 11:14</span>
        </div>
      </article>
      <Also label="2 more need you" rows={MORE} />
    </>
  );
}

/* ======================================================================== */
/* screens                                                                  */
/* ======================================================================== */
function Page({ table, co }: { table: TableProps; co: ReactNode }) {
  return (
    <div className="adx-b x-root">
      <Nav />
      <main className="x-sheet">
        <Head />
        <div className="x-body">
          <div className="x-left">
            <Tabs />
            <Report {...table} />
          </div>
          {co}
        </div>
      </main>
    </div>
  );
}

const screens: DesignScreen[] = [
  {
    id: 'attention',
    name: '01 · Report with what needs attention',
    short: 'Needs you',
    page: 'adx-b-report',
    C: () => <Page table={{ named: NAMED_1 }} co={<Copilot><S1 /></Copilot>} />,
    pins: [
      { n: 2, tech: 'isolation', what: 'One white card on the Co-pilot tray: the buyer to deal with first, and $84 an hour at 32px.', why: 'L7: one thing speaks; L8: it gets the depth (shadow, faint red wash) and the size.', against: 'Round 1: three equal findings under a 17px heading.' },
    ],
  },
  {
    id: 'why',
    name: '02 · Co-pilot explains why',
    short: 'Why',
    page: 'adx-b-report',
    C: () => <Page table={{ named: NAMED_FOCUS, focus: 'Buvan Goyal' }} co={<Copilot><S2 /></Copilot>} />,
    pins: [
      { n: 1, tech: 'alignment', what: 'The row being explained is tinted with a blue edge; only its Profit stays red.', why: 'The claim links to the table (AC 12) without boxes or rings.', against: 'Citation rings on several cells.' },
      { n: 2, tech: 'size-hierarchy', what: 'One driver sentence, then the one number that proves it: $0.61 → $0.84 per click.', why: 'Read the cause, then see the proof; no chart, no driver table.', against: 'Round 1: chart + comparison table in the answer.' },
      { n: 3, tech: 'one-primary', what: 'One dark button and a quiet link.', why: 'The decision is singular.', against: 'Three equal actions.' },
    ],
  },
  {
    id: 'confirm',
    name: '03 · Confirm the spend change',
    short: 'Confirm',
    page: 'adx-b-report',
    C: () => <Page table={{ named: NAMED_FOCUS, focus: 'Buvan Goyal' }} co={<Copilot foot={false}><S3 /></Copilot>} />,
    pins: [
      { n: 2, tech: 'isolation', what: 'A ledger card: provenance, $1,200 → $600 a day at 32px, Cancel and one dark confirm.', why: 'Money moves only from here (Mercury agent approval: provenance + big amount + one deliberate gesture).', against: 'A form of label/value rows.' },
      { n: 3, tech: 'dividers', what: 'Three quiet ledger rows: campaign, buyer, expected saving.', why: 'The exact effect, nothing else.', against: 'Entity lists with Meta ids and status dots.' },
    ],
  },
  {
    id: 'applied',
    name: '04 · Applied, with undo',
    short: 'Applied',
    page: 'adx-b-report',
    C: () => <Page table={{ named: NAMED_FOCUS, focus: 'Buvan Goyal', edited: true }} co={<Copilot><S4 /></Copilot>} />,
    pins: [
      { n: 1, tech: 'instant-feedback', what: 'The row answers back: "Edited 10:44 · budget $600/day" replaces the team line.', why: 'The change is visible on the canvas, not only in the panel (Linear restore, Mercury receipt).', against: 'A toast repeating the panel.' },
      { n: 2, tech: 'peak-end', what: 'A green tick, one sentence, Undo until 11:14.', why: 'The ending says it worked and how to take it back.', against: 'Undo twice plus Next and chips.' },
    ],
  },
];

export const ADUNBOX_DIR_B: FinalDesign = {
  kit: '',
  frame: { w: 1440, h: 900 },
  direction: 'B',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'One card speaks on each screen and carries the depth and the big number; red lands only on the rows the Co-pilot names.' },
    { op: 'group', text: 'Shell → sheet → tray → card: the report and the Co-pilot are two trays on one sheet, and a named buyer looks the same in both (initials, tint).' },
    { op: 'sequence', text: 'Deal with this first → why → approve one change → it landed, with undo and what is next.' },
    { op: 'infer', text: 'Without being told, the buyer sees who proposed a change and when, what moves at Meta, and that the table changed too.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'isolation', why: 'One white card with shadow on a tinted tray per screen.', example: 'one-thing' },
    { op: 'differentiate', technique: 'size-hierarchy', why: '28px page title, 32px hero figure, 16px sentence, 13px table: four clear levels.', example: 'less-but-louder' },
    { op: 'differentiate', technique: 'status-colour', why: 'Loss red and check amber on named rows only, always with a word or sign.', example: 'badge' },
    { op: 'group', technique: 'common-region', why: 'Trays hold the table and the Co-pilot as two regions on one sheet (Taskory).', example: 'card' },
    { op: 'group', technique: 'similarity', why: 'The initials badge of a named buyer is the same in the row, the entity chip and the list.', example: 'place-for-everything' },
    { op: 'group', technique: 'alignment', why: 'Figures right-aligned in tabular Inter; the profit bar shares one zero line down the column.', example: 'table' },
    { op: 'sequence', technique: 'one-primary', why: 'One dark button per state; none on the applied card.', example: 'action-in-context' },
    { op: 'sequence', technique: 'peak-end', why: 'Applied ends on Undo and the two remaining findings.', example: 'toast' },
    { op: 'infer', technique: 'instant-feedback', why: 'The edited row says what changed and when.', example: 'toast' },
  ],
  screens,
  handover: {
    served: ['Four states of one page; title, tabs, toolbar and table never move.', 'Co-pilot opens on the finding to act on; every spend change confirms before Meta and offers undo.'],
    open: [
      'Raised per L8: navy-ink primary and ink tab underline instead of brand blue; neutral shell instead of the navy rail; Inter tabular figures instead of JetBrains Mono in the table. Each is a one-class revert if the Adunbox team says no.',
      'Benchmarks hit, Compare periods, Show $0 spend, Refresh and the full date/timezone are one click away (⋯ and date menus), not drawn.',
    ],
  },
  components: [
    { component: 'data-table', verdict: 'adapt', reason: 'Identity cell (initials + team), profit bar on one zero line, colour only on named rows, inside a tray card.' },
    { component: 'ai-insight-card', verdict: 'new', reason: 'One hero card per state (finding, answer, ledger, receipt) on the Co-pilot tray; other findings as 48px rows.' },
  ],
  prototype: {
    start: 'attention',
    flowName: 'Find → why → confirm → applied',
    links: [
      { from: { screen: 'attention', layer: 'Button · Show me why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'The card crossfades into its answer; the table only tints the row.' },
      { from: { screen: 'attention', layer: 'Finding · Buvan Goyal' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'The whole card opens the answer too.' },
      { from: { screen: 'why', layer: 'Button · All findings' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Back is quicker than forward.' },
      { from: { screen: 'why', layer: 'Button · Review budget change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Review, not commit.' },
      { from: { screen: 'confirm', layer: 'Button · Cancel' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Cancel returns to the answer.' },
      { from: { screen: 'confirm', layer: 'Button · Back to why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Same as Cancel.' },
      { from: { screen: 'confirm', layer: 'Co-pilot · Panel' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Escape is Cancel, never Confirm.' },
      { from: { screen: 'confirm', layer: 'Button · Lower budget' }, action: 'navigate', to: 'applied', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'The ledger becomes its receipt in place; the row says Edited.' },
      { from: { screen: 'applied', layer: 'Button · Undo' }, action: 'navigate', to: 'attention', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Undo restores the budget and the finding.' },
    ],
    by: 'elena',
  },
};
