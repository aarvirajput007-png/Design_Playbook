/**
 * Iris reference library: original study plates, each drawn to show a few techniques in their
 * purest form. Every pin marks the exact region of a technique and explains it in four parts:
 * what is visible, what it may communicate (interpretation), how to transfer it, and where it may
 * work against the task. Studies teach; the real references on the Map prove.
 */
import type { ReactNode } from 'react';

/** plate canvas: every study is drawn on 400 × 500 and scaled to fit */
export const PLATE_W = 400;
export const PLATE_H = 500;

export interface Pin {
  /** technique id from taxonomy.ts */
  tech: string;
  /** region on the plate, in % of the plate */
  box: { x: number; y: number; w: number; h: number };
  visible: string;
  communicates: string;
  transfer: string;
  against: string;
}

export interface Study {
  id: string;
  n: number;
  theme: string;
  kicker: string;
  title: string;
  desc: string;
  bg: string;
  dark?: boolean;
  plate: ReactNode;
  pins: Pin[];
}

const serif = "'Source Serif 4', 'Instrument Serif', Georgia, serif";
const sans = "'Inter', 'DM Sans', system-ui, sans-serif";
const caps = { fontFamily: sans, fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const };

export const STUDIES: Study[] = [
  {
    id: 'one-thing',
    n: 1,
    theme: 'Attention',
    kicker: 'Composition study',
    title: 'One thing, held apart',
    desc: 'A single red circle occupies a large open field, separated from the lower headline.',
    bg: '#ece6da',
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#ece6da', color: '#25301f', padding: 28 }}>
        <span style={{ ...caps, color: '#5d6650' }}>Form study 01 / attention</span>
        <span style={{ position: 'absolute', left: 168, top: 156, width: 72, height: 72, borderRadius: 999, background: '#b9503a' }} />
        <span style={{ position: 'absolute', left: 28, top: 336, fontFamily: serif, fontSize: 68, letterSpacing: '-0.04em', lineHeight: 1 }}>One thing.</span>
        <span style={{ position: 'absolute', left: 30, top: 424, maxWidth: 210, fontFamily: sans, fontSize: 11 }}>A small object. A generous field.</span>
        <span style={{ position: 'absolute', left: 30, right: 28, top: 452, borderTop: '1px solid #b7b29f' }} />
        <span style={{ position: 'absolute', left: 30, top: 464, maxWidth: 210, ...caps, fontSize: 8, color: '#5d6650' }}>Composition / original visual study</span>
      </div>
    ),
    pins: [
      { tech: 'isolation', box: { x: 26, y: 20, w: 50, h: 48 }, visible: 'One red circle sits in a large empty field, far from the headline.', communicates: 'It may invite attention, or a sense of calm. Someone could also read the field as simply empty.', transfer: 'Give the main action its own space and remove what competes with it nearby.', against: 'Empty space doesn’t guarantee people find it. A dense comparison screen may need more on view, not less.' },
      { tech: 'loud-accent', box: { x: 40, y: 30, w: 22, h: 18 }, visible: 'The circle is the only saturated colour; everything else stays muted.', communicates: 'The coloured shape stands apart. Any emotional meaning depends on context and audience.', transfer: 'Keep the filled accent for the primary action instead of every control.', against: 'Don’t override status colours or brand rules, and never let colour be the only cue.' },
      { tech: 'scale-contrast', box: { x: 6, y: 64, w: 88, h: 24 }, visible: 'The headline is many times larger than the caption and footer.', communicates: 'A large element sets the emphasis. Its importance still has to fit the task.', transfer: 'Make the main heading clearly larger than its labels, keeping body text readable.', against: 'An oversized heading can push useful content down or wrap badly on narrow screens.' },
    ],
  },
  {
    id: 'look-closer',
    n: 2,
    theme: 'Relative size',
    kicker: 'Typography & form',
    title: 'Look closer',
    desc: 'Two large serif words dominate the upper half; the supporting copy is much smaller.',
    bg: '#22362a',
    dark: true,
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#22362a', color: '#d7e6b8', padding: 28 }}>
        <span style={{ ...caps, color: '#9fb38a' }}>Form study 02</span>
        <span style={{ position: 'absolute', left: 22, top: 44, fontFamily: serif, fontSize: 128, lineHeight: 0.86, letterSpacing: '-0.06em' }}>
          Look
          <br />
          closer.
        </span>
        <span style={{ position: 'absolute', left: 266, top: 300, width: 80, height: 80, borderRadius: 999, background: '#c9dda1', display: 'grid', placeItems: 'center' }}>
          <span style={{ width: 36, height: 22, borderRadius: '0 100% 0 100%', background: '#3f5a37', transform: 'rotate(-30deg)' }} />
        </span>
        <span style={{ position: 'absolute', left: 30, top: 410, maxWidth: 210, fontFamily: sans, fontSize: 10.5 }}>What deserves the first glance?</span>
        <span style={{ position: 'absolute', left: 30, top: 456, maxWidth: 210, ...caps, fontSize: 8, color: '#9fb38a' }}>A study in relative size</span>
      </div>
    ),
    pins: [
      { tech: 'scale-contrast', box: { x: 4, y: 8, w: 92, h: 52 }, visible: 'Two serif words fill the top half; the question below is a fraction of their size.', communicates: 'The words read first and set the tone. The small question reads as a quiet aside.', transfer: 'Let one statement be dramatically larger; keep the rest one calm size.', against: 'At giant sizes words can break across lines on mobile and lose their meaning.' },
      { tech: 'isolation', box: { x: 64, y: 58, w: 26, h: 20 }, visible: 'The leaf mark sits alone in the lower right, with clear space around it.', communicates: 'It may read as a symbol or a stamp, separate from the text.', transfer: 'A single icon or badge works best with empty space on every side.', against: 'An isolated icon without a label can be mysterious; pair it with words where meaning matters.' },
    ],
  },
  {
    id: 'order-interruption',
    n: 3,
    theme: 'Order & interruption',
    kicker: 'Grid experiment',
    title: 'Order & interruption',
    desc: 'A repeated square grid sets a rhythm. One tilted strip breaks from its edges.',
    bg: '#1b261d',
    dark: true,
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#1b261d', color: '#dce5d2', padding: 28, overflow: 'hidden' }}>
        <span style={{ ...caps, color: '#8fa185' }}>Form study 03 / order & interruption</span>
        <div style={{ position: 'absolute', left: 30, top: 60, width: 340, height: 300, backgroundImage: 'linear-gradient(#2f3d31 1px, transparent 1px), linear-gradient(90deg, #2f3d31 1px, transparent 1px)', backgroundSize: '42.5px 42.5px' }} />
        <span style={{ position: 'absolute', left: 30, top: 72, background: '#e3e9dc', color: '#18211a', padding: '14px 16px', fontFamily: sans, fontWeight: 800, fontSize: 32, lineHeight: 1.1 }}>
          ORDER
          <br />
          IN FORM
        </span>
        <span style={{ position: 'absolute', left: 190, top: 250, background: '#c8644c', color: '#20140f', padding: '12px 22px', fontFamily: sans, fontWeight: 700, fontSize: 21, transform: 'rotate(-10deg)' }}>a small break.</span>
        <span style={{ position: 'absolute', left: 30, top: 426, maxWidth: 210, fontFamily: sans, fontSize: 10 }}>A rule makes a deliberate exception visible.</span>
        <span style={{ position: 'absolute', left: 30, top: 446, maxWidth: 210, ...caps, fontSize: 7.5, color: '#8fa185' }}>Original composition / not a brand reference</span>
      </div>
    ),
    pins: [
      { tech: 'alignment', box: { x: 7, y: 12, w: 86, h: 60 }, visible: 'Every line and the title block sit on one even square grid.', communicates: 'The page feels ordered and dependable before you read a word.', transfer: 'Put cards, fields and columns on shared edges so the structure holds itself together.', against: 'A rigid grid can make every item look equally important; something still has to lead.' },
      { tech: 'loud-accent', box: { x: 46, y: 48, w: 48, h: 18 }, visible: 'One warm, tilted strip is the only thing off the grid and the only warm colour.', communicates: 'The break reads as the point of the composition: “look here”.', transfer: 'Break the pattern once, for the one thing that matters: a new feature, a warning, a promotion.', against: 'Break it twice and it reads as a mistake. Tilted text is also harder to read.' },
      { tech: 'scale-contrast', box: { x: 7, y: 13, w: 52, h: 23 }, visible: 'The heavy uppercase title is far larger than the caption at the bottom.', communicates: 'The title declares the rule; the caption explains it.', transfer: 'Pair a bold short title with small supporting text, nothing in between.', against: 'All-caps at large size is slower to read for longer phrases.' },
    ],
  },
  {
    id: 'place-for-everything',
    n: 4,
    theme: 'Relationships',
    kicker: 'Grouping study',
    title: 'A place for everything',
    desc: 'Circles share a green region and squares share a warm one, with a gap between them.',
    bg: '#efece0',
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#efece0', color: '#2e3a2a', padding: 28 }}>
        <span style={{ ...caps, color: '#6f7863' }}>Form study 04 / relationships</span>
        <span style={{ position: 'absolute', left: 28, top: 52, fontFamily: serif, fontSize: 46, lineHeight: 1, letterSpacing: '-0.03em' }}>
          A place for
          <br />
          everything.
        </span>
        <div style={{ position: 'absolute', left: 30, top: 186, width: 162, height: 214, borderRadius: 60, background: '#c5d1b5' }}>
          {[[38, 42], [98, 42], [38, 102], [98, 102], [68, 158]].map(([x, y], i) => (
            <span key={i} style={{ position: 'absolute', left: x, top: y, width: 26, height: 26, borderRadius: 99, background: '#56704a' }} />
          ))}
        </div>
        <div style={{ position: 'absolute', left: 210, top: 186, width: 162, height: 214, borderRadius: 60, background: '#d6bfa3' }}>
          {[[38, 42], [98, 42], [38, 102], [98, 102], [68, 158]].map(([x, y], i) => (
            <span key={i} style={{ position: 'absolute', left: x, top: y, width: 24, height: 24, background: '#7c5a42' }} />
          ))}
        </div>
        <span style={{ position: 'absolute', left: 30, top: 430, maxWidth: 210, fontFamily: sans, fontSize: 10 }}>Two regions. Two intended families.</span>
      </div>
    ),
    pins: [
      { tech: 'common-region', box: { x: 7, y: 37, w: 86, h: 44 }, visible: 'Each family sits inside its own rounded, tinted area.', communicates: 'The shapes in one area belong together, even before you notice they match.', transfer: 'Group related settings, items or actions in one card or tinted panel.', against: 'Too many containers add visual weight. Boxes inside boxes stop meaning anything.' },
      { tech: 'similarity', box: { x: 7, y: 37, w: 86, h: 44 }, visible: 'All circles look alike, all squares look alike, and the two sets differ in shape and colour.', communicates: 'Like shapes read as the same kind of thing with the same behaviour.', transfer: 'Make things that work the same look the same: every chip, every link, every tab.', against: 'If two things look alike but behave differently, people make mistakes.' },
    ],
  },
  {
    id: 'first-next-then',
    n: 5,
    theme: 'An intended order',
    kicker: 'Sequence study',
    title: 'First, next, then',
    desc: 'Three similar cards use numbers and progressively darker fills, left to right.',
    bg: '#ece3d4',
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#ece3d4', color: '#3e2f24', padding: 28 }}>
        <span style={{ ...caps, color: '#7d6b58' }}>Form study 05 / an intended order</span>
        <span style={{ position: 'absolute', left: 28, top: 50, fontFamily: serif, fontSize: 54, lineHeight: 1.02, letterSpacing: '-0.03em' }}>
          First, next,
          <br />
          then.
        </span>
        {[['01', 'Find', '#d6c6ae'], ['02', 'Compare', '#c09a76'], ['03', 'Decide', '#7c5a46']].map(([n, l, c], i) => (
          <div key={n} style={{ position: 'absolute', left: 30 + i * 116, top: 214, width: 104, height: 156, background: c, borderRadius: 4, padding: 14, color: i === 2 ? '#f3e8da' : '#3e2f24', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: serif, fontSize: 30 }}>{n}</span>
            <span style={{ fontFamily: sans, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{l}</span>
          </div>
        ))}
        <span style={{ position: 'absolute', left: 60, right: 60, top: 400, borderTop: '1px solid #7d6b58' }} />
        <span style={{ position: 'absolute', right: 56, top: 394, fontFamily: sans, fontSize: 12, color: '#7d6b58' }}>→</span>
        <span style={{ position: 'absolute', left: 30, top: 446, maxWidth: 210, fontFamily: sans, fontSize: 10 }}>Repeated form, explicit sequence.</span>
      </div>
    ),
    pins: [
      { tech: 'step-indicator', box: { x: 7, y: 42, w: 86, h: 40 }, visible: 'Numbered cards, labelled Find, Compare, Decide, with an arrow underneath.', communicates: 'There is a path with a beginning and an end, and you can see how far along it is.', transfer: 'Number multi-step tasks and show which step people are on.', against: 'Numbers promise a fixed order. If people can skip around, a strict sequence frustrates them.' },
      { tech: 'alignment', box: { x: 7, y: 42, w: 86, h: 32 }, visible: 'Three cards of equal size share the same top and bottom edges.', communicates: 'They are equals in shape; only their order and depth differ.', transfer: 'Line up steps, plans or options on one edge so the eye compares them easily.', against: 'Equal cards suggest equal weight; mark the recommended one if there is one.' },
      { tech: 'scale-contrast', box: { x: 6, y: 9, w: 82, h: 28 }, visible: 'The headline is much larger than the card labels and the caption.', communicates: 'The idea comes first; the steps are the detail.', transfer: 'State the goal big, then let the steps be small and orderly.', against: 'A very large headline above a short flow can push the steps below the fold.' },
    ],
  },
  {
    id: 'city-of-stories',
    n: 6,
    theme: 'An invited association',
    kicker: 'Visual association',
    title: 'A city of stories',
    desc: 'Vertical coloured forms with spine-like marks vary in height and share a baseline.',
    bg: '#283247',
    dark: true,
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#283247', color: '#e7e1d4', padding: 28 }}>
        <span style={{ ...caps, color: '#9aa3b6' }}>Form study 06 / an invited association</span>
        <span style={{ position: 'absolute', left: 28, top: 50, fontFamily: serif, fontSize: 44, lineHeight: 1.02, letterSpacing: '-0.02em' }}>
          A city
          <br />
          of stories.
        </span>
        {[[34, 248, '#b9ae92'], [90, 214, '#6f918a'], [146, 178, '#d1b07c'], [202, 232, '#a88584'], [258, 196, '#bcc5a6'], [314, 256, '#7c98a6']].map(([x, top, c], i) => (
          <span key={i} style={{ position: 'absolute', left: x as number, top: top as number, width: 50, height: 400 - (top as number), background: c as string, borderRadius: '2px 2px 0 0' }}>
            {[0.15, 0.3, 0.45, 0.6].map((f) => (
              <span key={f} style={{ position: 'absolute', left: 12, right: 12, top: `${f * 100}%`, borderTop: '1.5px solid #00000030' }} />
            ))}
          </span>
        ))}
        <span style={{ position: 'absolute', left: 28, right: 28, top: 400, borderTop: '1.5px solid #e7e1d4' }} />
        <span style={{ position: 'absolute', left: 30, top: 426, maxWidth: 210, fontFamily: sans, fontSize: 10 }}>Book spines arranged like a skyline.</span>
        <span style={{ position: 'absolute', left: 30, top: 446, maxWidth: 210, ...caps, fontSize: 7.5, color: '#9aa3b6' }}>One possible reading / original study</span>
      </div>
    ),
    pins: [
      { tech: 'visual-association', box: { x: 7, y: 35, w: 86, h: 46 }, visible: 'Tall coloured blocks with horizontal marks, of different heights, on one line.', communicates: 'They may read as book spines, or as a city skyline. That double reading is the idea.', transfer: 'Borrow a familiar shape for illustrations or empty states so a second meaning arrives without words.', against: 'Associations are cultural; if your audience doesn’t share it, the image just reads as abstract shapes.' },
      { tech: 'alignment', box: { x: 7, y: 78, w: 86, h: 4 }, visible: 'Every block stands on the same baseline.', communicates: 'They belong to one set, however different their heights.', transfer: 'A shared baseline ties varied items together: chart bars, cards of uneven height, avatars.', against: 'If heights carry data, an artistic arrangement can be misread as real values.' },
      { tech: 'similarity', box: { x: 7, y: 35, w: 86, h: 46 }, visible: 'All blocks share the same width, radius and spine marks.', communicates: 'They are the same kind of object: books, or buildings.', transfer: 'Repeat one shape with small variations so a collection feels like a family.', against: 'Too much sameness hides the one item people are looking for.' },
    ],
  },
  {
    id: 'action-in-context',
    n: 7,
    theme: 'A task in context',
    kicker: 'Interface study',
    title: 'The action in context',
    desc: 'A green filled button stands inside a pale action strip; everything else stays muted.',
    bg: '#e3e8d8',
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#e3e8d8', color: '#26331f', padding: 28 }}>
        <span style={{ ...caps, color: '#6c7860' }}>Form study 07 / a task in context</span>
        <div style={{ position: 'absolute', left: 28, top: 52, width: 344, height: 340, background: '#fbfaf1', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 0 #00000010' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 56, background: '#3d5232' }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} style={{ position: 'absolute', left: 14, width: 28, top: 26 + i * 34, borderTop: '3px solid #a8bb94', borderRadius: 2 }} />
            ))}
          </div>
          <span style={{ position: 'absolute', left: 76, top: 22, fontFamily: sans, fontWeight: 700, fontSize: 20 }}>Customers</span>
          <span style={{ position: 'absolute', left: 76, top: 52, fontFamily: sans, fontSize: 8.5, color: '#6c7860' }}>Manage records and ownership.</span>
          <div style={{ position: 'absolute', left: 76, right: 16, top: 80, height: 40, background: '#e7ecdc', border: '1px solid #c9d3b8', borderRadius: 4 }}>
            <span style={{ position: 'absolute', left: 10, top: 14, fontFamily: sans, fontSize: 8 }}>2 selected</span>
            <span style={{ position: 'absolute', right: 8, top: 8, background: '#5f8a43', color: '#fff', fontFamily: sans, fontSize: 8, padding: '6px 12px', borderRadius: 3 }}>Assign owner</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 76, right: 16, top: 140 + i * 44, borderTop: '1px solid #dfe3d4', paddingTop: 14, display: 'flex', gap: 18 }}>
              <span style={{ width: 6, height: 6, background: '#a8b199' }} />
              <span style={{ width: 80, borderTop: '3px solid #b8c2a6', marginTop: 2 }} />
              <span style={{ width: 52, borderTop: '3px solid #c9d1b9', marginTop: 2 }} />
              <span style={{ width: 46, borderTop: '3px solid #c9d1b9', marginTop: 2 }} />
            </div>
          ))}
        </div>
        <span style={{ position: 'absolute', left: 30, top: 430, maxWidth: 210, fontFamily: sans, fontSize: 10 }}>One accent belongs to the main action.</span>
      </div>
    ),
    pins: [
      { tech: 'one-primary', box: { x: 65, y: 26, w: 26, h: 8 }, visible: 'Only “Assign owner” is a filled button; nothing else on the screen is.', communicates: 'This is the thing to do with what you selected.', transfer: 'One filled button per view; secondary actions become outlined buttons or links.', against: 'If two actions are equally common, forcing one to look secondary slows half your users.' },
      { tech: 'common-region', box: { x: 25, y: 25, w: 68, h: 10 }, visible: 'The selection count and the action sit together in one pale strip above the table.', communicates: 'The action belongs to the selection, not to the whole page.', transfer: 'Put bulk actions in a bar tied to the selection, and show it only when something is selected.', against: 'A strip that appears and disappears can shift the table; reserve its space or overlay it.' },
      { tech: 'alignment', box: { x: 25, y: 37, w: 68, h: 38 }, visible: 'Rows share the same columns and left edge as the title and strip.', communicates: 'The data is orderly and comparable down each column.', transfer: 'Align columns across rows; numbers right-aligned, text left-aligned.', against: 'Strict columns waste space on narrow screens; plan a stacked layout for mobile.' },
    ],
  },
  {
    id: 'less-but-louder',
    n: 8,
    theme: 'A composition in type',
    kicker: 'Typographic hierarchy',
    title: 'Less, but louder',
    desc: 'Large serif words carry the composition while the explanation stays small and apart.',
    bg: '#ede2d3',
    plate: (
      <div style={{ position: 'absolute', inset: 0, background: '#ede2d3', color: '#3d2a22', padding: 28 }}>
        <span style={{ ...caps, color: '#7e6a5b' }}>Form study 08 / a composition in type</span>
        <span style={{ position: 'absolute', left: 24, top: 46, fontFamily: serif, fontSize: 104, lineHeight: 0.9, letterSpacing: '-0.05em' }}>
          Less,
          <br />
          <span style={{ fontStyle: 'italic', color: '#9a6a54' }}>but</span>
          <br />
          louder.
        </span>
        <span style={{ position: 'absolute', left: 30, right: 28, top: 384, borderTop: '1px solid #b9a796' }} />
        <span style={{ position: 'absolute', left: 30, top: 398, fontFamily: sans, fontSize: 10 }}>A headline can be the visual.</span>
        <span style={{ position: 'absolute', left: 30, top: 446, maxWidth: 210, ...caps, fontSize: 7.5, color: '#7e6a5b' }}>Hierarchy / contrast / restraint</span>
      </div>
    ),
    pins: [
      { tech: 'scale-contrast', box: { x: 5, y: 8, w: 90, h: 68 }, visible: 'Three words fill most of the page; the caption is tiny by comparison.', communicates: 'The words are the image. Nothing else is needed to make an impression.', transfer: 'On a landing or empty state, let one short line at a very large size do the visual work.', against: 'It only works with very few words; a long headline at this size becomes a wall.' },
      { tech: 'loud-accent', box: { x: 5, y: 36, w: 44, h: 17 }, visible: '“but” is the only italic word and the only one in a warmer colour.', communicates: 'The turn in the sentence is the point; the accent marks it.', transfer: 'Accent the one word that carries the meaning, not the whole headline.', against: 'Accenting several words dilutes it; colour alone also fails for some readers.' },
      { tech: 'size-hierarchy', box: { x: 5, y: 76, w: 90, h: 14 }, visible: 'Exactly two sizes: the huge headline and small, separate supporting text.', communicates: 'There is no doubt what to read first and what is detail.', transfer: 'Use few type sizes with big jumps between them, instead of many sizes close together.', against: 'Two levels may not be enough for a dense page; add a middle level only where content needs it.' },
    ],
  },
];

export const studiesUsing = (tech: string) => STUDIES.filter((s) => s.pins.some((p) => p.tech === tech));
