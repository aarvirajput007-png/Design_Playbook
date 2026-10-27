import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import {
  BatteryFull,
  Bell,
  ChartLine,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FolderKanban,
  Headphones,
  Home,
  Layers,
  Lock,
  Menu,
  MoreVertical,
  Plus,
  Search,
  Settings,
  Share,
  Signal,
  Sparkles,
  Star,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { PLATFORM_FONT } from '../lib/platform';
import type { Platform, Variation } from '../types';
import { Icon } from '../renderers/util';

/**
 * In-context scenes. Each variation is placed where real products put that pattern, following:
 *  - Google's Sign in with Google branding guidelines (G button above the email form, equal prominence)
 *  - Apple HIG (large titles, inset grouped lists, bottom-pinned primary action, Sign in with Apple first)
 *  - Material 3 (top app bars, text + filled bottom bar in sign-in flows, extended FAB on scrolling lists)
 * Overlay renderers (modal, toast, bottom sheet) draw their own screen, so they skip this.
 */
export const HAS_CONTEXT = new Set(['button', 'input', 'dropdown', 'toggle', 'checkbox', 'table', 'card', 'list-row', 'avatar', 'accordion', 'progress', 'checklist', 'options', 'segmented', 'banner', 'search', 'empty']);

/* ---------- tokens per platform ---------- */
const WEB = { ink: '#0f1115', sub: '#5b6170', faint: '#8a909c', line: '#e6e7eb', field: '#d4d6dc', bg: '#fafafa', accent: '#3b5bdb' };
const IOS = { label: '#000000', sub: 'rgba(60,60,67,0.6)', sep: 'rgba(60,60,67,0.18)', grouped: '#f2f2f7', blue: '#007aff', fill: 'rgba(118,118,128,0.12)' };
const M3 = { on: '#1d1b20', onVar: '#49454f', surface: '#fef7ff', container: '#f3edf7', primary: '#6750a4', outline: '#79747e', outlineVar: '#cac4d0', secondary: '#e8def8' };

/* ---------- brands ---------- */
/** Fictional products the scenes are dressed as, so examples don't all look like one app. */
interface Brand {
  name: string;
  domain: string;
  color: string;
  shape: 'circle' | 'squircle' | 'square';
  headline: [string, string];
  tagline: string;
  /** Customer quote for the auth brand panel: text, person, role. */
  quote: [string, string, string];
}
const BRANDS: Brand[] = [
  { name: 'Orbit', domain: 'orbit.so', color: '#111827', shape: 'squircle', headline: ['Plan, build and ship', 'in one place'], tagline: 'Roadmaps, issues and releases together, so your team ships faster.' , quote: ['We cut our release cycle from three weeks to four days.', 'Maya Chen', 'VP Engineering, Northstar'] },
  { name: 'Northwind', domain: 'northwind.app', color: '#0f766e', shape: 'squircle', headline: ['Every order, every', 'warehouse, one view'], tagline: 'Inventory, fulfilment and shipping for growing commerce teams.' , quote: ['Every warehouse finally works from the same numbers.', 'Daniel Ortiz', 'Head of Ops, Fernway'] },
  { name: 'Lumen', domain: 'lumen.io', color: '#6d28d9', shape: 'circle', headline: ['Analytics your whole', 'team can act on'], tagline: 'Product analytics that turns events into clear decisions.' , quote: ['The first analytics tool our PMs open without being asked.', 'Priya Nair', 'Director of Product, Halo'] },
  { name: 'Fieldnote', domain: 'fieldnote.co', color: '#ea580c', shape: 'square', headline: ['Research that never', 'gets lost again'], tagline: 'Interviews, notes and insights in one searchable place.' , quote: ['Six years of research, searchable in seconds.', 'Tom Becker', 'Research Lead, Arcade'] },
  { name: 'Kite', domain: 'kitepay.com', color: '#2563eb', shape: 'squircle', headline: ['Get paid faster,', 'everywhere you sell'], tagline: 'Payments, invoicing and payouts for modern businesses.' , quote: ['Payouts that used to take a week now land the next morning.', 'Aisha Khan', 'Founder, Loom & Leaf'] },
  { name: 'Harbor', domain: 'harborhq.com', color: '#0e7490', shape: 'circle', headline: ['Hire, onboard and pay', 'from one calm place'], tagline: 'People operations for teams from 10 to 1,000.' , quote: ['Onboarding 40 people a month without a single spreadsheet.', 'Lucas Meyer', 'People Ops, Brightline'] },
  { name: 'Mosaic', domain: 'mosaic.design', color: '#db2777', shape: 'squircle', headline: ['Where design teams', 'critique and ship'], tagline: 'Plan, review and hand off design work without the chaos.' , quote: ['Critiques went from scattered threads to one clear decision.', 'Sofia Rossi', 'Design Manager, Parallel'] },
];
/** Same variation, same brand: stable across renders, varied across the library. */
function brandFor(v: Variation): Brand {
  let h = 0;
  for (const ch of v.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return BRANDS[h % BRANDS.length];
}
const BrandCtx = createContext<Brand>(BRANDS[0]);
/**
 * Brand for strings built while a scene function runs. Scenes are plain functions called synchronously
 * inside ContextScene's render, so this is set before any of them read it; components use BrandCtx instead.
 */
let B: Brand = BRANDS[0];

type Slot = 'fit' | 'fill' | 'stretch';
/** Wraps the rendered component: `fill` makes it as wide as its column, `stretch` also widens buttons inside it. */
function C({ children, mode = 'fit', style }: { children: ReactNode; mode?: Slot; style?: CSSProperties }) {
  return (
    <div className={mode === 'fit' ? 'ctx-fit' : mode === 'fill' ? 'ctx-fill' : 'ctx-fill ctx-stretch'} style={style}>
      {children}
    </div>
  );
}

/* ---------- device frames ---------- */
function Browser({ path, children, bg = '#fff', h = 500 }: { path: string; children: ReactNode; bg?: string; h?: number }) {
  const brand = useContext(BrandCtx);
  return (
    <div className="flex flex-col overflow-hidden" style={{ width: 760, height: h, borderRadius: 12, border: '1px solid #e4e7ec', background: bg, boxShadow: '0 16px 40px -16px rgba(16,24,40,0.22)', fontFamily: PLATFORM_FONT.web, color: WEB.ink }}>
      <div className="flex shrink-0 items-center" style={{ height: 36, gap: 12, padding: '0 12px', background: '#f6f7f9', borderBottom: '1px solid #eaecf0' }}>
        <div className="flex" style={{ gap: 6 }}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <span key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
          ))}
        </div>
        <div className="flex flex-1 items-center justify-center" style={{ gap: 6, height: 24, borderRadius: 7, background: '#fff', border: '1px solid #eaecf0', fontSize: 12, color: WEB.sub }}>
          <Lock size={10} />
          {brand.domain}/{path}
        </div>
        <div style={{ width: 50 }} />
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

function Phone({ platform, children, bg }: { platform: Platform; children: ReactNode; bg: string }) {
  const ios = platform === 'ios';
  return (
    <div className="relative flex flex-col overflow-hidden" style={{ width: 320, height: 660, borderRadius: ios ? 46 : 36, border: '9px solid #16181d', background: bg, boxShadow: '0 20px 50px -20px rgba(16,24,40,0.45)', fontFamily: PLATFORM_FONT[platform], color: ios ? IOS.label : M3.on }}>
      <div className="relative flex shrink-0 items-center justify-between" style={{ height: ios ? 46 : 32, padding: ios ? '0 26px 0 30px' : '0 18px', fontSize: ios ? 15 : 13, fontWeight: ios ? 600 : 500 }}>
        <span>9:41</span>
        {ios ? (
          <span className="absolute left-1/2 -translate-x-1/2" style={{ top: 10, width: 100, height: 28, borderRadius: 14, background: '#16181d' }} />
        ) : (
          <span className="absolute left-1/2 -translate-x-1/2" style={{ top: 9, width: 12, height: 12, borderRadius: 6, background: '#16181d' }} />
        )}
        <span className="flex items-center" style={{ gap: 4 }}>
          <Signal size={14} />
          <Wifi size={14} />
          <BatteryFull size={ios ? 22 : 16} />
        </span>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
      <div className="flex shrink-0 items-center justify-center" style={{ height: ios ? 22 : 18 }}>
        <span style={{ width: ios ? 118 : 96, height: ios ? 5 : 4, borderRadius: 3, background: '#000', opacity: ios ? 1 : 0.8 }} />
      </div>
    </div>
  );
}

/* ---------- web building blocks ---------- */
function Logo({ size = 28 }: { size?: number }) {
  const brand = useContext(BrandCtx);
  const radius = brand.shape === 'circle' ? size / 2 : brand.shape === 'square' ? size * 0.16 : size * 0.3;
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: radius, background: brand.color, color: '#fff', fontSize: size * 0.52, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1 }}>
      {brand.name[0]}
    </span>
  );
}

function BrandName() {
  return <>{useContext(BrandCtx).name}</>;
}

function WField({ label, value, placeholder, type, right }: { label: string; value?: string; placeholder?: string; type?: 'password'; right?: string }) {
  return (
    <div className="flex flex-col" style={{ gap: 6 }}>
      <div className="flex justify-between" style={{ fontSize: 13, fontWeight: 500, color: '#344054' }}>
        <span>{label}</span>
        {right && <span style={{ color: WEB.accent }}>{right}</span>}
      </div>
      <div className="flex items-center" style={{ height: 40, borderRadius: 8, border: `1px solid ${WEB.field}`, background: '#fff', padding: '0 12px', fontSize: 14, color: value ? WEB.ink : WEB.faint, boxShadow: '0 1px 2px rgba(16,24,40,0.04)' }}>
        {type === 'password' && value ? '•'.repeat(value.length) : (value ?? placeholder)}
      </div>
    </div>
  );
}

