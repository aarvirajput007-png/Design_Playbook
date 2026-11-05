# Craft checks: measurable on a screenshot or the DOM

Each threshold comes from `data/craft/library.json`. "Measured" gives the range seen in the reference products (owner refs B/TT/TM weigh most). Check at 1440×900, DPR 1. L\* = CIELAB lightness, computed from hex.

| # | Check | Pass threshold | How to measure | Measured basis |
|---|---|---|---|---|
| C1 | Surface levels | ≥ 3 distinct flat surface tones visible (shell, sheet, tray), each step ΔL\* ≥ 2.0 | DOM: collect computed `background-color` of elements >40,000 px² and cluster within ΔL\* 1. Screenshot: median of 20×20 patches | tray 2.1–2.7, shell 3.2–6.2 (B, TT, VK, MO, MB) |
| C2 | Tray step is visible | tray vs white ΔL\* between 2.0 and 4.5 (≤1.9 = invisible, >4.5 = heavy) | sample the tray/table-header patch | B 2.4, TT 2.7, VK 2.1. v1.1 `--sunken` = 1.8 fails |
| C3 | Shell step | shell vs sheet ΔL\* between 3.0 and 6.5 | sample the page bg outside the sheet | TT 4.5, MO 3.2, MB 6.2 |
| C4 | No blurred shadow at rest | 0 elements with box-shadow blur > 4px except menus, toasts, drawers, bulk bars, modals | DOM: parse computed `box-shadow` | B none, TT none, MO none, VR ≤ 3px blur |
| C5 | Floating shadow alpha | popover/bar shadow alpha ≤ 0.20 and blur 12–32 | DOM | MB bulk bar ≈ .12 / 20px |
| C6 | Row dividers are quiet | divider ΔL\* vs row bg between 2.5 and 6 | sample the 1px divider line | B 4.9 (#F1F1F1), TT 3.5, MB 3.5. v1.1 `--line` 7.8 fails on rows |
| C7 | Largest text | ≥ 28px CSS (page title or KPI number) | DOM: max computed `font-size` of visible text | TT 32, MO/MB 28, VK 32–34; B 23 (KPI) is the lone low value |
| C8 | Type contrast ratio | largest ÷ body ≥ 2.1 | DOM | 2.3–2.5 |
| C9 | Distinct font sizes | 5–7 sizes on a screen | DOM: set of computed font-sizes | B 6 (12, 12.5, 13, 16.5, 23 + sidebar 13), TT 6 |
| C10 | Body/cell size | 13–14px; nothing readable < 11px | DOM | all refs 13–14; TM 8px labels are a defect we don't copy |
| C11 | Mono share | mono glyphs ≤ 35% of visible text characters, and 0 mono in headers, names, labels, buttons | DOM: count `textContent` length by computed font-family | refs 0% mono (proportional tabular figures); 35% leaves room for numeric columns |
| C12 | Meaning colours | ≤ 4 saturated hues (chroma > 25) besides the primary, and each one sits on a status/delta/meaning element | screenshot: k-means on pixels with chroma > 25; DOM: elements with saturated colour | B 2 (green, red/orange), TT 3, MO 2 |
| C13 | Brand colour budget | primary-blue pixels ≤ 3% of the viewport | screenshot: count pixels within ΔE 10 of #0984E3 / #EAF4FD tint excluded | owner refs: 0% brand on chrome; Mercury ≈ 1–2% |
| C14 | Single-line row height | 38–48px | DOM: `tr` heights in tbody | TT 38, MB 42, VR 40, MO 46, B 48 (two-line) |
| C15 | Two-line row height | 48–56px | DOM | B 48 (13+12 text) |
| C16 | Header row | 30–36px, its text 12–13px, colour L\* 40–60 | DOM | B 30, TT 35 |
| C17 | Card/tray radius | 8–16px; buttons/inputs 6–8; status pills full or 4–6, one choice per screen | DOM: computed `border-radius` | B 10, TT 10/8, MB 16, VR 6 bars |
| C18 | Card gap & padding | gap 12–16; KPI card padding 14–20 | DOM | B 15/15, TT 12 tray gap, VR 16 |
| C19 | Pill geometry | height 18–22, text 11–12px, fill L\* ≥ 93, text L\* ≤ 55 same hue | DOM + sample | B 18, TT 19, MO 20, DD 20 |
| C20 | Status never colour-only | 100% of pills/deltas have text, plus ▲/▼ or sign for deltas | DOM | B ▲ + signed % |
| C21 | Controls in a row | one height per row (v1.1 law 3); toolbar 32–40 | DOM audit §10 | B 28, TT 26, MB 30–32, VK 40 |
| C22 | In-row visual | ≥ 1 in-row visual (bar/progress/timeline) in a data table, ≤ 1 kind per table, height 3–6 (progress) or ≤ 70% of the row (value bar) | DOM | TT progress h 3, B timeline 1–2px, VR bar 32/40 = 80% (we cap at 70) |
| C23 | Left edges | all section starts share ≤ 2 distinct x positions inside the sheet | screenshot/DOM: left of titles, toolbars, tables | B one grid (270), TT one grid (268/278 inset) |
| C24 | Primary count | exactly 1 filled primary per region | DOM | B 1, TT 1 |

A screen that fails any of C1–C8, C11–C14 or C20 is not shown to the owner.
