/**
 * Pedalyn kit screens: Sam's ride to a Ridgeline EXPL 50 — browsing the catalog, the PDP where he
 * picks a size M, the cart with his helmet already waiting, and a Dutch checkout. Every surface is
 * 1280×800, drawn only from the kit's tokens, flexbox + gap/padding (no margins), inline styles.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Check, ChevronDown, ChevronRight, CreditCard, Heart, Lock, Minus, Plus, RotateCcw, Search, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.05,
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
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontSize: size,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.2,
  ...extra,
});

/* ---------- product art: everything is shapes, no images ---------- */

function BikeArt({ stroke, frame, w, sw = 3.2 }: { stroke: string; frame?: string; w: number; sw?: number }) {
  return (
    <svg width={w} height={Math.round(w * 0.64)} viewBox="0 0 112 72" fill="none" style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="25" cy="49" r="18.5" stroke={stroke} strokeWidth={sw} />
      <circle cx="87" cy="49" r="18.5" stroke={stroke} strokeWidth={sw} />
      <circle cx="25" cy="49" r="2.6" fill={stroke} />
      <circle cx="87" cy="49" r="2.6" fill={stroke} />
      <path d="M25 49 L47 22 L72 22 L87 49 M47 22 L58 49 L25 49" stroke={frame ?? stroke} strokeWidth={sw + 1} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <path d="M47 22 L45 14 M40 13.5 L51 13.5" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
      <path d="M72 22 L67 11 M62 11 L73 11.5" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
      <circle cx="58" cy="49" r="4.6" stroke={stroke} strokeWidth={sw * 0.75} />
    </svg>
  );
}

function HelmetArt({ shell, vent, w }: { shell: string; vent: string; w: number }) {
  return (
    <svg width={w} height={Math.round(w * 0.72)} viewBox="0 0 80 58" fill="none" style={{ display: 'block', flexShrink: 0 }}>
      <path d="M9 35 C9 16 23 6 40 6 C57 6 71 16 71 35 L71 39 C71 42.3 69 44 65.5 44 L14.5 44 C11 44 9 42.3 9 39 Z" fill={shell} />
      <path d="M22 13 L29 38 M35 8.5 L38 38 M45 8.5 L42 38 M58 13 L51 38" stroke={vent} strokeWidth="3" strokeLinecap="round" />
      <path d="M26 44 C31 51 49 51 54 44" stroke={shell} strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Stars({ k, size = 12, dim }: { k: Kit; size?: number; dim?: boolean }) {
  const col = dim ? k.colors.muted : k.colors.accent;
  return (
    <span style={{ display: 'inline-flex', gap: 1.5, flexShrink: 0 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={size} fill={col} color={col} strokeWidth={1} />
      ))}
    </span>
  );
}

/* ---------- shared chrome: promo strip + Pedalyn nav ---------- */

const NAV_GOTO: Record<string, string> = { Categories: 'catalog' };

function PedNav({ k, active, cart }: { k: Kit; active?: string; cart: number }) {
  const c = k.colors;
  const cream = c.onPrimary;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 32, background: c.accent, padding: '0 40px' }}>
        <span style={body(k, 12, { color: cream, fontWeight: 600, letterSpacing: '0.02em', lineHeight: 1 })}>Free 48-hour delivery over €150 · 2-year warranty on every frame · 30-day test ride</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, height: 64, padding: '0 40px', background: c.surface, borderBottom: `1px solid ${c.border}` }}>
        <span data-goto="landing" style={display(k, 25, { color: c.ink, letterSpacing: '-0.03em', lineHeight: 1 })}>{k.hero.brand}</span>
        <span style={{ display: 'flex', gap: 4, alignItems: 'center', height: '100%' }}>
          {k.hero.nav.map((n) => (
            <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 13px', borderRadius: 999, background: n === active ? c.ink : 'transparent' }}>
              <span style={body(k, 13.5, { color: n === active ? cream : c.muted, fontWeight: n === active ? 650 : 500, lineHeight: 1 })}>{n}</span>
            </span>
          ))}
        </span>
        <span style={{ flex: 1 }} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 38, width: 230, padding: '0 14px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
          <Search size={15} color={c.muted} />
          <span style={body(k, 13, { color: c.muted })}>Search bikes & gear</span>
        </span>
        <span style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(28,20,16,0.06)', display: 'grid', placeItems: 'center', color: c.ink }}>
          <Heart size={17} />
        </span>
        <span data-goto="cart" style={{ position: 'relative', width: 38, height: 38, borderRadius: 19, background: 'rgba(28,20,16,0.06)', display: 'grid', placeItems: 'center', color: c.ink }}>
          <ShoppingBag size={17} />
          {cart > 0 && (
            <span style={{ position: 'absolute', top: -4, right: -4, minWidth: 17, height: 17, borderRadius: 9, background: c.accent, display: 'grid', placeItems: 'center', padding: '0 4px' }}>
              <span style={num(k, 10.5, { color: cream, fontWeight: 800, lineHeight: 1 })}>{cart}</span>
            </span>
          )}
        </span>
        <span style={body(k, 13.5, { color: c.ink })}>
          Hello, <b>Sam</b>
        </span>
      </div>
    </div>
  );
}

/* ---------- shared data: Sam's order ---------- */

interface Bike { name: string; cat: string; sizes: string; price: string; rating: string; rides: string; tag?: string; featured?: boolean; frame?: 'accent' | 'glow' | 'muted' | 'success' | 'danger' | 'ink' }

