/**
 * Kite kit screens: one person's October on a calm consumer fintech account — Lena's salary lands
 * on the 1st, rent goes out the same day, groceries and small joys follow, one Zalando refund
 * comes back, and the month is tallied in Insights. Every surface is 1280×800, drawn only from
 * the kit's tokens, flexbox + gap/padding (no margins), inline styles. All figures derive from a
 * single ledger, so balances, card spend and category totals reconcile by construction.
 */
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Bus,
  Check,
  Coffee,
  Copy,
  CreditCard,
  Delete,
  Film,
  Globe,
  Home,
  Plus,
  Search,
  Send,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Snowflake,
  Wifi,
  Zap,
} from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.12,
  ...extra,
});
const body = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.body.weight,
  fontSize: size,
  lineHeight: 1.45,
  ...extra,
});
const num = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.mono ?? k.fonts.body.family}', ui-monospace, monospace`,
  fontSize: size,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.2,
  ...extra,
});

/** €1,480.00 / −€86.73 (true minus sign). */
const eur = (n: number): string => {
  const [int, dec] = Math.abs(n).toFixed(2).split('.');
  return `${n < 0 ? '−' : ''}€${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec}`;
};
/** Explicitly signed: +€64.90 / −€86.73. */
const eurS = (n: number): string => (n >= 0 ? `+${eur(n)}` : eur(n));

/* ---------- the one storyline: Lena's October ledger ---------- */

type CatId = 'income' | 'rent' | 'groceries' | 'transfers' | 'shopping' | 'eating' | 'transport' | 'leisure';

interface Led {
  d: number; // day of October
  m: string; // merchant / counterparty
  sub: string;
  cat: CatId;
  amt: number; // signed: + in, − out
  card?: boolean; // paid on the Kite debit card
}

const OPENING = 3218.42; // balance on 30 Sep

const LEDGER: Led[] = [
  { d: 1, m: 'Atelier Nord GmbH', sub: 'Salary · October', cat: 'income', amt: 4850.0 },
  { d: 1, m: 'Rosenthaler Str. 41', sub: 'Rent · standing order', cat: 'rent', amt: -1480.0 },
  { d: 2, m: 'REWE Friedrichshain', sub: 'Groceries', cat: 'groceries', amt: -86.73, card: true },
  { d: 3, m: 'BVG Berlin', sub: 'Monthly transit pass', cat: 'transport', amt: -49.0, card: true },
  { d: 5, m: 'Zalando', sub: 'Shopping · online', cat: 'shopping', amt: -129.85, card: true },
  { d: 6, m: 'Café Kranz', sub: 'Eating out', cat: 'eating', amt: -7.8, card: true },
  { d: 8, m: 'EDEKA Simmel', sub: 'Groceries', cat: 'groceries', amt: -54.12, card: true },
  { d: 9, m: 'Spotify', sub: 'Leisure · subscription', cat: 'leisure', amt: -10.99, card: true },
  { d: 11, m: 'Zalando', sub: 'Refund · returned jacket', cat: 'shopping', amt: 64.9, card: true },
  { d: 12, m: 'Osteria Maria', sub: 'Eating out · dinner', cat: 'eating', amt: -48.6, card: true },
  { d: 14, m: 'REWE Friedrichshain', sub: 'Groceries', cat: 'groceries', amt: -92.41, card: true },
  { d: 15, m: 'Vattenfall', sub: 'Electricity · October', cat: 'rent', amt: -78.0 },
  { d: 17, m: 'Apotheke am Markt', sub: 'Health', cat: 'leisure', amt: -23.45, card: true },
  { d: 18, m: 'dm-drogerie markt', sub: 'Shopping', cat: 'shopping', amt: -31.26, card: true },
  { d: 20, m: 'Lidl', sub: 'Groceries', cat: 'groceries', amt: -47.89, card: true },
  { d: 22, m: 'Jonas Weber', sub: 'Transfer · "concert tickets"', cat: 'transfers', amt: -120.0 },
  { d: 24, m: 'Café Kranz', sub: 'Eating out', cat: 'eating', amt: -9.4, card: true },
  { d: 25, m: 'REWE Friedrichshain', sub: 'Groceries', cat: 'groceries', amt: -68.34, card: true },
  { d: 27, m: 'Yorck Kino', sub: 'Leisure · cinema', cat: 'leisure', amt: -15.5, card: true },
  { d: 28, m: 'EDEKA Simmel', sub: 'Groceries', cat: 'groceries', amt: -41.77, card: true },
];

const MONEY_IN = LEDGER.filter((t) => t.amt > 0).reduce((s, t) => s + t.amt, 0); // 4,914.90
const MONEY_OUT = LEDGER.filter((t) => t.amt < 0).reduce((s, t) => s - t.amt, 0); // 2,395.11
const BALANCE = +(OPENING + MONEY_IN - MONEY_OUT).toFixed(2); // 5,738.21
const CARD_SPENT = LEDGER.filter((t) => t.card && t.amt < 0).reduce((s, t) => s - t.amt, 0); // 717.11
const CARD_REFUND = LEDGER.filter((t) => t.card && t.amt > 0).reduce((s, t) => s + t.amt, 0); // 64.90
const CARD_LIMIT = 1500;

