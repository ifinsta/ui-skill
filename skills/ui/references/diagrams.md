# Diagrams and charts

A diagram is worth drawing when the reader must understand **relationships**
(what talks to what, what happens in which order, which states lead where)
faster than prose can say it. If it is a list, write a list.

## Choose the form

| Question the reader has | Diagram |
|---|---|
| What are the parts and how do they connect? | Architecture / block diagram |
| What happens, with which decisions? | Flowchart |
| Who calls whom, in what order? | Sequence diagram |
| What states can this thing be in? | State machine |
| What is related to what, with what cardinality? | Entity-relationship |
| What happens when? | Timeline / roadmap |
| How is it nested? | Tree / hierarchy |
| How much, compared to what, over time? | A chart (below) |

## Build it as inline SVG

- **Inline**, so CSS tokens style it and every theme applies (`c-diagram__*`
  classes in `assets/css/components/diagram.css`).
- `viewBox` in px, plus a `width` attribute equal to the viewBox width: the
  drawing renders 1:1 and only shrinks when the container is narrower (down to
  36rem, then the frame scrolls). Do not let text scale up past 14 px or down
  below 10 px.
- `role="img"` + `aria-labelledby="<title id> <desc id>"`, with a `<desc>` that
  tells the same story in sentences. For complex diagrams add a visible caption
  or a text version below.
- Wrap in `figure.c-diagram > .c-diagram__frame` (add `--grid` for a dot grid)
  and a `figcaption.c-diagram__caption` that states the legend.
- The scrolling frame gets `tabindex="0" role="region" aria-label`.

## Layout rules

1. **Grid**: place everything on 8 px (4 px for fine adjustments). Nodes
   commonly 120-152 × 48-56, corner radius 8. Gaps 32-48 between nodes.
2. **Direction**: one dominant flow, left to right (or top to bottom for deep
   hierarchies). Feedback and async paths loop around the outside.
3. **Edges**: orthogonal (horizontal/vertical with right-angle turns), drawn
   *before* nodes so nodes sit on top. Arrowheads via `<marker>` with a class.
   Avoid crossings; if one is unavoidable, cross at right angles.
4. **Groups**: dashed rounded rectangles behind nodes with an uppercase 11 px
   label at top-left. Boundaries: networks, services, trust zones, lanes.
5. **One accent path**: highlight the path the reader cares about (the money
   path, the happy path) with `--accent`; everything else is neutral.
6. **Encode meaning twice**: dashed = async/optional/cached, solid = sync; a
   status colour always comes with a word.
7. **Labels**: real `<text>`, 13 px nodes, 11 px secondary and edge labels,
   `text-anchor="middle"`, `dominant-baseline: middle`. Edge labels use
   `--edge` (a halo in the surface colour so they sit cleanly over lines).
   Mono (`--mono`) for code names, routes, states as named in the API.
8. **Shapes have meaning**: pill = start/end or state, rectangle = step or
   component, diamond = decision, dashed rectangle = external or optional,
   cylinder (rect with ellipse top) = data store.
9. **Number the steps** of sequences (`c-diagram__step`) and match the numbers
   in the description.
10. **Animate sparingly**: `--flow` (moving dashes) on one edge to show
    direction; it stops with reduced motion.

## Node and edge vocabulary

```html
<rect class="c-diagram__node c-diagram__node--accent" x="400" y="72" width="152" height="56" rx="8"/>
<text class="c-diagram__label c-diagram__label--accent" x="476" y="94" text-anchor="middle">Payments</text>
<text class="c-diagram__label c-diagram__label--sm" x="476" y="112" text-anchor="middle">idempotent writes</text>
<path class="c-diagram__edge c-diagram__edge--accent" d="M328 236H352V100H400" marker-end="url(#ah-a)"/>
```

Node modifiers: `--accent --solid --ok --warn --bad --muted --ghost`. Edge
modifiers: `--accent --dashed --bad --flow`. Labels: `--sm --muted --accent
--on-accent --mono --edge`. Others: `__group`, `__group-label`, `__lifeline`,
`__activation`, `__step`, `__step-text`, `__icon`, `__arrowhead(--accent)`.

Marker ids must be unique per page (`ah-arch`, `ah-flow`...).

## Text diagrams (READMEs, commits, terminals, code comments)

```
Browser ──▶ Gateway ──▶ Payments ──▶ Card network
                          ├──▶ Ledger ──▶ Postgres
                          └──▶ Queue  ──▶ Notifier
```

- Box drawing: `─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼`, arrows `▶ ◀ ▲ ▼` or `-> <-` for ASCII.
- Under 80 columns. Align on a monospace grid. Precede with a one-line summary.

## Diagram-as-code

When a docs platform renders Mermaid, PlantUML, D2 or Graphviz, it's fine to
author there, but: style it with the same tokens (export SVG and swap colours
for classes, or configure the theme variables), keep one accent path, and still
write the text alternative. For anything that ships in the product UI, hand-
place inline SVG: it is themeable, accessible and dependency-free.

## Charts

### Choose
| Show | Chart |
|---|---|
| Change over time | Line (area if a single series) |
| Compare categories | Bar (horizontal when labels are long) |
| Part of a whole, ≤ 5 parts | Stacked bar or a single 100% bar (pie only for 2-3 parts) |
| Distribution | Histogram, box plot |
| Relationship | Scatter |
| A single trend inline | Sparkline (`c-spark`) |
| One number | Not a chart: `c-hero` or `c-stats` |

### Rules
- Start bar axes at zero. Line axes may start elsewhere if labelled.
- 3-5 gridlines, hairline `--color-border-default`, no chart border, no 3D, no
  shadows or gradients, including area fills. Use a solid low-chroma
  tint for an area fill when it helps comprehension.
- Series colours `--color-viz-1..6` in order; at most 4-5 series; label lines
  directly at their end when possible instead of a legend.
- Highlight the latest or most important value with a point and a label.
- Tabular, right-aligned tick labels, abbreviated (94.3k, 1.2M), units in the title.
- Tooltips are extras; every key value must be readable without hover.
- Accessible: `role="img"` + title + desc that states the trend and key numbers;
  offer the data as a table (a `<details>` under the chart works).
- In forced colours, lines and bars switch to `CanvasText` (kit default).

See the chart in `examples/dashboard.html` for a complete, themed line chart
with area, comparison series, axis labels, highlighted endpoint and description.