const BIKES: Bike[] = [
  { name: 'Ridgeline EXPL 50', cat: 'Mountain · trail hardtail', sizes: 'S–XL', price: '€2,149', rating: '4.9', rides: '182', tag: 'Bestseller', featured: true },
  { name: 'Vektor Aero S', cat: 'Road · aero race', sizes: 'XS–L', price: '€3,890', rating: '4.8', rides: '96', frame: 'danger' },
  { name: 'Pacer Gravel GX', cat: 'Gravel · all-road', sizes: 'S–XL', price: '€2,640', rating: '4.7', rides: '141', frame: 'success' },
  { name: 'Loop City 7', cat: 'City · belt drive', sizes: 'One size', price: '€1,190', rating: '4.6', rides: '230', frame: 'glow' },
  { name: 'Juno E-Flow', cat: 'Electric · 540 Wh', sizes: 'M–XL', price: '€3,480', rating: '4.8', rides: '67', tag: 'New', frame: 'muted' },
  { name: 'Crestline AM 9', cat: 'Mountain · enduro', sizes: 'M–L', price: '€4,250', rating: '4.9', rides: '54', tag: 'Limited', frame: 'accent' },
];

// Order maths: 2,149.00 + 89.00 = 2,238.00 · standard shipping free · VAT 21% included = 2,238 × 21/121 = 388.41
const SUBTOTAL = '€2,238.00';
const VAT_LINE = 'Includes €388.41 VAT (21%)';
const TOTAL = '€2,238.00';

/* ======================================================================== */
/* 1 · CATALOG                                                              */
/* ======================================================================== */

function CheckRow({ k, label, count, on }: { k: Kit; label: string; count: string; on?: boolean }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <span style={{ width: 16, height: 16, borderRadius: 5, background: on ? c.primary : c.raised, border: `1.5px solid ${on ? c.primary : 'rgba(28,20,16,0.3)'}`, display: 'grid', placeItems: 'center', color: c.onPrimary, flexShrink: 0, boxSizing: 'border-box' }}>
        {on && <Check size={11} strokeWidth={3.5} />}
      </span>
      <span style={body(k, 13, { color: c.ink, fontWeight: on ? 650 : 450, lineHeight: 1.2 })}>{label}</span>
      <span style={{ flex: 1 }} />
      <span style={num(k, 11.5, { color: c.muted })}>{count}</span>
    </span>
  );
}

function RailLabel({ k, children }: { k: Kit; children: ReactNode }) {
  return <span style={body(k, 10.5, { color: k.colors.muted, fontWeight: 750, letterSpacing: '0.09em' })}>{children}</span>;
}

function BikeCard({ k, b }: { k: Kit; b: Bike }) {
  const c = k.colors;
  const dark = b.featured;
  return (
    <div data-goto="product" style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <KCard k={k} pad={12} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10, background: c.raised }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, borderRadius: k.radius.md, background: dark ? c.ink : `radial-gradient(95% 95% at 50% 18%, color-mix(in srgb, ${c.glow} 26%, ${c.surface}) 0%, ${c.surface} 80%)`, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
          {b.tag && (
            <span style={{ position: 'absolute', top: 10, left: 10, display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 9px', borderRadius: 999, background: dark ? c.accent : c.ink }}>
              <span style={body(k, 10, { color: c.onPrimary, fontWeight: 750, letterSpacing: '0.07em', lineHeight: 1 })}>{b.tag.toUpperCase()}</span>
            </span>
          )}
          <span style={{ position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14, background: dark ? 'rgba(255,255,255,0.14)' : 'rgba(28,20,16,0.06)', display: 'grid', placeItems: 'center', color: dark ? c.surface : c.ink }}>
            <Heart size={13} />
          </span>
          <BikeArt stroke={dark ? c.surface : c.ink} frame={dark ? c.accent : b.frame ? c[b.frame] : undefined} w={158} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '0 3px 1px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={display(k, 16.5, { color: c.ink, letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{b.name}</span>
            <span style={{ flex: 1 }} />
            <Star size={11.5} fill={c.accent} color={c.accent} strokeWidth={1} />
            <span style={num(k, 12, { color: c.ink, fontWeight: 650 })}>{b.rating}</span>
          </div>
          <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{b.cat} · sizes {b.sizes}</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, paddingTop: 2 }}>
            <span style={num(k, 16.5, { color: c.ink, fontWeight: 800, letterSpacing: '-0.01em' })}>{b.price}</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12, { color: c.accent, fontWeight: 700 })}>View bike →</span>
          </div>
        </div>
      </KCard>
    </div>
  );
}

function CatalogScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.surface, display: 'flex', flexDirection: 'column' }}>
      <PedNav k={k} active="Categories" cart={1} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '16px 40px 20px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 26, { color: c.ink, letterSpacing: '-0.03em' })}>All bicycles</span>
          <KBadge k={k} tone="neutral">Showing 1–6 of 24</KBadge>
          <span style={{ flex: 1 }} />
          <span style={body(k, 12.5, { color: c.muted })}>Sam, your helmet is waiting in the cart</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
            <span style={body(k, 12.5, { color: c.muted })}>Sort</span>
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 650 })}>Most popular</span>
            <ChevronDown size={14} color={c.muted} />
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 16, minHeight: 0 }}>
          {/* filters rail */}
          <KCard k={k} pad={16} style={{ width: 232, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 13, background: c.raised, overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <RailLabel k={k}>CATEGORY</RailLabel>
              <CheckRow k={k} label="Mountain" count="8" />
              <CheckRow k={k} label="Road" count="5" />
              <CheckRow k={k} label="Gravel" count="4" />
              <CheckRow k={k} label="City & commute" count="3" />
              <CheckRow k={k} label="Electric" count="3" />
              <CheckRow k={k} label="Kids" count="1" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, borderTop: `1px solid ${c.border}`, paddingTop: 11 }}>
              <RailLabel k={k}>PRICE</RailLabel>
              <div style={{ position: 'relative', height: 12 }}>
                <span style={{ position: 'absolute', left: 0, right: 0, top: 4, height: 4, borderRadius: 2, background: 'rgba(28,20,16,0.1)' }} />
                <span style={{ position: 'absolute', left: '8%', right: '22%', top: 4, height: 4, borderRadius: 2, background: c.accent }} />
                <span style={{ position: 'absolute', left: '8%', top: 0, width: 12, height: 12, borderRadius: 6, background: c.ink, border: `2px solid ${c.raised}`, boxSizing: 'border-box' }} />
                <span style={{ position: 'absolute', right: '22%', top: 0, width: 12, height: 12, borderRadius: 6, background: c.ink, border: `2px solid ${c.raised}`, boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={num(k, 12, { color: c.ink, fontWeight: 650 })}>€540</span>
                <span style={num(k, 12, { color: c.ink, fontWeight: 650 })}>€3,900</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 11 }}>
              <RailLabel k={k}>RIDER HEIGHT</RailLabel>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['155–165', '165–175', '175–185', '185+'].map((s, i) => (
                  <span key={s} style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 10px', borderRadius: 999, background: i === 2 ? c.ink : 'transparent', border: `1px solid ${i === 2 ? c.ink : 'rgba(28,20,16,0.25)'}` }}>
                    <span style={num(k, 11.5, { color: i === 2 ? c.onPrimary : c.muted, fontWeight: 600, lineHeight: 1 })}>{s} cm</span>
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 11 }}>
              <RailLabel k={k}>COLOUR</RailLabel>
              <div style={{ display: 'flex', gap: 8 }}>
                {[c.ink, c.accent, c.glow, c.success, c.muted].map((col, i) => (
                  <span key={i} style={{ width: 20, height: 20, borderRadius: 10, background: col, border: `2px solid ${c.raised}`, boxShadow: `0 0 0 1px ${c.border}` }} />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, borderTop: `1px solid ${c.border}`, paddingTop: 11 }}>
              <span style={{ position: 'relative', width: 32, height: 19, borderRadius: 10, background: c.success, flexShrink: 0 }}>
                <span style={{ position: 'absolute', right: 2.5, top: 2.5, width: 14, height: 14, borderRadius: 7, background: c.onPrimary }} />
              </span>
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 550 })}>In stock only</span>
            </div>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12, { color: c.accent, fontWeight: 700 })}>Reset all filters</span>
          </KCard>
          {/* grid */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
            {[0, 1].map((r) => (
              <div key={r} style={{ flex: 1, display: 'flex', gap: 14, minHeight: 0 }}>
                {BIKES.slice(r * 3, r * 3 + 3).map((b) => (
                  <BikeCard key={b.name} k={k} b={b} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · PRODUCT — RIDGELINE EXPL 50                                          */
/* ======================================================================== */

function SpecCell({ k, label, value }: { k: Kit; label: string; value: string }) {
  const c = k.colors;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
      <span style={body(k, 10.5, { color: c.muted, fontWeight: 750, letterSpacing: '0.08em' })}>{label}</span>
      <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1.3 })}>{value}</span>
    </div>
  );
}

const REVIEWS: [string, string][] = [
  ['Took it up the Veluwe trails the first weekend — the fork soaks up roots like a bike twice the price.', 'Jonas K. · Utrecht · 2 weeks ago'],
  ['Shipped in two days, arrived 90% assembled. Shifting was dialled straight out of the box.', 'Mara V. · Antwerp · 1 month ago'],
  ['Size guide is spot on. I am 178 cm and the M (52 cm) fits perfectly on long climbs.', 'Priya S. · Rotterdam · 6 weeks ago'],
];

function ProductScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.surface, display: 'flex', flexDirection: 'column' }}>
      <PedNav k={k} active="Categories" cart={1} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, padding: '12px 40px 18px', minHeight: 0 }}>
        {/* breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span data-goto="landing" style={body(k, 12.5, { color: c.muted })}>Home</span>
          <ChevronRight size={13} color={c.muted} />
          <span data-goto="catalog" style={body(k, 12.5, { color: c.muted, fontWeight: 600 })}>Mountain bikes</span>
          <ChevronRight size={13} color={c.muted} />
          <span style={body(k, 12.5, { color: c.ink, fontWeight: 650 })}>Ridgeline EXPL 50</span>
          <span style={{ flex: 1 }} />
          <span style={body(k, 12, { color: c.muted })}>SKU PD-RL50-26 · In stock at Amsterdam warehouse</span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 20, minHeight: 0 }}>
          {/* stage */}
          <div style={{ flex: 1.3, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
            <KCard k={k} pad={0} style={{ flex: 1, minHeight: 0, background: c.raised, overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(85% 95% at 60% 20%, color-mix(in srgb, ${c.glow} 34%, ${c.raised}) 0%, ${c.raised} 78%)` }} />
              <div style={{ position: 'absolute', left: '50%', top: '47%', width: 330, height: 330, borderRadius: 165, background: `color-mix(in srgb, ${c.accent} 14%, transparent)`, transform: 'translate(-50%, -50%)' }} />
              <div style={{ position: 'absolute', left: '50%', top: '79%', width: 340, height: 26, borderRadius: '50%', background: 'rgba(28,20,16,0.12)', transform: 'translateX(-50%)', filter: 'blur(6px)' }} />
              <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <BikeArt stroke={c.ink} frame={c.accent} w={420} sw={2.6} />
              </div>
              <span style={{ position: 'absolute', top: 14, left: 14, display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 11px', borderRadius: 999, background: c.ink }}>
                <span style={body(k, 10.5, { color: c.onPrimary, fontWeight: 750, letterSpacing: '0.07em', lineHeight: 1 })}>BESTSELLER · 2026</span>
              </span>
              <span style={{ position: 'absolute', top: 14, right: 14, display: 'inline-flex', alignItems: 'center', gap: 5, height: 26, padding: '0 11px', borderRadius: 999, background: c.raised, border: `1px solid ${c.border}` }}>
                <Star size={12} fill={c.accent} color={c.accent} strokeWidth={1} />
                <span style={num(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>4.9</span>
                <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>· 182 rides</span>
              </span>
              {/* thumbnails */}
              <div style={{ position: 'absolute', left: 14, bottom: 14, display: 'flex', gap: 8 }}>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} style={{ width: 58, height: 46, borderRadius: k.radius.sm, background: c.surface, border: `${i === 0 ? 2 : 1}px solid ${i === 0 ? c.accent : c.border}`, display: 'grid', placeItems: 'center', boxSizing: 'border-box' }}>
                    {i < 2 ? (
                      <BikeArt stroke={c.ink} frame={i === 0 ? c.accent : undefined} w={40} sw={5} />
                    ) : i === 2 ? (
                      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                        <circle cx="13" cy="13" r="10" stroke={c.ink} strokeWidth="2.4" />
                        <path d="M13 3 V23 M3 13 H23 M6 6 L20 20 M20 6 L6 20" stroke={c.ink} strokeWidth="1.4" />
                      </svg>
                    ) : (
                      <svg width="30" height="20" viewBox="0 0 30 20" fill="none">
                        <path d="M3 16 C9 4 21 4 27 16" stroke={c.ink} strokeWidth="2.6" strokeLinecap="round" />
                        <path d="M9 9 L9 15 M21 9 L21 15" stroke={c.accent} strokeWidth="2.2" strokeLinecap="round" />
                      </svg>
                    )}
                  </span>
                ))}
              </div>
            </KCard>
            <KCard k={k} pad={14} style={{ display: 'flex', gap: 16, background: c.raised, flexShrink: 0 }}>
              <SpecCell k={k} label="FRAME" value="6061 alu, triple-butted" />
              <SpecCell k={k} label="DRIVETRAIN" value="Deore 12-speed" />
              <SpecCell k={k} label="FORK" value="RockShox Judy · 120 mm" />
              <SpecCell k={k} label="BRAKES" value="Hydraulic disc · 180 mm" />
              <SpecCell k={k} label="WEIGHT" value="12.4 kg (size M)" />
            </KCard>
          </div>
          {/* buy column */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, minWidth: 0 }}>
            <span style={{ display: 'flex', flexShrink: 0 }}>
              <KBadge k={k}>{k.hero.eyebrow}</KBadge>
            </span>
            <span style={display(k, 33, { color: c.ink, letterSpacing: '-0.035em' })}>Ridgeline EXPL 50</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Stars k={k} size={13} />
              <span style={num(k, 13, { color: c.ink, fontWeight: 700 })}>4.9</span>
              <span style={body(k, 12.5, { color: c.muted })}>182 verified rides · Mountain · trail hardtail</span>
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={num(k, 30, { color: c.ink, fontWeight: 800, letterSpacing: '-0.02em' })}>€2,149</span>
              <span style={body(k, 12.5, { color: c.muted })}>or €90/mo · 0% over 24 months</span>
              <span style={{ flex: 1 }} />
              <KBadge k={k} tone="success">
                <Truck size={12} /> Free 48 h delivery
              </KBadge>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1px solid ${c.border}`, paddingTop: 11 }}>
              <span style={body(k, 12.5, { color: c.muted, fontWeight: 600 })}>Colour</span>
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 700 })}>Graphite</span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'flex', gap: 8 }}>
                {[c.ink, c.surface, c.accent].map((col, i) => (
                  <span key={i} style={{ width: 24, height: 24, borderRadius: 12, background: col, border: `2px solid ${c.surface}`, boxShadow: i === 0 ? `0 0 0 2px ${c.ink}` : `0 0 0 1px ${c.border}`, boxSizing: 'border-box' }} />
                ))}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={body(k, 12.5, { color: c.muted, fontWeight: 600 })}>Frame size</span>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700 })}>M · 52 cm</span>
                <span style={{ flex: 1 }} />
                <span style={body(k, 12, { color: c.accent, fontWeight: 700 })}>Size guide</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {([['S', '49 cm'], ['M', '52 cm'], ['L', '56 cm'], ['XL', '60 cm']] as [string, string][]).map(([s, cm], i) => (
                  <span key={s} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, padding: '7px 0', borderRadius: k.radius.sm, background: i === 1 ? c.ink : c.raised, border: `1.5px solid ${i === 1 ? c.ink : c.border}`, boxSizing: 'border-box' }}>
                    <span style={body(k, 13.5, { color: i === 1 ? c.onPrimary : c.ink, fontWeight: 750, lineHeight: 1.1 })}>{s}</span>
                    <span style={num(k, 10.5, { color: i === 1 ? c.onPrimary : c.muted, lineHeight: 1.1 })}>{cm}</span>
                  </span>
                ))}
              </div>
              <span style={body(k, 11.5, { color: c.success, fontWeight: 600 })}>✓ Fits riders 172–182 cm — matches your profile, Sam</span>
            </div>
            <span style={{ flex: 1 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: '8px 0', borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 7, height: 7, borderRadius: 4, background: c.success, flexShrink: 0 }} />
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 650 })}>In stock · 3 left in M, Graphite</span>
                <span style={{ flex: 1 }} />
                <span style={body(k, 12, { color: c.muted })}>Amsterdam warehouse</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 7, height: 7, borderRadius: 4, background: c.accent, flexShrink: 0 }} />
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 650 })}>Order in 4 h 12 min → arrives Sat 31 Oct</span>
                <span style={{ flex: 1 }} />
                <span style={body(k, 12, { color: c.muted })}>to 1016 HA</span>
              </span>
            </div>
            <span style={{ flex: 1 }} />
            <KCard k={k} pad={12} style={{ display: 'flex', gap: 12, alignItems: 'center', background: `color-mix(in srgb, ${c.glow} 18%, ${c.raised})` }}>
              <span style={{ width: 52, height: 42, borderRadius: k.radius.sm, background: c.surface, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', flexShrink: 0, boxSizing: 'border-box' }}>
                <HelmetArt shell={c.accent} vent={c.surface} w={32} />
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 750, lineHeight: 1.25 })}>Pairs well: Vanta Trail Helmet · €89</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Check size={11} color={c.success} strokeWidth={3.5} />
                  <span style={body(k, 11.5, { color: c.success, fontWeight: 600, lineHeight: 1.2 })}>Already in your cart</span>
                </span>
              </span>
              <span data-goto="cart" style={body(k, 12, { color: c.accent, fontWeight: 700, whiteSpace: 'nowrap' })}>View cart</span>
            </KCard>
            <div style={{ display: 'flex', gap: 10 }}>
              <span data-goto="cart" style={{ display: 'flex', flex: 1 }}>
                <KButton k={k} size="lg" icon={<ShoppingBag size={17} />} style={{ width: '100%' }}>
                  Add to cart · €2,149
                </KButton>
              </span>
              <span data-goto="checkout" style={{ display: 'flex' }}>
                <KButton k={k} kind="secondary" size="lg">Buy now</KButton>
              </span>
              <span style={{ width: 56, height: 56, borderRadius: 28, border: `1.5px solid rgba(28,20,16,0.35)`, display: 'grid', placeItems: 'center', color: c.ink, flexShrink: 0, boxSizing: 'border-box' }}>
                <Heart size={19} />
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {([[Truck, 'Ships in 48 h'], [ShieldCheck, '2-year warranty'], [RotateCcw, '30-day test ride']] as [typeof Truck, string][]).map(([I, t]) => (
                <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <I size={14} color={c.accent} />
                  <span style={body(k, 12, { color: c.muted, fontWeight: 550 })}>{t}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        {/* reviews strip */}
        <KCard k={k} pad={14} style={{ display: 'flex', gap: 16, background: c.raised, flexShrink: 0, alignItems: 'stretch' }}>
          <div style={{ width: 150, display: 'flex', flexDirection: 'column', gap: 4, justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={num(k, 27, { color: c.ink, fontWeight: 800 })}>4.9</span>
              <span style={body(k, 12, { color: c.muted })}>/ 5</span>
            </span>
            <Stars k={k} size={13} />
            <span style={body(k, 11.5, { color: c.muted })}>182 verified rides</span>
          </div>
          {REVIEWS.map(([q, who], i) => (
            <div key={who} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, borderLeft: `1px solid ${c.border}`, paddingLeft: 16, minWidth: 0, justifyContent: 'center' }}>
              <Stars k={k} size={10.5} dim={i === 2} />
              <span style={body(k, 12, { color: c.ink, lineHeight: 1.4 })}>“{q}”</span>
              <span style={body(k, 10.5, { color: c.muted })}>{who}</span>
            </div>
          ))}
        </KCard>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · CART                                                                 */
/* ======================================================================== */

function Stepper({ k, qty }: { k: Kit; qty: number }) {
  const c = k.colors;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', height: 34, borderRadius: 999, border: `1.5px solid rgba(28,20,16,0.3)`, overflow: 'hidden', boxSizing: 'border-box' }}>
      <span style={{ width: 32, height: '100%', display: 'grid', placeItems: 'center', color: c.muted }}>
        <Minus size={13} strokeWidth={2.5} />
      </span>
      <span style={{ width: 24, textAlign: 'center', ...num(k, 13.5, { color: c.ink, fontWeight: 700 }) }}>{qty}</span>
      <span style={{ width: 32, height: '100%', display: 'grid', placeItems: 'center', color: c.ink }}>
        <Plus size={13} strokeWidth={2.5} />
      </span>
    </span>
  );
}

function Radio({ k, on }: { k: Kit; on?: boolean }) {
  const c = k.colors;
  return (
    <span style={{ width: 18, height: 18, borderRadius: 9, border: `2px solid ${on ? c.ink : 'rgba(28,20,16,0.3)'}`, display: 'grid', placeItems: 'center', flexShrink: 0, boxSizing: 'border-box' }}>
      {on && <span style={{ width: 8, height: 8, borderRadius: 4, background: c.ink }} />}
    </span>
  );
}

const SHIP_OPTS: [string, string, string, boolean][] = [
  ['Standard delivery', 'Sat 31 Oct · within 48 hours', 'Free', true],
  ['Express courier', 'Tomorrow, Fri 30 Oct by 13:00', '€19.00', false],
  ['Click & collect', 'Pedalyn Store Amsterdam · ready Sat', 'Free', false],
];

function SummaryRow({ k, label, value, strong, accent }: { k: Kit; label: string; value: string; strong?: boolean; accent?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
      <span style={body(k, strong ? 15 : 13, { color: strong ? c.ink : c.muted, fontWeight: strong ? 750 : 450 })}>{label}</span>
      <span style={{ flex: 1 }} />
      <span style={num(k, strong ? 19 : 13.5, { color: accent ? c.success : c.ink, fontWeight: strong ? 800 : 650 })}>{value}</span>
    </div>
  );
}

function CartScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.surface, display: 'flex', flexDirection: 'column' }}>
      <PedNav k={k} cart={2} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '18px 40px 22px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={display(k, 26, { color: c.ink, letterSpacing: '-0.03em' })}>Your cart</span>
          <span style={body(k, 13, { color: c.muted })}>2 items · reserved for 60 minutes</span>
          <span style={{ flex: 1 }} />
          <span data-goto="catalog" style={body(k, 13, { color: c.accent, fontWeight: 700 })}>← Continue shopping</span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 18, minHeight: 0 }}>
          {/* items + shipping */}
          <div style={{ flex: 1.55, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
            <KCard k={k} pad={18} style={{ display: 'flex', flexDirection: 'column', gap: 14, background: c.raised }}>
              {/* item 1 — the bike */}
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{ width: 118, height: 86, borderRadius: k.radius.md, background: c.ink, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <BikeArt stroke={c.surface} frame={c.accent} w={86} sw={4.4} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                  <span data-goto="product" style={display(k, 17.5, { color: c.ink, letterSpacing: '-0.02em' })}>Ridgeline EXPL 50</span>
                  <span style={body(k, 12, { color: c.muted })}>Mountain · Graphite · Size M (52 cm)</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Check size={12} color={c.success} strokeWidth={3} />
                    <span style={body(k, 11.5, { color: c.success, fontWeight: 600 })}>In stock · ships within 48 h</span>
                  </span>
                </div>
                <Stepper k={k} qty={1} />
                <div style={{ width: 110, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                  <span style={num(k, 16.5, { color: c.ink, fontWeight: 800 })}>€2,149.00</span>
                  <span style={body(k, 11, { color: c.muted })}>€2,149.00 each</span>
                </div>
              </div>
              <div style={{ height: 1, background: c.border }} />
              {/* item 2 — the helmet */}
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{ width: 118, height: 86, borderRadius: k.radius.md, background: `radial-gradient(90% 90% at 50% 20%, color-mix(in srgb, ${c.glow} 30%, ${c.surface}), ${c.surface} 80%)`, display: 'grid', placeItems: 'center', flexShrink: 0, border: `1px solid ${c.border}`, boxSizing: 'border-box' }}>
                  <HelmetArt shell={c.accent} vent={c.surface} w={62} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                  <span style={display(k, 17.5, { color: c.ink, letterSpacing: '-0.02em' })}>Vanta Trail Helmet</span>
                  <span style={body(k, 12, { color: c.muted })}>MIPS · Signal orange · Size M (55–59 cm)</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Check size={12} color={c.success} strokeWidth={3} />
                    <span style={body(k, 11.5, { color: c.success, fontWeight: 600 })}>In stock · ships with your bike</span>
                  </span>
                </div>
                <Stepper k={k} qty={1} />
                <div style={{ width: 110, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                  <span style={num(k, 16.5, { color: c.ink, fontWeight: 800 })}>€89.00</span>
                  <span style={body(k, 11, { color: c.muted })}>€89.00 each</span>
                </div>
              </div>
            </KCard>
            {/* shipping options */}
            <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, background: c.raised, minHeight: 0 }}>
              <span style={body(k, 10.5, { color: c.muted, fontWeight: 750, letterSpacing: '0.09em' })}>DELIVERY TO 1016 HA, AMSTERDAM</span>
              {SHIP_OPTS.map(([t, sub, price, on]) => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 13px', borderRadius: k.radius.sm, border: `1.5px solid ${on ? c.ink : c.border}`, background: on ? c.surface : 'transparent', boxSizing: 'border-box' }}>
                  <Radio k={k} on={on} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                    <span style={body(k, 13.5, { color: c.ink, fontWeight: on ? 750 : 550, lineHeight: 1.2 })}>{t}</span>
                    <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.2 })}>{sub}</span>
                  </div>
                  <span style={num(k, 13.5, { color: price === 'Free' ? c.success : c.ink, fontWeight: 750 })}>{price}</span>
                </div>
              ))}
              <span style={{ flex: 1 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, borderTop: `1px solid ${c.border}`, paddingTop: 11 }}>
                <Truck size={14} color={c.accent} />
                <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.4 })}>All deliveries are carbon-neutral. Your bike ships 90% assembled in a Pedalyn box with torque-checked bolts.</span>
              </div>
            </KCard>
          </div>
          {/* order summary */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
            <KCard k={k} pad={20} style={{ display: 'flex', flexDirection: 'column', gap: 12, background: c.raised }}>
              <span style={display(k, 18, { color: c.ink, letterSpacing: '-0.02em' })}>Order summary</span>
              <SummaryRow k={k} label="Subtotal · 2 items" value={SUBTOTAL} />
              <SummaryRow k={k} label="Delivery · Standard 48 h" value="Free" accent />
              <span style={body(k, 11.5, { color: c.muted })}>{VAT_LINE}</span>
              <div style={{ height: 1, background: c.border }} />
              <SummaryRow k={k} label="Total" value={TOTAL} strong />
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ flex: 1, display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 13px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.surface }}>
                  <span style={body(k, 12.5, { color: c.muted })}>Promo code</span>
                </span>
                <KButton k={k} kind="secondary" size="sm" style={{ height: 40 }}>Apply</KButton>
              </div>
              <span data-goto="checkout" style={{ display: 'flex' }}>
                <KButton k={k} size="lg" icon={<Lock size={15} />} style={{ width: '100%' }}>
                  Checkout · {TOTAL}
                </KButton>
              </span>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                {['iDEAL', 'VISA', 'Mastercard', 'Klarna', 'PayPal'].map((p) => (
                  <span key={p} style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 7px', borderRadius: 4, border: `1px solid ${c.border}`, background: c.surface }}>
                    <span style={body(k, 9.5, { color: c.muted, fontWeight: 750, letterSpacing: '0.04em', lineHeight: 1 })}>{p}</span>
                  </span>
                ))}
              </div>
            </KCard>
            <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, background: `color-mix(in srgb, ${c.glow} 18%, ${c.raised})`, minHeight: 0 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={16} color={c.accent} />
                <span style={body(k, 13, { color: c.ink, fontWeight: 750 })}>The Pedalyn promise</span>
              </span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.5 })}>Every bike arrives 90% assembled with torque-checked bolts. Ride it for 30 days — if it's not your bike, we collect it free.</span>
              <span style={{ flex: 1 }} />
              <div style={{ display: 'flex', gap: 10, paddingTop: 2 }}>
                {k.hero.stats.map(([v, l]) => (
                  <span key={l} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, borderRadius: k.radius.sm, background: c.surface, padding: '8px 10px' }}>
                    <span style={num(k, 15, { color: c.ink, fontWeight: 800 })}>{v}</span>
                    <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.2 })}>{l}</span>
                  </span>
                ))}
              </div>
            </KCard>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · CHECKOUT                                                             */
