---
name: ui
description: Use for any visual or interaction design work - web pages and apps, dashboards, checkouts, sign-in, marketing and landing pages, docs sites, design systems and tokens, CSS architecture, themes (light, dark, dim, high contrast, brand), accessibility and responsive fixes, diagrams and charts, terminal/CLI/TUI output, voice assistants and dictation, agentic platforms (agent runs, tool calls, approvals), motion graphics and animation, 3D (CSS 3D, WebGL), illustrations and page art, print media, editorial layouts, brochures, newsletters, stationery, packaging planning, and prepress validation. Ships a zero-dependency BEM/ITCSS kit, generative art, an icon sprite, fifteen worked examples and gates for contrast, CSS architecture and HTML accessibility. Triggers on "design", "redesign", "UI", "UX", "page", "component", "style", "CSS", "theme", "dark mode", "tokens", "accessible", "WCAG", "responsive", "mobile layout", "dashboard", "landing page", "checkout", "form", "diagram", "flowchart", "architecture diagram", "chart", "terminal", "CLI output", "TUI", "animation", "motion", "transition", "3D", "WebGL", "mobile", "app", "touch", "bottom sheet", "seed colour", "dynamic colour", "compact", "dense", "density", "admin", "console", "back office", "voice", "voice assistant", "speech", "dictation", "conversational", "agent", "agentic", "AI agent", "tool calls", "approval", "human in the loop", "illustration", "empty state", "looks dull", "polish".
---

# UI: one system for every surface

This skill makes interfaces that are **calm, legible, accessible, themeable and
maintainable**, on the web, in diagrams, in the terminal, in motion and in 3D.
It carries its own kit (`assets/`), worked examples (`examples/`), deep guides
(`references/`) and gates (`scripts/`). Everything is plain HTML, CSS, SVG and a
little JavaScript: **no third-party code, fonts, CDNs or build step.**

## Start here: pick the surface, read its guide

| You are making | Read first | Then look at |
|---|---|---|
| A mobile app, touch-first screens, installable web app, seed-colour theming | `references/feel.md` | `examples/mobile.html` |
| A console, admin, back office, trading, monitoring or any data-dense tool | `references/density.md` | `examples/console.html` |
| An app screen, dashboard, settings, table | `references/components.md`, `references/ux-patterns.md` | `examples/dashboard.html` |
| A checkout, payment, sign-in or any single-task flow | `references/ux-patterns.md` (transactional) | `examples/checkout.html`, `examples/signin.html` |
| A marketing or landing page | `references/ux-patterns.md` (marketing), `references/art.md` | `examples/landing.html` |
| Print media: newsletters, reports, books, marketing collateral, cards, certificates | `print/README.md`, `print/references/foundations.md` | `print/examples/`, `scripts/print_export.py`, `scripts/print_preflight.py` |
| Docs or long-form reading | `references/foundations.md` (type) | `examples/docs.html` |
| Empty, loading, error, success states | `references/ux-patterns.md` (states) | `examples/states.html` |
| A diagram or chart | `references/diagrams.md` | `examples/diagrams.html`, the chart in `dashboard.html` |
| CLI output, a TUI, terminal styling | `references/terminal.md` | `examples/terminal.html`, `examples/cli/demo.py` |
| Animation, transitions, motion graphics | `references/motion.md` | `examples/motion.html` |
| 3D, WebGL, depth effects | `references/3d.md` | `examples/3d.html`, `examples/js/scene.js` |
| An agentic platform: agent runs, tool calls, approvals, steering | `references/agents.md` | `examples/agent.html`, `examples/js/agent.js` |
| A voice assistant, dictation, conversational UI, a talking head | `references/voice.md` | `examples/assistant.html`, `examples/js/assistant.js`, `examples/js/head.js` |
| Illustrations, page art, icons | `references/art.md` | `assets/art/`, `assets/icons/sprite.svg` |
| Tokens, themes, dark mode, brands | `references/theming.md`, `references/foundations.md` | `examples/index.html#themes` |
| CSS structure, naming, adding components | `references/architecture.md` | `assets/css/` |
| Accessibility or responsive review | `references/accessibility.md`, `references/responsive.md` | `references/review.md` |

