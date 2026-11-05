/**
 * Direction C (round 2) · Adunbox Facebook report with a Co-pilot · "one sheet, one voice".
 * Shell → white sheet → Co-pilot tray → one lifted card. The table has identity and a ROI meter per row; red only on rows the
 * Co-pilot names. Adunbox UI v1.1 verbatim (scoped under .adxc) is the floor; extensions are x- prefixed and explained (L8).
 * All buyers, ids and figures are illustrative.
 */
import type { ReactNode } from 'react';
import {
  ArrowUp, Bell, BellRing, BarChart3, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Columns3, Ellipsis, FileText, Filter,
  Layers, LayoutDashboard, Megaphone, PanelRightClose, Compass, Search, Settings, ShieldCheck, Star, Undo2, Users, Zap,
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

/* ======================================================================== */
/* EXTENSION (L8: the system is the floor) — brand colours, Inter, v1.1     */
/* component shapes; every addition is x- prefixed and says why.            */
/*  · Two surfaces: a cool canvas with inset white sheets (radius 16) — the */
/*    depth v1.1's "border only" rule couldn't give.                         */
/*  · A display size (28 title / 32 figure, weight 500) above the 20 cap, so */
/*    the page and the Co-pilot each have one thing that reads first.        */
/*  · A sheet shadow and a tray (sunken well holding a white card).          */
/*  · Row texture: a neutral ROI meter per row; red only on named rows.      */
/* ======================================================================== */
const EXT = `
.input-group .affix{padding:0 var(--s3);color:var(--faint);font-size:12px;white-space:nowrap}
.x-root{--shell:#F1F0ED;--tray:#F7F6F3;--tray-line:#E8E6E1;--lift:0 1px 2px rgba(15,27,45,.05),0 10px 28px -12px rgba(15,27,45,.16);
  position:relative;overflow:hidden;display:flex;font-family:var(--font);font-size:13px;line-height:20px;color:var(--ink);background:var(--shell)}
.x-rail{width:64px;flex:none;display:flex;flex-direction:column;align-items:center;gap:var(--s1);padding:var(--s4) 0}
.x-logo{width:36px;height:36px;border-radius:10px;background:var(--ink);color:#FFFFFF;display:grid;place-items:center;margin-bottom:var(--s4)}
.x-ri{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:var(--muted)}
.x-ri.is-active{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(15,27,45,.06),0 0 0 1px var(--tray-line)}
.x-av{width:28px;height:28px;border-radius:var(--r-full);background:var(--tray);border:1px solid var(--tray-line);display:grid;place-items:center;font-size:11px;line-height:16px;font-weight:600;color:var(--ink-2);flex:none}
.x-av.is-sm{width:20px;height:20px;font-size:11px}
.x-av.is-me{background:var(--ink);border-color:var(--ink);color:#FFFFFF}
.x-rail .x-av.is-me{width:32px;height:32px;margin-top:var(--s2)}
.x-av.is-bot{background:var(--surface);color:var(--muted)}
.x-sheet{flex:1;min-width:0;display:flex;gap:var(--s6);margin:var(--s3) var(--s3) var(--s3) 0;background:var(--surface);border-radius:16px;border:1px solid var(--tray-line);padding:var(--s2) var(--s2) var(--s2) var(--s8)}
.x-report{flex:1;min-width:0;display:flex;flex-direction:column;padding:var(--s5) 0 var(--s4)}
.x-head{display:flex;align-items:flex-end;gap:var(--s2)}
.x-crumb{font-size:12px;line-height:16px;color:var(--faint)}
.x-display{font-size:28px;line-height:36px;font-weight:500;letter-spacing:-.02em;color:var(--ink);white-space:nowrap;margin-top:2px}
.x-tabs{display:flex;gap:var(--s6);border-bottom:1px solid var(--line);margin-top:var(--s4)}
.x-tab{height:40px;display:inline-flex;align-items:center;font-size:14px;font-weight:500;color:var(--muted);border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.x-tab.is-active{color:var(--ink);border-bottom-color:var(--ink)}
.x-toolbar{display:flex;align-items:center;gap:var(--s2);padding:var(--s4) 0}
.x-pill{font-size:12px;line-height:16px;padding:0 6px;border-radius:var(--r-full);background:var(--ink);color:#FFFFFF}
.x-card{flex:1;min-height:0;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden}
.x-grid{display:grid;align-items:center}
.x-th{height:40px;flex:none;background:var(--tray);border-bottom:1px solid var(--line)}
.x-th > span{padding:0 var(--s3);font-size:12px;line-height:16px;font-weight:500;color:var(--muted);white-space:nowrap;display:flex;align-items:center;gap:var(--s1)}
.x-th > span.is-num{justify-content:flex-end}
.x-th > span.is-sort{color:var(--ink)}
.x-body{flex:1;min-height:0;overflow:hidden}
.x-tr{height:44px;border-bottom:1px solid var(--line);position:relative}
.x-tr.is-named::before,.x-tr.is-done::before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:3px;border-radius:0 3px 3px 0;background:var(--danger)}
.x-tr.is-done::before{background:var(--success)}
.x-tr.is-check::before{background:#E89B0C}
.x-ok{color:var(--success-ink);display:inline-flex;align-items:center;gap:var(--s1)}
.x-td{padding:0 var(--s3);white-space:nowrap;overflow:hidden;min-width:0;height:100%;display:flex;align-items:center;gap:var(--s3)}
.x-td.is-num{justify-content:flex-end;font-variant-numeric:tabular-nums;color:var(--ink-2)}
.x-td.is-key{color:var(--ink);font-weight:500}
.x-td.is-cite{background:var(--primary-50);color:var(--primary-ink);font-weight:500}
.x-loss{color:var(--danger-ink)}
.x-warn{color:var(--warning-ink)}
.x-id{display:flex;flex-direction:column;min-width:0}
.x-nm{font-size:13px;line-height:20px;font-weight:500;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}
.x-team{font-size:12px;line-height:16px;color:var(--faint);white-space:nowrap}
.x-total .x-id,.x-total .x-td{flex-direction:row;align-items:center;gap:var(--s2)}
.x-meter{width:48px;height:4px;border-radius:var(--r-full);background:var(--tray);position:relative;flex:none;box-shadow:inset 0 0 0 1px var(--tray-line)}
.x-meter::after{content:"";position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:var(--line-2)}
.x-meter > i{position:absolute;top:0;bottom:0;border-radius:var(--r-full);background:var(--faint)}
.x-meter.is-loss > i{background:var(--danger)}
.x-total{height:44px;flex:none;border-top:1px solid var(--line);background:var(--tray)}
.x-total .x-td.is-num{color:var(--ink);font-weight:500}
.x-co{width:368px;flex:none;display:flex;flex-direction:column;background:var(--tray);border:1px solid var(--tray-line);border-radius:12px;overflow:hidden}
.x-co-h{height:64px;flex:none;display:flex;align-items:center;gap:var(--s3);padding:0 var(--s3) 0 var(--s4)}
.x-mark{width:32px;height:32px;border-radius:10px;background:var(--ink);color:#FFFFFF;display:grid;place-items:center;flex:none}
.x-mark.is-sm{width:20px;height:20px;border-radius:6px}
.x-co-t{display:flex;flex-direction:column}
.x-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-live .dot{color:var(--success);box-shadow:0 0 0 3px var(--success-50)}
.x-co-b{flex:1;min-height:0;display:flex;flex-direction:column;padding:0 var(--s3)}
.x-co-f{flex:none;padding:var(--s3)}
.x-co-f .input-group{background:var(--surface);border-color:var(--tray-line)}
.x-co-f.is-confirm{display:flex;align-items:center;gap:var(--s2);padding:var(--s4)}
.x-hero{background:var(--surface);border-radius:var(--r-lg);box-shadow:var(--lift);padding:var(--s5);display:flex;flex-direction:column}
.x-who{display:flex;align-items:center;gap:6px;white-space:nowrap;min-width:0}
.x-who-n{font-size:12px;line-height:16px;font-weight:500;color:var(--ink)}
.x-who-s{font-size:12px;line-height:16px;color:var(--muted);overflow:hidden;text-overflow:ellipsis}
.x-eyebrow{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:16px;font-weight:500;color:var(--danger-ink)}
.x-eyebrow.is-q{color:var(--muted);font-weight:400}
.x-figure{font-size:32px;line-height:40px;font-weight:500;letter-spacing:-.025em;color:var(--ink);white-space:nowrap;margin-top:var(--s2);font-variant-numeric:tabular-nums}
.x-figure small{font-size:14px;line-height:20px;font-weight:400;letter-spacing:0;color:var(--muted);margin-left:var(--s2)}
.x-say{font-size:14px;line-height:22px;color:var(--ink-2);margin-top:var(--s2)}
.x-say b{font-weight:500;color:var(--ink)}
.x-sub{font-size:12px;line-height:16px;color:var(--muted)}
.x-acts{display:flex;align-items:center;gap:var(--s3);margin-top:var(--s5)}
.x-btn-ink{background:var(--ink);color:#FFFFFF}
.x-btn-ink:hover{background:var(--ink-2)}
.x-link{font-size:13px}
.x-sec-l{font-size:12px;line-height:16px;color:var(--muted);padding:0 var(--s1) var(--s2)}
.x-also{margin-top:var(--s6);display:flex;flex-direction:column}
.x-also-r{height:44px;display:flex;align-items:center;gap:var(--s3);padding:0 var(--s3);background:var(--surface);border:1px solid var(--tray-line);border-radius:var(--r-md);text-align:left;width:100%}
.x-also-r + .x-also-r{margin-top:var(--s2)}
.x-co-b > .x-act:last-child{margin-bottom:var(--s3)}
.x-dot-loss{color:var(--danger)}
.x-dot-warn{color:#E89B0C}
.x-also-v{font-size:12px;line-height:16px;color:var(--muted);white-space:nowrap}
.x-act{margin-top:var(--s6);display:flex;flex-direction:column}
.x-act-r{display:flex;align-items:flex-start;gap:var(--s3);padding:var(--s2) var(--s1)}
.x-act-r + .x-act-r{border-top:1px solid var(--tray-line)}
.x-act-t{flex:1;font-size:12px;line-height:20px;color:var(--ink-2)}
.x-act-time{font-size:12px;line-height:20px;color:var(--faint);font-variant-numeric:tabular-nums}
.x-back{display:inline-flex;align-items:center;gap:var(--s1);font-size:12px;line-height:16px;color:var(--muted);align-self:flex-start;height:28px;padding:0 var(--s1)}
.x-work{display:flex;flex-direction:column;gap:var(--s1);margin-top:var(--s3);font-size:12px;line-height:16px;color:var(--muted)}
.x-work span{display:inline-flex;align-items:center;gap:6px}
.x-work svg{color:var(--success-ink)}
.x-prov{display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;color:var(--muted);padding:0 var(--s1) var(--s3);white-space:nowrap}
.x-ledger{background:var(--surface);border-radius:var(--r-lg);box-shadow:var(--lift);display:flex;flex-direction:column;overflow:hidden}
.x-ledger-top{padding:var(--s5) var(--s5) var(--s4);display:flex;flex-direction:column}
.x-ledger-top .x-sec-l{padding:0}
.x-ba{display:flex;align-items:baseline;gap:var(--s2);margin-top:var(--s1);white-space:nowrap}
.x-ba .now{font-size:32px;line-height:40px;font-weight:500;letter-spacing:-.025em;color:var(--ink);font-variant-numeric:tabular-nums}
.x-ba .unit{font-size:14px;line-height:20px;color:var(--muted)}
.x-strike{text-decoration:line-through}
.x-lrow{height:40px;display:flex;align-items:center;justify-content:space-between;padding:0 var(--s5);border-top:1px solid var(--line);font-size:13px;line-height:20px}
.x-lrow span:first-child{color:var(--muted)}
.x-lrow span:last-child{color:var(--ink);font-weight:500}
.x-terms{display:flex;align-items:center;gap:var(--s2);font-size:12px;line-height:16px;color:var(--muted);padding:var(--s4) var(--s1) 0}
.x-terms svg{color:var(--faint)}
.x-done{display:flex;align-items:center;gap:var(--s4)}
.x-done-t{display:flex;flex-direction:column;min-width:0}
.x-done-h{font-size:16px;line-height:24px;font-weight:600;color:var(--ink);white-space:nowrap}
.x-tick{width:40px;height:40px;border-radius:var(--r-full);background:var(--success-50);color:var(--success-ink);display:grid;place-items:center;flex:none;box-shadow:0 0 0 6px rgba(29,178,53,.06)}
.x-more{height:44px;display:flex;align-items:center;justify-content:space-between;margin-top:var(--s3);padding:0 var(--s3);border-radius:var(--r-md);border:1px solid var(--tray-line);background:var(--surface);font-size:13px;line-height:20px;font-weight:500;color:var(--ink-2)}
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

const TEAM: Record<string, string> = {
  'Sahil Kumar': 'Catalyst', 'Rohan Verma': 'Catalyst', 'Buvan Goyal': 'Mavericks', 'Neeraj Sharma': 'Mavericks', 'Gatik Bhatia': 'Sunrisers',
  'Jagjot Singh': 'Sunrisers', 'Vipul Thakur': 'Mavericks', 'Aditya Rawat': 'Catalyst', 'Divya Menon': 'Mavericks', 'Raj Kumar': 'Sunrisers',
  'Rohit Bisht': 'Trailblazers', 'Aman Gill': 'Sunrisers', 'Tanvi Desai': 'Trailblazers', 'Harsh Vardhan': 'Arbitrage', 'Pooja Bansal': 'Trailblazers',
  'Nikhil Rao': 'Sunrisers', 'Simran Kaur': 'Catalyst', 'Varun Malhotra': 'Trailblazers', 'Meera Joshi': 'Mavericks', 'Rahul Kumar': 'Trailblazers',
  'Kabir Mehta': 'Trailblazers', 'Dipak Patil': 'Trailblazers', 'Ananya Iyer': 'Sunrisers', 'Vishesh Bhasin': 'Sunrisers', 'Vikas Pratap': 'Trailblazers',
  'Ishabh Popli': 'Trailblazers', 'Arnav Sethi': 'Sunrisers', 'Ish Anand': 'Trailblazers', 'Karan Rawat': 'Trailblazers',
};
const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2);
void ON_TRACK;

/* ======================================================================== */
/* Shell — identical on every screen                                         */
/* ======================================================================== */

const W = 1440;
const H = 900;
const pin = (n?: number) => (n ? { 'data-pin': n } : {});
const COLS = '40px minmax(0,1fr) 112px 104px 104px 132px 60px 84px 72px';
const ROI_MAX = 25;

const NAV: [string, ReactNode][] = [
  ['Dashboard', <LayoutDashboard size={18} strokeWidth={1.5} />],
  ['Reporting', <BarChart3 size={18} strokeWidth={1.5} />],
  ['Campaigns', <Megaphone size={18} strokeWidth={1.5} />],
  ['Rule engine', <Zap size={18} strokeWidth={1.5} />],
  ['Teams', <Users size={18} strokeWidth={1.5} />],
  ['Landers', <FileText size={18} strokeWidth={1.5} />],
];
function NavRail() {
  return (
    <nav className="x-rail" data-name="Nav rail">
      <div className="x-logo" data-name="Logo">
        <Layers size={18} strokeWidth={1.75} />
      </div>
      {NAV.map(([n, ic]) => (
        <button key={n} className={`x-ri${n === 'Reporting' ? ' is-active' : ''}`} aria-label={n} data-name={`Nav · ${n}`}>
          {ic}
        </button>
      ))}
      <div className="grow" />
      <button className="x-ri" aria-label="Settings" data-name="Nav · Settings">
        <Settings size={18} strokeWidth={1.5} />
      </button>
      <div className="x-av is-me" data-name="Account">KS</div>
    </nav>
  );
}

function Header() {
  return (
    <>
      <div className="x-head" data-name="Page header">
        <div className="grow">
          <div className="x-crumb">Reporting</div>
          <div className="x-display">Facebook report</div>
        </div>
        <button className="btn btn-secondary" data-name="Button · View switcher">
          <Star size={16} strokeWidth={1.5} />
          Default view
          <ChevronDown size={16} strokeWidth={1.5} />
        </button>
        <button className="btn btn-secondary" data-name="Button · Spend alert">
          <BellRing size={16} strokeWidth={1.5} />
          Spend alert
        </button>
        <button className="btn btn-secondary btn-icon" aria-label="Notifications" data-name="Button · Notifications">
          <Bell size={16} strokeWidth={1.5} />
        </button>
      </div>
      <nav className="x-tabs" data-name="Level tabs">
        {['Teams', 'Media buyers', 'Category', 'Ad accounts', 'Campaigns', 'Ad sets', 'Ads'].map((t) => (
          <button key={t} className={`x-tab${t === 'Media buyers' ? ' is-active' : ''}`} data-name={`Tab · ${t}`}>
            {t}
          </button>
        ))}
      </nav>
      <div className="x-toolbar" data-name="Toolbar">
        <div className="input-group" style={{ width: 240 }} data-name="Input · Search">
          <Search size={16} strokeWidth={1.5} />
          <input placeholder="Search media buyers" />
        </div>
        <button className="btn btn-secondary" data-name="Button · Date range">
          <Calendar size={16} strokeWidth={1.5} />
          Today, until 10:14 ET
        </button>
        <button className="btn btn-secondary" data-name="Button · Filters">
          <Filter size={16} strokeWidth={1.5} />
          Filters
          <span className="x-pill">2</span>
        </button>
        <div className="grow" />
        <button className="btn btn-secondary" data-name="Button · Columns">
          <Columns3 size={16} strokeWidth={1.5} />
          Columns
        </button>
        <button className="btn btn-secondary btn-icon" aria-label="More" data-name="Button · More">
          <Ellipsis size={16} strokeWidth={1.5} />
        </button>
      </div>
    </>
  );
}

type RowState = { named?: string[]; cite?: string[]; done?: boolean };
function Table({ st, p }: { st: RowState; p?: { row?: number; meter?: number; cite?: number } }) {
  return (
    <div className="x-card" data-name="Report table">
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
        {BUYERS.map((b, i) => {
          const named = st.named?.includes(b.name);
          const done = st.done && i === 0;
          const cite = i === 0 ? st.cite ?? [] : [];
          const w = Math.min(1, Math.abs(b.roi) / ROI_MAX) * 50;
          return (
            <div
              key={b.name}
              className={`x-grid x-tr${done ? ' is-done' : named ? (b.name === 'Aditya Rawat' ? ' is-named is-check' : ' is-named') : ''}`}
              style={{ gridTemplateColumns: COLS }}
              data-name={`Row · ${b.name}`}
              {...(i === 0 ? pin(p?.row) : {})}
            >
              <span className="x-td">
                <span className="check" />
              </span>
              <span className="x-td">
                <span className="x-av">{initials(b.name)}</span>
                <span className="x-id">
                  <span className="x-nm">{b.name}</span>
                  {done ? (
                    <span className="x-team x-ok" data-name="Row · Budget lowered">
                      <Check size={12} strokeWidth={2} />
                      Budget now $10,000/day
                    </span>
                  ) : (
                    <span className="x-team">{TEAM[b.name]}</span>
                  )}
                </span>
              </span>
              <span className={`x-td is-num is-key${named && b.profit < 0 && !done ? ' x-loss' : ''}`}>{money(b.profit)}</span>
              <span className="x-td is-num">{money(b.spend)}</span>
              <span className="x-td is-num">{money(b.rev)}</span>
              <span className="x-td is-num" {...(i === 2 ? pin(p?.meter) : {})}>
                <span className={`x-meter${named && b.roi < 0 && !done ? ' is-loss' : ''}`}>
                  <i style={b.roi < 0 ? { right: '50%', width: `${w}%` } : { left: '50%', width: `${w}%` }} />
                </span>
                <span style={{ minWidth: 52, textAlign: 'right' }}>{pct(b.roi)}</span>
              </span>
              <span className="x-td is-num">{count(b.conv)}</span>
              <span className={`x-td is-num${cite.includes('epc') ? ' is-cite' : ''}${named && b.name === 'Aditya Rawat' ? ' x-warn' : ''}`}>{money(b.epc)}</span>
              <span className={`x-td is-num${cite.includes('cpc') ? ' is-cite' : ''}`} {...(cite.includes('cpc') ? pin(p?.cite) : {})}>
                {money(b.cpc)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="x-grid x-total" style={{ gridTemplateColumns: COLS }} data-name="Total">
        <span className="x-td" />
        <span className="x-td">
          <span className="x-nm">Total</span>
          <span className="x-team">29 buyers</span>
        </span>
        <span className="x-td is-num">{money(TOT.profit)}</span>
        <span className="x-td is-num">{money(TOT.spend)}</span>
        <span className="x-td is-num">{money(TOT.rev)}</span>
        <span className="x-td is-num">{pct(TOT.roi)}</span>
        <span className="x-td is-num">{count(TOT.conv)}</span>
        <span className="x-td is-num" />
        <span className="x-td is-num" />
      </div>
    </div>
  );
}

/* ======================================================================== */
/* Co-pilot — a tray inside the same sheet; one crafted card at a time       */
/* ======================================================================== */

function CoHead() {
  return (
    <div className="x-co-h" data-name="Co-pilot · Header">
      <span className="x-mark">
        <Compass size={16} strokeWidth={1.5} />
      </span>
      <div className="x-co-t grow">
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
    <div className="x-co-f" data-name="Co-pilot · Composer">
      <div className="input-group" data-name="Input · Ask">
        <input placeholder="Ask about these 29 buyers" />
        <button className="btn btn-ghost btn-sm btn-icon" aria-label="Send" data-name="Button · Send">
          <ArrowUp size={14} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
function Who({ name, sub }: { name: string; sub: string }) {
  return (
    <div className="x-who" data-name={`Entity · ${name}`}>
      <span className="x-av is-sm">{initials(name)}</span>
      <span className="x-who-n">{name}</span>
      <span className="x-who-s">· {sub}</span>
    </div>
  );
}

const ALSO = [
  { name: 'Rohan Verma', v: '$210 / hr', tone: 'loss' },
  { name: 'Aditya Rawat', v: 'Tracking looks off', tone: 'warn' },
];
function Also({ label = 'Also needs a look', pinN }: { label?: string; pinN?: number }) {
  return (
    <div className="x-also" data-name="Co-pilot · Also" {...pin(pinN)}>
      <div className="x-sec-l">{label}</div>
      {ALSO.map((a) => (
        <button key={a.name} className="x-also-r" data-name={`Next · ${a.name}`}>
          <span className={`dot x-dot-${a.tone}`} />
          <span className="x-nm grow">{a.name}</span>
          <span className="x-also-v">{a.v}</span>
          <ChevronRight size={16} strokeWidth={1.5} color="var(--faint)" />
        </button>
      ))}
    </div>
  );
}
const LOG = [
  { who: 'KS', me: true, text: 'You paused 3 ad sets for Meera Joshi, about $95/hr saved', t: '08:42' },
  { who: '', me: false, text: 'Mavericks passed its $9,000.00 spend alert', t: '07:15' },
];
function Activity({ fresh }: { fresh?: boolean }) {
  const rows = fresh ? [{ who: 'KS', me: true, text: 'You lowered Catalyst_Health_US to $10,000/day', t: '10:16' }, ...LOG] : LOG;
  return (
    <div className="x-act" data-name="Co-pilot · Activity">
      <div className="x-sec-l">Today</div>
      {rows.map((r) => (
        <div key={r.text} className="x-act-r">
          {r.me ? (
            <span className="x-av is-sm is-me">{r.who}</span>
          ) : (
            <span className="x-av is-sm is-bot">
              <BellRing size={12} strokeWidth={1.5} />
            </span>
          )}
          <span className="x-act-t">{r.text}</span>
          <span className="x-act-time">{r.t}</span>
        </div>
      ))}
    </div>
  );
}

function Shell({ children, foot, st, p }: { children: ReactNode; foot?: ReactNode; st: RowState; p?: { row?: number; meter?: number; cite?: number } }) {
  ensureCss();
  return (
    <div className="adxc x-root" style={{ width: W, height: H }} data-name="Facebook report">
      <NavRail />
      <div className="x-sheet" data-name="Sheet">
        <div className="x-report">
          <Header />
          <Table st={st} p={p} />
        </div>
        <aside className="x-co" data-name="Co-pilot · Panel">
          <CoHead />
          <div className="x-co-b" data-name="Co-pilot · Body">
            {children}
          </div>
          {foot ?? <Composer />}
        </aside>
      </div>
    </div>
  );
}

/* ---------- 01 · Needs attention ---------- */
function S01() {
  return (
    <Shell st={{ named: ['Sahil Kumar', 'Rohan Verma', 'Aditya Rawat'] }} p={{ row: 5, meter: 6 }}>
      <div className="x-hero" data-name="Co-pilot · Lead finding" {...pin(1)}>
        <Who name="Sahil Kumar" sub="Catalyst_Health_US" />
        <div className="x-eyebrow" style={{ marginTop: 16 }}>
          <span className="dot" />
          Losing since 06:00
        </div>
        <div className="x-figure" {...pin(2)}>
          $540<small>an hour</small>
        </div>
        <p className="x-say">Still spending at {pct(-24.31)} ROI. Lowering the budget stops most of the loss today.</p>
        <div className="x-acts" {...pin(3)}>
          <button className="btn x-btn-ink" data-name="Button · Review budget change">
            Review budget change
          </button>
          <button className="btn btn-secondary" data-name="Button · Why">
            Why?
          </button>
        </div>
      </div>
      <Also pinN={4} />
      <Activity />
    </Shell>
  );
}

/* ---------- 02 · Why ---------- */
function S02() {
  return (
    <Shell st={{ named: ['Sahil Kumar'], cite: ['cpc', 'epc'] }} p={{ cite: 4 }}>
      <button className="x-back" data-name="Button · Back to brief">
        <ChevronLeft size={14} strokeWidth={1.5} />
        Back
      </button>
      <div className="x-hero" style={{ marginTop: 4 }} data-name="Co-pilot · Answer">
        <div className="x-eyebrow is-q">Why is Sahil losing?</div>
        <div className="x-work" {...pin(1)} data-name="Work done">
          <span>
            <Check size={12} strokeWidth={2} /> Read 11 hourly rows
          </span>
          <span>
            <Check size={12} strokeWidth={2} /> Compared with before 06:00
          </span>
        </div>
        <div className="x-figure" {...pin(2)}>
          $0.93<small>per click, was $0.71</small>
        </div>
        <p className="x-say" {...pin(3)}>
          Clicks got <b>31% dearer</b> at 06:00, but each visit still earns $0.70. Every click now loses money.
        </p>
        <div className="x-acts">
          <button className="btn x-btn-ink" data-name="Button · Review budget change">
            Review budget change
          </button>
          <button className="btn btn-link x-link" data-name="Button · How I got this">
            How I got this
          </button>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- 03 · Confirm before Meta ---------- */
function S03() {
  const foot = (
    <div className="x-co-f is-confirm" data-name="Co-pilot · Confirm footer">
      <button className="btn btn-secondary" data-name="Button · Cancel">
        Cancel
      </button>
      <button className="btn x-btn-ink grow" data-name="Button · Confirm on Meta" {...pin(3)}>
        Lower budget on Meta
      </button>
    </div>
  );
  return (
    <Shell foot={foot} st={{ named: ['Sahil Kumar'] }}>
      <button className="x-back" data-name="Button · Back to why">
        <ChevronLeft size={14} strokeWidth={1.5} />
        Back
      </button>
      <div className="x-prov" style={{ marginTop: 4 }}>
        <span className="x-mark is-sm">
          <Compass size={12} strokeWidth={1.5} />
        </span>
        Proposed by Co-pilot at 10:15, from the click-cost rise
      </div>
      <div className="x-ledger" data-name="Co-pilot · Ledger" {...pin(1)}>
        <div className="x-ledger-top">
          <div className="x-sec-l">New daily budget</div>
          <div className="x-ba">
            <span className="now">$10,000</span>
            <span className="unit">/ day</span>
          </div>
          <div className="x-sub">
            was <span className="x-strike">$20,000</span> · about $2,400 less loss by midnight
          </div>
        </div>
        <div className="x-lrow">
          <span>Campaign</span>
          <span>Catalyst_Health_US</span>
        </div>
        <div className="x-lrow">
          <span>Media buyer</span>
          <span>Sahil Kumar</span>
        </div>
        <div className="x-lrow">
          <span>Ad account</span>
          <span>Catalyst · US 04</span>
        </div>
      </div>
      <div className="x-terms" {...pin(2)}>
        <ShieldCheck size={14} strokeWidth={1.5} />
        Sent only when you confirm · undo for 30 min
      </div>
    </Shell>
  );
}

/* ---------- 04 · Applied, with undo ---------- */
function S04() {
  return (
    <Shell st={{ done: true }} p={{ row: 3 }}>
      <div className="x-hero" data-name="Co-pilot · Applied" {...pin(1)}>
        <div className="x-done">
          <span className="x-tick">
            <Check size={18} strokeWidth={2} />
          </span>
          <div className="x-done-t">
            <div className="x-done-h">Budget lowered to $10,000/day</div>
            <div className="x-sub" style={{ marginTop: 2 }}>Confirmed by Meta at 10:16 · about $2,400 less loss by midnight</div>
          </div>
        </div>
        <div className="x-acts" {...pin(2)}>
          <button className="btn btn-secondary" data-name="Button · Undo">
            <Undo2 size={16} strokeWidth={1.5} />
            Undo until 10:46
          </button>
        </div>
      </div>
      <button className="x-more" data-name="Button · 2 more findings" {...pin(4)}>
        2 more findings
        <ChevronDown size={16} strokeWidth={1.5} />
      </button>
      <Activity fresh />
    </Shell>
  );
}

const PAGE = 'report';
const screens: DesignScreen[] = [
  {
    id: 'brief',
    name: '01 Report · what needs you',
    short: 'Brief',
    page: PAGE,
    C: S01,
    pins: [
      { n: 1, tech: 'elevation', what: 'The lead finding is the only lifted card, inside the Co-pilot tray inside the sheet.', why: 'Three value steps (shell → sheet → tray → card) give depth; the one lifted object is the one that speaks.', against: 'A second lifted card would split attention; findings 2–3 stay flat lines.' },
      { n: 2, tech: 'scale-contrast', what: '$540 an hour at 32px, the largest figure on the page, in ink not red.', why: 'Read first, without an alarm; red is a small eyebrow dot and the named rows.', against: 'A big ink figure can read as a gain; the red eyebrow "Losing since 06:00" sits right above it.' },
      { n: 3, tech: 'one-primary', what: 'One ink-filled button, one outline "Why?".', why: 'A near-black primary, as in the owner’s references, keeps blue for links and focus.', against: 'Departs from brand-blue primary; raised to the owner as an open decision.' },
      { n: 4, tech: 'similarity', what: 'Named buyers carry a red edge in the table and a red dot in the Co-pilot (amber for the tracking check).', why: 'Finding and row read as one thing; colour only on the 3 rows named.', against: 'Buvan and Neeraj are negative too but not named, so they stay ink.' },
      { n: 5, tech: 'common-region', what: 'The row: initials, name over team, and a red edge on Sahil’s row.', why: 'Each row gets an identity anchor, like the owner’s Brightly reference.', against: 'Two-line identity costs height; rows are 44 and 12 still fit.' },
      { n: 6, tech: 'visual-association', what: 'A diverging ROI meter in every row: grey bar right of centre for profit, left for loss; red only on named rows.', why: 'The ranking is seen before it is read (Vercel ranked panels, Taskory progress bars).', against: 'Bars are capped at ±25% ROI so an outlier can’t flatten the rest.' },
    ],
  },
  {
    id: 'why',
    name: '02 Co-pilot · why',
    short: 'Why',
    page: PAGE,
    C: S02,
    pins: [
      { n: 1, tech: 'instant-feedback', what: 'Two ticked steps: what the Co-pilot read and compared.', why: 'Work is visible (Amplitude) without a "How I got this" block.', against: 'While running, the same line shows a spinner on the current step.' },
      { n: 2, tech: 'scale-contrast', what: '$0.93 per click, was $0.71: the one proof number, large.', why: 'The cause is a number you can see, then a sentence that explains it.', against: '—' },
      { n: 3, tech: 'reading-path', what: 'One sentence with the cause in medium weight.', why: 'Number → reason → action, in that order.', against: '—' },
      { n: 4, tech: 'common-region', what: 'Sahil’s CPC and EPC cells tint blue in the table.', why: 'The claim points at the exact cells it rests on (AC 12).', against: 'If the cited column is scrolled off, it scrolls into view first.' },
    ],
  },
  {
    id: 'confirm',
    name: '03 Confirm before Meta',
    short: 'Confirm',
    page: PAGE,
    C: S03,
    pins: [
      { n: 1, tech: 'isolation', what: 'A ledger card: the new budget large, the old struck through, then quiet Campaign / Buyer / Account rows.', why: 'Mercury’s approve card: the amount is the thing; the rest is where it applies.', against: 'Editing the figure opens an input in place (not drawn).' },
      { n: 2, tech: 'progressive-disclosure', what: 'One line: nothing changes on Meta until you confirm · undo for 30 min.', why: 'Safety in one sentence, not a stack of callouts.', against: '—' },
      { n: 3, tech: 'one-primary', what: 'The confirm button fills the footer: Lower budget on Meta.', why: 'Names the action and where it lands.', against: '—' },
    ],
  },
  {
    id: 'applied',
    name: '04 Applied · undo',
    short: 'Applied',
    page: PAGE,
    C: S04,
    pins: [
      { n: 1, tech: 'instant-feedback', what: 'A green tick with a soft halo: Budget lowered to $10,000/day, confirmed by Meta at 10:16.', why: 'The change landed, where and when, in one line.', against: 'A Meta rejection reuses this card with a danger icon and Retry.' },
      { n: 2, tech: 'signifier', what: 'One Undo, with its deadline in the label.', why: 'No countdown digits, no second Undo in a toast.', against: 'After 10:46 it becomes "Restore budget", a new confirm.' },
      { n: 3, tech: 'similarity', what: 'Sahil’s row turns from a red edge to a green edge with a "Budget $10,000/day" chip.', why: 'The canvas reacts to what the Co-pilot changed.', against: 'Chips clear at midnight; history keeps them.' },
      { n: 4, tech: 'progressive-disclosure', what: 'Remaining findings collapse to "2 more findings"; the activity log gains the new line at the top.', why: 'The job ends calmly with a record, and the next step is one click away.', against: '—' },
    ],
  },
];

export const ADUNBOX_DIR_C: FinalDesign = {
  kit: '',
  direction: 'A',
  by: 'jules',
  frame: { w: 1440, h: 900 },
  intents: [
    { op: 'differentiate', text: 'One lifted card in the Co-pilot and one large figure per screen; red only on the named rows and a small eyebrow.' },
    { op: 'group', text: 'Shell → sheet → tray → card: the report and the Co-pilot share one sheet, so the Co-pilot belongs to the page.' },
    { op: 'sequence', text: 'Needs attention → why → confirm → applied, one decision per screen.' },
    { op: 'infer', text: 'Without being told, a buyer sees what the Co-pilot read, what will change on Meta, and how to undo it.' },
  ],
  iris: [
    { op: 'differentiate', technique: 'elevation', why: 'Only the lead card is lifted; depth from value steps elsewhere.', example: 'owner-taskory-teams-tasks' },
    { op: 'differentiate', technique: 'scale-contrast', why: 'A 32px proportional figure per Co-pilot state; the page title at 28.', example: 'mercury-transactions-overview' },
    { op: 'group', technique: 'common-region', why: 'Rows carry identity (initials, team) and the named row is edged; cited cells tint.', example: 'owner-brightly-attendance-table' },
    { op: 'infer', technique: 'visual-association', why: 'Diverging ROI meter per row.', example: 'vercel-analytics-ranked-panels' },
    { op: 'sequence', technique: 'one-primary', why: 'One ink primary per state.', example: 'owner-brightly-attendance-table' },
    { op: 'infer', technique: 'progressive-disclosure', why: 'Method behind one link; ledger card for money.', example: 'mercury-agent-approve-transfer' },
  ],
  screens,
  handover: {
    served: ['Co-pilot leads with one finding about the rows on screen', 'Why with visible work and cited cells', 'Ledger confirm before Meta', 'Applied with one Undo and the canvas reacting', '12 rows visible with the Co-pilot open'],
    open: [
      'Ink (navy #0F1B2D) primary instead of brand blue: owner to decide (blue kept for links, focus, cited cells).',
      'Light rail on the shell instead of the navy rail.',
      'Table figures in Inter tabular figures, not JetBrains Mono (v1.1 says mono).',
      'Warm-neutral shell #F1F0ED is outside v1.1 tokens.',
    ],
  },
  components: [
    { component: 'data-table', verdict: 'adapt', reason: 'Rounded container with tinted header, 44px rows with initials + name/team identity, diverging ROI meter, row edge for named/done rows.' },
    { component: 'tabs', verdict: 'adapt', reason: 'Underline tabs without counts, ink active.' },
    { component: 'ai-insight-card', verdict: 'new', reason: 'Lifted lead card: entity, eyebrow, 32px figure, one sentence, two actions.' },
    { component: 'confirm-dialog', verdict: 'adapt', reason: 'Ledger card: provenance line, big new amount, quiet rows, one-line terms, footer with one primary.' },
  ],
  allowShift: [{ text: 'Sahil Kumar', why: 'The applied chip sits beside the name on 04.' }],
  prototype: {
    start: 'brief',
    flowName: 'Find the leak → why → lower budget → undo',
    links: [
      { from: { screen: 'brief', layer: 'Button · Why' }, action: 'navigate', to: 'why', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Only the Co-pilot body and the cited cells change.' },
      { from: { screen: 'brief', layer: 'Button · Review budget change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Straight to the decision for a buyer who already knows why.' },
      { from: { screen: 'why', layer: 'Button · Review budget change' }, action: 'navigate', to: 'confirm', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Same action as on the brief.' },
      { from: { screen: 'why', layer: 'Button · Back to brief' }, action: 'back', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Back is quicker than forward.' },
      { from: { screen: 'confirm', layer: 'Button · Back to why' }, action: 'back', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Returns to wherever the buyer came from.' },
      { from: { screen: 'confirm', layer: 'Button · Cancel' }, action: 'navigate', to: 'brief', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Nothing was sent.' },
      { from: { screen: 'confirm', layer: 'Co-pilot · Panel' }, trigger: 'key', key: 'Escape', action: 'navigate', to: 'brief', animation: { type: 'dissolve', ms: 150, easing: 'ease-out' }, why: 'Escape is Cancel, never Confirm.' },
      { from: { screen: 'confirm', layer: 'Button · Confirm on Meta' }, action: 'navigate', to: 'applied', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'The ledger becomes the receipt; the row edge turns green.' },
      { from: { screen: 'applied', layer: 'Button · Undo' }, action: 'navigate', to: 'brief', animation: { type: 'dissolve', ms: 200, easing: 'ease-out' }, why: 'Undo restores the budget and the brief.' },
    ],
    static: [
      { layer: 'Button · How I got this', why: 'Opens the method in the same card; outside these 4 screens.' },
      { layer: 'Next · Rohan Verma', why: 'Opens his finding in the same card.' },
      { layer: 'Next · Aditya Rawat', why: 'Opens the tracking check in the same card.' },
      { layer: 'Button · 2 more findings', why: 'Expands the list in place.' },
      { layer: 'Input · Ask', why: 'Typed questions land in the same answer card.' },
    ],
    by: 'elena',
  },
};