/** Net October spending per category (refunds deducted), largest first. */
const CAT_META: Record<Exclude<CatId, 'income'>, { label: string; color: (k: Kit) => string }> = {
  rent: { label: 'Rent & bills', color: (k) => k.colors.primary },
  groceries: { label: 'Groceries', color: (k) => k.colors.success },
  transfers: { label: 'Transfers', color: (k) => k.colors.accent },
  shopping: { label: 'Shopping', color: (k) => `color-mix(in srgb, ${k.colors.primary} 45%, ${k.colors.accent})` },
  eating: { label: 'Eating out', color: (k) => k.colors.glow },
  transport: { label: 'Transport', color: (k) => k.colors.muted },
  leisure: { label: 'Leisure & health', color: (k) => `color-mix(in srgb, ${k.colors.muted} 40%, ${k.colors.border})` },
};

const CATS = (Object.keys(CAT_META) as Exclude<CatId, 'income'>[])
  .map((id) => {
    const rows = LEDGER.filter((t) => t.cat === id);
    return { id, label: CAT_META[id].label, color: CAT_META[id].color, total: +rows.reduce((s, t) => s - t.amt, 0).toFixed(2), n: rows.length };
  })
  .sort((a, b) => b.total - a.total);

const SPEND_NET = +CATS.reduce((s, c) => s + c.total, 0).toFixed(2); // 2,330.21 = out − refund

/* transfer-in-progress on the Transfer screen (a draft — not yet in the ledger) */
const SEND_AMT = 86.5;
const AFTER_SEND = +(BALANCE - SEND_AMT).toFixed(2); // 5,651.71

const CAT_ICON: Record<CatId, ReactNode> = {
  income: <ArrowDownLeft size={16} />,
  rent: <Home size={16} />,
  groceries: <ShoppingCart size={16} />,
  transfers: <Send size={15} />,
  shopping: <ShoppingBag size={16} />,
  eating: <Coffee size={16} />,
  transport: <Bus size={16} />,
  leisure: <Film size={16} />,
};

/* ---------- shared chrome: Kite app shell ---------- */

const NAV: [string, string][] = [
  ['Home', 'home'],
  ['Transfer', 'transfer'],
  ['Card', 'card'],
  ['Insights', 'insights'],
];