Always finish with `references/review.md`: render, look, run the gates.

## How to work

0. **Choose the density for the platform** (`references/density.md`):
   compact for data-dense tools, default for everyday apps, comfortable for
   public and transactional pages. Set `data-density` once and let people
   change it.
1. **Find what exists.** If the project already has tokens or a stylesheet,
   follow them and bring them up to these rules; do not fork a second system.
   If it has nothing, vendor `assets/` into the project (see
   `examples/docs.html` for the three lines that load it).
2. **Design the content before the chrome.** What is the one thing this screen
   is for? What is the one primary action? What does it say when empty, loading,
   failed, and done? Write the words first (`references/ux-patterns.md`).
3. **Compose from the kit.** Layout objects (`o-*`) for structure, components
   (`c-*`) for things, utilities (`u-*`) sparingly. Reuse a class before adding
   one. A new component follows `references/architecture.md` and starts from
   `scripts/new_component.py`.
4. **Anticipate every theme and size from the start**, not at the end: light,
   dark, dim, high contrast, forced colours, a 320 px phone, 200% zoom, a
   keyboard, a screen reader, reduced motion, right-to-left.
5. **Look at it.** `scripts/shots.py` renders every page in every theme and
   width. Read the images. Fix what looks heavy, flat, cramped or off.
6. **Run the gates.** `python3 scripts/check.py` (CSS architecture, HTML
   accessibility, the class contract, contrast in every theme x brand). It must
   pass. Then tab through the page.

## The rules (the look and the discipline)

1. **Tokens only.** Components never write a literal colour, radius, shadow or
   z-index; they read semantic tokens (`--color-*`, `--radius-*`, ...). A true
   exception carries `/* literal: why */`. Primitives (`--ref-*`) are only read
   by semantic tokens.
2. **Every colour is written once for light and dark** with `light-dark()`;
   dim and contrast re-point a few tokens. A theme is an attribute
   (`data-theme`, `data-brand`, `data-density`) that works on `<html>` *or any
   subtree*. Every text pair passes **4.5:1** (3:1 for large text, control
   edges, focus rings and chart marks) in every theme and brand.
3. **Hairlines, not heavy lines.** Every edge is 1 px. Cards use
   `--color-border-default`; controls use `--color-border-strong` (3:1).
4. **Flat in-flow surfaces.** Depth comes from white-on-grey and hairlines.
   Only floating layers (menus, dialogs, toasts) cast the one overlay shadow;
   focus uses the halo. No decorative shadows, glows or gradients on cards.
5. **One grouped surface per section, hairline rows inside, never a card in a
   card.** Several figures share one stat strip. On phones, panels dissolve
   into one continuous surface.
6. **One accent means interactive.** Links, the primary button, focus and the
   current item. One primary action per view. Destructive is never accent.
   The brand colour marks identity only.
7. **Status is a word on a tint**, never colour alone. Errors say what happened
   and what to do next. Never claim an outcome that is not certain.
8. **Data is mono and tabular**: money with its currency, ids, times, codes.
   Numbers right-aligned in tables.
9. **Restrained corners**: 4 / 6 / 8 / 12 / 16. No pill buttons; round is for
   avatars, switches and dots.
10. **Type is quiet**: sentence case, a short scale, 14 px dense body or 16 px
    public body, lines of 60 to 75 characters.
11. **Accessible by construction**: semantic HTML first, ARIA only to fill
    gaps; visible focus always; every control labelled; targets at least 24 px
    (44 px on touch); a skip link; works without JavaScript where it can; works
    at 200% zoom and 320 px wide; honours reduced motion, more contrast, forced
    colours and reduced transparency.
12. **Responsive without breakpoint soup**: intrinsic layouts (`o-grid`,
    `o-split`, `o-switcher`) and container queries first; one phone breakpoint
    (`48rem`) for shell changes. Logical properties only, so RTL just works.
13. **Motion explains change** and uses the motion tokens: transform and opacity,
    under 300 ms for anything a person triggers, nothing that loops past five
    seconds without a pause control. Reduced motion keeps meaning, drops travel.
14. **Art is decoration**: tinted by `--color-art`, `aria-hidden`, off in
    contrast mode, never behind text that needs it. Illustrations are inline SVG
    with `c-illo__*` classes so they follow the theme.
