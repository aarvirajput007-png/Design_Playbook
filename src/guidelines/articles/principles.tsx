import { Check, ChevronRight, Lock } from 'lucide-react';
import type { Article } from '../model';
import { Badge, Btn, Canvas, Card, Field, IconTile, K, Pin, Row, Stack, T, Toast } from '../kit';
import { caution, dd, ex, list, note, p, specs, tip } from './foundations';

const law = (name: string, origin: string) => note(origin, name);

/* ------------------------------------------------------------------ */
/* Choice & complexity                                                 */
/* ------------------------------------------------------------------ */

const Plan = ({ name, price, rec, on }: { name: string; price: string; rec?: boolean; on?: boolean }) => (
  <div style={{ flex: 1, borderRadius: 10, padding: 12, background: '#fff', boxShadow: on ? `0 0 0 2px ${K.ink}` : '0 0 0 1px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: 4 }}>
    <Stack row justify="space-between" align="center">
      <T w={600}>{name}</T>
      {rec && <Badge tone="info">Popular</Badge>}
    </Stack>
    <T s={18} w={650}>{price}</T>
    <T s={11.5} c={K.sub} style={{ whiteSpace: 'nowrap' }}>
      / seat / mo
    </T>
  </div>
);

const choice: Article = {
  id: 'choice-and-complexity',
  group: 'Principles',
  title: 'Choice and complexity',
  tint: '#fff0e0',
  lede: 'Hick’s, Miller’s and Tesler’s laws are the most quoted and most misapplied ideas in UX. Used well, they tell you where complexity should live, not just how to hide it.',
  hero: (
    <Stack row gap={8} w={290}>
      <Plan name="Starter" price="$8" />
      <Plan name="Team" price="$16" rec on />
      <Plan name="Scale" price="$32" />
    </Stack>
  ),
  related: ['dropdown', 'bottom sheet'],
  sections: [
    {
      id: 'hick',
      title: 'Hick’s law',
      blocks: [
        law('Hick’s law', 'Decision time grows with the logarithm of the number of equally likely choices (Hick, 1952; Hyman, 1953).'),
        p('The important words are **equally likely** and **unfamiliar**. Hick’s law describes choosing between options people must evaluate. It does **not** say long lists are slow: people don’t evaluate a list of 200 countries, they search it. Cutting options people need just moves the cost into extra navigation.'),
        list(
          'Reduce **evaluation**, not options: recommend a default, group options, and put the most likely choice first.',
          'Split rare, complex decisions out of frequent flows (progressive disclosure: “Advanced settings”).',
          'For familiar, searchable sets (countries, fonts, timezones), more options with type-to-filter beats fewer options with no search.',
        ),
        dd(
          <Stack row gap={8} w={300}>
            <Plan name="Starter" price="$8" />
            <Plan name="Team" price="$16" rec on />
            <Plan name="Scale" price="$32" />
          </Stack>,
          'present a small set of genuinely different plans and pre-select the one most teams choose.',
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, width: 300 }}>
            {['Free', 'Lite', 'Starter', 'Basic', 'Plus', 'Team', 'Pro', 'Pro+', 'Growth', 'Business', 'Scale', 'Ent.'].map((n) => (
              <div key={n} style={{ borderRadius: 8, padding: '8px 4px', background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.1)', textAlign: 'center' }}>
                <T s={11.5}>{n}</T>
              </div>
            ))}
          </div>,
          'offer twelve near-identical tiers with no default. People stall, or pick the cheapest to be safe.',
        ),
      ],
    },
    {
      id: 'miller',
      title: 'Miller’s law and cognitive load',
      blocks: [
        law('Miller’s law', 'Working memory holds a limited number of chunks: “seven, plus or minus two” (Miller, 1956), revised by Cowan (2001) to about four.'),
        caution('Miller’s law is **not** a cap on navigation items or menu length. Items on screen don’t have to be held in memory; they can be re-read. Use it for things people must **remember** between steps.', 'Common misuse'),
        list(
          'Chunk things people must hold in mind: card numbers (4-4-4-4), phone numbers, IBANs, recovery codes.',
          'Don’t make people carry information between screens. Show the order summary on the payment step; repeat the email on the verification step.',
          'Recognition over recall: show recent items and suggestions instead of an empty search box.',
        ),
        dd(
          <Stack gap={10} w={240}>
            <T s={12.5} c={K.sub}>We sent a code to</T>
            <Stack row justify="space-between" align="center">
              <T w={600}>maya@fieldnote.app</T>
              <T s={12.5} c={K.blue}>Change</T>
            </Stack>
            <Field label="Verification code" value="482 913" mono />
          </Stack>,
          'repeat what people need to know on the step where they need it.',
          <Stack gap={10} w={240}>
            <T s={12.5} c={K.sub}>Enter the code we sent you.</T>
            <Field label="Code" value="482913" mono />
            <T s={12} c={K.faint}>Didn’t get it? Check the address you entered earlier.</T>
          </Stack>,
          'make people remember which address or number they used three screens ago.',
        ),
      ],
    },
    {
      id: 'tesler',
      title: 'Tesler’s law (conservation of complexity)',
      blocks: [
        law('Tesler’s law', 'Every application has an inherent amount of complexity that cannot be removed, only moved, between the user and the system (Larry Tesler, Xerox PARC / Apple).'),
        p('The design question is **who absorbs the complexity**. Good products push it into the system: infer the timezone, detect the card type, default the currency from the shipping country. Bad simplification hides complexity people still need, so experts lose control and novices still hit the problem later.'),
        list(
          'Infer before you ask: location, currency, language, card brand, company from email domain.',
          'Provide smart defaults that are correct for most people, with a visible way to change them.',
          'Keep an **escape hatch** for experts: a raw editor, keyboard shortcuts, an advanced section.',
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Perception & grouping                                               */
/* ------------------------------------------------------------------ */

const perception: Article = {
  id: 'perception',
  group: 'Principles',
  title: 'Perception and grouping',
  tint: '#e8f5e1',
  lede: 'Before anyone reads a word, their visual system has already grouped your screen. Gestalt principles decide what looks related, what looks clickable and what stands out.',
  hero: (
    <Card w={240} pad={14} style={{ gap: 0 }}>
      <Stack gap={4}>
        <T s={12} w={500}>Card number</T>
        <Field value="4242 4242 4242 4242" />
      </Stack>
      <div style={{ height: 14 }} />
      <Stack row gap={10}>
        <Field label="Expiry" value="08 / 28" />
        <Field label="CVC" value="•••" />
      </Stack>
    </Card>
  ),
  sections: [
    {
      id: 'proximity',
      title: 'Proximity',
      blocks: [
        law('Law of proximity', 'Objects close to each other are perceived as a group (Wertheimer, 1923).'),
        p('Proximity is the strongest grouping cue you have, stronger than colour or boxes. Use spacing **ratios**, not absolutes: the gap inside a group should be clearly smaller than the gap between groups (roughly 1:2 or more). See [Layout → Spacing](#/guidelines/layout).'),
        dd(
          <Card w={240} pad={14} style={{ gap: 0 }}>
            <T s={12} w={500}>Email</T>
            <div style={{ height: 6 }} />
            <Field value="maya@fieldnote.app" />
            <div style={{ height: 18 }} />
            <T s={12} w={500}>Password</T>
            <div style={{ height: 6 }} />
            <Field value="hunter2025" type="password" />
          </Card>,
          'keep each label tight to its own field, with more space before the next label.',
          <Card w={240} pad={14} style={{ gap: 0 }}>
            <T s={12} w={500}>Email</T>
            <div style={{ height: 14 }} />
            <Field value="maya@fieldnote.app" />
            <div style={{ height: 14 }} />
            <T s={12} w={500}>Password</T>
            <div style={{ height: 14 }} />
            <Field value="hunter2025" type="password" />
          </Card>,
          'space labels evenly between fields. “Password” is as close to the email field as to its own.',
        ),
      ],
    },
    {
      id: 'similarity',
      title: 'Similarity',
      blocks: [
        law('Law of similarity', 'Elements that look alike are perceived as related and as having the same function.'),
        p('If two things look the same, people assume they **behave** the same. That makes visual consistency a functional requirement: if blue underlined text is a link in one place, it must be a link everywhere, and nothing else may look like it.'),
        dd(
          <Card w={250} pad={14}>
            <T s={13} style={{ lineHeight: 1.6 }}>
              By continuing you agree to our <span style={{ color: K.blue, textDecoration: 'underline' }}>Terms</span>. Payouts arrive in <strong>2 business days</strong>.
            </T>
          </Card>,
          'reserve link styling for links; emphasise with weight.',
          <Card w={250} pad={14}>
            <T s={13} style={{ lineHeight: 1.6 }}>
              By continuing you agree to our <span style={{ color: K.blue, textDecoration: 'underline' }}>Terms</span>. Payouts arrive in <span style={{ color: K.blue }}>2 business days</span>.
            </T>
          </Card>,
          'colour non-clickable emphasis like a link. People will click it, and stop trusting your links.',
        ),
      ],
    },
    {
      id: 'common-region',
      title: 'Common region',
      blocks: [
        law('Law of common region', 'Elements inside a shared boundary are perceived as a group (Palmer, 1992).'),
        p('Boundaries (cards, panels, backgrounds) group strongly, but they cost visual weight. Use whitespace first and add a container only when proximity isn’t enough, for example when groups are independent units with their own actions. A page of boxes inside boxes has no hierarchy left.'),
      ],
    },
    {
      id: 'von-restorff',
      title: 'Von Restorff (isolation) effect',
      blocks: [
        law('Von Restorff effect', 'When several similar objects are present, the one that differs is most likely to be remembered (von Restorff, 1933).'),
        p('Emphasis only works through contrast with what’s around it, so it’s a budget. One emphasised element per view works; three compete; ten become the new baseline. This is also why permanently visible promo banners stop being seen (banner blindness).'),
        dd(
          <Card w={250} pad={12} style={{ gap: 0 }}>
            <Row title="Profile" chevron />
            <Row title="Security" meta="2-step verification is off" trail={<Badge tone="warning">Action needed</Badge>} />
            <Row title="Notifications" chevron last />
          </Card>,
          'emphasise the one row that needs attention.',
          <Card w={250} pad={12} style={{ gap: 0 }}>
            <Row title="Profile" trail={<Badge tone="info">New</Badge>} />
            <Row title="Security" trail={<Badge tone="warning">Action needed</Badge>} />
            <Row title="Notifications" trail={<Badge tone="success">Updated</Badge>} last />
          </Card>,
          'badge everything. The row that matters looks like the rest.',
        ),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Speed & motor                                                       */
/* ------------------------------------------------------------------ */

const speed: Article = {
  id: 'speed-and-effort',
  group: 'Principles',
  title: 'Speed and effort',
  tint: '#e6ecff',
  lede: 'How fast something feels depends on target size, distance and response time. Fitts’s law and the Doherty threshold turn “make it feel snappy” into measurable decisions.',
  hero: (
    <Card w={260} pad={12} style={{ gap: 0 }}>
      {['Olivia Rhye', 'Phoenix Baker', 'Lana Steiner'].map((n, i) => (
        <div key={n} style={{ borderRadius: 8, background: i === 1 ? '#f1f1f1' : undefined }}>
          <Row title={n} meta="Order #10" chevron last />
        </div>
      ))}
    </Card>
  ),
  sections: [
    {
      id: 'fitts',
      title: 'Fitts’s law',
      blocks: [
        law('Fitts’s law', 'The time to acquire a target is a function of the distance to it and its size (Fitts, 1954).'),
        list(
          '**Make the whole thing clickable.** The entire row, card or label, not just a chevron or the text. It is the cheapest Fitts improvement in most products.',
          'Put frequent actions where the pointer or thumb already is: next to the content they act on, and in the bottom third of mobile screens.',
          'Screen edges and corners are effectively infinite targets for a mouse; that is why the macOS menu bar works.',
          '**Fitts cuts both ways.** Destructive actions should be smaller and further away from frequent ones, so they’re hard to hit by accident.',
        ),
        dd(
          <Card w={260} pad={8} style={{ gap: 0 }}>
            {['Notifications', 'Privacy', 'Billing'].map((t, i) => (
              <div key={t} style={{ borderRadius: 8, background: i === 0 ? '#f1f1f1' : undefined }}>
                <Row title={t} meta="Manage preferences" chevron last />
              </div>
            ))}
          </Card>,
          'make the full row the target, with a hover state that shows its extent.',
          <Card w={260} pad={8} style={{ gap: 0 }}>
            {['Notifications', 'Privacy', 'Billing'].map((t, i) => (
              <Row key={t} title={t} meta="Manage preferences" trail={<T s={12} c={K.blue} style={{ textDecoration: 'underline' }}>Edit</T>} last={i === 2} />
            ))}
          </Card>,
          'shrink the target to a small “Edit” link at the far edge of a wide row.',
        ),
        dd(
          <Card w={260} pad={14}>
            <T w={600}>Campaign settings</T>
            <Stack row gap={8} justify="flex-end">
              <Btn>Cancel</Btn>
              <Btn kind="primary">Save</Btn>
            </Stack>
            <div style={{ borderTop: `1px solid ${K.line}`, paddingTop: 10, marginTop: 6 }}>
              <T s={12.5} c={K.critical}>Delete campaign…</T>
            </div>
          </Card>,
          'separate the destructive action from the frequent ones.',
          <Card w={260} pad={14}>
            <T w={600}>Campaign settings</T>
            <Stack row gap={6} justify="flex-end">
              <Btn kind="critical">Delete</Btn>
              <Btn>Cancel</Btn>
              <Btn kind="primary">Save</Btn>
            </Stack>
          </Card>,
          'park Delete one button-width from Save, where a hurried click lands on it.',
        ),
      ],
    },
    {
      id: 'doherty',
      title: 'Doherty threshold',
      blocks: [
        law('Doherty threshold', 'Productivity rises sharply when a computer responds in under ~400 ms, because people stay in flow (Doherty & Thadani, IBM, 1982).'),
        list(
          '**Optimistic UI:** reflect the change instantly and reconcile with the server afterwards. Likes, toggles, reordering and archiving should never wait on a request.',
          '**Skeletons** that match the final layout make waits feel shorter than spinners, and prevent layout shift.',
          'Acknowledge every input within 100 ms (pressed state, focus, cursor change), even if the result takes longer.',
        ),
        tip('Measure perceived performance, not just API latency: time to first meaningful paint of the main content and the delay between click and visible change.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Memory & motivation                                                 */
/* ------------------------------------------------------------------ */

const memory: Article = {
  id: 'memory-and-motivation',
  group: 'Principles',
  title: 'Memory and motivation',
  tint: '#fde4ef',
  lede: 'People don’t remember experiences evenly. They remember the start, the peak and the end, and they’re pulled toward finishing what they started. Design those moments on purpose.',
  hero: (
    <Card w={250} pad={16} style={{ alignItems: 'center', textAlign: 'center' }}>
      <span style={{ width: 44, height: 44, borderRadius: 22, background: K.successBg, color: K.success, display: 'grid', placeItems: 'center' }}>
        <Check size={22} strokeWidth={3} />
      </span>
      <T w={600}>Your store is live</T>
      <T s={12.5} c={K.sub}>loomandleaf.store · first visitors usually arrive within an hour</T>
    </Card>
  ),
  sections: [
    {
      id: 'serial-position',
      title: 'Serial position effect',
      blocks: [
        law('Serial position effect', 'Items at the beginning (primacy) and end (recency) of a list are remembered best (Ebbinghaus; Murdock, 1962).'),
        p('Put the most important destinations at the **ends** of navigation: Home first and Profile or Account last in a tab bar. In long option lists, the first few items get disproportionate attention, so order by likelihood, not alphabetically, unless people are searching for a known name.'),
      ],
    },
    {
      id: 'peak-end',
      title: 'Peak–end rule',
      blocks: [
        law('Peak–end rule', 'People judge an experience largely by its most intense moment and its end, not by the average (Kahneman et al., 1993).'),
        list(
          'Invest in **endings**: the success screen after checkout, publishing or setup should confirm, celebrate briefly and point to the next useful thing.',
          'The worst moment defines the memory: a lost form or a cryptic failure outweighs ten smooth steps. Recover gracefully: keep input, explain, offer a way forward.',
        ),
        dd(
          <Card w={250} pad={16} style={{ alignItems: 'center', textAlign: 'center' }}>
            <span style={{ width: 40, height: 40, borderRadius: 20, background: K.successBg, color: K.success, display: 'grid', placeItems: 'center' }}>
              <Check size={20} strokeWidth={3} />
            </span>
            <T w={600}>Payment sent</T>
            <T s={12.5} c={K.sub}>$1,240.00 to Loom & Leaf · arrives Oct 28</T>
            <Stack row gap={8}>
              <Btn>View receipt</Btn>
              <Btn kind="primary">Done</Btn>
            </Stack>
          </Card>,
          'end with a confirmation that answers “did it work, and what now?”.',
          <Card w={250} pad={16}>
            <Toast>Success</Toast>
            <T s={12.5} c={K.sub}>(returns to an empty form)</T>
          </Card>,
          'end a high-stakes task with a generic toast and a blank form that looks like nothing happened.',
        ),
      ],
    },
    {
      id: 'goal-gradient',
      title: 'Goal-gradient and endowed progress',
      blocks: [
        law('Goal-gradient effect', 'Motivation increases as people get closer to a goal (Hull, 1932; Kivetz et al., 2006). Giving people artificial head-start progress increases completion (Nunes & Drèze, 2006).'),
        list(
          'Show progress in multi-step flows, with step count and a time estimate for the remainder.',
          'Count work already done (account created, data imported) as completed steps.',
          'Don’t fake progress or inflate steps. People notice, and trust drops.',
        ),
      ],
    },
    {
      id: 'zeigarnik',
      title: 'Zeigarnik effect',
      blocks: [
        law('Zeigarnik effect', 'Interrupted or incomplete tasks are remembered better than completed ones (Zeigarnik, 1927; replication is mixed, so treat it as a tendency).'),
        p('Show unfinished work where people will see it: drafts, partly completed setup, an unsent message. Save state automatically so returning is cheap. Use it to help people finish what **they** started, not to invent artificial incompleteness that nags.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Mental models                                                       */
/* ------------------------------------------------------------------ */

const models: Article = {
  id: 'mental-models',
  group: 'Principles',
  title: 'Mental models',
  tint: '#e3f1f4',
  lede: 'People arrive with expectations formed by every other product they use. Meet those expectations, accept their input generously, and know that polish buys patience but hides problems.',
  hero: (
    <Card w={250} pad={14}>
      <Field label="Phone" value="(+91) 98765-43210" />
      <T s={12} c={K.success}>✓ Saved as +91 98765 43210</T>
    </Card>
  ),
  sections: [
    {
      id: 'jakob',
      title: 'Jakob’s law',
      blocks: [
        law('Jakob’s law', 'Users spend most of their time on other sites, so they prefer yours to work the same way as the ones they already know (Jakob Nielsen, 2000).'),
        p('Innovate on **what** your product does, not on how standard controls behave. A logo that links home, a cart top-right, a search field that looks like a search field, swipe-to-delete on iOS lists: every deviation costs people a moment of relearning, and they rarely thank you for it.'),
        caution('Jakob’s law is not “copy competitors”. It applies to interaction conventions, not to your product’s structure or value. Following a convention that’s wrong for your users’ task is still wrong.'),
      ],
    },
    {
      id: 'postel',
      title: 'Postel’s law (robustness principle)',
      blocks: [
        law('Postel’s law', '“Be conservative in what you do, be liberal in what you accept from others” (Jon Postel, TCP specification, 1980).'),
        list(
          'Accept any reasonable format: phone numbers with spaces, dashes or brackets; dates as 24/10, 24 Oct or 2026-10-24; card numbers with or without spaces.',
          'Normalise silently and show the canonical form back, so people learn without being scolded.',
          'Never make people match an invisible format (“no spaces”, “use DD-MM-YYYY”) that the system could handle for them.',
        ),
        dd(
          <Stack gap={8} w={240}>
            <Field label="Card number" value="4242-4242 4242 4242" />
            <T s={12} c={K.success}>✓ Visa ending 4242</T>
          </Stack>,
          'strip spaces and dashes yourself and confirm what you understood.',
          <Stack gap={8} w={240}>
            <Field label="Card number" value="4242-4242 4242 4242" error="Card number must contain digits only." />
          </Stack>,
          'reject input a machine could trivially clean up.',
        ),
      ],
    },
    {
      id: 'aesthetic-usability',
      title: 'Aesthetic–usability effect',
      blocks: [
        law('Aesthetic–usability effect', 'People perceive more attractive interfaces as easier to use (Kurosu & Kashimura, 1995).'),
        p('Visual quality earns tolerance: people forgive small usability problems in products that look cared for, and judge credibility within milliseconds. The flip side matters more for designers: **polish masks problems in research**. Participants say a beautiful prototype is easy to use while visibly struggling. Watch what people do; discount what they say about looks.'),
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* In practice                                                         */
/* ------------------------------------------------------------------ */

const practice: Article = {
  id: 'in-practice',
  group: 'Principles',
  title: 'Principles in practice',
  tint: '#f1efe9',
  lede: 'Real screens use several principles at once. Here is a checkout payment step annotated with what each decision is doing and why.',
  hero: (
    <Stack row gap={8} align="center">
      <IconTile name="CreditCard" size={48} bg="#fff" />
      <ChevronRight size={18} color={K.faint} />
      <IconTile name="BadgeCheck" size={48} bg="#fff" color={K.success} />
    </Stack>
  ),
  sections: [
    {
      id: 'checkout',
      title: 'Checkout: payment step',
      blocks: [
        ex(
          <Canvas pad={22} style={{ maxWidth: 420 }}>
            <Card pad={18} style={{ position: 'relative', gap: 14 }}>
              <div style={{ position: 'relative' }}>
                <Pin n={1} style={{ left: -30, top: 0 }} />
                <Stack row justify="space-between">
                  <T s={12} w={600}>Step 3 of 3 · Payment</T>
                  <T s={12} c={K.sub}>About 1 minute left</T>
                </Stack>
                <div style={{ height: 5, borderRadius: 3, background: '#ebebeb', marginTop: 6 }}>
                  <div style={{ width: '82%', height: 5, borderRadius: 3, background: K.ink }} />
                </div>
              </div>
              <div style={{ position: 'relative' }}>
                <Pin n={2} style={{ left: -30, top: 8 }} />
                <Card pad={12} style={{ background: '#fafafa', gap: 6 }}>
                  <Stack row justify="space-between">
                    <T s={12.5} c={K.sub}>Team plan · 12 seats</T>
                    <T s={12.5}>$192.00</T>
                  </Stack>
                  <Stack row justify="space-between">
                    <T w={600}>Total today</T>
                    <T w={600}>$207.36</T>
                  </Stack>
                </Card>
              </div>
              <div style={{ position: 'relative' }}>
                <Pin n={3} style={{ left: -30, top: 22 }} />
                <Stack gap={10}>
                  <Field label="Card number" value="4242 4242 4242 4242" suffix="VISA" />
                  <Stack row gap={10}>
                    <Field label="Expiry" value="08 / 28" />
                    <Field label="CVC" value="•••" />
                  </Stack>
                </Stack>
              </div>
              <div style={{ position: 'relative' }}>
                <Pin n={4} style={{ left: -30, top: 12 }} />
                <Btn kind="primary" size="lg" full>
                  Pay $207.36
                </Btn>
              </div>
              <div style={{ position: 'relative' }}>
                <Pin n={5} style={{ left: -30, top: 0 }} />
                <Stack row gap={6} justify="center" align="center">
                  <Lock size={12} color={K.sub} />
                  <T s={12} c={K.sub}>Encrypted · cancel any time from Billing</T>
                </Stack>
              </div>
            </Card>
          </Canvas>,
        ),
        specs(
          ['#', 'Principle', 'What it’s doing'],
          ['1', '[Goal-gradient](#/guidelines/memory-and-motivation)', 'The bar is 82% full on the last step and the time estimate makes the finish feel close.'],
          ['2', '[Miller / recognition](#/guidelines/choice-and-complexity)', 'The summary is repeated on the payment step, so nobody has to remember what they chose.'],
          ['3', '[Proximity](#/guidelines/perception) + [Postel](#/guidelines/mental-models)', 'Expiry and CVC sit together as one group; the card field accepts any spacing and detects the brand.'],
          ['4', '[Fitts](#/guidelines/speed-and-effort) + [Von Restorff](#/guidelines/perception)', 'One large, full-width primary at the end of the reading path, labelled with the exact amount.'],
          ['5', '[Aesthetic–usability](#/guidelines/mental-models)', 'Reassurance at the highest-anxiety moment reduces abandonment; the cancellation promise answers the unasked question.'],
        ),
      ],
    },
  ],
};

export const PRINCIPLES = [choice, perception, speed, memory, models, practice];