function WButton({ label, kind = 'dark', w = '100%' }: { label: string; kind?: 'dark' | 'light' | 'muted'; w?: number | string }) {
  const s = {
    dark: { background: WEB.ink, color: '#fff', border: `1px solid ${WEB.ink}` },
    light: { background: '#fff', color: WEB.ink, border: `1px solid ${WEB.field}` },
    muted: { background: '#f2f3f5', color: WEB.faint, border: '1px solid #f2f3f5' },
  }[kind];
  return (
    <div className="flex shrink-0 items-center justify-center" style={{ height: 36, width: w, borderRadius: 8, fontSize: 14, fontWeight: 500, ...s }}>
      {label}
    </div>
  );
}

function OrDivider() {
  return (
    <div className="flex items-center" style={{ gap: 12, fontSize: 12, color: WEB.faint }}>
      <span className="h-px flex-1" style={{ background: WEB.line }} />
      or
      <span className="h-px flex-1" style={{ background: WEB.line }} />
    </div>
  );
}

/** Centred auth column on a quiet background: logo, heading, form, footer link. */
/**
 * Split auth page, as on Linear, Vercel or Stripe: the form on the left, a brand panel with social proof
 * on the right. Every auth scene shares it, so variations differ only in the component being shown.
 */
function Auth({ path, title, sub, children, footer }: { path: string; title: string; sub?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Browser path={path} h={560}>
      <div className="flex min-h-0 flex-1">
        <div className="flex flex-1 flex-col" style={{ padding: '22px 36px' }}>
          <span className="flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 600 }}>
            <Logo size={24} /> <BrandName />
          </span>
          <div className="flex flex-1 flex-col justify-center">
            <div className="flex flex-col" style={{ width: 300, gap: 16 }}>
              <div className="flex flex-col" style={{ gap: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.4 }}>{title}</span>
                {sub && <span style={{ fontSize: 13.5, color: WEB.sub, lineHeight: 1.45 }}>{sub}</span>}
              </div>
              {children}
              {footer && <div style={{ fontSize: 13, color: WEB.sub }}>{footer}</div>}
            </div>
          </div>
        </div>
        <BrandPanel />
      </div>
    </Browser>
  );
}

function BrandPanel() {
  const b = useContext(BrandCtx);
  return (
    <div className="relative flex shrink-0 flex-col justify-end overflow-hidden" style={{ width: 330, margin: 8, borderRadius: 10, padding: 24, color: '#fff', background: `radial-gradient(120% 90% at 100% 0%, ${b.color}cc 0%, ${b.color} 45%, #0b0b10 120%)` }}>
      {/* soft grid texture */}
      <div className="absolute inset-0" style={{ opacity: 0.12, backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '28px 28px', maskImage: 'linear-gradient(to bottom, black, transparent 70%)' }} />
      <div className="relative flex flex-col" style={{ gap: 16 }}>
        <span style={{ fontSize: 19, fontWeight: 500, lineHeight: 1.35, letterSpacing: -0.2 }}>“{b.quote[0]}”</span>
        <div className="flex items-center" style={{ gap: 10 }}>
          <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: 'rgba(255,255,255,0.18)', fontSize: 12, fontWeight: 600 }}>
            {b.quote[1].split(' ').map((w) => w[0]).join('')}
          </span>
          <div className="flex flex-col" style={{ fontSize: 12.5, lineHeight: 1.35 }}>
            <span style={{ fontWeight: 600 }}>{b.quote[1]}</span>
            <span style={{ opacity: 0.75 }}>{b.quote[2]}</span>
          </div>
        </div>
        <div className="flex items-center justify-between" style={{ marginTop: 6, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.18)', fontSize: 11.5, opacity: 0.8 }}>
          <span>Trusted by 4,000+ teams</span>
          <span className="flex" style={{ gap: 2 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={11} fill="#fff" color="#fff" />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

const A = ({ children }: { children: ReactNode }) => <span style={{ color: WEB.ink, fontWeight: 500, textDecoration: 'underline', textUnderlineOffset: 3 }}>{children}</span>;

/** Product app frame: sidebar + main column, as in Linear, Stripe or Vercel dashboards. */
function AppFrame({ path, active, children, workspace }: { path: string; active: string; children: ReactNode; workspace?: ReactNode }) {
  const nav: [string, typeof Home][] = [
    ['Home', Home],
    ['Projects', FolderKanban],
    ['Analytics', ChartLine],
    ['Customers', Users],
    ['Billing', CreditCard],
    ['Settings', Settings],
  ];
  return (
    <Browser path={path}>
      <div className="flex min-h-0 flex-1">
        <aside data-ctx-side className="flex shrink-0 flex-col" style={{ width: 176, padding: '14px 10px', gap: 2, background: '#f7f7f8', borderRight: `1px solid ${WEB.line}` }}>
          <div style={{ marginBottom: 12 }}>
            {workspace ?? (
              <div className="flex items-center" style={{ gap: 8, padding: '0 6px', fontSize: 13, fontWeight: 600 }}>
                <Logo size={22} /> <BrandName />
              </div>
            )}
          </div>
          {nav.map(([t, I]) => (
            <div key={t} className="flex items-center" style={{ gap: 9, padding: '6px 8px', borderRadius: 6, fontSize: 13, fontWeight: 500, color: t === active ? WEB.ink : WEB.sub, background: t === active ? '#ebebee' : undefined }}>
              <I size={15} strokeWidth={1.9} />
              {t}
            </div>
          ))}
        </aside>
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</main>
      </div>
    </Browser>
  );
}

function PageHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center" style={{ gap: 12, padding: '18px 24px 14px' }}>
      <div className="flex flex-col" style={{ gap: 2 }}>
        <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.2 }}>{title}</span>
        {sub && <span style={{ fontSize: 13, color: WEB.sub }}>{sub}</span>}
      </div>
      <div className="ml-auto flex items-center" style={{ gap: 8 }}>
        {right}
      </div>
    </div>
  );
}

function Kpi({ label, value, delta, up = true }: { label: string; value: string; delta: string; up?: boolean }) {
  return (
    <div className="flex flex-1 flex-col" style={{ gap: 6, padding: 14, borderRadius: 10, border: `1px solid ${WEB.line}` }}>
      <span style={{ fontSize: 12, color: WEB.sub }}>{label}</span>
      <div className="flex items-baseline" style={{ gap: 8 }}>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: -0.3 }}>{value}</span>
        <span style={{ fontSize: 12, fontWeight: 500, color: up ? '#079455' : '#d92d20' }}>{delta}</span>
      </div>
    </div>
  );
}

function AreaChart({ h = 120 }: { h?: number }) {
  const pts = [38, 44, 40, 52, 49, 61, 58, 70, 66, 78, 74, 86];
  const w = 520;
  const d = pts.map((p, i) => `${(i / (pts.length - 1)) * w},${h - (p / 100) * h}`).join(' L');
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="ctx-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={WEB.accent} stopOpacity="0.22" />
          <stop offset="1" stopColor={WEB.accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`M${d} L${w},${h} L0,${h}Z`} fill="url(#ctx-area)" />
      <path d={`M${d}`} fill="none" stroke={WEB.accent} strokeWidth="2" />
    </svg>
  );
}

const GRADS = ['linear-gradient(135deg,#c7d2fe,#fbcfe8)', 'linear-gradient(135deg,#bae6fd,#a7f3d0)', 'linear-gradient(135deg,#fde68a,#fecaca)', 'linear-gradient(135deg,#ddd6fe,#bfdbfe)'];

/* ---------- iOS building blocks ---------- */
function IosNav({ title, back, trailing, large = true }: { title: string; back?: string; trailing?: ReactNode; large?: boolean }) {
  return (
    <div className="flex shrink-0 flex-col" style={{ padding: '0 16px' }}>
      <div className="relative flex items-center justify-between" style={{ height: 44, fontSize: 17, color: IOS.blue }}>
        <span className="flex items-center" style={{ gap: 2, marginLeft: back ? -6 : 0 }}>
          {back && <ChevronLeft size={24} strokeWidth={2.4} />}
          {back}
        </span>
        {!large && (
          <span className="absolute left-1/2 -translate-x-1/2" style={{ fontWeight: 600, color: IOS.label }}>
            {title}
          </span>
        )}
        <span className="flex items-center" style={{ gap: 16 }}>
          {trailing}
        </span>
      </div>
      {large && <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: 0.3, lineHeight: '40px', paddingBottom: 6 }}>{title}</span>}
    </div>
  );
}

function IosGroup({ header, footer, children }: { header?: string; footer?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col" style={{ gap: 6, padding: '0 16px' }}>
      {header && <span style={{ fontSize: 13, color: IOS.sub, textTransform: 'uppercase', padding: '0 16px', letterSpacing: 0.2 }}>{header}</span>}
      <div className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
        {children}
      </div>
      {footer && <span style={{ fontSize: 13, color: IOS.sub, padding: '0 16px', lineHeight: 1.35 }}>{footer}</span>}
    </div>
  );
}

function IosCell({ label, value, placeholder, chevron, icon, iconBg, last }: { label?: string; value?: string; placeholder?: string; chevron?: boolean; icon?: string; iconBg?: string; last?: boolean }) {
  return (
    <div className="flex items-center" style={{ minHeight: 44, paddingLeft: 16, gap: 12 }}>
      {icon && (
        <span className="grid shrink-0 place-items-center" style={{ width: 29, height: 29, borderRadius: 7, background: iconBg ?? IOS.blue, color: '#fff' }}>
          <Icon name={icon} size={17} strokeWidth={2.2} />
        </span>
      )}
      <div className="flex flex-1 items-center self-stretch" style={{ paddingRight: 16, gap: 8, borderBottom: last ? undefined : `0.5px solid ${IOS.sep}`, fontSize: 16 }}>
        {label && <span style={{ minWidth: placeholder ? 84 : undefined, whiteSpace: 'nowrap' }}>{label}</span>}
        {placeholder && <span style={{ color: 'rgba(60,60,67,0.3)' }}>{placeholder}</span>}
        <span className="ml-auto truncate" style={{ color: IOS.sub }}>
          {value}
        </span>
        {chevron && <ChevronRight size={16} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />}
      </div>
    </div>
  );
}