function KiteNav({ k, active }: { k: Kit; active: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 66, padding: '0 36px', background: c.surface, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
      <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
        <span style={{ width: 11, height: 11, borderRadius: 3, background: c.accent, transform: 'rotate(45deg)', flexShrink: 0 }} />
        <span style={display(k, 23, { color: c.primary, letterSpacing: '-0.03em', lineHeight: 1 })}>Kite</span>
      </span>
      <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {NAV.map(([label, goto]) => (
          <span key={label} data-goto={goto} style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 15px', borderRadius: 999, background: label === active ? c.primary : 'transparent' }}>
            <span style={body(k, 13.5, { color: label === active ? c.onPrimary : c.muted, fontWeight: 600, lineHeight: 1 })}>{label}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 36, width: 230, padding: '0 14px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
        <Search size={15} color={c.muted} />
        <span style={body(k, 13, { color: c.muted })}>Search payments</span>
      </span>
      <span style={{ width: 36, height: 36, borderRadius: 18, border: `1px solid ${c.border}`, background: c.surface, display: 'grid', placeItems: 'center', color: c.ink }}>
        <Bell size={16} />
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
        <span style={{ width: 36, height: 36, borderRadius: 18, background: c.primary, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <span style={body(k, 12.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>LF</span>
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>Lena Fischer</span>
          <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.2 })}>Personal · EUR</span>
        </span>
      </span>
    </div>
  );
}

function SectionLabel({ k, children }: { k: Kit; children: ReactNode }) {
  return <span style={body(k, 11, { color: k.colors.muted, fontWeight: 700, letterSpacing: '0.09em' })}>{children}</span>;
}

function Toggle({ k, on }: { k: Kit; on: boolean }) {
  const c = k.colors;
  return (
    <span style={{ width: 42, height: 24, borderRadius: 999, background: on ? c.primary : c.raised, border: `1px solid ${on ? c.primary : c.border}`, display: 'flex', alignItems: 'center', justifyContent: on ? 'flex-end' : 'flex-start', padding: 2, boxSizing: 'border-box', flexShrink: 0 }}>
      <span style={{ width: 18, height: 18, borderRadius: 9, background: on ? c.onPrimary : c.surface, boxShadow: '0 1px 2px rgba(15,42,29,0.25)' }} />
    </span>
  );
}

function CatDot({ color }: { color: string }) {
  return <span style={{ width: 9, height: 9, borderRadius: 5, background: color, flexShrink: 0 }} />;
}

function TxRow({ k, t, border }: { k: Kit; t: Led; border: boolean }) {
  const c = k.colors;
  const credit = t.amt > 0;
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 13, padding: '0 20px', borderTop: border ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
      <span style={{ width: 34, height: 34, borderRadius: 17, background: credit ? `color-mix(in srgb, ${c.success} 14%, transparent)` : c.raised, display: 'grid', placeItems: 'center', color: credit ? c.success : c.primary, flexShrink: 0 }}>
        {CAT_ICON[t.cat]}
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
        <span style={body(k, 13.5, { color: c.ink, fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{t.m}</span>
        <span style={body(k, 11, { color: c.muted, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{t.sub}</span>
      </span>
      <span style={{ width: 52, textAlign: 'right', ...body(k, 11.5, { color: c.muted }) }}>{t.d} Oct</span>
      <span style={{ width: 96, textAlign: 'right', ...num(k, 13.5, { color: credit ? c.success : c.ink, fontWeight: 600 }) }}>{eurS(t.amt)}</span>
    </div>
  );
}

/* ======================================================================== */
/* 1 · HOME                                                                 */
/* ======================================================================== */

const RECENT = [...LEDGER].reverse().slice(0, 10); // 28 Oct … 11 Oct (includes the refund)

function HomeScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const top4 = CATS.slice(0, 4);
  const max = top4[0].total;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <KiteNav k={k} active="Home" />
      <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap + 2, padding: '22px 36px 26px', minHeight: 0 }}>
        {/* left: balance + quick actions + snapshot */}
        <div style={{ width: 436, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, flexShrink: 0, minHeight: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={display(k, 25, { color: c.ink })}>Good afternoon, Lena</span>
            <span style={body(k, 12.5, { color: c.muted })}>Thursday 29 October · Main account</span>
          </div>
          {/* balance card */}
          <div style={{ position: 'relative', borderRadius: k.radius.lg, overflow: 'hidden', background: `linear-gradient(165deg, ${c.primary} 0%, color-mix(in srgb, ${c.primary} 70%, #000) 100%)`, boxShadow: k.shadow, padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(55% 60% at 85% 0%, ${c.accent}40, transparent 70%)` }} />
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={body(k, 11, { color: `color-mix(in srgb, ${c.onPrimary} 70%, transparent)`, fontWeight: 700, letterSpacing: '0.09em' })}>MAIN ACCOUNT · EUR</span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 22, padding: '0 9px', borderRadius: 999, background: `color-mix(in srgb, ${c.onPrimary} 14%, transparent)` }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: c.accent }} />
                <span style={body(k, 10.5, { color: c.onPrimary, fontWeight: 600, lineHeight: 1 })}>SEPA Instant</span>
              </span>
            </div>
            <span style={{ position: 'relative', ...num(k, 40, { color: c.surface, fontWeight: 600, letterSpacing: '-0.02em' }) }}>{eur(BALANCE)}</span>
            <div style={{ position: 'relative', display: 'flex', gap: 18 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ArrowDownLeft size={14} color={c.accent} />
                <span style={num(k, 12.5, { color: c.surface })}>{eurS(MONEY_IN)}</span>
                <span style={body(k, 11.5, { color: `color-mix(in srgb, ${c.onPrimary} 60%, transparent)` })}>in</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ArrowUpRight size={14} color={`color-mix(in srgb, ${c.onPrimary} 70%, transparent)`} />
                <span style={num(k, 12.5, { color: c.surface })}>{eur(-MONEY_OUT)}</span>
                <span style={body(k, 11.5, { color: `color-mix(in srgb, ${c.onPrimary} 60%, transparent)` })}>out · October</span>
              </span>
            </div>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid color-mix(in srgb, ${c.onPrimary} 18%, transparent)`, paddingTop: 11 }}>
              <span style={num(k, 11.5, { color: `color-mix(in srgb, ${c.onPrimary} 75%, transparent)` })}>DE21 1101 0100 2936 4921 03</span>
              <Copy size={13} color={`color-mix(in srgb, ${c.onPrimary} 60%, transparent)`} />
              <span style={{ flex: 1 }} />
              <span style={body(k, 11.5, { color: `color-mix(in srgb, ${c.onPrimary} 75%, transparent)` })}>BIC KITEDEB1</span>
            </div>
          </div>
          {/* quick actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            {([
              ['Send', <Send size={18} key="s" />, 'transfer', true],
              ['Request', <ArrowDownLeft size={19} key="r" />, 'transfer', false],
              ['Top up', <Plus size={19} key="t" />, 'home', false],
              ['Card', <CreditCard size={18} key="c" />, 'card', false],
            ] as [string, ReactNode, string, boolean][]).map(([label, icon, goto, hot]) => (
              <span key={label as string} data-goto={goto} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, padding: '13px 0', borderRadius: k.radius.md, background: hot ? c.primary : c.surface, border: `1px solid ${hot ? c.primary : c.border}`, boxShadow: hot ? k.shadow : undefined }}>
                <span style={{ color: hot ? c.onPrimary : c.primary, display: 'flex' }}>{icon}</span>
                <span style={body(k, 12, { color: hot ? c.onPrimary : c.ink, fontWeight: 600, lineHeight: 1 })}>{label}</span>
              </span>
            ))}
          </div>
          {/* spending snapshot */}
          <KCard k={k} pad={20} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11, minHeight: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <SectionLabel k={k}>OCTOBER SO FAR</SectionLabel>
              <span style={{ flex: 1 }} />
              <span data-goto="insights" style={body(k, 12, { color: c.primary, fontWeight: 700 })}>All insights →</span>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
              <span style={num(k, 23, { color: c.ink, fontWeight: 600 })}>{eur(SPEND_NET)}</span>
              <span style={body(k, 11.5, { color: c.muted })}>spent · refunds deducted</span>
            </span>
            {top4.map((cat) => (
              <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CatDot color={cat.color(k)} />
                  <span style={body(k, 12.5, { color: c.ink, fontWeight: 600 })}>{cat.label}</span>
                  <span style={{ flex: 1 }} />
                  <span style={num(k, 12.5, { color: c.ink })}>{eur(cat.total)}</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: c.raised }}>
                  <div style={{ width: `${Math.round((cat.total / max) * 100)}%`, height: 6, borderRadius: 3, background: cat.color(k) }} />
                </div>
              </div>
            ))}
            <span style={body(k, 11.5, { color: c.muted })}>Rent & bills are {((CATS[0].total / SPEND_NET) * 100).toFixed(0)}% of the month — everything else stayed under €800.</span>
          </KCard>
        </div>
        {/* right: recent activity */}
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '15px 20px', borderBottom: `1px solid ${c.border}` }}>
            <span style={display(k, 18, { color: c.ink })}>Recent activity</span>
            <KBadge k={k} tone="neutral">{LEDGER.length} payments in October</KBadge>
            <span style={{ flex: 1 }} />
            <span data-goto="insights" style={body(k, 12.5, { color: c.primary, fontWeight: 700 })}>See where it went →</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {RECENT.map((t, i) =>
              t.cat === 'transfers' ? (
                <div key={`${t.d}-${t.m}`} data-goto="transfer" style={{ flex: 1, display: 'flex', minHeight: 0 }}>
                  <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
                    <TxRow k={k} t={t} border={i > 0} />
                  </div>
                </div>
              ) : (
                <TxRow key={`${t.d}-${t.m}`} k={k} t={t} border={i > 0} />
              ),
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
            <ArrowDownLeft size={14} color={c.success} />
            <span style={body(k, 12, { color: c.muted })}>
              Salary from Atelier Nord landed on 1 Oct · <span style={num(k, 12, { color: c.success, fontWeight: 700 })}>{eurS(4850)}</span>
            </span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12, { color: c.primary, fontWeight: 600 })}>Download statement</span>
          </div>
        </KCard>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · TRANSFER                                                             */
/* ======================================================================== */

interface Recipient { name: string; init: string; note: string; iban: string; hue: string }

const RECIPIENTS: Recipient[] = [
  { name: 'Jonas Weber', init: 'JW', note: 'Last paid 22 Oct · €120.00', iban: 'DE89 1004 0000 ···· 7310', hue: 'primary' },
  { name: 'Anna Fischer', init: 'AF', note: 'Mum · last paid 14 Sep', iban: 'DE44 5005 0201 ···· 2204', hue: 'success' },
  { name: 'Mara Okafor', init: 'MO', note: 'Flat deposit split · Aug', iban: 'DE07 1203 0000 ···· 5518', hue: 'accent' },
  { name: 'Tom Berger', init: 'TB', note: 'Padel court · Sep', iban: 'DE61 4306 0967 ···· 8842', hue: 'muted' },
];

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'];

function TransferScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const hueOf = (h: string) => (h === 'primary' ? c.primary : h === 'success' ? c.success : h === 'accent' ? `color-mix(in srgb, ${c.accent} 70%, ${c.primary})` : c.muted);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <KiteNav k={k} active="Transfer" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '20px 36px 24px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={display(k, 25, { color: c.ink })}>Send money</span>
          <span style={body(k, 12.5, { color: c.muted })}>SEPA Instant · free to any EU account, arrives in seconds</span>
          <span style={{ flex: 1 }} />
          <span data-goto="home" style={body(k, 12.5, { color: c.primary, fontWeight: 700 })}>← Back to account</span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
          {/* recipients */}
          <KCard k={k} pad={20} style={{ width: 356, display: 'flex', flexDirection: 'column', gap: 13, flexShrink: 0, minHeight: 0 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 40, padding: '0 14px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
              <Search size={15} color={c.muted} />
              <span style={body(k, 13, { color: c.muted })}>Name, IBAN or @kitetag</span>
            </span>
            <SectionLabel k={k}>RECENTS</SectionLabel>
            <div style={{ display: 'flex', gap: 9 }}>
              {RECIPIENTS.map((r, i) => (
                <span key={r.init} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '11px 4px', borderRadius: k.radius.md, border: `1.5px solid ${i === 0 ? c.primary : c.border}`, background: i === 0 ? c.raised : c.surface }}>
                  <span style={{ width: 38, height: 38, borderRadius: 19, background: hueOf(r.hue), display: 'grid', placeItems: 'center' }}>
                    <span style={body(k, 12.5, { color: c.surface, fontWeight: 700, lineHeight: 1 })}>{r.init}</span>
                  </span>
                  <span style={body(k, 11, { color: i === 0 ? c.primary : c.ink, fontWeight: i === 0 ? 700 : 600, lineHeight: 1.1, textAlign: 'center' })}>{r.name.split(' ')[0]}</span>
                </span>
              ))}
            </div>
            <SectionLabel k={k}>ALL RECIPIENTS</SectionLabel>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {RECIPIENTS.map((r, i) => (
                <div key={r.name} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 11, borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                  <span style={{ width: 32, height: 32, borderRadius: 16, background: `color-mix(in srgb, ${hueOf(r.hue)} 16%, transparent)`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <span style={body(k, 11, { color: hueOf(r.hue), fontWeight: 700, lineHeight: 1 })}>{r.init}</span>
                  </span>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                    <span style={body(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>{r.name}</span>
                    <span style={num(k, 10.5, { color: c.muted })}>{r.iban}</span>
                  </span>
                  <span style={body(k, 10.5, { color: c.muted, textAlign: 'right', lineHeight: 1.3 })}>{r.note.split(' · ')[0]}</span>
                </div>
              ))}
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Plus size={14} color={c.primary} />
              <span style={body(k, 12.5, { color: c.primary, fontWeight: 700 })}>New recipient</span>
            </span>
          </KCard>
          {/* amount entry */}
          <KCard k={k} pad={22} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0, minHeight: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 34, height: 34, borderRadius: 17, background: c.primary, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <span style={body(k, 11.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>JW</span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>To Jonas Weber</span>
                <span style={body(k, 11, { color: c.muted, lineHeight: 1.2 })}>Kite account · instant</span>
              </span>
              <span style={{ flex: 1 }} />
              <KBadge k={k} tone="success"><Zap size={12} /> No fee</KBadge>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '8px 0 2px' }}>
              <span style={num(k, 46, { color: c.ink, fontWeight: 600, letterSpacing: '-0.02em' })}>{eur(SEND_AMT)}</span>
              <span style={body(k, 12, { color: c.muted })}>Available: {eur(BALANCE)}</span>
            </div>
            <span style={{ alignSelf: 'center', display: 'inline-flex', alignItems: 'center', gap: 8, height: 32, padding: '0 14px', borderRadius: 999, background: c.raised, border: `1px solid ${c.border}` }}>
              <span style={body(k, 12, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>Dinner · Osteria Maria</span>
              <span style={body(k, 11, { color: c.muted, lineHeight: 1 })}>edit note</span>
            </span>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, minHeight: 0 }}>
              {KEYS.map((key) => (
                <span key={key} style={{ display: 'grid', placeItems: 'center', borderRadius: k.radius.sm, background: c.raised, border: `1px solid ${c.border}`, minHeight: 0 }}>
                  {key === '⌫' ? <Delete size={17} color={c.muted} /> : <span style={num(k, 17, { color: c.ink, fontWeight: 600 })}>{key}</span>}
                </span>
              ))}
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, alignSelf: 'center' }}>
              <Zap size={13} color={c.success} />
              <span style={body(k, 11.5, { color: c.muted })}>No fee · SEPA Instant · typically arrives in under 10 seconds</span>
            </span>
          </KCard>
          {/* review */}
          <KCard k={k} pad={22} style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 12, flexShrink: 0, minHeight: 0 }}>
            <SectionLabel k={k}>REVIEW</SectionLabel>
            {([
              ['From', 'Main account · DE21 ···· 4921'],
              ['To', 'Jonas Weber · DE89 ···· 7310'],
              ['Reference', 'Dinner · Osteria Maria'],
              ['Arrival', 'Today, within seconds'],
            ] as [string, string][]).map(([l, v]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ width: 70, ...body(k, 12, { color: c.muted }) }}>{l}</span>
                <span style={{ flex: 1, textAlign: 'right', ...body(k, 12.5, { color: c.ink, fontWeight: 600 }) }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={body(k, 12.5, { color: c.muted })}>Amount</span>
                <span style={num(k, 13, { color: c.ink, fontWeight: 600 })}>{eur(SEND_AMT)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={body(k, 12.5, { color: c.muted })}>Fee</span>
                <span style={num(k, 13, { color: c.success, fontWeight: 600 })}>€0.00</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>Total</span>
                <span style={num(k, 14.5, { color: c.ink, fontWeight: 700 })}>{eur(SEND_AMT)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${c.border}`, paddingTop: 9 }}>
                <span style={body(k, 12.5, { color: c.muted })}>Balance after</span>
                <span style={num(k, 13, { color: c.ink, fontWeight: 600 })}>{eur(AFTER_SEND)}</span>
              </div>
            </div>
            <span style={{ flex: 1 }} />
            <span data-goto="home" style={{ display: 'flex' }}>
              <KButton k={k} style={{ width: '100%' }} icon={<ArrowUpRight size={16} />}>Send {eur(SEND_AMT)}</KButton>
            </span>
            <KButton k={k} kind="secondary" size="sm" style={{ width: '100%' }}>Schedule for later</KButton>
            <span data-goto="insights" style={{ textAlign: 'center', ...body(k, 11, { color: c.muted }) }}>
              You've sent Jonas <span style={num(k, 11, { color: c.ink, fontWeight: 700 })}>€120.00</span> this month · see all transfers
            </span>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · CARD                                                                 */
/* ======================================================================== */

const CARD_TX = [...LEDGER].reverse().filter((t) => t.card && t.amt < 0).slice(0, 6);

function CardScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const usedPct = Math.round((CARD_SPENT / CARD_LIMIT) * 100); // 48
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <KiteNav k={k} active="Card" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '20px 36px 24px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={display(k, 25, { color: c.ink })}>Your card</span>
          <span style={body(k, 12.5, { color: c.muted })}>Kite Debit Mastercard · linked to Main account</span>
          <span style={{ flex: 1 }} />
          <span data-goto="transfer" style={body(k, 12.5, { color: c.primary, fontWeight: 700 })}>Send money instead →</span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
          {/* left: the card + freeze + controls */}
          <div style={{ width: 400, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, flexShrink: 0, minHeight: 0 }}>
            {/* the card, from tokens */}
            <div style={{ position: 'relative', height: 212, borderRadius: k.radius.lg, overflow: 'hidden', background: `linear-gradient(160deg, ${c.primary} 0%, color-mix(in srgb, ${c.primary} 70%, #000) 100%)`, boxShadow: k.shadow, padding: 22, display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
              <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(60% 55% at 82% 8%, ${c.accent}4d, transparent 70%)` }} />
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 9, height: 9, borderRadius: 2.5, background: c.accent, transform: 'rotate(45deg)' }} />
                <span style={display(k, 17, { color: c.onPrimary, letterSpacing: '-0.02em', lineHeight: 1 })}>Kite</span>
                <span style={{ flex: 1 }} />
                <Wifi size={16} color={`color-mix(in srgb, ${c.onPrimary} 75%, transparent)`} style={{ transform: 'rotate(90deg)' }} />
              </div>
              <span style={{ flex: 1 }} />
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ width: 38, height: 27, borderRadius: 6, background: `linear-gradient(140deg, ${c.accent}, ${c.glow})`, border: `1px solid color-mix(in srgb, ${c.onPrimary} 30%, transparent)` }} />
                <span style={num(k, 17, { color: c.surface, letterSpacing: '0.1em' })}>•••• •••• •••• 4921</span>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <span style={body(k, 9, { color: `color-mix(in srgb, ${c.onPrimary} 60%, transparent)`, fontWeight: 700, letterSpacing: '0.1em' })}>CARDHOLDER</span>
                    <span style={body(k, 12.5, { color: c.surface, fontWeight: 600, letterSpacing: '0.04em' })}>LENA FISCHER</span>
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <span style={body(k, 9, { color: `color-mix(in srgb, ${c.onPrimary} 60%, transparent)`, fontWeight: 700, letterSpacing: '0.1em' })}>EXPIRES</span>
                    <span style={num(k, 12.5, { color: c.surface, fontWeight: 600 })}>09/29</span>
                  </span>
                  <span style={{ flex: 1 }} />
                  <span style={{ display: 'flex' }}>
                    <span style={{ width: 26, height: 26, borderRadius: 13, background: c.accent, opacity: 0.9 }} />
                    <span style={{ width: 26, height: 26, borderRadius: 13, background: c.glow, opacity: 0.75, transform: 'translateX(-10px)' }} />
                  </span>
                </div>
              </div>
            </div>
            {/* freeze */}
            <KCard k={k} pad={16} style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
              <span style={{ width: 38, height: 38, borderRadius: k.radius.sm, background: c.raised, display: 'grid', placeItems: 'center', color: c.primary, flexShrink: 0 }}>
                <Snowflake size={18} />
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1.25 })}>Freeze card</span>
                <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.3 })}>Card is active · freezing blocks all payments instantly</span>
              </span>
              <Toggle k={k} on={false} />
            </KCard>
            {/* controls */}
            <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 0 }}>
              <SectionLabel k={k}>CARD CONTROLS</SectionLabel>
              {([
                ['Online payments', 'E-commerce and in-app', <Globe size={16} key="g" />, true],
                ['Contactless', 'Tap to pay, up to €50', <Wifi size={16} key="w" />, true],
                ['Mobile wallets', 'Apple Pay · Google Pay', <Smartphone size={16} key="s" />, true],
                ['Magstripe & swipe', 'Off for safety outside the EU', <CreditCard size={16} key="m" />, false],
              ] as [string, string, ReactNode, boolean][]).map(([l, s, icon, on], i) => (
                <div key={l as string} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 11, borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                  <span style={{ color: c.muted, display: 'flex', flexShrink: 0 }}>{icon}</span>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0, minWidth: 0 }}>
                    <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1.25 })}>{l}</span>
                    <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.25 })}>{s}</span>
                  </span>
                  <Toggle k={k} on={on as boolean} />
                </div>
              ))}
            </KCard>
          </div>
          {/* middle: limits + card activity */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0, minHeight: 0 }}>
            <KCard k={k} pad={20} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <SectionLabel k={k}>OCTOBER ON THIS CARD</SectionLabel>
                <span style={{ flex: 1 }} />
                <span data-goto="insights" style={body(k, 12, { color: c.primary, fontWeight: 700 })}>Spending insights →</span>
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 9 }}>
                <span style={num(k, 25, { color: c.ink, fontWeight: 600 })}>{eur(CARD_SPENT)}</span>
                <span style={body(k, 12, { color: c.muted })}>of {eur(CARD_LIMIT)} monthly limit</span>
                <span style={{ flex: 1 }} />
                <span style={num(k, 12.5, { color: c.success, fontWeight: 700 })}>{eurS(CARD_REFUND)}</span>
                <span style={body(k, 11.5, { color: c.muted })}>refunded</span>
              </span>
              <div style={{ height: 8, borderRadius: 4, background: c.raised }}>
                <div style={{ width: `${usedPct}%`, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${c.primary}, ${c.success})` }} />
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <span style={body(k, 11.5, { color: c.muted })}>{usedPct}% used · resets 1 Nov</span>
                <span style={{ flex: 1 }} />
                <span style={body(k, 11.5, { color: c.muted })}>ATM this month: <span style={num(k, 11.5, { color: c.ink, fontWeight: 600 })}>€0.00</span> of €400 daily</span>
              </div>
            </KCard>
            <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 20px', borderBottom: `1px solid ${c.border}` }}>
                <span style={display(k, 15.5, { color: c.ink })}>Card payments</span>
                <KBadge k={k} tone="neutral">{CARD_TX.length} most recent</KBadge>
                <span style={{ flex: 1 }} />
                <span data-goto="home" style={body(k, 12, { color: c.primary, fontWeight: 700 })}>All activity →</span>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                {CARD_TX.map((t, i) => (
                  <TxRow key={`${t.d}-${t.m}`} k={k} t={t} border={i > 0} />
                ))}
              </div>
            </KCard>
          </div>
          {/* right: virtual card */}
          <div style={{ width: 316, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, flexShrink: 0, minHeight: 0 }}>
            <KCard k={k} pad={20} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
              <SectionLabel k={k}>VIRTUAL CARD</SectionLabel>
              <div style={{ height: 128, borderRadius: k.radius.md, border: `1.5px dashed ${c.border}`, background: c.raised, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: c.accent, transform: 'rotate(45deg)' }} />
                  <span style={display(k, 13.5, { color: c.muted, letterSpacing: '-0.02em', lineHeight: 1 })}>Kite virtual</span>
                </div>
                <span style={num(k, 14, { color: c.muted, letterSpacing: '0.1em' })}>•••• •••• •••• ····</span>
                <span style={body(k, 10.5, { color: c.muted })}>A separate number, generated in seconds</span>
              </div>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.45 })}>Keep your real card details off the internet. Use it for trials and one-off shops, delete it anytime — your plan includes unlimited virtual cards.</span>
              <span style={{ flex: 1 }} />
              <KButton k={k} size="sm" style={{ width: '100%' }} icon={<Plus size={14} />}>Create virtual card</KButton>
            </KCard>
            <KCard k={k} pad={16} style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.glow, border: `1px solid ${c.border}` }}>
              <span style={{ width: 36, height: 36, borderRadius: 10, background: c.surface, display: 'grid', placeItems: 'center', color: c.primary, flexShrink: 0 }}>
                <Check size={17} />
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.25 })}>Zalando refund arrived</span>
                <span style={body(k, 11, { color: c.muted, lineHeight: 1.3 })}>{eurS(CARD_REFUND)} back on this card · 11 Oct</span>
              </span>
            </KCard>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · INSIGHTS                                                             */
/* ======================================================================== */

function Donut({ k }: { k: Kit }) {
  const c = k.colors;
  const R = 62;
  const C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <svg width={196} height={196} viewBox="0 0 196 196" style={{ display: 'block' }}>
      <circle cx="98" cy="98" r={R} fill="none" stroke={c.raised} strokeWidth="26" />
      {CATS.map((cat) => {
        const frac = cat.total / SPEND_NET;
        const len = Math.max(frac * C - 2.5, 1.5);
        const seg = (
          <circle
            key={cat.id}
            cx="98"
            cy="98"
            r={R}
            fill="none"
            stroke={cat.color(k)}
            strokeWidth="26"
            strokeDasharray={`${len.toFixed(2)} ${(C - len).toFixed(2)}`}
            strokeDashoffset={(-acc * C + C / 4).toFixed(2)}
            strokeLinecap="butt"
          />
        );
        acc += frac;
        return seg;
      })}
    </svg>
  );
}

function InsightsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const groceries = CATS.find((x) => x.id === 'groceries')!;
  const everyday = +(SPEND_NET - CATS[0].total).toFixed(2); // all spending except rent & bills
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <KiteNav k={k} active="Insights" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '20px 36px 24px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 25, { color: c.ink })}>Insights</span>
          <span style={body(k, 12.5, { color: c.muted })}>Where October went · refunds deducted</span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', gap: 5, padding: 4, borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
            {['Jul', 'Aug', 'Sep', 'Oct'].map((m) => (
              <span key={m} style={{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 14px', borderRadius: 999, background: m === 'Oct' ? c.primary : 'transparent' }}>
                <span style={body(k, 12.5, { color: m === 'Oct' ? c.onPrimary : c.muted, fontWeight: 600, lineHeight: 1 })}>{m}</span>
              </span>
            ))}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
          {/* donut */}
          <KCard k={k} pad={22} style={{ width: 356, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', flexShrink: 0, minHeight: 0 }}>
            <SectionLabel k={k}>OCTOBER SPENDING</SectionLabel>
            <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
              <Donut k={k} />
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <span style={num(k, 16, { color: c.ink, fontWeight: 700 })}>{eur(SPEND_NET)}</span>
                <span style={body(k, 11, { color: c.muted })}>net spent</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, width: '100%' }}>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, borderRadius: k.radius.sm, background: c.raised, padding: '10px 12px' }}>
                <span style={num(k, 15.5, { color: c.success, fontWeight: 700 })}>{eurS(MONEY_IN)}</span>
                <span style={body(k, 11, { color: c.muted })}>Money in · salary + refund</span>
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, borderRadius: k.radius.sm, background: c.raised, padding: '10px 12px' }}>
                <span style={num(k, 15.5, { color: c.ink, fontWeight: 700 })}>{eur(-MONEY_OUT)}</span>
                <span style={body(k, 11, { color: c.muted })}>Money out · 18 payments</span>
              </span>
            </div>
            <span style={body(k, 11.5, { color: c.muted, textAlign: 'center' })}>
              You kept <span style={num(k, 11.5, { color: c.success, fontWeight: 700 })}>{eurS(MONEY_IN - MONEY_OUT)}</span> of what came in this month.
            </span>
          </KCard>
          {/* legend table */}
          <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', borderBottom: `1px solid ${c.border}`, background: c.raised }}>
              <span style={{ flex: 1, ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>CATEGORY</span>
              <span style={{ width: 86, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>PAYMENTS</span>
              <span style={{ width: 100, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>AMOUNT</span>
              <span style={{ width: 64, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>SHARE</span>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {CATS.map((cat, i) => {
                const row = (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                    <span style={{ flex: 1, display: 'inline-flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                      <CatDot color={cat.color(k)} />
                      <span style={body(k, 13, { color: c.ink, fontWeight: 600 })}>{cat.label}</span>
                      {cat.id === 'shopping' && <span style={body(k, 10.5, { color: c.muted })}>net of €64.90 refund</span>}
                    </span>
                    <span style={{ width: 86, textAlign: 'right', ...num(k, 12.5, { color: c.muted }) }}>{cat.n}</span>
                    <span style={{ width: 100, textAlign: 'right', ...num(k, 13, { color: c.ink, fontWeight: 600 }) }}>{eur(cat.total)}</span>
                    <span style={{ width: 64, textAlign: 'right', ...num(k, 12.5, { color: c.muted }) }}>{((cat.total / SPEND_NET) * 100).toFixed(1)}%</span>
                  </div>
                );
                return cat.id === 'transfers' ? (
                  <div key={cat.id} data-goto="transfer" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>{row}</div>
                ) : (
                  <div key={cat.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>{row}</div>
                );
              })}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderTop: `1.5px solid ${c.border}`, background: c.raised }}>
              <span style={{ flex: 1, ...body(k, 12.5, { color: c.ink, fontWeight: 700 }) }}>Total · {CATS.reduce((s, x) => s + x.n, 0)} payments</span>
              <span style={{ width: 86 }} />
              <span style={{ width: 100, textAlign: 'right', ...num(k, 13, { color: c.ink, fontWeight: 700 }) }}>{eur(SPEND_NET)}</span>
              <span style={{ width: 64, textAlign: 'right', ...num(k, 12.5, { color: c.muted }) }}>100%</span>
            </div>
          </KCard>
          {/* right rail: insight + card link */}
          <div style={{ width: 324, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, flexShrink: 0, minHeight: 0 }}>
            <KCard k={k} pad={20} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, background: c.glow, minHeight: 0 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 30, height: 30, borderRadius: 8, background: c.surface, display: 'grid', placeItems: 'center', color: c.primary }}>
                  <Zap size={15} />
                </span>
                <span style={body(k, 11.5, { color: c.primary, fontWeight: 800, letterSpacing: '0.06em' })}>PAYDAY MATHS</span>
              </span>
              <span style={display(k, 17, { color: c.ink, lineHeight: 1.3 })}>Rent and bills left you {eur(4850 - 1558)} from your salary — you've used {eur(everyday)} of it since</span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.5 })}>
                Groceries ran {eur(groceries.total)} over {groceries.n} trips ({eur(groceries.total / groceries.n)} each). At this pace you'll end October with about {eur(BALANCE - 80)}–{eur(BALANCE)} in the account.
              </span>
              <span style={{ flex: 1 }} />
              <span data-goto="transfer" style={{ display: 'flex' }}>
                <KButton k={k} size="sm" style={{ width: '100%' }} icon={<Send size={14} />}>Move spare cash to savings</KButton>
              </span>
            </KCard>
            <KCard k={k} pad={16} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span data-goto="card" style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                <span style={{ width: 36, height: 36, borderRadius: 10, background: c.raised, display: 'grid', placeItems: 'center', color: c.primary, flexShrink: 0 }}>
                  <CreditCard size={17} />
                </span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                  <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.25 })}>{eur(CARD_SPENT)} was on your card</span>
                  <span style={body(k, 11, { color: c.muted, lineHeight: 1.3 })}>Rent, bills and the Jonas transfer went by bank order</span>
                </span>
                <ArrowUpRight size={15} color={c.muted} style={{ flexShrink: 0 }} />
              </span>
            </KCard>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const KITE_SCREENS: KitScreenDef[] = [
  { id: 'home', name: 'Home', C: HomeScreen },
  { id: 'transfer', name: 'Transfer', C: TransferScreen },
  { id: 'card', name: 'Card', C: CardScreen },
  { id: 'insights', name: 'Insights', C: InsightsScreen },
];
