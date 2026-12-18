# Design — Alinho Ortodontia (demo)

Mode: Persuade. Direction: **Odontograma** — the page speaks the orthodontist's chart: both arches seen from above with FDI numbers (11–48), brackets and a red archwire. Seed: seed:792875cd81051894.

## Palette (oklch)
- Ink `0.26 0.075 262` — hero, header, closing band, footer. Ink-2 `0.31 0.08 262` for tooth fills and the hero's soft light.
- Paper `0.977 0.006 245`; Paper-2 `0.945 0.014 248` for the FAQ band and tab track; Rule `0.87 0.022 252`.
- Text `0.24 0.05 262`; Text-2 `0.43 0.045 260`. On ink: `0.97` / `0.80`.
- Red `0.54 0.2 27` = action (buttons, chosen slot, wire on paper). Red-ink `0.70 0.18 27` = the archwire and marks on ink. Red never decorates; it marks what moves or what to press.

## Type
- Display: Archivo Variable at `font-stretch` 108–125%, weights 700–780, tracking −0.02 to −0.035em. H1 up to 5.25rem.
- Body: Hanken Grotesk Variable, 1.0625rem / 1.6. Tabular numerals for dates, times, tooth numbers, months.

## Signature
- `Arch.tsx`: 32 teeth placed by arc length on two half-ellipses; crooked offsets ease to aligned (cubic out, 2.6s, once on load). The wire is a Catmull-Rom path through the brackets, so it is wavy when teeth are crooked and smooth when aligned. A range slider (bracket-shaped thumb) scrubs months 0–18. Reduced motion: starts aligned. The closing band repeats the aligned arch without controls.
- Chart-form rules: 2px text-colour rule opens each list/table (comparison, FAQ, facts, dl), 1px rules between rows.
- Steps hang on a red wire with bracket markers (horizontal desktop, vertical mobile).

## Components
- Booking form (working action in the hero): treatment chips, next 6 days (no Sunday; Saturday mornings only), slots with demo occupancy (dashed, struck in red), optional name, submit opens WhatsApp with a pre-filled message. Validation messages name what is missing.
- Buttons: pill, 3rem min height. Primary red, line (rule border on paper), ghost (on ink).
- Radii: 14px cards/photos, 8px fields/slots, pill buttons and chips.
- Comparison: subgrid table ≥900px; tabs + definition list below. Appliance icons are authored SVG in the same stroke as the chart.
- Mobile: sticky red bar "Agendar avaliação" appears after the hero and hides while the form is on screen.

## Don'ts
No decorative grid backgrounds, no eyebrow labels, no invented testimonials, prices or before/after results. Photos are StockSnap CC0 and credited in the footer.