15. **Density matches the platform.** Data-dense tools are compact by default:
    13 px text, 28 px controls and rows, tight gaps, 15+ rows and the selected
    record on one screen, priority columns that step aside instead of
    clipping data, keyboard-first. Density comes from `--density-*` tokens,
    never from hard-coded smaller sizes, and never below 24 px targets or
    4.5:1 text.
16. **Feel is a choice, not a fork.** `data-feel="glass"` (light, translucent,
    quiet press) or `"tonal"` (seed-tinted surface levels, state layers,
    ripples, 48 px targets) re-points tokens and a few behaviours; structure
    stays shared. One `--seed` colour can theme the whole kit, and the gate
    proves it at every mode and feel.
17. **BEM, layered, dependency-free.** `c-block__element--modifier`, `o-` for
    layout, `u-` for utilities, `is-`/`has-` for rare states (prefer ARIA
    attributes), `data-ui` for script hooks. Cascade layers set precedence, so
    `!important` and specificity battles are unnecessary. No third-party
    requests of any kind; a strict CSP (`default-src 'self'`) must hold: no
    inline `<style>`, `<script>` or `style=""`.

## The kit at a glance

```
assets/
  css/ui.css            entry: @layer order + imports (bundle.py makes one file)
  css/tokens.css        primitives -> semantic tokens, contrast contract
  css/themes.css        dim, contrast, forced/more-contrast, brands, densities
  css/reset.css base.css objects.css utilities.css
  css/components/*.css  button field surface table feedback navigation overlay
                        data content marketing terminal diagram art motion voice
                        workspace (dense tools: toolbar, search, score, bulk bar)
                        touch (app bar, large title, grouped lists, tab bar, fab, sheets, ripple)
                        agent (agent runs: run list, plan, activity, approval gates, diffs, citations)
                        orb (a simulated globe of points; drawn by js/orb.js)
  js/theme.js           no-flash theme loader (blocking, in <head>)
  js/orb.js             the orb: a simulated globe (satellites, links, beams)
  js/ui.js              enhancements: theme picker, tabs, menus, dialogs,
                        toasts, copy, sidebar, tilt, flip (data-ui hooks)
  icons/sprite.svg      88 original line icons, 24 grid, currentColor
  art/patterns/*.svg    generated masks: contours rosette arcs waves
                        constellation horizon (scripts/art.py)
  art/illustrations/    empty search success offline not-found locked layers
examples/               fifteen pages: one per use case (serve, do not open as file)
scripts/
  check.py              the gate: CSS + HTML + contrast
  contrast.py           WCAG + APCA, every theme x brand, or two colours ad hoc
  shots.py              render pages x themes x widths with headless Chrome
  art.py                regenerate or reseed the pattern art
  bundle.py             one production stylesheet
  new_component.py      scaffold a component with every state
```

Preview: `python3 -m http.server -d <skill dir>` then open `/examples/`.

## Print is a separate physical surface

For publications, physical collateral and printer handoff, use `print/README.md`.
Select trim, bleed, safe margin and finishing *before* layout.
Use `print/assets/print.css` and `print/presets.json`; render proof and
press-geometry PDFs with `scripts/print_export.py`, inspect using
`scripts/print_proof.py`, and check using `scripts/print_preflight.py`.
The generated press PDF is **not** PDF/X, CMYK conversion, output-intent
certification or accessible tagged PDF; those require separate verified gates.
Do not apply interactive accent and art-hiding rules to editorial publications.

## When the project is not a web page

- **Terminal**: there is no CSS. Apply the same ideas with ANSI: semantic roles
  not raw colours, a word and a symbol for every status, `NO_COLOR`, TTY
  detection, stdout for data and stderr for chatter. `references/terminal.md`.
- **Native, email, slides**: carry the tokens across (same colours, scale,
  radii, spacing) and the same rules; the kit's CSS is the reference
  implementation.
- **Another CSS stack** (Tailwind, CSS-in-JS, a framework's components): map
  these tokens into its theme config, keep the rules, and run `contrast.py` on
  your token values (`--css` accepts any file using the same conventions).
