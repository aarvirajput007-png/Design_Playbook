# Design Playbook → Figma

Inserts any Playbook component into Figma as real auto-layout frames, not a flat SVG.

## Install (once)

1. Open the **Figma desktop app** (development plugins don't run in the browser).
2. Menu → **Plugins → Development → Import plugin from manifest…**
3. Choose `figma-plugin/manifest.json` in this project.

## Use

1. In the Playbook, hover a component and click **Copy for Figma** (or use the button in the full preview).
2. In Figma, run **Plugins → Development → Design Playbook**. After the first time, **⌘⌥P** re-runs it.
3. The component appears at the centre of your view, selected.

You usually don't need this plugin: **Copy for Figma** writes Figma's own clipboard format, so ⌘V on the canvas pastes auto-layout frames directly. The plugin is the fallback if a paste ever comes in flat. If a flat paste is selected when you run it, it's swapped for the auto-layout version in the same spot.

The plugin picks up your last copy from the running Playbook app. If the app isn't running, the plugin window accepts a paste (⌘V) instead.

## What you get

- Flex and grid containers → auto-layout frames with the same direction, gap, padding, alignment and wrap.
- Children sized **Fill / Hug / Fixed** to match how they behave on the page; grid cells keep their track size.
- Margins become item spacing (negative spacing for overlapping avatars) or a transparent "Spacing" frame.
- Fills, linear and radial gradients, borders, per-corner radius, drop and inner shadows, background blur.
- Text layers with font, weight, line height, letter spacing, case and mixed styles in one layer.
- Icons as editable vectors.
- Layers named from the component's parts (`Button`, `Track`, `Field`…).

## Fonts

Web components use **Inter**, iOS **SF Pro** and Android **Roboto**. If a font isn't installed, the plugin falls back to Inter at the same weight.