function IosTabBar({ items, active }: { items: [string, string][]; active: number }) {
  return (
    <div className="mt-auto flex shrink-0 justify-around" style={{ padding: '7px 8px 0', borderTop: `0.5px solid ${IOS.sep}`, background: 'rgba(249,249,249,0.94)' }}>
      {items.map(([label, icon], i) => (
        <div key={label} className="flex flex-col items-center" style={{ gap: 2, fontSize: 10, fontWeight: 500, color: i === active ? IOS.blue : '#999' }}>
          <Icon name={icon} size={24} strokeWidth={i === active ? 2.2 : 1.8} />
          {label}
        </div>
      ))}
    </div>
  );
}

/** System keyboard, shown whenever a text field has focus on iPhone. */
function IosKeyboard() {
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const key = { height: 40, borderRadius: 5, background: '#fff', boxShadow: '0 1px 0 rgba(0,0,0,0.3)', fontSize: 20, display: 'grid', placeItems: 'center' } as const;
  return (
    <div className="flex shrink-0 flex-col" style={{ gap: 11, padding: '8px 3px 6px', background: '#d1d3d9' }}>
      {rows.map((r, i) => (
        <div key={r} className="flex justify-center" style={{ gap: 5, padding: i === 1 ? '0 14px' : 0 }}>
          {i === 2 && <span style={{ ...key, width: 38, background: '#acb0bb', fontSize: 15 }}>⇧</span>}
          {r.split('').map((ch) => (
            <span key={ch} style={{ ...key, flex: 1 }}>
              {ch}
            </span>
          ))}
          {i === 2 && <span style={{ ...key, width: 38, background: '#acb0bb', fontSize: 15 }}>⌫</span>}
        </div>
      ))}
      <div className="flex" style={{ gap: 5 }}>
        <span style={{ ...key, width: 80, background: '#acb0bb', fontSize: 15 }}>123</span>
        <span style={{ ...key, flex: 1, fontSize: 15 }}>space</span>
        <span style={{ ...key, width: 80, background: IOS.blue, color: '#fff', fontSize: 15 }}>next</span>
      </div>
    </div>
  );
}

const IosPrimary = ({ label }: { label: string }) => (
  <div className="grid place-items-center" style={{ height: 50, borderRadius: 12, background: IOS.blue, color: '#fff', fontSize: 17, fontWeight: 600 }}>
    {label}
  </div>
);

/* ---------- Material 3 building blocks ---------- */
function M3Bar({ title, nav = 'back', actions }: { title: string; nav?: 'back' | 'menu' | 'close'; actions?: ReactNode }) {
  const N = nav === 'menu' ? Menu : nav === 'close' ? X : ChevronLeft;
  return (
    <div className="relative flex shrink-0 items-center" style={{ height: 56, padding: '0 6px 0 4px', gap: 4 }}>
      <span className="grid place-items-center" style={{ width: 44, height: 44 }}>
        <N size={22} />
      </span>
      <span style={{ fontSize: 20 }}>{title}</span>
      <span className="ml-auto flex items-center" style={{ gap: 4, color: M3.onVar }}>
        {actions}
      </span>
    </div>
  );
}

function M3Outlined({ label, value }: { label: string; value?: string }) {
  return (
    <div className="relative flex items-center" style={{ height: 56, borderRadius: 4, border: `1px solid ${M3.outline}`, padding: '0 16px', fontSize: 16 }}>
      {value && (
        <span className="absolute" style={{ top: -9, left: 12, padding: '0 4px', background: M3.surface, fontSize: 12, color: M3.onVar }}>
          {label}
        </span>
      )}
      <span style={{ color: value ? M3.on : M3.onVar }}>{value ?? label}</span>
    </div>
  );
}

const M3Button = ({ label, tone = 'filled' }: { label: string; tone?: 'filled' | 'text' | 'tonal' }) => (
  <div
    className="grid shrink-0 place-items-center"
    style={{
      height: 40,
      padding: tone === 'text' ? '0 12px' : '0 24px',
      borderRadius: 20,
      fontSize: 14,
      fontWeight: 500,
      letterSpacing: 0.1,
      background: tone === 'filled' ? M3.primary : tone === 'tonal' ? M3.secondary : 'transparent',
      color: tone === 'filled' ? '#fff' : tone === 'tonal' ? '#1d192b' : M3.primary,
    }}
  >
    {label}
  </div>
);

function M3NavBar({ items, active }: { items: [string, string][]; active: number }) {
  return (
    <div className="mt-auto flex shrink-0 justify-around" style={{ height: 72, paddingTop: 10, background: M3.container }}>
      {items.map(([label, icon], i) => (
        <div key={label} className="flex flex-col items-center" style={{ gap: 4, fontSize: 12, fontWeight: 500, color: i === active ? M3.on : M3.onVar }}>
          <span className="grid place-items-center" style={{ width: 56, height: 30, borderRadius: 15, background: i === active ? M3.secondary : 'transparent' }}>
            <Icon name={icon} size={20} />
          </span>
          {label}
        </div>
      ))}
    </div>
  );
}

const Initials = ({ name, size = 40, bg }: { name: string; size?: number; bg: string }) => (
  <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: bg, color: '#fff', fontSize: size * 0.4, fontWeight: 600 }}>
    {name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)}
  </span>
);

/* ---------- scenes ---------- */
type Scene = (c: ReactNode, v: Variation) => ReactNode;

const BUTTON: Record<string, Scene> = {
  // Marketing hero: the solid/ghost pair is the classic primary + secondary hero CTA.
  // Auth gateway (Notion, Slack): the person chooses to sign up or log in; equal width, clear hierarchy.
  'Solid + ghost pair': (c) => (
    <Auth path="welcome" title={`Welcome to ${B.name}`} sub={B.tagline} footer={<span style={{ fontSize: 12, color: WEB.faint }}>By continuing you agree to the Terms of Service and Privacy Policy.</span>}>
      <C mode="stretch">{c}</C>
    </Auth>
  ),
  'Full-width with icon': (c) => (
    <Auth path="login" title={`Log in to ${B.name}`} sub="Welcome back. Enter your email to continue." footer={<>Don’t have an account? <A>Sign up</A></>}>
      <WField label="Email" value="maya@fieldnote.app" />
      <C mode="stretch">{c}</C>
    </Auth>
  ),
  // Google's guideline: the G button at least as prominent as other providers, above the email path.
  'Social sign-in': (c) => (
    <Auth path="signup" title="Create your account" sub="Start your 14-day free trial." footer={<>Already have an account? <A>Log in</A></>}>
      <div className="flex flex-col" style={{ gap: 10 }}>
        <C mode="stretch">{c}</C>
        <div className="flex items-center justify-center" style={{ height: 40, borderRadius: 4, border: '1px solid #747775', background: '#fff', gap: 10, fontSize: 14, fontWeight: 500, color: '#1f1f1f' }}>
          <Icon name="Apple" size={18} /> Continue with Apple
        </div>
      </div>
      <OrDivider />
      <div className="flex flex-col" style={{ gap: 12 }}>
        <WField label="Work email" placeholder="you@company.com" />
        <WButton label="Continue with email" />
      </div>
      <span className="text-center" style={{ fontSize: 12, color: WEB.faint, lineHeight: 1.5 }}>
        By continuing you agree to the Terms of Service and Privacy Policy.
      </span>
    </Auth>
  ),
  // HIG: one prominent action pinned to the bottom of the screen, plain secondary under it.
  'Filled large (HIG)': (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="Create Account" back="Back" />
      <div style={{ paddingTop: 10 }}>
        <IosGroup footer="We’ll send a code to confirm your email.">
          <IosCell label="Name" placeholder="Required" />
          <IosCell label="Email" placeholder="name@example.com" />
          <IosCell label="Password" placeholder="Required" last />
        </IosGroup>
      </div>
      <div className="mt-auto flex flex-col" style={{ gap: 14, padding: '0 16px 10px' }}>
        <C mode="stretch">{c}</C>
        <span className="text-center" style={{ fontSize: 15, color: IOS.sub }}>
          Already have an account? <span style={{ color: IOS.blue }}>Sign In</span>
        </span>
      </div>
    </Phone>
  ),
  // Apple's welcome screen: icon, title, three feature rows, stacked actions at the bottom.
  'Filled + plain stack': (c) => (
    <Phone platform="ios" bg="#fff">
      <div className="flex flex-col items-center" style={{ padding: '36px 28px 0', gap: 10 }}>
        <span className="grid place-items-center" style={{ width: 76, height: 76, borderRadius: 18, background: 'linear-gradient(140deg,#5e5ce6,#0a84ff)', color: '#fff' }}>
          <Layers size={38} />
        </span>
        <span className="text-center" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.1, marginTop: 6 }}>
          Welcome to {B.name}
        </span>
      </div>
      <div className="flex flex-col" style={{ gap: 22, padding: '30px 30px 0' }}>
        {[
          ['Sparkles', 'Smart inbox', 'Important messages rise to the top automatically.'],
          ['Bell', 'Gentle reminders', 'Get nudged at the right time, never too often.'],
          ['ShieldCheck', 'Private by design', 'Your data stays on your devices.'],
        ].map(([i, t, d]) => (
          <div key={t} className="flex" style={{ gap: 14 }}>
            <span style={{ color: IOS.blue, paddingTop: 2 }}>
              <Icon name={i} size={30} strokeWidth={1.8} />
            </span>
            <div className="flex flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{t}</span>
              <span style={{ fontSize: 14, color: IOS.sub, lineHeight: 1.3 }}>{d}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-auto" style={{ padding: '0 16px 6px' }}>
        <C mode="stretch">{c}</C>
      </div>
    </Phone>
  ),
  'Tinted capsule': (c) => (
    <Phone platform="ios" bg="#fff">
      <IosNav title="" back="Shop" large={false} trailing={<Share size={20} />} />
      <div className="flex flex-col" style={{ padding: '6px 16px 0', gap: 14 }}>
        <div className="grid place-items-center" style={{ height: 230, borderRadius: 18, background: 'linear-gradient(160deg,#f2f2f7,#e5e5ea)' }}>
          <Headphones size={110} strokeWidth={1.1} color="#3a3a3c" />
        </div>
        <div className="flex flex-col" style={{ gap: 2 }}>
          <span style={{ fontSize: 13, color: IOS.sub }}>Wireless headphones</span>
          <span style={{ fontSize: 24, fontWeight: 700 }}>AirWave Pro</span>
          <span className="flex items-center" style={{ gap: 2, fontSize: 13, color: IOS.sub }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={12} fill={i < 4 ? '#ff9f0a' : 'none'} color="#ff9f0a" />
            ))}
            &nbsp;4.6 · 2.1K ratings
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 22, fontWeight: 600 }}>$249</span>
          <C>{c}</C>
        </div>
        <span style={{ fontSize: 14, color: IOS.sub, lineHeight: 1.4 }}>Adaptive noise cancellation, 30-hour battery and spatial audio.</span>
      </div>
    </Phone>
  ),
  // Google account flow: actions sit at the bottom-right of the screen.
  'M3 filled': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <div className="flex flex-col" style={{ padding: '28px 24px 0', gap: 16 }}>
        <Logo size={34} />
        <div className="flex flex-col" style={{ gap: 8 }}>
          <span style={{ fontSize: 30, lineHeight: '36px' }}>Create a {B.name} account</span>
          <span style={{ fontSize: 15, color: M3.onVar }}>Enter your name</span>
        </div>
        <div className="flex flex-col" style={{ gap: 16, marginTop: 8 }}>
          <M3Outlined label="First name" value="Kapil" />
          <M3Outlined label="Last name (optional)" />
        </div>
      </div>
      <div className="mt-auto flex justify-end" style={{ padding: '0 20px 16px' }}>
        <C>{c}</C>
      </div>
    </Phone>
  ),
  // Tonal = the middle-emphasis action next to the filled primary.
  'M3 filled tonal': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="New post" nav="close" actions={<MoreVertical size={20} />} />
      <div className="flex flex-col" style={{ padding: '8px 16px', gap: 16 }}>
        <M3Outlined label="Title" value="Weekend in Goa" />
        <div style={{ height: 210, borderRadius: 4, border: `1px solid ${M3.outline}`, padding: 16, fontSize: 15, lineHeight: 1.5 }}>
          Three days of beaches, seafood and slow mornings. Here’s the full itinerary and what we’d skip next time…
        </div>
      </div>
      <div className="mt-auto flex justify-end" style={{ gap: 8, padding: '0 16px 16px' }}>
        <C>{c}</C>
        <M3Button label="Publish" />
      </div>
    </Phone>
  ),
  // Gmail: extended FAB bottom-right over a scrolling list.
  'Extended FAB': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <div style={{ padding: '6px 14px' }}>
        <div className="flex items-center" style={{ height: 48, borderRadius: 24, background: M3.container, padding: '0 6px 0 16px', gap: 14, fontSize: 15, color: M3.onVar }}>
          <Menu size={20} /> Search in mail
          <span className="ml-auto">
            <Initials name="Kapil Singh" size={32} bg="#7c4dff" />
          </span>
        </div>
      </div>
      <span style={{ fontSize: 13, color: M3.onVar, padding: '8px 18px 4px' }}>Primary</span>
      {[
        ['Figma', 'Your file was shared', 'Olivia invited you to “Design system”', '10:24', '#a259ff'],
        ['Linear', 'Weekly digest', '12 issues closed, 3 new projects…', '9:02', '#5e6ad2'],
        ['Stripe', 'Payout sent', '$4,820.00 is on its way to your bank', 'Oct 25', '#635bff'],
        ['Notion', 'Comment on Roadmap', '“Can we move this to Q1?”', 'Oct 25', '#111111'],
        ['Google', 'Security alert', 'New sign-in on Pixel 9', 'Oct 24', '#1a73e8'],
      ].map(([from, subj, snip, t, bg]) => (
        <div key={from} className="flex" style={{ gap: 14, padding: '10px 16px' }}>
          <Initials name={from} size={40} bg={bg} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ fontSize: 14 }}>
            <div className="flex justify-between">
              <span style={{ fontWeight: 600 }}>{from}</span>
              <span style={{ fontSize: 12, color: M3.onVar }}>{t}</span>
            </div>
            <span style={{ fontWeight: 500 }}>{subj}</span>
            <span className="truncate" style={{ color: M3.onVar }}>
              {snip}
            </span>
          </div>
        </div>
      ))}
      <div className="absolute" style={{ right: 16, bottom: 88 }}>
        <C>{c}</C>
      </div>
      <M3NavBar items={[['Mail', 'Mail'], ['Meet', 'Video']]} active={0} />
    </Phone>
  ),
};

