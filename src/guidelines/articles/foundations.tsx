import type { ReactNode } from 'react';
import { ArrowLeft, ChevronRight, CircleAlert, Home, Inbox, Settings, Users, BarChart3, Package, Search, Bell, Menu } from 'lucide-react';
import type { Article, Block } from '../model';
import { Badge, Btn, Canvas, Card, Field, IconTile, K, MiniPhone, Row, Stack, Switch, T } from '../kit';

export const p = (text: string): Block => ({ t: 'p', text });
export const list = (...items: string[]): Block => ({ t: 'list', items });
export const steps = (...items: string[]): Block => ({ t: 'list', items, ordered: true });
export const tip = (text: string, title?: string): Block => ({ t: 'callout', tone: 'tip', text, title });
export const caution = (text: string, title?: string): Block => ({ t: 'callout', tone: 'caution', text, title });
export const note = (text: string, title?: string): Block => ({ t: 'callout', tone: 'note', text, title });
export const specs = (...rows: string[][]): Block => ({ t: 'specs', rows });
export const ex = (node: ReactNode, caption?: string): Block => ({ t: 'example', node, caption });
export const dd = (good: ReactNode, doNote: string, bad: ReactNode, dontNote: string): Block => ({ t: 'dodont', do: good, dont: bad, doNote, dontNote });

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

