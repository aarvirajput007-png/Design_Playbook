# Craft recipes: Adunbox Reporting

These recipes come from `data/craft/library.json` (measured 06 Nov 2026). Each one is set on the Adunbox brand: primary `#0984E3`, red `#F40202`, green `#1DB235`, ink `#0F1B2D`, Inter, and JetBrains Mono only where columns must line up.
Source tags: **B** Brightly (owner), **TT** Taskory tasks (owner), **TM** Taskory members (owner), **VK/VR** Vercel KPI / ranked, **MO/MB** Mercury overview / bulk edit, **DD** Datadog, **AM** Amplitude, **LA/LI** Linear agent / insights.
**EXT** marks a value that breaks Adunbox UI v1.1. A screen that uses it must declare it in an `/* EXTENSION */` block with `x-` classes, and the owner has to approve it.

---

## 1. Surface system (≥3 levels, depth from tone and not from shadow)

What we measured: every premium screen uses 3–4 flat tone levels. Tray vs white has ΔL\* 2.1–2.7 (B #F8F8F8, TT #F8F7F5, VK #F9F9F9). Shell vs white has ΔL\* 3.2–6.2 (TT #F3F2F0, MO #F4F6FA, MB #EEECF4). The owner refs are neutral (B) or warm (TT). None of them uses a blue-slate page.

| Level | Token | Value | ΔL\* vs white | From |
|---|---|---|---|---|
| shell (page behind the sheet, sidebar) | `--x-shell` | `#F3F4F6` | 4.4 | TT shell 4.5, MO 3.2 |
| sheet (main content panel) | `--surface` | `#FFFFFF` | 0 | all |
| tray (inset group, KPI card, table header) | `--x-tray` | `#F7F8F9` | 2.6 | B 2.4, TT 2.7, VK 2.1 |
| card inside a tray / table | `--surface` | `#FFFFFF` | 0 | TT white table in tray |
| hover row | `--x-tray` | `#F7F8F9` | 2.6 | B, VR bars |
| selected row | `--primary-50` | `#EAF4FD` + 2px inset left `#0984E3` | 4.3 | MB saved-view chip #EEF0FD (tint of brand) |

- **EXT:** v1.1 has `--bg #F5F7FA` (ΔL\* 2.8, which reads as tray, not shell) and `--sunken #F8FAFC` (ΔL\* 1.8, too faint to show as a level). Both are blue-slate, while the owner refs are neutral or warm. Use the near-neutral `#F3F4F6` / `#F7F8F9` above (a hint cooler than TT so it sits with the navy ink). If extensions are refused, map shell→`--bg` and tray→`--sunken`, and accept a weak tray step.
- Layout recipe (TT): the shell holds a white sheet (radius 12, 1px `--line`, 12px inset from the shell edge). Inside the sheet, each table group sits in a tray (radius 12, padding 10px sides, 44px header row for the group title + actions). Inside the tray sits a white table (radius 8, 1px hairline).

## 2. Elevation

| Recipe | CSS | From |
|---|---|---|
| resting card / KPI / table | `box-shadow:none; border:1px solid rgba(15,27,45,.06)` + tone step | B (bottom profile: no falloff), TT, MO card #F6F6F6, LA seam |
| raised sheet (white sheet on shell) | `0 1px 3px rgba(15,27,45,.04), 0 0 0 1px rgba(15,27,45,.05)` | VR panel (1px #DEDEDE + ~6px falloff), MB sheet (1px + ~9px falloff ≈ 0 2px 10px .06) |
| bezel card (member/insight cards) | `0 0 0 1px rgba(15,27,45,.06), 0 0 0 4px rgba(15,27,45,.02)` | TM cards: 1px line + 3–4px faint ring, zero blur. **EXT** (new shadow) |
| floating bar / popover | `0 6px 20px -4px rgba(15,27,45,.14), 0 0 0 1px rgba(15,27,45,.06)` | MB bulk bar (24 img px ≈ 14px falloff, edge #D4D6DC). v1.1 `--shadow-pop` (0 12px 32px -8px .20) is close, so keep `--shadow-pop` |

Rule: a screen at rest has **zero blurred shadows**. Blur appears only on floating things: menus, bulk bar, toast, drawer.

## 3. Type scale (Inter; mono only in numeric columns)

| Role | Size / line / weight | Colour | From |
|---|---|---|---|
| page title | **28 / 36 / 500**, -0.02em | `--ink` | TT 32/regular, MO+MB 28/regular, VK 32/600. Owner refs make the title big and light. **EXT** (v1.1 `.t-page` is 20/600) |
| KPI number | **28 / 32 / 600**, tabular, -0.01em | `--ink` | B 23/700, MO 31/500, VK 34/600. **EXT** (v1.1 stat-value is 14 mono) |
| section title | 16 / 24 / 600 | `--ink` | B 16.5/600, TT 17/500 = v1.1 `.t-title` ✓ |
| card / group title | 14 / 20 / 600 | `--ink` | TT group 14/500 = `.t-strong` ✓ |
| body / cell primary | 13 / 20 / 500 for names, 400 for the rest | `--ink` | B 13/500 name, TT 13/400 ✓ |
| cell secondary (email, sub-line) | 12 / 16 / 400 | `--muted` | B email 12 #676767 ✓ |
| table header | 12 / 16 / 500, sentence case | `--muted` | B 12.5/500, MB 12, MO 12 ✓ |
| meta / delta / axis | 12 / 16 | `--muted` / meaning colour | B delta 12, VK axis 12 ✓ |
| KPI label | 13 / 20 / 500 | `--ink-2` | B 13 #6A6A6A, VK 14/500 ✓ |

- Mono: only right-aligned numeric columns (spend, CPA, ROAS, %), money in KPI cents, and IDs. Names, dates in prose, labels and headers stay Inter. MO/MB money uses a proportional font with superscript cents, so mono is a choice made for alignment and not a premium trait.
- Biggest-to-body ratio must be ≥2.1 (28/13). Measured 2.3–2.5.

## 4. Table recipe

| Part | Spec | From |
|---|---|---|
| container | white, 1px `rgba(15,27,45,.06)`, radius 12 (tray) / 8 (inside tray), no shadow | B 8–10, TT 8 |
| header row | **36px**, fill `--x-tray`, 12/500 `--muted`, bottom hairline | B 30 + #F3F3F3 fill, TT 35 (white), MO/MB on white. v1.1 36 ✓ |
| body row, single line | **44px** (v1.1 48 also OK) | TT 38, MB 42, MO 46, VR 40 → median 42 |
| body row, two-line identity | **52px** | B 48 at 13+12 two-line; +4 for our 20px lines |
| divider | 1px `rgba(15,27,45,.05)` (≈ #F1F2F4 on white) | B #F1–F4, TT #F5, MB #F5–F8. **EXT**: v1.1 `--line #E4E9F0` (ΔL\* 7.8) is ~2× too strong for row dividers. Keep `--line` for container borders |
| cell padding x | 16 (first cell 16 from the container edge) | B 11, TT 11, VR 16 → v1.1 16 ✓ |
| hover | `--x-tray` | B, VR |
| selected | `--primary-50` fill + `inset 2px 0 0 var(--primary)` on the first cell | MB tint chip; the brand tint is ours |
| numeric cell | right-aligned, JetBrains Mono 13/500 `--ink`, `font-variant-numeric:tabular-nums`, zero values `--faint` | VR values 14/600 right-aligned; v1.1 `.num` ✓ |
| name cell + avatar | avatar 28 (radius full, initials 11/600 on a hue-tinted fill), gap 12, name 13/500 `--ink` over sub-line 12 `--muted` (ad account / ID in mono 12) | B avatar 32 + name/email, MB avatar 24 |
| total row | top 1px `--line`, 13/600, fill `--x-tray` | standard; our 29-row Total must not paginate (B note) |

## 5. Pill recipes (status = colour + text, optional dot)

From B (h 18, radius full, 6px dot, pad 8), TT (h 19, radius full, tinted 1px border), VK (KPI badge h 28 r 6), MO (h 20 r 4). Fill is a tint of the hue at L\* 94–97 and the text is the same hue at L\* 35–50.

| Pill | Fill | Text | Dot | v1.1 match |
|---|---|---|---|---|
| Active / Scaling | `--success-50 #E9F8EC` | `--success-ink #14812A` | `--success` | ✓ chip-success |
| Learning / Pending | `--primary-50 #EAF4FD` | `--primary-ink #05609F` | `--primary` | ✓ chip-primary |
| Limited / Fatigue | `--warning-50 #FFF6E5` | `--warning-ink #9A5B00` | `#E59A1A` | ✓ chip-warning |
| Paused by rule / Over CPA | `--danger-50 #FEF0F0` | `--danger-ink #B30202` | `--danger` | ✓ chip-danger |
| Paused (neutral) | `--x-tray` + 1px `--line` | `--muted` | `--faint` | ✓ chip |

Shape: **h 22, radius full, padding 0 8, gap 6, 12/500, dot 6**. **EXT:** v1.1 `.chip` is radius 6. Both owner refs use full radius for status, so status pills take `.x-pill{border-radius:999px}` and metadata chips stay radius 6. Use at most 4 status hues per table (B uses 2, TT uses 3).
KPI delta badge (VK): h 22, radius 6, `+12%` 12/600 mono on `--success-50`, and always ▲/▼ + sign (B pattern, which also works for colour-blind users).

## 6. Button recipes

| Button | Spec | From |
|---|---|---|
| primary | v1.1 `.btn-primary` `#0984E3`, h 36, r 8, 13/500 white | owner refs use graphite (#2E2E36 / #343433) h 26–28 r 6. **Owner-taste option (EXT):** `.x-btn-ink{background:var(--ink);color:#fff}` for the one page-header action, with brand blue kept for links/selection. Mercury, Linear and Amplitude keep brand primaries, so either is backed by evidence |
| secondary | `.btn-secondary`: white, 1px `--line-2`, h 36, r 8 | B #EBEBEB border, TT #E4E4E2, MB #E8E8E8 ✓ |
| toolbar controls | all 36 (v1.1). Measured 26–32 at owner scale, 40 at Vercel, so 36 is in range ✓ | |
| pill action (View all) | `.btn-secondary.btn-sm` + `border-radius:999px` **EXT** | VR View All h 30 radius full |

## 7. In-row visual recipe

Pick **one** per table:
- **Pacing bar** (budget spent vs day elapsed), from TT progress: track `--line` h 4, radius full, width 56, fill `--success` / `#E59A1A` / `--danger` by status, % label 12 mono `--muted` left of the bar with gap 8. TT measured h 3, w 47, track #EFF3F2.
- **Share-of-total bar** behind the value, from VR: a full-cell bar `--x-tray` (or `--primary-50` for the selected metric), h 28 inside a 44 row, radius 6, width = value / column max, number right-aligned on top in mono. VR measured h 32 in a 40 row, #F5F5F5, r 6.
- **Mini timeline** (launch → now → end), from B: 1px `--line-2` line, 5px dot ends `--muted`, middle label 12 `--muted`. Late/over values turn the text (not the row) `--danger-ink` / `--warning-ink`, as in B.

## 8. Co-pilot card recipe

From LA (pane on the same surface, hairline seam, one type step smaller, outcome card + quiet provenance), DD (bold claim → "Key findings" with bold lead-ins → entity chips that exist on the canvas), AM (anchor chip above the question, step list on a tray, 2px working accent, brand-blue round send) and MB (floating bar elevation).

- Placement: docked right pane, 360–400 wide, `--surface`, separated from the report by 1px `--line` only. No shadow and no floating widget (LA seam: hairline, ΔL\* step only).
- Type: one step below the canvas. Body 13/20 `--ink-2`, claims 13/600 `--ink`, meta 12 `--muted` (LA pane 13 vs doc 15).
- User message: right-aligned, fill `--primary-50`, text `--primary-ink`, radius 12, padding 8 12 (AM bubble #D5E8FF/#092252, DD #F0F1FB).
- Anchor chip above the question: `.chip` with icon, naming the object analysed, e.g. "Campaign · easyfindly.com-camp" (AM).
- Working state: a step list on `--x-tray` (radius 8, padding 12 16, rows 28px, ✓ in `--success`, "…" for the live step) with a 2px `--primary` bar at the top edge of the answer card. It collapses into "Worked for 40s ▸" (12 `--muted`) once the answer lands (AM, LA).
- Answer card: white, 1px `--line`, radius 12, padding 16. One bold claim sentence, then 2–4 findings each starting with a bold label, with entity chips (`.chip` mono 12) that match row names in the table (DD).
- Proposed change: an inside block on `--x-tray`, radius 8, label/value rows 32px with hairline dividers (Mercury approve: label left `--muted`, value right `--ink` mono). Then one `.btn-primary` stating the outcome ("Pause 3 ad sets") + `.btn-secondary` "Review", and a 12px note on what cannot be undone.
- Composer: white, 1px `--line-2`, radius 12, min-h 72, focus `--ring`, round 32 send in `--primary` (AM send #0053F1 round 36). **EXT** round send (radius full on a button).