/* Inputs: each field sits in the step of a real sign-up or sign-in flow. */
const isPassword = (v: Variation) => /password/i.test(String(v.spec.label ?? ''));

const inputWeb: Scene = (c, v) =>
  isPassword(v) ? (
    <Auth path="signup" title="Create your account" sub="Start your 14-day free trial." footer={<>Already have an account? <A>Log in</A></>}>
      <WField label="Work email" value="maya@fieldnote.app" />
      <C mode="fill">{c}</C>
      <WButton label="Create account" kind="muted" />
    </Auth>
  ) : v.spec.value ? (
    <Auth path="login" title={`Log in to ${B.name}`} sub="Welcome back." footer={<>Don’t have an account? <A>Sign up</A></>}>
      <C mode="fill">{c}</C>
      <WField label="Password" value="hunter2025" type="password" right="Forgot?" />
      <WButton label="Log in" />
    </Auth>
  ) : (
    <Auth path="signup" title="Create your account" sub="Start your 14-day free trial." footer={<>Already have an account? <A>Log in</A></>}>
      <C mode="fill">{c}</C>
      <WButton label="Continue" />
    </Auth>
  );

const inputIos: Scene = (c, v) =>
  v.spec.labelPosition === 'none' ? (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="Sign In" back="Back" />
      <div className="flex flex-col" style={{ gap: 8, paddingTop: 8 }}>
        <span style={{ fontSize: 15, color: IOS.sub, padding: '0 32px 4px', lineHeight: 1.35 }}>Use the email and password for your {B.name} account.</span>
        <IosGroup footer="Forgot password?">
          <C mode="fill">{c}</C>
          <IosCell placeholder="Password" last />
        </IosGroup>
      </div>
      <div className="mt-auto" style={{ padding: '0 16px 10px' }}>
        <IosPrimary label="Continue" />
      </div>
    </Phone>
  ) : (
    <Phone platform="ios" bg="#fff">
      <IosNav title="Your details" back="Back" />
      <div className="flex flex-col" style={{ gap: 18, padding: '12px 16px 0' }}>
        <span style={{ fontSize: 15, color: IOS.sub, lineHeight: 1.35 }}>This is how you’ll appear to people you share with.</span>
        <C mode="fill">{c}</C>
      </div>
      <div className="mt-auto" style={{ padding: '0 16px 10px' }}>
        <IosPrimary label="Continue" />
      </div>
      <IosKeyboard />
    </Phone>
  );

// Google's own sign-in: logo, headline, one field per step, text + filled actions in the bottom bar.
const inputAndroid: Scene = (c, v) => (
  <Phone platform="android" bg={M3.surface}>
    <div className="flex flex-col" style={{ padding: '28px 24px 0', gap: 16 }}>
      <Logo size={34} />
      <div className="flex flex-col" style={{ gap: 8 }}>
        <span style={{ fontSize: 30, lineHeight: '36px' }}>{isPassword(v) ? 'Welcome back' : 'Sign in'}</span>
        <span style={{ fontSize: 15, color: M3.onVar }}>{isPassword(v) ? 'maya@fieldnote.app' : `Use your ${B.name} account`}</span>
      </div>
      <div style={{ marginTop: 10 }}>
        <C mode="fill">{c}</C>
      </div>
      <span style={{ fontSize: 14, fontWeight: 500, color: M3.primary }}>{isPassword(v) ? 'Forgot password?' : 'Forgot email?'}</span>
    </div>
    <div className="mt-auto flex items-center justify-between" style={{ padding: '0 20px 16px' }}>
      <M3Button label="Create account" tone="text" />
      <M3Button label="Next" />
    </div>
  </Phone>
);