const overview: Article = {
  id: 'overview',
  group: 'Foundations',
  title: 'Overview',
  tint: '#e9e6ff',
  lede: 'Opinionated guidance for product designers who already know the basics. Every rule here comes with the reason behind it and the case where it stops applying.',
  hero: (
    <Stack gap={10} w={260}>
      <Card pad={12}>
        <Stack row gap={10} align="center">
          <IconTile name="Compass" bg="#e9e6ff" color="#5b3fd6" />
          <Stack gap={1}>
            <T w={600}>Foundations</T>
            <T s={12} c={K.sub}>Layout, type, colour, navigation</T>
          </Stack>
        </Stack>
      </Card>
      <Card pad={12} style={{ marginLeft: 24 }}>
        <Stack row gap={10} align="center">
          <IconTile name="Puzzle" bg="#dff6ea" color="#13703f" />
          <Stack gap={1}>
            <T w={600}>Patterns</T>
            <T s={12} c={K.sub}>Forms, feedback, tables, auth</T>
          </Stack>
        </Stack>
      </Card>
      <Card pad={12}>
        <Stack row gap={10} align="center">
          <IconTile name="Brain" bg="#fff0e0" color="#a8530b" />
          <Stack gap={1}>
            <T w={600}>Principles</T>
            <T s={12} c={K.sub}>The psychology underneath</T>
          </Stack>
        </Stack>
      </Card>
    </Stack>
  ),
  sections: [
    {
      id: 'how-to-use',
      title: 'How to use these guidelines',
      blocks: [
        p('Guidelines are defaults, not laws. Each article states a default, explains **why** it works, and names the situations where you should break it. If you break a default, you should be able to say which of those situations you are in.'),
        list(
          '**Foundations** cover the system every screen shares: layout, visual design, navigation and accessibility.',
          '**Patterns** are recurring problems with a known best answer: forms, feedback, authentication, empty states, tables and destructive actions.',
          '**Principles** are the cognitive science that explains why the patterns work, written for applying, not for quoting in a deck.',
        ),
        p('Examples marked **Do** and **Don’t** are deliberately realistic. The “don’t” is usually something a competent team ships under deadline, not a strawman.'),
      ],
    },
    {
      id: 'principles',
      title: 'Five product principles',
      blocks: [
        steps(
          '**One obvious next step.** Every view has at most one primary action. If you can’t decide which action is primary, the screen is doing two jobs.',
          '**State is always visible.** People should never wonder whether something saved, sent, loaded or failed.',
          '**Forgiving by default.** Prefer undo over confirmation, autosave over lost work, and accepting messy input over rejecting it.',
          '**Conventions before cleverness.** Innovate on the value your product delivers, not on how a date picker works.',
          '**Content sets the layout.** Design with real data at its extremes: the longest name, the empty list, the 10,000-row table.',
        ),
      ],
    },
    {
      id: 'platforms',
      title: 'Platform conventions at a glance',
      blocks: [
        p('When a pattern differs by platform, follow the platform. People carry expectations from every other app they use, and matching them is cheaper than teaching them.'),
        specs(
          ['', 'Web', 'iOS', 'Android'],
          ['Minimum target', '24 × 24 CSS px (WCAG 2.2 AA), 44 recommended for touch', '44 × 44 pt', '48 × 48 dp'],
          ['Primary navigation', 'Sidebar (5+ sections) or top bar', 'Tab bar, 3–5 items', 'Navigation bar, 3–5 items; drawer for more'],
          ['Back', 'Browser back must work; breadcrumbs for depth', 'Top-left back with previous title; edge swipe', 'System back gesture; top app bar up arrow'],
          ['Dialog actions', 'Primary on the right', 'Alert: cancel left, action right (stacked when long)', 'Text buttons, confirming action on the right'],
          ['Primary action on mobile', '—', 'Bottom of screen, full width, above home indicator', 'Bottom-right or FAB on scrolling lists'],
          ['System font', 'Inter / system-ui', 'SF Pro (Dynamic Type)', 'Roboto / Google Sans (font scale)'],
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

const sideNav = (active = 'Products') => (
  <Stack gap={2} style={{ width: 110, padding: 8, background: '#ebebeb', borderRadius: 8, alignSelf: 'stretch' }}>
    {['Home', 'Orders', 'Products', 'Customers'].map((t) => (
      <span key={t} style={{ fontSize: 11.5, padding: '4px 6px', borderRadius: 5, background: t === active ? '#fff' : undefined, fontWeight: t === active ? 600 : 400, color: t === active ? K.ink : K.sub }}>
        {t}
      </span>
    ))}
  </Stack>
);

const layout: Article = {
  id: 'layout',
  group: 'Foundations',
  title: 'Layout',
  tint: '#ffe9c7',
  lede: 'Layout decides what people see first, what belongs together and how a screen survives real content. Get the widths, the spacing scale and the containers right and most visual problems disappear.',
  hero: (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, width: 260 }}>
      <div style={{ gridColumn: 'span 3', height: 34, borderRadius: 8, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.06)' }} />
      <div style={{ gridColumn: 'span 2', height: 120, borderRadius: 8, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.06)', padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {[80, 60, 70].map((w) => (
          <span key={w} style={{ height: 8, width: `${w}%`, borderRadius: 4, background: '#f0d6a8' }} />
        ))}
      </div>
      <div style={{ height: 120, borderRadius: 8, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.06)' }} />
      <div style={{ height: 50, borderRadius: 8, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.06)' }} />
      <div style={{ gridColumn: 'span 2', height: 50, borderRadius: 8, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.06)' }} />
    </div>
  ),
  related: ['card', 'table'],
  sections: [
    {
      id: 'page-widths',
      title: 'Page widths',
      blocks: [
        p('Width is a decision about reading and comparing, not about filling the screen. Pick the width from the task, then let the canvas absorb the rest.'),
        specs(
          ['Page type', 'Max content width', 'Why'],
          ['Forms, settings, article', '640–720 px', 'Keeps lines at 60–75 characters and labels close to their fields. Wider forms make the eye travel further between label, field and button.'],
          ['Detail page with aside', '~1000 px (2/3 + 1/3)', 'Primary content needs room; metadata and secondary actions read best in a narrow column beside it.'],
          ['Index pages, tables, dashboards', 'Full width', 'People compare across rows and columns. Horizontal space is information.'],
        ),
        dd(
          <Canvas>
            <Stack row gap={10}>
              {sideNav()}
              <Card w={170} pad={12}>
                <T w={600}>Product details</T>
                <Field label="Title" value="Linen overshirt" />
                <Field label="Price" value="89.00" suffix="USD" w={100} />
              </Card>
              {/* leftover width stays as canvas */}
              <div style={{ flex: 1, borderRadius: 8, border: '1px dashed #cfcfcf', display: 'grid', placeItems: 'center' }}>
                <T s={11} c={K.faint}>canvas</T>
              </div>
            </Stack>
          </Canvas>,
          'cap forms at a readable width and let the canvas absorb leftover space.',
          <Canvas>
            <Stack row gap={10}>
              {sideNav()}
              <Card pad={14} style={{ flex: 1 }}>
                <T w={600}>Product details</T>
                <Field label="Title" value="Linen overshirt" />
                <Field label="Price" value="89.00" suffix="USD" />
              </Card>
            </Stack>
          </Canvas>,
          'stretch a short form across a wide screen. The price field promises a 40-character value and the eye loses its line.',
        ),
      ],
    },
    {
      id: 'layout-options',
      title: 'Layout options',
      blocks: [p('Three layouts cover nearly every screen in a product. Choose one per page and don’t blend them.')],
    },
    {
      id: 'single-column',
      title: 'Single column',
      level: 3,
      blocks: [
        p('Use for focused, linear tasks: creating something, a wizard step, checkout. Everything the person needs is in one reading path, top to bottom, ending in the primary action.'),
      ],
    },
    {
      id: 'two-column',
      title: 'Two column (primary + aside)',
      level: 3,
      blocks: [
        p('Use for detail pages where there is a main object plus supporting information: status, organisation, metadata, secondary actions. The main column is about two thirds of the width. Below ~768 px the aside stacks **under** the main content, never above it.'),
        ex(
          <Canvas style={{ maxWidth: 520 }}>
            <Stack row gap={10} align="flex-start">
              <Stack gap={10} style={{ flex: 2 }}>
                <Card pad={12}>
                  <Field label="Title" value="Linen overshirt" />
                  <Field label="Description" value="Relaxed fit, garment dyed…" />
                </Card>
                <Card pad={12} title="Media">
                  <Stack row gap={6}>
                    {['#f2d4c4', '#d8e4d1', '#d6dcef'].map((c) => (
                      <span key={c} style={{ width: 52, height: 52, borderRadius: 8, background: c }} />
                    ))}
                  </Stack>
                </Card>
              </Stack>
              <Stack gap={10} style={{ flex: 1 }}>
                <Card pad={12} title="Status">
                  <Field value="Active" type="select" />
                </Card>
                <Card pad={12} title="Organisation">
                  <T s={12.5} c={K.sub}>Type, vendor, collections</T>
                </Card>
              </Stack>
            </Stack>
          </Canvas>,
          'The object being edited takes the wide column. Status sits at the top of the aside because it is the field people change most after creation.',
        ),
      ],
    },
    {
      id: 'settings-layout',
      title: 'Settings (annotated) layout',
      level: 3,
      blocks: [
        p('For settings, put a short title and explanation on the left third and the controls in a card on the right. People scan the left column to find the group, then read the description only when they need it. This scales to dozens of groups without becoming a wall of toggles.'),
        ex(
          <Canvas style={{ maxWidth: 560 }}>
            {[
              ['Notifications', 'Choose what we email you about. Security alerts are always on.', [['Order updates', true], ['Weekly summary', false]]],
              ['Checkout', 'How customers pay and confirm orders.', [['Require phone number', false], ['Tipping', true]]],
            ].map(([t, d, rows]) => (
              <Stack key={t as string} row gap={16} align="flex-start">
                <Stack gap={4} w={150}>
                  <T w={600}>{t as string}</T>
                  <T s={12.5} c={K.sub}>
                    {d as string}
                  </T>
                </Stack>
                <Card pad={0} style={{ flex: 1, gap: 0 }}>
                  {(rows as [string, boolean][]).map(([r, on], i, arr) => (
                    <Row key={r} title={r} trail={<Switch on={on} />} last={i === arr.length - 1} />
                  ))}
                </Card>
              </Stack>
            ))}
          </Canvas>,
          'Annotated layout: the description column explains consequences, so the controls can stay terse.',
        ),
      ],
    },
    {
      id: 'spacing',
      title: 'Spacing',
      blocks: [
        p('Use a **4 px base** with a fixed scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. A scale is not about tidiness; it makes spacing **meaningful**. When every gap comes from the same short list, the difference between 8 and 24 reads as “related” versus “separate”.'),
        list(
          '**Inside beats between.** Space inside a group must be smaller than space between groups. Label → field 4–8, field → field 16–20, section → section 32–40.',
          'Never use spacing to fix alignment. If something looks off by 2 px, the problem is usually line-height or an icon’s bounding box.',
          'Use tokens (`space-200`), not raw numbers. Raw numbers drift; tokens can be audited.',
        ),
        dd(
          <Card w={240} pad={16} style={{ gap: 0 }}>
            <Stack gap={6}>
              <T s={12.5} w={500}>First name</T>
              <Field value="Kapil" />
            </Stack>
            <div style={{ height: 16 }} />
            <Stack gap={6}>
              <T s={12.5} w={500}>Last name</T>
              <Field value="Singh" />
            </Stack>
            <div style={{ height: 32 }} />
            <T w={600}>Shipping address</T>
            <div style={{ height: 12 }} />
            <Field value="221 MG Road" />
          </Card>,
          'make gaps grow with the strength of the boundary: 6 inside a field, 16 between fields, 32 between sections.',
          <Card w={240} pad={16} style={{ gap: 0 }}>
            <Stack gap={14}>
              <T s={12.5} w={500}>First name</T>
              <Field value="Kapil" />
              <T s={12.5} w={500}>Last name</T>
              <Field value="Singh" />
              <T w={600}>Shipping address</T>
              <Field value="221 MG Road" />
            </Stack>
          </Card>,
          'space everything equally. Labels float between two fields and the section heading no longer reads as a new group.',
        ),
      ],
    },
    {
      id: 'density',
      title: 'Information density',
      blocks: [
        p('Density should match the task. Scanning and comparing (inboxes, orders, logs) wants compact rows; reading and editing wants room. Pick one density per page; mixing a compact table with a spacious card above it looks like two products.'),
        specs(
          ['Density', 'Row height', 'Use for'],
          ['Compact', '32–36 px', 'Power-user tables, logs, spreadsheets'],
          ['Default', '40–48 px', 'Most lists and tables'],
          ['Comfortable', '56–72 px', 'Two-line rows, touch-first, consumer lists'],
        ),
        tip('Offer a density toggle only on screens people live in all day (an inbox, an order list). Everywhere else, choose for them.'),
      ],
    },
    {
      id: 'containers',
      title: 'Containers',
      blocks: [
        p('Put content in containers (cards, sections, tables) rather than directly on the canvas. Containers give text a readable background and tell people which things belong together.'),
        list(
          'A card holds **one** idea and has **at most one primary action**.',
          'Don’t put primary buttons inside table rows; use row actions or bulk actions.',
          'Avoid card-in-card. If you need a second level, use a divider or a subdued sub-section inside the card.',
        ),
        dd(
          <Card w={260} title="Shipping rates" action={<Btn kind="plain" size="sm">Edit</Btn>}>
            <Row title="Standard" meta="3–5 business days" trail={<T>$4.90</T>} />
            <Row title="Express" meta="1–2 business days" trail={<T>$12.00</T>} last />
          </Card>,
          'one card, one job, one action, placed in the card header where people expect it.',
          <Card w={260} title="Shipping rates">
            <Card pad={10}>
              <Row title="Standard" meta="3–5 business days" trail={<Btn kind="primary" size="sm">Edit</Btn>} last />
            </Card>
            <Card pad={10}>
              <Row title="Express" meta="1–2 business days" trail={<Btn kind="primary" size="sm">Edit</Btn>} last />
            </Card>
          </Card>,
          'nest cards and repeat primary buttons. Two equal primaries cancel each other out.',
        ),
      ],
    },
    {
      id: 'responsive',
      title: 'Responsive behaviour',
      blocks: [
        specs(
          ['Breakpoint', 'Width', 'What changes'],
          ['sm', '< 640', 'Single column. Asides stack below. Page actions move to a bottom bar or overflow menu.'],
          ['md', '640–1023', 'Two-column layouts collapse; annotated settings put the description above its card.'],
          ['lg', '1024–1279', 'Full layouts. Sidebar navigation persistent.'],
          ['xl', '≥ 1280', 'Extra width goes to tables and canvases, never to form fields.'],
        ),
        caution('Hiding content to “simplify” mobile usually removes something someone needed. Reorder and collapse before you remove.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Visual design                                                       */
/* ------------------------------------------------------------------ */

const visual: Article = {
  id: 'visual-design',
  group: 'Foundations',
  title: 'Visual design',
  tint: '#dff2ff',
  lede: 'Typography, colour, elevation and icons are a system, not decoration. Each one should carry a single, consistent meaning across the product.',
  hero: (
    <Stack gap={10} w={250}>
      <Stack row gap={8}>
        {['#1a1a1a', '#005bd3', '#047b5d', '#c70a24', '#ffb800'].map((c) => (
          <span key={c} style={{ width: 38, height: 38, borderRadius: 10, background: c }} />
        ))}
      </Stack>
      <Card pad={14} style={{ gap: 4 }}>
        <T s={24} w={650} style={{ letterSpacing: -0.6 }}>Aa Display</T>
        <T s={15} w={600}>Heading 15/600</T>
        <T s={13} c={K.sub}>Body 13/400 with 1.5 line height for comfortable reading.</T>
      </Card>
    </Stack>
  ),
  sections: [
    {
      id: 'type-scale',
      title: 'Type scale',
      blocks: [
        p('Use a short scale and a strict mapping from role to size. Most product UIs need five or six steps; more than that and people stop noticing the differences.'),
        specs(
          ['Role', 'Size / weight / line height', 'Notes'],
          ['Display', '32 / 650 / 1.1', 'Marketing and empty states only. Tighten tracking to about -0.02em.'],
          ['Page title', '20–24 / 600 / 1.2', 'One per page.'],
          ['Section heading', '15–16 / 600 / 1.3', 'Card and section titles.'],
          ['Body', '13–14 (web app), 15–16 (content) / 400 / 1.5', 'Never below 12 for anything people must read.'],
          ['Caption, meta', '12–12.5 / 400 / 1.4', 'Secondary colour, still ≥ 4.5:1 contrast.'],
          ['Numbers in data', 'Body size, tabular figures', '`font-variant-numeric: tabular-nums` so columns align.'],
        ),
        list(
          'Limit weights to three (400, 500/550, 600). Hierarchy should come from size and colour first, weight second.',
          'Line length 60–75 characters for paragraphs. Set a max width, not a smaller font.',
          'Sentence case for everything: titles, buttons, tabs. Title Case Reads As Shouting In Dense UI and is harder to localise.',
        ),
      ],
    },
    {
      id: 'colour',
      title: 'Colour roles',
      blocks: [
        p('Assign colours to **roles**, not to components. A role has one meaning everywhere: if green means success in a badge, it means success in a banner and never “primary” on a button.'),
        specs(
          ['Role', 'Use', 'Never'],
          ['Neutral', 'Text, surfaces, borders, most buttons', '—'],
          ['Brand / interactive', 'Links, focus rings, selected states, key primary actions', 'Status or decoration'],
          ['Success', 'Completed, active, paid', 'Primary buttons'],
          ['Warning', 'Needs attention soon; reversible risk', 'Errors'],
          ['Critical', 'Errors, destructive actions, failed states', 'Emphasis or “important”'],
          ['Info', 'Neutral announcements', 'Success'],
        ),
        dd(
          <Card w={250} pad={12} style={{ gap: 8 }}>
            <Row title="#1042 · Olivia Rhye" meta="$248.00" trail={<Badge tone="success">Paid</Badge>} />
            <Row title="#1041 · Phoenix Baker" meta="$96.00" trail={<Badge tone="warning">Pending</Badge>} />
            <Row title="#1040 · Lana Steiner" meta="$312.00" trail={<Badge tone="critical">Failed</Badge>} last />
          </Card>,
          'pair status colour with a word. The text carries the meaning; colour speeds up scanning.',
          <Card w={250} pad={12} style={{ gap: 8 }}>
            {['#047b5d', '#e8a500', '#c70a24'].map((c, i) => (
              <Row key={c} title={['#1042 · Olivia Rhye', '#1041 · Phoenix Baker', '#1040 · Lana Steiner'][i]} meta={['$248.00', '$96.00', '$312.00'][i]} trail={<span style={{ width: 10, height: 10, borderRadius: 5, background: c }} />} last={i === 2} />
            ))}
          </Card>,
          'rely on colour alone. About 1 in 12 men can’t tell these dots apart, and no one knows what amber means here.',
        ),
      ],
    },
    {
      id: 'contrast',
      title: 'Contrast',
      level: 3,
      blocks: [
        list(
          'Body text: **4.5:1** minimum against its background (WCAG 1.4.3).',
          'Large text (≥ 24 px, or ≥ 18.66 px bold): **3:1**.',
          'Component boundaries and focus indicators: **3:1** against adjacent colours (WCAG 1.4.11). This is the rule most input borders fail.',
        ),
        caution('Light grey placeholder-style text for “secondary” information usually fails 4.5:1. Secondary should be quieter, not invisible. #616161 on white passes; #a3a3a3 does not.'),
      ],
    },
    {
      id: 'elevation',
      title: 'Elevation and borders',
      blocks: [
        p('Shadows communicate **layering**: this surface floats above that one. Use them for things that genuinely overlap content (menus, popovers, dialogs, toasts) and keep static cards flat with a hairline border or a very soft shadow.'),
        specs(
          ['Level', 'Example', 'Treatment'],
          ['0', 'Page canvas, table', 'No shadow'],
          ['1', 'Card', '1 px border or 0 0 0 1px + 0 1px 2px'],
          ['2', 'Dropdown, popover', 'Soft shadow, 8–16 px blur'],
          ['3', 'Dialog, toast', 'Larger shadow + scrim for dialogs'],
        ),
      ],
    },
    {
      id: 'icons',
      title: 'Icons',
      blocks: [
        p('Use **one icon family** at **one stroke weight** across the product. Mixing filled and outlined, or two libraries, is the fastest way to make a product look assembled rather than designed. (The [Icons](#/icons) page is built around a single family for this reason.)'),
        specs(
          ['Context', 'Size', 'Notes'],
          ['Inline with 13–14 px text', '16', 'Align to the text’s cap height, not its box.'],
          ['Buttons, inputs', '16–20', 'Icon before label for actions, after for direction (→).'],
          ['Navigation', '20–24', 'Filled variant may indicate the selected tab on mobile.'],
          ['Empty states, features', '32–48', 'Often inside a tinted tile.'],
        ),
        dd(
          <Stack row gap={8}>
            <Btn icon="Download">Export</Btn>
            <Btn icon="Filter">Filter</Btn>
            <Btn icon="Search" style={{ padding: '0 9px' }} />
          </Stack>,
          'label icons on actions. Icon-only is fine for universally understood actions (search, close) if it has an accessible name and a tooltip.',
          <Stack row gap={8}>
            {['Download', 'Filter', 'Layers', 'Sparkles'].map((i) => (
              <Btn key={i} icon={i} style={{ padding: '0 9px' }} />
            ))}
          </Stack>,
          'make people guess. Four unlabelled icons in a row turn every click into an experiment.',
        ),
      ],
    },
    {
      id: 'radius',
      title: 'Corner radius',
      blocks: [
        p('Keep a small radius scale (4, 8, 12, 16, full) and make nested corners **concentric**: inner radius = outer radius − padding. A 12 px card with 8 px padding holds 4 px elements, not 12 px ones; matching radii make the inner element look bloated.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

const NavItem = ({ i: I, t, on }: { i: typeof Home; t: string; on?: boolean }) => (
  <Stack row gap={8} align="center" style={{ padding: '5px 8px', borderRadius: 6, background: on ? '#fff' : undefined, boxShadow: on ? '0 0 0 1px rgba(0,0,0,0.06)' : undefined }}>
    <I size={14} color={on ? K.ink : K.sub} />
    <T s={12.5} w={on ? 600 : 400} c={on ? K.ink : K.sub}>
      {t}
    </T>
  </Stack>
);

const navigation: Article = {
  id: 'navigation',
  group: 'Foundations',
  title: 'Navigation',
  tint: '#dff6ea',
  lede: 'Navigation is the map of your product. It should mirror the jobs people come to do, show where they are at all times, and bring them back to exactly where they left off.',
  hero: (
    <Card pad={8} w={170} style={{ gap: 2, background: '#f6f6f6' }}>
      <NavItem i={Home} t="Home" />
      <NavItem i={Inbox} t="Orders" />
      <NavItem i={Package} t="Products" on />
      <NavItem i={Users} t="Customers" />
      <NavItem i={BarChart3} t="Analytics" />
      <NavItem i={Settings} t="Settings" />
    </Card>
  ),
  sections: [
    {
      id: 'structure',
      title: 'Structure',
      blocks: [
        list(
          'Organise by **the jobs people do**, not by your org chart or database tables. “Orders” beats “Transactions”, “Fulfilment” and “Payments” as three siblings.',
          'Keep the hierarchy shallow: **three levels** is the practical maximum before people lose their place.',
          'Name destinations with nouns (“Customers”), actions with verbs (“Add customer”). Never mix actions into the navigation.',
        ),
      ],
    },
    {
      id: 'web',
      title: 'Web app navigation',
      blocks: [
        specs(
          ['Pattern', 'Use when', 'Notes'],
          ['Sidebar', '5+ top-level sections, or people switch sections often', 'Persistent at ≥ 1024 px. Collapsible to icons only if every icon has a tooltip.'],
          ['Top bar', '2–6 sections, content-first products', 'Leaves full width for content.'],
          ['Tabs', '2–6 peer views of the **same** object', 'Tabs filter or re-view one thing; they are not a second navigation.'],
          ['Breadcrumbs', 'Hierarchies deeper than two levels', 'Show the path, not the history.'],
        ),
        dd(
          <Card pad={8} w={180} style={{ gap: 2, background: '#f6f6f6' }}>
            <NavItem i={Home} t="Home" />
            <NavItem i={Inbox} t="Orders" on />
            <div style={{ paddingLeft: 28 }}>
              <T s={12} w={600}>Drafts</T>
            </div>
            <div style={{ paddingLeft: 28 }}>
              <T s={12} c={K.sub}>Abandoned checkouts</T>
            </div>
            <NavItem i={Package} t="Products" />
          </Card>,
          'show the current location at every level: the parent stays highlighted while a child is selected.',
          <Card pad={8} w={180} style={{ gap: 2, background: '#f6f6f6' }}>
            <NavItem i={Home} t="Home" />
            <NavItem i={Inbox} t="Orders" />
            <div style={{ paddingLeft: 28 }}>
              <T s={12} c={K.blue}>Drafts</T>
            </div>
            <div style={{ paddingLeft: 28 }}>
              <T s={12} c={K.sub}>Abandoned checkouts</T>
            </div>
            <NavItem i={Package} t="Products" />
          </Card>,
          'mark the active item with colour alone, or lose the parent highlight once someone drills down.',
        ),
      ],
    },
    {
      id: 'mobile',
      title: 'Mobile navigation',
      blocks: [
        list(
          'Bottom tab bar (iOS) or navigation bar (Android) for **3–5** top-level destinations. Every tab keeps its own stack and scroll position.',
          'Don’t put actions (“New post”) or settings in a tab slot. Creation belongs in the content (FAB on Android, a toolbar button on iOS).',
          'A hamburger menu is for **secondary** destinations. Anything behind it gets used far less, so don’t hide primary sections there.',
        ),
        dd(
          <MiniPhone h={240}>
            <div style={{ flex: 1, padding: 12 }}>
              <T w={600} s={18}>Inbox</T>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', padding: '8px 0 12px', borderTop: `1px solid ${K.line}` }}>
              {[[Home, 'Home'], [Search, 'Search'], [Inbox, 'Inbox'], [Users, 'Profile']].map(([I, t], i) => {
                const C = I as typeof Home;
                return (
                  <Stack key={t as string} gap={2} align="center">
                    <C size={18} color={i === 2 ? K.blue : K.faint} />
                    <T s={9.5} c={i === 2 ? K.blue : K.faint}>
                      {t as string}
                    </T>
                  </Stack>
                );
              })}
            </div>
          </MiniPhone>,
          'keep four or five labelled destinations people use every session.',
          <MiniPhone h={240}>
            <Stack row align="center" gap={10} style={{ padding: 12 }}>
              <Menu size={18} />
              <T w={600} s={18}>Inbox</T>
            </Stack>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', justifyContent: 'space-around', padding: '8px 0 12px', borderTop: `1px solid ${K.line}` }}>
              {[Home, Search, Inbox, Bell, Users, Settings].map((I, i) => (
                <I key={i} size={17} color={i === 2 ? K.blue : K.faint} />
              ))}
            </div>
          </MiniPhone>,
          'cram six unlabelled icons into the bar and still hide the rest behind a hamburger.',
        ),
      ],
    },
    {
      id: 'back',
      title: 'Going back',
      blocks: [
        p('Back should return people to the **exact** state they left: same filters, same sort, same scroll position, same selected tab. Losing a filtered list after opening one item is one of the most common and most expensive navigation bugs.'),
        ex(
          <Stack row gap={12} align="center">
            <Card pad={10} w={200}>
              <Stack row gap={6} align="center">
                <Badge>Status: Unfulfilled</Badge>
                <Badge>Last 7 days</Badge>
              </Stack>
              <Row title="#1042" meta="Olivia Rhye" chevron last />
            </Card>
            <ChevronRight size={18} color={K.faint} />
            <Card pad={10} w={170}>
              <Stack row gap={6} align="center">
                <ArrowLeft size={14} />
                <T s={12.5} w={600}>Orders</T>
              </Stack>
              <T s={12.5} c={K.sub}>Order #1042</T>
            </Card>
          </Stack>,
          'The back link names its destination (“Orders”), and returning restores both filters.',
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Accessibility                                                       */
/* ------------------------------------------------------------------ */

const accessibility: Article = {
  id: 'accessibility',
  group: 'Foundations',
  title: 'Accessibility',
  tint: '#fde4ef',
  lede: 'Accessible design is precise design: visible focus, real labels, sufficient contrast and targets people can hit. These are the rules that fail most often in otherwise polished products.',
  hero: (
    <Stack gap={10} w={240}>
      <div style={{ padding: 4, borderRadius: 12, boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${K.blue}` }}>
        <Btn kind="primary" full size="lg">
          Continue
        </Btn>
      </div>
      <Field label="Email" value="maya@fieldnote.app" />
      <Stack row gap={8} align="center">
        <CircleAlert size={16} color={K.critical} />
        <T s={12.5} c={K.critical}>Icon + text, never colour alone</T>
      </Stack>
    </Stack>
  ),
  sections: [
    {
      id: 'targets',
      title: 'Target size',
      blocks: [
        p('WCAG 2.2 (2.5.8) requires interactive targets of at least **24 × 24 CSS px**, or enough spacing that a 24 px circle centred on each target doesn’t overlap another. That is the floor; for touch, use **44 pt** (iOS) or **48 dp** (Android).'),
        tip('The hit area can be larger than the visible element. A 16 px icon button can have a 40 px clickable box; add padding, not a bigger icon.'),
      ],
    },
    {
      id: 'focus',
      title: 'Focus',
      blocks: [
        list(
          'Every interactive element shows a visible focus indicator with **3:1** contrast. Never remove `outline` without replacing it.',
          'Use `:focus-visible` so the ring appears for keyboard users, not on every mouse click.',
          'Focus order follows the visual reading order. When a dialog opens, focus moves into it; when it closes, focus returns to the control that opened it.',
        ),
        dd(
          <Stack gap={10} w={240}>
            <Field label="Email" value="maya@fieldnote.app" />
            <div style={{ borderRadius: 10, boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${K.blue}` }}>
              <Btn kind="primary" full>
                Continue
              </Btn>
            </div>
          </Stack>,
          'show a 2 px ring with an offset, so it’s visible on any background.',
          <Stack gap={10} w={240}>
            <Field label="Email" value="maya@fieldnote.app" />
            <Btn kind="primary" full style={{ background: '#2b2b2b' }}>
              Continue
            </Btn>
          </Stack>,
          'signal focus with a slight colour shift. Keyboard users can’t tell where they are.',
        ),
      ],
    },
    {
      id: 'labels',
      title: 'Labels and names',
      blocks: [
        list(
          'Every input has a **persistent visible label**. Placeholders disappear when people type and fail contrast; use them only for format examples.',
          'Icon-only buttons need an accessible name (`aria-label="Delete order"`), and a tooltip for sighted users.',
          'Link and button text makes sense out of context. Screen-reader users often navigate a list of links: five “Learn more” links are useless.',
        ),
        dd(
          <Stack gap={10} w={230}>
            <Field label="Card number" placeholder="1234 1234 1234 1234" />
            <Field label="Expiry" placeholder="MM / YY" w={110} />
          </Stack>,
          'keep the label; use the placeholder only to show format.',
          <Stack gap={10} w={230}>
            <Field placeholder="Card number" />
            <Field placeholder="Expiry date" w={110} />
          </Stack>,
          'use placeholder as the label. Once someone types, they can’t check what the field was for.',
        ),
      ],
    },
    {
      id: 'motion',
      title: 'Motion',
      blocks: [
        p('Respect `prefers-reduced-motion`: replace movement with fades, and remove parallax, auto-playing carousels and large zooms. Motion should explain a change (where did this panel come from?), not decorate it. Keep UI transitions between **150 and 300 ms**.'),
      ],
    },
    {
      id: 'checklist',
      title: 'Pre-ship checklist',
      blocks: [
        steps(
          'Tab through the whole flow with the mouse unplugged.',
          'Zoom the browser to 200%: nothing overlaps or gets cut off.',
          'Turn on a screen reader (VoiceOver: ⌘F5) and complete the primary task.',
          'Check every text and border colour pair against 4.5:1 and 3:1.',
          'Set the OS to large text (Dynamic Type / font scale 1.3+) on mobile.',
        ),
      ],
    },
  ],
};

export const FOUNDATIONS = [overview, layout, visual, navigation, accessibility];