/* ======================================================================== */

function Field({ k, label, value, flex = 1 }: { k: Kit; label: string; value: string; flex?: number }) {
  const c = k.colors;
  return (
    <div style={{ flex, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
      <span style={body(k, 11, { color: c.muted, fontWeight: 650 })}>{label}</span>
      <span style={{ display: 'flex', alignItems: 'center', height: 36, padding: '0 12px', borderRadius: k.radius.sm, border: `1px solid ${c.border}`, background: c.surface, ...body(k, 13, { color: c.ink, fontWeight: 550 }), whiteSpace: 'nowrap', overflow: 'hidden' }}>{value}</span>
    </div>
  );
}

function StepDot({ k, n, label, state }: { k: Kit; n: string; label: string; state: 'done' | 'now' | 'next' }) {
  const c = k.colors;
  const bg = state === 'done' ? c.success : state === 'now' ? c.ink : c.raised;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 26, height: 26, borderRadius: 13, background: bg, border: state === 'next' ? `1.5px solid rgba(28,20,16,0.25)` : '1.5px solid transparent', display: 'grid', placeItems: 'center', color: c.onPrimary, boxSizing: 'border-box' }}>
        {state === 'done' ? <Check size={13} strokeWidth={3.5} /> : <span style={num(k, 12.5, { color: state === 'next' ? c.muted : c.onPrimary, fontWeight: 750, lineHeight: 1 })}>{n}</span>}
      </span>
      <span style={body(k, 13, { color: state === 'next' ? c.muted : c.ink, fontWeight: state === 'now' ? 750 : 550 })}>{label}</span>
    </span>
  );
}

function CheckoutScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.surface, display: 'flex', flexDirection: 'column' }}>
      <PedNav k={k} cart={2} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, padding: '16px 40px 20px', minHeight: 0 }}>
        {/* title + stepper */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 25, { color: c.ink, letterSpacing: '-0.03em' })}>Checkout</span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
            <span data-goto="cart" style={{ display: 'inline-flex' }}>
              <StepDot k={k} n="1" label="Cart" state="done" />
            </span>
            <span style={{ width: 34, height: 1.5, background: c.success }} />
            <StepDot k={k} n="2" label="Delivery & payment" state="now" />
            <span style={{ width: 34, height: 1.5, background: 'rgba(28,20,16,0.2)' }} />
            <StepDot k={k} n="3" label="Confirmation" state="next" />
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 18, minHeight: 0 }}>
          {/* forms */}
          <div style={{ flex: 1.55, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0 }}>
            <KCard k={k} pad={18} style={{ display: 'flex', flexDirection: 'column', gap: 10, background: c.raised }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={body(k, 10.5, { color: c.muted, fontWeight: 750, letterSpacing: '0.09em' })}>DELIVERY ADDRESS</span>
                <span style={{ flex: 1 }} />
                <span style={body(k, 11.5, { color: c.accent, fontWeight: 700 })}>Use saved address</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Field k={k} label="First name" value="Sam" />
                <Field k={k} label="Last name" value="de Vries" />
                <Field k={k} label="Phone" value="+31 6 2419 8834" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Field k={k} label="Street & number" value="Prinsengracht 148-II" flex={2} />
                <Field k={k} label="Postcode" value="1016 HA" />
                <Field k={k} label="City" value="Amsterdam" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
                <Truck size={15} color={c.accent} />
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 600 })}>Standard delivery · Sat 31 Oct</span>
                <span style={body(k, 12.5, { color: c.success, fontWeight: 750 })}>Free</span>
                <span style={{ flex: 1 }} />
                <span data-goto="cart" style={body(k, 11.5, { color: c.accent, fontWeight: 700 })}>Change</span>
              </div>
            </KCard>
            <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, background: c.raised, minHeight: 0 }}>
              <span style={body(k, 10.5, { color: c.muted, fontWeight: 750, letterSpacing: '0.09em' })}>PAYMENT</span>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['Card', 'iDEAL', 'Klarna', 'PayPal'] as string[]).map((m, i) => (
                  <span key={m} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, height: 38, borderRadius: k.radius.sm, border: `1.5px solid ${i === 0 ? c.ink : c.border}`, background: i === 0 ? c.surface : 'transparent', boxSizing: 'border-box' }}>
                    {i === 0 && <CreditCard size={14} color={c.ink} />}
                    <span style={body(k, 12.5, { color: i === 0 ? c.ink : c.muted, fontWeight: i === 0 ? 750 : 550, lineHeight: 1 })}>{m}</span>
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Field k={k} label="Card number" value="4581 7712 0094 4412" flex={2} />
                <Field k={k} label="Expiry" value="08 / 29" />
                <Field k={k} label="CVC" value="•••" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Field k={k} label="Name on card" value="Sam de Vries" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ width: 16, height: 16, borderRadius: 5, background: c.primary, display: 'grid', placeItems: 'center', color: c.onPrimary, flexShrink: 0 }}>
                  <Check size={11} strokeWidth={3.5} />
                </span>
                <span style={body(k, 12, { color: c.ink })}>Billing address same as delivery</span>
                <span style={{ flex: 1 }} />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Lock size={12} color={c.muted} />
                  <span style={body(k, 11, { color: c.muted })}>Encrypted · 3-D Secure</span>
                </span>
              </div>
              <span style={{ flex: 1 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
                <span style={body(k, 11.5, { color: c.muted })}>Buying for a company?</span>
                <span style={body(k, 11.5, { color: c.accent, fontWeight: 700 })}>Add VAT number for a business invoice</span>
              </div>
            </KCard>
          </div>
          {/* order summary */}
          <KCard k={k} pad={20} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11, background: c.raised, minWidth: 0 }}>
            <span style={display(k, 18, { color: c.ink, letterSpacing: '-0.02em' })}>Your order</span>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ width: 52, height: 40, borderRadius: k.radius.sm, background: c.ink, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <BikeArt stroke={c.surface} frame={c.accent} w={38} sw={5.2} />
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>Ridgeline EXPL 50</span>
                <span style={body(k, 11, { color: c.muted, lineHeight: 1.2 })}>Graphite · M (52 cm) · qty 1</span>
              </span>
              <span style={num(k, 13, { color: c.ink, fontWeight: 700 })}>€2,149.00</span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ width: 52, height: 40, borderRadius: k.radius.sm, background: `color-mix(in srgb, ${c.glow} 30%, ${c.surface})`, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', flexShrink: 0, boxSizing: 'border-box' }}>
                <HelmetArt shell={c.accent} vent={c.surface} w={30} />
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>Vanta Trail Helmet</span>
                <span style={body(k, 11, { color: c.muted, lineHeight: 1.2 })}>Signal orange · M · qty 1</span>
              </span>
              <span style={num(k, 13, { color: c.ink, fontWeight: 700 })}>€89.00</span>
            </div>
            <div style={{ height: 1, background: c.border }} />
            <SummaryRow k={k} label="Subtotal · 2 items" value={SUBTOTAL} />
            <SummaryRow k={k} label="Delivery · Standard 48 h" value="Free" accent />
            <span style={body(k, 11.5, { color: c.muted })}>{VAT_LINE}</span>
            <div style={{ height: 1, background: c.border }} />
            <SummaryRow k={k} label="Total" value={TOTAL} strong />
            <div style={{ display: 'flex', gap: 9, alignItems: 'center', padding: '10px 12px', borderRadius: k.radius.sm, background: `color-mix(in srgb, ${c.glow} 18%, ${c.surface})` }}>
              <Truck size={16} color={c.accent} style={{ flexShrink: 0 }} />
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.45 })}>
                Arrives <b style={{ color: c.ink }}>Sat 31 Oct</b> at Prinsengracht 148-II, Amsterdam. Sam signs on delivery.
              </span>
            </div>
            <span style={{ flex: 1 }} />
            <KButton k={k} size="lg" icon={<Lock size={15} />} style={{ width: '100%' }}>
              Place order · {TOTAL}
            </KButton>
            <span style={{ textAlign: 'center', ...body(k, 10.5, { color: c.muted, lineHeight: 1.45 }) }}>
              By placing your order you agree to Pedalyn's terms. 30-day test ride and 2-year warranty included.
            </span>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14 }}>
              <span data-goto="cart" style={body(k, 12, { color: c.accent, fontWeight: 700 })}>Edit cart</span>
              <span data-goto="landing" style={body(k, 12, { color: c.muted, fontWeight: 600 })}>Continue shopping</span>
            </div>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const PEDALYN_SCREENS: KitScreenDef[] = [
  { id: 'catalog', name: 'Catalog', C: CatalogScreen },
  { id: 'product', name: 'Product', C: ProductScreen },
  { id: 'cart', name: 'Cart', C: CartScreen },
  { id: 'checkout', name: 'Checkout', C: CheckoutScreen },
];