const DROPDOWN: Record<string, Scene> = {
  'Menu with check': (c) => (
    <Browser path="onboarding" bg={WEB.bg}>
      <div className="flex flex-1 flex-col items-center" style={{ paddingTop: 36 }}>
        <div className="flex flex-col" style={{ width: 380, gap: 18 }}>
          <div className="flex flex-col" style={{ gap: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: WEB.sub }}>Step 2 of 3</span>
            <div className="flex" style={{ gap: 6 }}>
              {[1, 1, 0].map((on, i) => (
                <span key={i} className="flex-1" style={{ height: 4, borderRadius: 2, background: on ? WEB.ink : WEB.line }} />
              ))}
            </div>
            <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>Tell us about your team</span>
            <span style={{ fontSize: 14, color: WEB.sub }}>We’ll set up {B.name} to match how you work.</span>
          </div>
          <WField label="Company name" value="Adsparkx" />
          <C mode="fill">{c}</C>
        </div>
      </div>
    </Browser>
  ),
  'Compact filter': (c) => (
    <AppFrame path="analytics" active="Analytics">
      <PageHead title="Overview" sub="Revenue and activity across all products" right={<C>{c}</C>} />
      <div className="flex flex-col" style={{ gap: 14, padding: '0 24px' }}>
        <div className="flex" style={{ gap: 12 }}>
          <Kpi label="Revenue" value="$48,920" delta="+12.4%" />
          <Kpi label="Active users" value="8,214" delta="+5.1%" />
          <Kpi label="Churn" value="2.3%" delta="+0.4%" up={false} />
        </div>
        <div style={{ borderRadius: 10, border: `1px solid ${WEB.line}`, padding: '14px 14px 6px' }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Revenue</span>
          <AreaChart h={150} />
        </div>
      </div>
    </AppFrame>
  ),
  'Closed state': (c) => (
    <Browser path="checkout" bg={WEB.bg}>
      <div className="flex flex-1" style={{ padding: '28px 40px', gap: 32 }}>
        <div className="flex flex-1 flex-col" style={{ gap: 14 }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>Billing address</span>
          <WField label="Full name" value="Kapil Singh" />
          <WField label="Address" value="221 MG Road" />
          <div className="flex items-end" style={{ gap: 12 }}>
            <div className="flex-1">
              <C mode="fill">{c}</C>
            </div>
            <div className="flex-1">
              <WField label="Postal code" value="560001" />
            </div>
          </div>
          <div style={{ marginTop: 6 }}>
            <WButton label="Pay $207.36" />
          </div>
        </div>
        <div className="flex flex-col self-start" style={{ width: 240, gap: 12, padding: 18, borderRadius: 12, background: '#fff', border: `1px solid ${WEB.line}` }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Order summary</span>
          {[
            ['Pro plan · annual', '$192.00'],
            ['Tax', '$15.36'],
          ].map(([a, b]) => (
            <div key={a} className="flex justify-between" style={{ fontSize: 13, color: WEB.sub }}>
              <span>{a}</span>
              <span>{b}</span>
            </div>
          ))}
          <div className="flex justify-between" style={{ fontSize: 14, fontWeight: 600, borderTop: `1px solid ${WEB.line}`, paddingTop: 10 }}>
            <span>Total</span>
            <span>$207.36</span>
          </div>
        </div>
      </div>
    </Browser>
  ),
  'Pull-down menu': (c) => (
    <Phone platform="ios" bg="#fff">
      <IosNav title="Products" trailing={<Plus size={22} />} />
      <div style={{ padding: '4px 16px 8px' }}>
        <C mode="fill">{c}</C>
      </div>
    </Phone>
  ),
  'Inline picker row': (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="Shipping" back="Cart" large={false} />
      <div className="flex flex-col" style={{ gap: 22, paddingTop: 14 }}>
        <IosGroup header="Contact">
          <IosCell label="Name" value="Kapil Singh" />
          <IosCell label="Phone" value="+91 98765 43210" last />
        </IosGroup>
        <IosGroup header="Address">
          <div style={{ padding: '10px 16px' }}>
            <C mode="fill">{c}</C>
          </div>
        </IosGroup>
      </div>
    </Phone>
  ),
  'Compact menu': (c) => (
    <Phone platform="ios" bg="#fff">
      <div className="relative flex items-center justify-between" style={{ height: 44, padding: '0 16px', zIndex: 2 }}>
        <span style={{ fontSize: 17, color: IOS.blue }}>Edit</span>
        {/* the open menu floats over the list, as a real pull-down does */}
        <div className="absolute" style={{ right: 16, top: 6 }}>
          <C>{c}</C>
        </div>
      </div>
      <span style={{ fontSize: 32, fontWeight: 700, padding: '2px 16px 6px' }}>Inbox</span>
      {[
        ['Olivia Rhye', 'Design review notes', 'Here are the notes from today…', '9:41'],
        ['Phoenix Baker', 'Invoice #1042', 'Thanks for the quick turnaround!', '8:15'],
      ].map(([f, s, b, t]) => (
        <div key={f} className="flex flex-col" style={{ padding: '10px 16px 10px 32px', borderBottom: `0.5px solid ${IOS.sep}`, fontSize: 15 }}>
          <div className="flex justify-between">
            <span style={{ fontWeight: 600 }}>{f}</span>
            <span style={{ color: IOS.sub, fontSize: 14 }}>{t}</span>
          </div>
          <span>{s}</span>
          <span style={{ color: IOS.sub }}>{b}</span>
        </div>
      ))}
    </Phone>
  ),
  'Exposed dropdown': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="Subscription" />
      <div className="flex flex-col" style={{ padding: '12px 16px', gap: 20 }}>
        <span style={{ fontSize: 15, color: M3.onVar, lineHeight: 1.4 }}>Choose the plan that fits your team. You can change it any time.</span>
        <C mode="fill">{c}</C>
      </div>
      <div className="mt-auto flex justify-end" style={{ padding: '0 16px 16px' }}>
        <M3Button label="Continue" />
      </div>
    </Phone>
  ),
  'Filled menu': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="Language & region" />
      <div style={{ padding: '12px 16px' }}>
        <C mode="fill">{c}</C>
      </div>
    </Phone>
  ),
  'Chip-style filter': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <div style={{ padding: '6px 14px' }}>
        <div className="flex items-center" style={{ height: 48, borderRadius: 24, background: M3.container, padding: '0 16px', gap: 14, fontSize: 15 }}>
          <ChevronLeft size={20} /> design systems
        </div>
      </div>
      <div className="flex items-start" style={{ gap: 8, padding: '6px 14px 10px' }}>
        <C>{c}</C>
        <span className="flex shrink-0 items-center" style={{ height: 32, padding: '0 14px', borderRadius: 8, border: `1px solid ${M3.outlineVar}`, fontSize: 14, color: M3.onVar }}>
          Type
        </span>
      </div>
      {['Building a design system from scratch', 'Tokens, themes and dark mode', 'How Material 3 handles colour'].map((t, i) => (
        <div key={t} className="flex flex-col" style={{ padding: '10px 18px', gap: 3 }}>
          <span style={{ fontSize: 12, color: M3.onVar }}>{B.domain} · {i + 2} days ago</span>
          <span style={{ fontSize: 17, color: '#1a0dab' }}>{t}</span>
        </div>
      ))}
    </Phone>
  ),
};

const settingsWeb = (title: string, sub: string, c: ReactNode) => (
  <AppFrame path="settings" active="Settings">
    <PageHead title="Settings" />
    <div className="flex shrink-0" style={{ gap: 4, padding: '0 24px', borderBottom: `1px solid ${WEB.line}` }}>
      {['General', 'Notifications', 'Security', 'Billing'].map((t) => (
        <span key={t} style={{ fontSize: 13, fontWeight: 500, padding: '8px 10px', color: t === 'Notifications' ? WEB.ink : WEB.sub, borderBottom: t === 'Notifications' ? `2px solid ${WEB.ink}` : '2px solid transparent', marginBottom: -1 }}>
          {t}
        </span>
      ))}
    </div>
    <div className="flex" style={{ gap: 40, padding: 24 }}>
      <div className="flex shrink-0 flex-col" style={{ width: 170, gap: 4 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
        <span style={{ fontSize: 13, color: WEB.sub, lineHeight: 1.45 }}>{sub}</span>
      </div>
      <div className="flex-1" style={{ maxWidth: 360 }}>
        <C mode="fill">{c}</C>
      </div>
    </div>
  </AppFrame>
);
const settingsIos = (title: string, c: ReactNode, footer?: string) => (
  <Phone platform="ios" bg={IOS.grouped}>
    <IosNav title={title} back="Settings" />
    <div className="flex flex-col" style={{ gap: 6, padding: '10px 16px 0' }}>
      <div style={{ borderRadius: 10, background: '#fff', padding: '4px 16px' }}>
        <C mode="fill">{c}</C>
      </div>
      {footer && <span style={{ fontSize: 13, color: IOS.sub, padding: '0 16px', lineHeight: 1.35 }}>{footer}</span>}
    </div>
    <div style={{ paddingTop: 24 }}>
      <IosGroup header="Lock Screen">
        <IosCell label="Show Previews" value="When Unlocked" chevron />
        <IosCell label="Screen Sharing" value="Off" chevron />
        <IosCell label="Siri Suggestions" chevron last />
      </IosGroup>
    </div>
  </Phone>
);
const settingsAndroid = (title: string, c: ReactNode) => (
  <Phone platform="android" bg={M3.surface}>
    <M3Bar title={title} actions={<Search size={20} />} />
    <div style={{ padding: '4px 16px' }}>
      <C mode="fill">{c}</C>
    </div>
    <div style={{ height: 1, background: M3.outlineVar, margin: '12px 16px' }} />
    <span style={{ fontSize: 14, fontWeight: 500, color: M3.primary, padding: '4px 16px 8px' }}>General</span>
    {[
      ['Do Not Disturb', 'Off'],
      ['Notification history', 'Show recent and snoozed notifications'],
      ['Wireless emergency alerts', 'On'],
    ].map(([t, m]) => (
      <div key={t} className="flex flex-col justify-center" style={{ minHeight: 64, padding: '0 16px' }}>
        <span style={{ fontSize: 16 }}>{t}</span>
        <span style={{ fontSize: 14, color: M3.onVar }}>{m}</span>
      </div>
    ))}
  </Phone>
);

const TOGGLE: Record<Platform, Scene> = {
  web: (c) => settingsWeb('Email notifications', 'Choose what we email you about. Security alerts are always on.', c),
  ios: (c) => settingsIos('Notifications', c, 'Notifications appear on the Lock Screen and in Notification Centre.'),
  android: (c) => settingsAndroid('Notifications', c),
};

const CHECKBOX: Record<string, Scene> = {
  'Consent group': (c) => (
    <Auth path="signup" title="Create your account" sub="Start your 14-day free trial.">
      <WField label="Work email" value="maya@fieldnote.app" />
      <WField label="Password" value="hunter2025" type="password" />
      <C mode="fill">{c}</C>
      <WButton label="Create account" />
    </Auth>
  ),
  'Filter list': (c) => (
    <Browser path="shop/headphones">
      <div className="flex min-h-0 flex-1">
        <aside className="flex shrink-0 flex-col" style={{ width: 210, padding: 20, gap: 12, borderRight: `1px solid ${WEB.line}` }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Filters</span>
          <C mode="fill">{c}</C>
        </aside>
        <div className="flex flex-1 flex-col" style={{ padding: 20, gap: 14 }}>
          <div className="flex items-baseline justify-between">
            <span style={{ fontSize: 18, fontWeight: 600 }}>Headphones</span>
            <span style={{ fontSize: 13, color: WEB.sub }}>48 results</span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[
              ['AirWave Pro', '$249'],
              ['Studio One', '$199'],
              ['Pulse Mini', '$89'],
              ['Echo Max', '$329'],
              ['Nova Buds', '$129'],
              ['Drift 2', '$159'],
            ].map(([n, p], i) => (
              <div key={n} className="flex flex-col" style={{ gap: 6 }}>
                <div className="grid place-items-center" style={{ height: 96, borderRadius: 10, background: GRADS[i % 4] }}>
                  <Headphones size={40} strokeWidth={1.3} color="#344054" />
                </div>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{n}</span>
                <span style={{ fontSize: 13, color: WEB.sub }}>{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Browser>
  ),
  'Remember me': (c) => (
    <Auth path="login" title={`Log in to ${B.name}`} sub="Welcome back." footer={<>Don’t have an account? <A>Sign up</A></>}>
      <WField label="Email" value="maya@fieldnote.app" />
      <WField label="Password" value="hunter2025" type="password" />
      <div className="flex items-center justify-between">
        <C>{c}</C>
        <span style={{ fontSize: 13, fontWeight: 500, color: WEB.accent, whiteSpace: 'nowrap' }}>Forgot password?</span>
      </div>
      <WButton label="Log in" />
    </Auth>
  ),
  'Circle check': (c) => (
    <Phone platform="ios" bg="#fff">
      <IosNav title="Today" back="Lists" />
      <div style={{ padding: '4px 16px' }}>
        <C mode="fill">{c}</C>
      </div>
      <div className="mt-auto flex items-center" style={{ gap: 8, padding: '0 16px 8px', fontSize: 17, fontWeight: 600, color: IOS.blue }}>
        <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: IOS.blue, color: '#fff' }}>
          <Plus size={16} strokeWidth={3} />
        </span>
        New Reminder
      </div>
    </Phone>
  ),
  Consent: (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="Create Account" back="Back" />
      <div className="flex flex-col" style={{ gap: 18, paddingTop: 8 }}>
        <IosGroup>
          <IosCell label="Email" value="maya@fieldnote.app" />
          <IosCell label="Password" value="••••••••" last />
        </IosGroup>
        <div style={{ padding: '0 20px' }}>
          <C mode="fill">{c}</C>
        </div>
      </div>
      <div className="mt-auto" style={{ padding: '0 16px 10px' }}>
        <IosPrimary label="Create Account" />
      </div>
    </Phone>
  ),
  'Square check': (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="Privacy" back="Settings" />
      <div className="flex flex-col" style={{ gap: 6, padding: '10px 16px 0' }}>
        <div style={{ borderRadius: 10, background: '#fff', padding: '8px 16px' }}>
          <C mode="fill">{c}</C>
        </div>
        <span style={{ fontSize: 13, color: IOS.sub, padding: '0 16px' }}>You can change these at any time.</span>
      </div>
    </Phone>
  ),
  'M3 checkbox': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="Create account" />
      <div className="flex flex-col" style={{ padding: '12px 16px', gap: 18 }}>
        <M3Outlined label="Email" value="maya@fieldnote.app" />
        <M3Outlined label="Password" value="••••••••" />
        <C mode="fill">{c}</C>
      </div>
      <div className="mt-auto flex justify-end" style={{ padding: '0 16px 16px' }}>
        <M3Button label="Create account" />
      </div>
    </Phone>
  ),
  Filters: (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="Filters" nav="close" actions={<span style={{ fontSize: 14, fontWeight: 500, color: M3.primary, padding: '0 12px' }}>Reset</span>} />
      <span style={{ fontSize: 14, fontWeight: 500, color: M3.primary, padding: '8px 16px 4px' }}>Category</span>
      <div style={{ padding: '0 16px' }}>
        <C mode="fill">{c}</C>
      </div>
      <div className="mt-auto" style={{ padding: '0 16px 16px' }}>
        <div className="grid place-items-center" style={{ height: 40, borderRadius: 20, background: M3.primary, color: '#fff', fontSize: 14, fontWeight: 500 }}>
          Show 48 results
        </div>
      </div>
    </Phone>
  ),
  'Single opt-in': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="Checkout" />
      <div className="flex flex-col" style={{ padding: '8px 16px', gap: 14 }}>
        <div className="flex flex-col" style={{ gap: 10, padding: 16, borderRadius: 12, background: M3.container }}>
          {[
            ['Pro plan · annual', '$192.00'],
            ['Tax', '$15.36'],
          ].map(([a, b]) => (
            <div key={a} className="flex justify-between" style={{ fontSize: 14, color: M3.onVar }}>
              <span>{a}</span>
              <span>{b}</span>
            </div>
          ))}
          <div className="flex justify-between" style={{ fontSize: 16, fontWeight: 500 }}>
            <span>Total</span>
            <span>$207.36</span>
          </div>
        </div>
        <C mode="fill">{c}</C>
      </div>
      <div className="mt-auto" style={{ padding: '0 16px 16px' }}>
        <div className="grid place-items-center" style={{ height: 40, borderRadius: 20, background: M3.primary, color: '#fff', fontSize: 14, fontWeight: 500 }}>
          Pay $207.36
        </div>
      </div>
    </Phone>
  ),
};

const TABLE: Record<Platform, Scene> = {
  web: (c) => (
    <AppFrame path="customers" active="Customers">
      <PageHead
        title="Customers"
        sub="1,248 accounts"
        right={
          <>
            <div className="flex items-center" style={{ gap: 6, height: 34, width: 170, padding: '0 10px', borderRadius: 8, border: `1px solid ${WEB.field}`, fontSize: 13, color: WEB.faint }}>
              <Search size={14} /> Search
            </div>
            <WButton label="Add customer" w={120} />
          </>
        }
      />
      <div className="overflow-hidden" style={{ padding: '0 24px' }}>
        <C mode="fill">{c}</C>
      </div>
    </AppFrame>
  ),
  ios: (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="Team" trailing={<Plus size={22} />} />
      {/* tables keep their column widths and scroll sideways on phones, so clip rather than squeeze */}
      <div className="overflow-hidden" style={{ padding: '6px 0 6px 16px' }}>
        {c}
      </div>
    </Phone>
  ),
  android: (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="Team" nav="menu" actions={<Search size={20} />} />
      <div className="overflow-hidden" style={{ padding: '4px 12px' }}>
        {c}
      </div>
    </Phone>
  ),
};

function cardGridWeb(c: ReactNode, title: string, sub: string) {
  return (
    <AppFrame path="resources" active="Projects">
      <PageHead title={title} sub={sub} />
      <div className="grid items-start" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, padding: '0 24px' }}>
        <C mode="fill">{c}</C>
        <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, border: `1px solid ${WEB.line}` }}>
          <div style={{ height: 130, background: GRADS[1] }} />
          <div className="flex flex-col" style={{ gap: 4, padding: 14 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>Shipping faster with templates</span>
            <span style={{ fontSize: 13, color: WEB.sub }}>Guide · 6 min read</span>
          </div>
        </div>
      </div>
    </AppFrame>
  );
}

const CARD: Record<string, Scene> = {
  'Media top': (c) => cardGridWeb(c, 'Resources', `Guides and templates from the ${B.name} team`),
  'Inset media': (c, v) =>
    v.platform === 'web' ? (
      cardGridWeb(c, 'Reports', 'Scheduled reports for your workspace')
    ) : (
      <Phone platform="ios" bg={IOS.grouped}>
        <IosNav title="Summary" trailing={<Initials name="Kapil Singh" size={32} bg="#8e8e93" />} />
        <div style={{ padding: '8px 16px' }}>
          <C mode="fill">{c}</C>
        </div>
        <IosTabBar
          items={[
            ['Summary', 'Heart'],
            ['Sharing', 'Users'],
            ['Browse', 'LayoutGrid'],
          ]}
          active={0}
        />
      </Phone>
    ),
  'Text only stat': (c) => (
    <AppFrame path="dashboard" active="Home">
      <PageHead title="Good morning, Kapil" sub="Here’s what happened this week" />
      <div className="flex flex-col" style={{ gap: 14, padding: '0 24px' }}>
        <div className="flex items-stretch" style={{ gap: 12 }}>
          <C>{c}</C>
          <Kpi label="Active users" value="8,214" delta="+5.1%" />
          <Kpi label="Conversion" value="3.8%" delta="+0.6%" />
        </div>
        <div style={{ borderRadius: 10, border: `1px solid ${WEB.line}`, padding: '14px 14px 6px' }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Revenue</span>
          <AreaChart h={140} />
        </div>
      </div>
    </AppFrame>
  ),
  'App Store card': (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <div className="flex items-end justify-between" style={{ padding: '6px 20px 12px' }}>
        <div className="flex flex-col">
          <span style={{ fontSize: 13, fontWeight: 600, color: IOS.sub }}>MONDAY, OCTOBER 26</span>
          <span style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.1 }}>Today</span>
        </div>
        <Initials name="Kapil Singh" size={36} bg="#8e8e93" />
      </div>
      <div className="flex justify-center" style={{ padding: '0 16px' }}>
        <C>{c}</C>
      </div>
      <IosTabBar
        items={[
          ['Today', 'Newspaper'],
          ['Games', 'Rocket'],
          ['Apps', 'Layers'],
          ['Arcade', 'Gamepad2'],
          ['Search', 'Search'],
        ]}
        active={0}
      />
    </Phone>
  ),
  'Inset grouped': (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="iCloud" back="Apple Account" />
      <div style={{ padding: '8px 16px' }}>
        <C mode="fill">{c}</C>
      </div>
      <div style={{ paddingTop: 16 }}>
        <IosGroup header="Saved to iCloud">
          <IosCell icon="Images" iconBg="#ff9500" label="Photos" value="On" chevron />
          <IosCell icon="Mail" iconBg={IOS.blue} label="iCloud Mail" value="On" chevron last />
        </IosGroup>
      </div>
    </Phone>
  ),
};
const cardAndroid: Scene = (c) => (
  <Phone platform="android" bg={M3.surface}>
    <M3Bar title="For you" nav="menu" actions={<Initials name="Kapil Singh" size={30} bg="#7c4dff" />} />
    <div style={{ padding: '4px 16px' }}>
      <C mode="fill">{c}</C>
    </div>
    <span style={{ fontSize: 14, fontWeight: 500, padding: '16px 16px 4px' }}>Recent</span>
    {[
      ['Goa itinerary.pdf', 'Edited 2 hours ago', 'FileText'],
      ['Team offsite photos', '48 items · Shared', 'Images'],
      ['Budget 2026.xlsx', 'Edited yesterday', 'Sheet'],
    ].map(([t, m, i]) => (
      <div key={t} className="flex items-center" style={{ gap: 16, height: 64, padding: '0 16px' }}>
        <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: M3.secondary, color: '#1d192b' }}>
          <Icon name={i} size={20} />
        </span>
        <div className="flex flex-col">
          <span style={{ fontSize: 16 }}>{t}</span>
          <span style={{ fontSize: 14, color: M3.onVar }}>{m}</span>
        </div>
      </div>
    ))}
    <M3NavBar
      items={[
        ['Home', 'House'],
        ['Explore', 'Compass'],
        ['Saved', 'Bookmark'],
      ]}
      active={0}
    />
  </Phone>
);

const LIST: Record<string, Scene> = {
  'Icon + chevron': (c) => settingsWeb('Account', 'Manage notifications, security and billing.', c),
  'Text only': (c) => settingsWeb('Account', 'Your profile and preferences.', c),
  'People list': (c) => (
    <AppFrame path="settings/members" active="Settings">
      <PageHead title="Members" sub={`People with access to the ${B.name} workspace`} right={<WButton label="Invite" w={80} />} />
      <div style={{ padding: '0 24px', maxWidth: 440 }}>
        <C mode="fill">{c}</C>
      </div>
    </AppFrame>
  ),
  'Settings row': (c) => settingsIos('Settings', c),
  Contacts: (c) => (
    <Phone platform="ios" bg="#fff">
      <IosNav title="Contacts" trailing={<Plus size={22} />} />
      <div style={{ padding: '0 16px 8px' }}>
        <div className="flex items-center" style={{ gap: 6, height: 36, borderRadius: 10, background: IOS.fill, padding: '0 8px', fontSize: 17, color: IOS.sub }}>
          <Search size={16} /> Search
        </div>
      </div>
      <C mode="fill">{c}</C>
    </Phone>
  ),
  'Switch rows': (c) => settingsIos('Notifications', c, 'Previews show message content on the Lock Screen.'),
};

const AVATAR: Record<string, Scene> = {
  'Avatar + name': (c) => (
    <AppFrame path="home" active="Home">
      <div className="flex shrink-0 items-center" style={{ height: 56, padding: '0 24px', borderBottom: `1px solid ${WEB.line}`, gap: 16 }}>
        <div className="flex items-center" style={{ gap: 6, height: 34, width: 240, padding: '0 10px', borderRadius: 8, background: '#f4f4f6', fontSize: 13, color: WEB.faint }}>
          <Search size={14} /> Search or jump to…
        </div>
        <span className="ml-auto" style={{ color: WEB.sub }}>
          <Bell size={18} />
        </span>
        <C>{c}</C>
      </div>
      <PageHead title="Home" sub="Your projects and recent activity" />
      <div className="flex" style={{ gap: 12, padding: '0 24px' }}>
        <Kpi label="Open issues" value="42" delta="-6" />
        <Kpi label="In review" value="11" delta="+3" />
      </div>
    </AppFrame>
  ),
  'Stacked group': (c) => (
    <AppFrame path="projects/website-redesign" active="Projects">
      <div className="flex shrink-0 items-center" style={{ gap: 12, padding: '18px 24px', borderBottom: `1px solid ${WEB.line}` }}>
        <div className="flex flex-col" style={{ gap: 2 }}>
          <span style={{ fontSize: 13, color: WEB.sub }}>Projects /</span>
          <span style={{ fontSize: 18, fontWeight: 600 }}>Website redesign</span>
        </div>
        <div className="ml-auto flex items-center" style={{ gap: 12 }}>
          <C>{c}</C>
          <WButton label="Share" kind="light" w={72} />
        </div>
      </div>
      <div className="flex flex-col" style={{ padding: '14px 24px', gap: 8 }}>
        {['Homepage hero copy', 'Pricing page layout', 'Navigation audit'].map((t, i) => (
          <div key={t} className="flex items-center" style={{ gap: 10, padding: '10px 12px', borderRadius: 8, border: `1px solid ${WEB.line}`, fontSize: 13.5 }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, border: `2px solid ${['#f79009', WEB.accent, '#12b76a'][i]}` }} />
            {t}
          </div>
        ))}
      </div>
    </AppFrame>
  ),
  'Rounded square': (c) => (
    <AppFrame path="home" active="Home" workspace={<C>{c}</C>}>
      <PageHead title="Home" sub="Workspace overview" />
      <div className="flex" style={{ gap: 12, padding: '0 24px' }}>
        <Kpi label="Members" value="24" delta="+2" />
        <Kpi label="Projects" value="18" delta="+1" />
      </div>
    </AppFrame>
  ),
  'Contact avatar': (c) => (
    <Phone platform="ios" bg="#fff">
      <IosNav title="Contacts" trailing={<Plus size={22} />} />
      <div style={{ padding: '6px 16px 12px', borderBottom: `0.5px solid ${IOS.sep}` }}>
        <C>{c}</C>
      </div>
      {['Anna Haro', 'Daniel Higgins', 'Kate Bell'].map((n) => (
        <div key={n} style={{ padding: '11px 16px', fontSize: 17, borderBottom: `0.5px solid ${IOS.sep}` }}>
          {n}
        </div>
      ))}
    </Phone>
  ),
  'Group (Messages)': (c) => (
    <Phone platform="ios" bg="#fff">
      <div className="relative flex flex-col items-center" style={{ gap: 4, padding: '4px 0 10px', borderBottom: `0.5px solid ${IOS.sep}`, background: '#f9f9f9' }}>
        <span className="absolute" style={{ left: 8, top: 12, color: IOS.blue }}>
          <ChevronLeft size={26} strokeWidth={2.4} />
        </span>
        <C>{c}</C>
        <span style={{ fontSize: 12 }}>Weekend plans ›</span>
      </div>
      <div className="flex flex-col" style={{ gap: 6, padding: 12, fontSize: 15 }}>
        <span style={{ alignSelf: 'flex-start', background: '#e9e9eb', borderRadius: 18, padding: '7px 12px' }}>Beach on Saturday?</span>
        <span style={{ alignSelf: 'flex-start', background: '#e9e9eb', borderRadius: 18, padding: '7px 12px' }}>Leaving at 8 🚗</span>
        <span style={{ alignSelf: 'flex-end', background: IOS.blue, color: '#fff', borderRadius: 18, padding: '7px 12px' }}>I’m in 🏖️</span>
      </div>
    </Phone>
  ),
  'Large profile': (c) => (
    <Phone platform="ios" bg={IOS.grouped}>
      <IosNav title="Settings" />
      <div style={{ padding: '6px 16px' }}>
        <div className="flex items-center" style={{ gap: 14, padding: '12px 16px', borderRadius: 10, background: '#fff' }}>
          <C>{c}</C>
          <div className="flex flex-1 flex-col">
            <span style={{ fontSize: 20, fontWeight: 500 }}>Kapil Singh</span>
            <span style={{ fontSize: 13, color: IOS.sub }}>Apple Account, iCloud and more</span>
          </div>
          <ChevronRight size={16} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
        </div>
      </div>
      <div style={{ paddingTop: 20 }}>
        <IosGroup>
          <IosCell icon="Plane" iconBg="#ff9500" label="Airplane Mode" />
          <IosCell icon="Wifi" iconBg={IOS.blue} label="Wi-Fi" value="Home" chevron />
          <IosCell icon="Bluetooth" iconBg={IOS.blue} label="Bluetooth" value="On" chevron last />
        </IosGroup>
      </div>
    </Phone>
  ),
  'M3 avatar': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="Account" />
      <div style={{ padding: '8px 16px 12px' }}>
        <C>{c}</C>
      </div>
      {[
        ['Personal info', 'User'],
        ['Security', 'ShieldCheck'],
        ['Payments', 'CreditCard'],
      ].map(([t, i]) => (
        <div key={t} className="flex items-center" style={{ gap: 16, height: 56, padding: '0 16px', fontSize: 16 }}>
          <Icon name={i} size={22} color={M3.onVar} /> {t}
        </div>
      ))}
    </Phone>
  ),
  'Account switcher': (c) => (
    <Phone platform="android" bg="#e8e3ec">
      <div style={{ margin: '40px 12px 0', borderRadius: 28, background: M3.container, padding: '16px 16px 20px' }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
          <X size={20} />
          <span style={{ fontSize: 16, fontWeight: 500 }}>{B.name}</span>
          <span style={{ width: 20 }} />
        </div>
        <div className="flex justify-center" style={{ padding: '8px 0 16px' }}>
          <C>{c}</C>
        </div>
        <div className="flex flex-col" style={{ gap: 2, borderRadius: 20, background: '#fff', padding: 8 }}>
          {['Add another account', 'Manage accounts on this device'].map((t) => (
            <span key={t} style={{ fontSize: 14, padding: '10px 12px' }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </Phone>
  ),
  'Large with status': (c) => (
    <Phone platform="android" bg={M3.surface}>
      <M3Bar title="" actions={<Settings size={20} />} />
      <div className="flex flex-col items-center" style={{ gap: 10, padding: '8px 16px' }}>
        <C>{c}</C>
        <span style={{ fontSize: 24 }}>Kapil Singh</span>
        <span style={{ fontSize: 14, color: M3.onVar }}>Product designer · Online</span>
        <div className="flex" style={{ gap: 8, marginTop: 6 }}>
          <M3Button label="Message" />
          <M3Button label="Call" tone="tonal" />
        </div>
      </div>
    </Phone>
  ),
};


/* ---------- pattern components ---------- */

/** Page title and copy per pattern, so each scene reads as a real screen around the component. */
const PATTERN_COPY: Record<string, { path: string; active: string; title: string; sub: string }> = {
  accordion: { path: 'getting-started', active: 'Home', title: 'Your getting started checklist', sub: 'A few steps to get the most out of your account' },
  checklist: { path: 'setup', active: 'Home', title: 'Finish account setup', sub: 'Complete these tasks to get the most out of your account' },
  segmented: { path: 'orders', active: 'Projects', title: 'Orders', sub: '1,248 orders this year' },
  banner: { path: 'settings/billing', active: 'Billing', title: 'Billing', sub: 'Plan, payment methods and invoices' },
  search: { path: 'orders', active: 'Customers', title: 'Customers', sub: '1,248 accounts' },
  empty: { path: 'orders', active: 'Projects', title: 'Orders', sub: 'Track and fulfil customer orders' },
};

/** Muted list rows used as the content under a control (tabs, search). */
function GhostRows({ n = 4, platform }: { n?: number; platform: Platform }) {
  const rows = [
    ['Olivia Rhye', '#1042 · $248.00', 'Paid'],
    ['Phoenix Baker', '#1041 · $96.00', 'Pending'],
    ['Lana Steiner', '#1040 · $312.00', 'Paid'],
    ['Demi Wilkinson', '#1039 · $58.00', 'Refunded'],
    ['Candice Wu', '#1038 · $1,120.00', 'Paid'],
  ].slice(0, n);
  const web = platform === 'web';
  return (
    <div className="flex flex-col" style={{ borderRadius: web ? 10 : 0, border: web ? `1px solid ${WEB.line}` : undefined, background: '#fff' }}>
      {rows.map(([a, b, c], i) => (
        <div key={a} className="flex items-center" style={{ gap: 12, padding: '10px 14px', borderBottom: i < rows.length - 1 ? `1px solid ${WEB.line}` : undefined }}>
          <Initials name={a} size={30} bg={['#a5b4fc', '#fda4af', '#6ee7b7', '#fcd34d', '#93c5fd'][i]} />
          <div className="flex flex-1 flex-col" style={{ fontSize: 13.5 }}>
            <span style={{ fontWeight: 500 }}>{a}</span>
            <span style={{ fontSize: 12.5, color: WEB.sub }}>{b}</span>
          </div>
          <span style={{ fontSize: 12, color: WEB.sub }}>{c}</span>
        </div>
      ))}
    </div>
  );
}

function patternScene(v: Variation, c: ReactNode) {
  const p = v.platform;
  const copy = PATTERN_COPY[v.render] ?? { path: '', active: 'Home', title: '', sub: '' };

  // progress sits at the top of an onboarding step
  if (v.render === 'progress') {
    if (p === 'web')
      return (
        <Browser path="onboarding" bg={WEB.bg}>
          <div className="flex flex-1 flex-col items-center" style={{ paddingTop: 40 }}>
            <div className="flex flex-col" style={{ width: 440, gap: 22 }}>
              <C mode="fill">{c}</C>
              <div className="flex flex-col" style={{ gap: 6 }}>
                <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.4 }}>Tell us about your workspace</span>
                <span style={{ fontSize: 14, color: WEB.sub }}>This helps us set up the right templates for your team.</span>
              </div>
              <WField label="Workspace name" value={`${B.name} Design`} />
              <WField label="Team size" value="11–50 people" />
              <div className="flex justify-between">
                <WButton label="Back" kind="light" w={90} />
                <WButton label="Continue" w={120} />
              </div>
            </div>
          </div>
        </Browser>
      );
    return (
      <Phone platform={p} bg="#fff">
        <div className="flex items-center" style={{ height: 44, padding: '0 12px', color: p === 'ios' ? IOS.blue : M3.on }}>
          <ChevronLeft size={24} />
        </div>
        <div style={{ padding: '0 20px' }}>
          <C mode={v.spec.kind === 'dots' ? 'fit' : 'fill'}>{c}</C>
        </div>
        <div className="flex flex-col" style={{ padding: '28px 20px 0', gap: 14 }}>
          <span style={{ fontSize: 30, fontWeight: p === 'ios' ? 700 : 400, lineHeight: 1.15 }}>What’s your first name?</span>
          <div style={{ borderBottom: `1.5px solid ${p === 'ios' ? '#c7c7cc' : M3.outline}`, padding: '10px 0', fontSize: 17 }}>Judy</div>
          <span style={{ fontSize: 14, color: p === 'ios' ? IOS.sub : M3.onVar }}>This is how it’ll appear on your profile.</span>
        </div>
        <div className="mt-auto" style={{ padding: '0 16px 12px' }}>
          {p === 'ios' ? <IosPrimary label="Next" /> : <div className="grid place-items-center" style={{ height: 48, borderRadius: 24, background: M3.primary, color: '#fff', fontWeight: 500 }}>Next</div>}
        </div>
      </Phone>
    );
  }

  // option cards: an onboarding question with Continue pinned to the bottom
  if (v.render === 'options') {
    if (p === 'web')
      return (
        <Browser path="onboarding" bg={WEB.bg}>
          <div className="flex flex-1 flex-col items-center" style={{ paddingTop: 34 }}>
            <div className="flex flex-col" style={{ width: 420, gap: 18 }}>
              <span style={{ fontSize: 12.5, fontWeight: 500, color: WEB.sub }}>Question 2 of 5</span>
              <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.4 }}>Which option fits you best?</span>
              <C mode="fill">{c}</C>
              <WButton label="Continue" />
            </div>
          </div>
        </Browser>
      );
    return (
      <Phone platform={p} bg={p === 'ios' ? IOS.grouped : M3.surface}>
        {p === 'ios' ? <IosNav title="Choose one" back="Back" /> : <M3Bar title="Choose one" />}
        <div style={{ padding: '8px 16px' }}>
          <C mode="fill">{c}</C>
        </div>
        <div className="mt-auto" style={{ padding: '0 16px 12px' }}>
          {p === 'ios' ? <IosPrimary label="Continue" /> : <div className="grid place-items-center" style={{ height: 48, borderRadius: 24, background: M3.primary, color: '#fff', fontWeight: 500 }}>Continue</div>}
        </div>
      </Phone>
    );
  }

  const below = v.render === 'segmented' || v.render === 'search' ? <GhostRows platform={p} n={p === 'web' ? 4 : 5} /> : null;
  const centred = v.render === 'empty';

  if (p === 'web')
    return (
      <AppFrame path={copy.path} active={copy.active}>
        <PageHead title={copy.title} sub={copy.sub} right={v.render === 'empty' || v.render === 'segmented' ? <WButton label="Create order" w={120} /> : undefined} />
        <div className="flex flex-1 flex-col" style={{ padding: '0 24px 24px', gap: 14, alignItems: centred ? 'center' : 'stretch', justifyContent: centred ? 'center' : 'flex-start' }}>
          <C mode={v.render === 'segmented' && v.spec.style === 'pills' ? 'fit' : v.render === 'empty' ? 'fit' : 'fill'} style={{ maxWidth: v.render === 'segmented' || v.render === 'search' ? undefined : 520 }}>
            {c}
          </C>
          {v.render === 'banner' && (
            <div className="flex" style={{ gap: 12 }}>
              <Kpi label="Plan" value="Team" delta="12 seats" />
              <Kpi label="Next invoice" value="$192.00" delta="Nov 1" />
            </div>
          )}
          {below}
        </div>
      </AppFrame>
    );

  const ios = p === 'ios';
  return (
    <Phone platform={p} bg={ios ? (v.render === 'search' || v.render === 'empty' ? '#fff' : IOS.grouped) : M3.surface}>
      {ios ? <IosNav title={copy.title.replace('Your getting started checklist', 'Get Started')} back={v.render === 'banner' ? 'Settings' : undefined} /> : <M3Bar title={copy.title.replace('Your getting started checklist', 'Get started')} />}
      <div className="flex flex-col" style={{ padding: v.render === 'segmented' && v.spec.style === 'tabs' ? '0' : '6px 16px', gap: 14, flex: centred ? 1 : undefined, justifyContent: centred ? 'center' : undefined, alignItems: centred ? 'center' : 'stretch' }}>
        <C mode={centred || v.spec.style === 'pills' ? 'fit' : 'fill'}>{c}</C>
      </div>
      {below && <div style={{ paddingTop: 10 }}>{below}</div>}
    </Phone>
  );
}

/** Places a rendered component inside a believable screen for that exact variation. */
export function ContextScene({ variation: v, children: c }: { variation: Variation; children: ReactNode }) {
  B = brandFor(v);
  return <BrandCtx.Provider value={B}>{scene(v, c)}</BrandCtx.Provider>;
}

function scene(v: Variation, c: ReactNode) {
  const p = v.platform;
  const pick = (table: Record<string, Scene>, fallback: Record<Platform, string>) => (table[v.label] ?? table[fallback[p]])(c, v);
  switch (v.render) {
    case 'button':
      return <>{pick(BUTTON, { web: 'Full-width with icon', ios: 'Filled large (HIG)', android: 'M3 filled' })}</>;
    case 'input':
      return <>{(p === 'web' ? inputWeb : p === 'ios' ? inputIos : inputAndroid)(c, v)}</>;
    case 'dropdown':
      return <>{pick(DROPDOWN, { web: 'Closed state', ios: 'Inline picker row', android: 'Exposed dropdown' })}</>;
    case 'toggle':
      return <>{TOGGLE[p](c, v)}</>;
    case 'checkbox':
      return <>{pick(CHECKBOX, { web: 'Consent group', ios: 'Consent', android: 'M3 checkbox' })}</>;
    case 'table':
      return <>{TABLE[p](c, v)}</>;
    case 'card':
      return <>{p === 'android' ? cardAndroid(c, v) : pick(CARD, { web: 'Media top', ios: 'Inset grouped', android: 'Inset grouped' })}</>;
    case 'list-row':
      return <>{p === 'android' ? settingsAndroid(v.label === 'Switch list' ? 'Network & internet' : 'Settings', c) : pick(LIST, { web: 'Icon + chevron', ios: 'Settings row', android: 'Settings row' })}</>;
    case 'accordion':
    case 'progress':
    case 'checklist':
    case 'options':
    case 'segmented':
    case 'banner':
    case 'search':
    case 'empty':
      return <>{patternScene(v, c)}</>;
    case 'avatar':
      return <>{pick(AVATAR, { web: 'Avatar + name', ios: 'Contact avatar', android: 'M3 avatar' })}</>;
    default:
      return <>{c}</>;
  }
}
