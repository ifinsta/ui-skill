---
name: ui
description: Use for any visual or interaction design work - web pages and apps, dashboards, checkouts, sign-in, marketing and landing pages, docs sites, design systems and tokens, CSS architecture, themes (light, dark, dim, high contrast, brand), accessibility, responsive fixes and health-inclusive/illness-aware interfaces, diagrams and charts, terminal/CLI/TUI output, voice assistants and dictation, agentic platforms (agent runs, tool calls, approvals), motion graphics and animation, 3D (CSS 3D, WebGL), illustrations and page art, print media, editorial layouts, brochures, newsletters, stationery, packaging planning, prepress validation, human-centred design, human photography, emotional design, trustworthy content, and compassionate interface language, flat visual design, no gradients, and expressive solid-colour composition. Ships a zero-dependency BEM/ITCSS kit, generative art, an icon sprite, sixteen worked examples and gates for contrast, CSS architecture and HTML accessibility. Triggers on "design", "redesign", "UI", "UX", "page", "component", "style", "CSS", "theme", "dark mode", "tokens", "accessible", "WCAG", "responsive", "mobile layout", "dashboard", "landing page", "checkout", "form", "diagram", "flowchart", "architecture diagram", "chart", "terminal", "CLI output", "TUI", "animation", "motion", "transition", "3D", "WebGL", "mobile", "app", "touch", "bottom sheet", "seed colour", "dynamic colour", "compact", "dense", "density", "admin", "console", "back office", "voice", "voice assistant", "speech", "dictation", "conversational", "agent", "agentic", "AI agent", "tool calls", "approval", "human in the loop", "illustration", "empty state", "looks dull", "polish", "human feel", "human-centred", "human-centered", "authentic", "emotion", "empathetic", "storytelling", "photography", "editorial voice", "trustworthy", "health", "healthcare", "illness", "chronic illness", "symptom", "fatigue", "brain fog", "tremor", "migraine", "caregiver", "medical", "patient", "inclusive health".
---

# UI: one system for every surface

This skill makes experiences that are **human-centred, trustworthy, calm,
legible, accessible, health-inclusive, themeable and maintainable**, on the web, in diagrams, in the terminal, in motion and in 3D.
It carries its own kit (`assets/`), worked examples (`examples/`), deep guides
(`references/`) and gates (`scripts/`). Everything is plain HTML, CSS, SVG and a
little JavaScript: **no third-party code, fonts, CDNs or build step.**

## Agent fast path

Read `references/task-routing.md` and `references/verification-contract.md` first. Inspect the existing design, choose one profile and platform, and load only the relevant surface references below. Verify the actual deliverable; distinguish PASS, FAIL, NOT VERIFIED and NOT APPLICABLE. A screenshot is not functional implementation, and a passing source gate is not human approval.

## Non-negotiable visual direction: absolutely no gradients

The visual identity uses **solid brand colours**, intentional hierarchy,
authentic photography where relevant, bold typography, crisp vector
shapes and deliberate whitespace. Never add linear, radial, conic,
repeating, Canvas or SVG colour gradients anywhere in mobile, web,
diagrams, charts, animation, editorials, print, packaging or posters.
This includes gradient-based masks, shimmer bands and monochrome fades.
Do not quietly reintroduce them as "depth", "shine", "lighting", "premium"
or "polish". Run `scripts/gradient_gate.py` and follow
`references/flat-visual-design.md`. This is a **hard gate**, not a
stylistic suggestion. Natural light variation in photography is
not a constructed gradient; artificial image overlays remain prohibited.

## Non-negotiable foundation: the human experience

Before any layout, copy or imagery, read `references/human-experience.md`.
Create a truthful human-context brief for **every design**, whether it contains
people or not. State the user's job and circumstances, variable physical,
sensory, cognitive and emotional capacity, intended emotional experience,
constraints, truthful recovery, and whether human imagery genuinely serves the
story. Run `scripts/human_check.py` on its brief; a screenshot
without human context is incomplete. Do not fabricate real customers, research,
reviews, permissions, photographs or approval. Agents prepare drafts; humans
must sign off release reviews. See `human/README.md` and
`human/review-rubric.md`.

## Start here: pick the surface, read its guide

| You are making | Read first (after human-experience.md) | Then look at |
|---|---|---|
| A mobile app, touch-first screens, installable web app, seed-colour theming | `references/feel.md` | `examples/mobile.html` |
| A console, admin, back office, trading, monitoring or any data-dense tool | `references/density.md` | `examples/console.html` |
| An app screen, dashboard, settings, table | `references/components.md`, `references/ux-patterns.md` | `examples/dashboard.html` |
| A checkout, payment, sign-in or any single-task flow | `references/ux-patterns.md` (transactional) | `examples/checkout.html`, `examples/signin.html` |
| A marketing, landing page or website revamp | `references/art-direction.md`, `references/distinctiveness.md`, `references/ux-patterns.md` (marketing) | `examples/landing.html` |
| Anything that "looks dull": a signature move, a look, solid-colour composition | `references/distinctiveness.md` | `examples/landing.html` (`data-look="poster"`) |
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
| Visual comfort: text size, contrast preference, warm theme, density, colour-blind-safe status and charts | `references/visual-accessibility.md` | `examples/appearance.html`, `scripts/cvd.py` |
| Health-adjacent, illness-aware or caregiver-supported experience | `references/health-inclusive-design.md` | `examples/health-inclusive.html`, `references/accessibility.md` |

Always finish with `references/review.md`: render, look, run the technical
and human-context gates, and obtain human review before release.

## Route the task before implementation

Read `references/task-routing.md` and select a scope. For native Android, use `platforms/android/README.md` instead of treating the mobile HTML example as native implementation. Select an appropriate profile from `profiles/README.md`. Preserve the project's existing architecture and the no-gradient contract. The bundled web kit ships without fonts; project-owned licensed self-hosted fonts may be used where justified. Use proportional tabular numerals for display metrics and monospace for aligned data columns and identifiers.

## How to work

0. **Write the human-experience brief first.** Who is this for, what is
   happening in their world, what could go wrong, what must they understand
   and feel? Choose meaningful (or no) human imagery with an explicit
   reason and source/rights record. See `human/README.md`. For health-adjacent,
   illness-aware or caregiver-supported work, answer the additional brief
   questions in `references/health-inclusive-design.md` and record them in the
   brief's `health_inclusive` extension.
1. **Choose the density for the platform** (`references/density.md`):
   compact for data-dense tools, default for everyday apps, comfortable for
   public and transactional pages. Set `data-density` once and let people
   change it.
2. **Set the visual direction before markup** (`references/art-direction.md`).
   Pick a surface temperature, hero composition archetype (asymmetric split,
   editorial typographic lead, product-first workspace, or justified centered
   focal statement—never blindly default to a centered pill + 6-card grid),
   and real visual evidence. Name a **signature move** in one line (`references/distinctiveness.md`)
   and pass the logo-cover test; consoles may stay quiet, public surfaces may not. If the project already has tokens or a stylesheet,
   follow them and run `check.py --brownfield` (or `--prefix <name>-`); do not
   fork a second system. If it has nothing, vendor `assets/` into the project
   (see `examples/docs.html` for the three lines that load it).
3. **Design the content before the chrome.** What is the one thing this screen
   is for? What is the one primary action? What does it say when empty, loading,
   failed, and done? Write the words first (`references/ux-patterns.md`).
4. **Compose from the kit.** Layout objects (`o-*`) for structure, components
   (`c-*`) for things, utilities (`u-*`) sparingly. Reuse a class before adding
   one. A new component follows `references/architecture.md` and starts from
   `scripts/new_component.py`.
5. **Anticipate every theme and size from the start**, not at the end: light,
   dark, dim, high contrast, forced colours, a 320 px phone, 200% zoom, a
   keyboard, a screen reader, reduced motion, right-to-left, interrupted
   completion and fluctuating user capacity.
6. **Look at it.** `scripts/shots.py` renders every page in every theme and
   width. Read the images. Fix what looks heavy, flat, cramped or off.
7. **Run the gates.** `python3 scripts/check.py` (CSS architecture, HTML
   accessibility, the class contract, contrast in every theme x brand). It must
   pass. Then tab through the page.
8. **Enforce the flat-colour gate.** Run
   `python3 scripts/gradient_gate.py`. Check all print/mobile proofs
   visually for gradient effects baked into images or PDFs.
9. **Run the human design gate** on the completed brief:
   `python3 scripts/human_check.py --catalog human/designs.json --root . --check-examples`
   for this kit, or pass your own catalogue and root. Review the emotional
   arc, content and image rights against the actual experience with a real
   person. A release cannot count an agent's opinion as human sign-off.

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
3. **Space and tone first; lines are quiet and few.** Group with space and
   the surface-on-canvas tone before reaching for a line. Where a line is
   needed it is 1 px: structure (panel edges, row rules, bars) uses
   `--color-border-subtle`; `--color-border-default` is for fills and
   emphasis; only text fields and other controls that need a visible edge use
   `--color-border-strong` (3:1) where a control is a glyph (checkbox, radio,
   switch). Text fields and selects use the browser's own field colour (no
   custom fill, so they never blend into the surface they sit on) with a thin,
   light edge (`--color-border-default`), never a heavy box and never
   no edge at all; an error draws a red outline. Do not box a thing that
   already sits on its own surface, and do not rule both sides of a row. The
   contrast theme, `data-contrast="enhanced"`, `prefers-contrast: more` and
   forced colours restore the 3:1 field edge, and `data-fields="outlined"`
   opts a product in. Without one of those, a field's edge is about 1.4:1
   against its surround, below the 3:1 WCAG 1.4.11 asks for on field
   boundaries; the visible label and the focus ring carry the rest.
   Choose `outlined` for audiences who need it.
4. **Flat surfaces, everywhere.** Depth comes from hierarchy, solid
   colour fields, typography, clean boundaries and whitespace. Only
   floating layers (menus, dialogs, toasts) use the overlay shadow;
   focus keeps its halo. No decorative colour transitions anywhere.
5. **One grouped surface per section, quiet rows inside, never a card in a
   card.** Several figures share one stat strip. On phones, panels dissolve
   into one continuous surface.
6. **One accent means interactive.** Links, the primary button, focus and the
   current item. One primary action per view. Destructive is never accent.
   The brand colour marks identity only.
7. **Status is a word on a tint**, never colour alone. Errors say what happened
   and what to do next. Never claim an outcome that is not certain.
8. **Data is tabular; IDs and tables are mono**: display figures
   (`c-hero__figure`, `c-stats__value`, `c-pricing__amount`, `c-amount__value`)
   use proportional display sans with `tabular-nums`; IDs, hashes, codes,
   receipts and table numbers use `--font-mono`, right-aligned with currency.
9. **Restrained corners**: 4 / 6 / 8 / 12 / 16. No pill buttons; round is for
   avatars, switches and dots.
10. **Type is quiet, display type may be loud**: sentence case, a short scale,
    16 px body (13 px only in opt-in compact), 12 px floor, lines of 60 to 75 characters. Display
    type (`c-display`) may be large and heavy through `data-look`; body stays calm.
11. **Accessible by construction**: semantic HTML first, ARIA only to fill
    gaps; visible focus always; every control labelled; targets at least 24 px
    (44 px on touch); a skip link; works without JavaScript where it can; works
    at 200% zoom and 320 px wide; honours reduced motion, more contrast, forced
    colours and reduced transparency. For health-inclusive work, also preserve
    progress across interruption, reduce interaction effort, provide flexible
    input/output and protect sensitive information by default.
12. **Responsive without breakpoint soup**: intrinsic layouts (`o-grid`,
    `o-split`, `o-switcher`) and container queries first; one phone breakpoint
    (`48rem`) for shell changes. Logical properties only, so RTL just works.
13. **Motion explains change** (and one orchestrated load-in, `c-arrive`, may set the tone) and uses the motion tokens: transform and opacity,
    under 300 ms for anything a person triggers, nothing that loops past five
    seconds without a pause control. Reduced motion keeps meaning, drops travel.
14. **Decorative pattern art is decoration**, tinted by `--color-art` and
    hidden from assistive technology. Human photography, meaningful illustrations
    and charts are **content**, not decoration: choose them for a real human
    reason, provide relevant descriptions/captions and record rights. Never
    hide meaningful imagery simply because it appears in print.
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
18. **Design for human connection on every surface.** Start with the actual
    person, task, context, consequences and changing capacity. Use truthful,
    respectful language, accessible recovery, agency and appropriate emotional
    expression. Choose
    documentary people imagery only when it adds meaning, with permission and
    provenance. Never simulate trust with fake people or promises. A structural
    brief gate is required; a human reviewer owns final emotional assessment.
19. **Strict no-gradient rule.** No gradient function in CSS, SVG,
    JS/Canvas, photo overlays, print artwork, charts, masks, shimmers,
    lighting or illustrations. A source violation fails CI; an authored
    gradient baked into raster art fails the manual design review.
    Replace with authentic photography, solid brand blocks, flat
    vectors, discrete data colours or typography. See
    `references/flat-visual-design.md`.
20. **Every image is native to its placement.** A thumbnail, hero,
    social creative, poster, package and print sheet are distinct
    compositions. Never crop a completed wide design to manufacture a
    card or enlarge soft embedded photo pixels through an SVG wrapper.
    Specify source dimensions, aspect ratio, DPR, crop policy and
    person/image provenance before creating art. Render and inspect
    each output at its actual size. Follow `references/media-assets.md`.

Screen rules about interactive accents, density and SVG pattern art do not
override human-centred expression in intentional editorial or print work.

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
                        shell (sidebar head/foot/drawer parts, top bar, page-head provenance, data note)
  js/theme.js           no-flash theme loader (blocking, in <head>)
  js/orb.js             the orb: a simulated globe (satellites, links, beams)
  js/ui.js              enhancements: theme picker, tabs, menus, dialogs,
                        toasts, copy, sidebar, tilt, flip (data-ui hooks)
  icons/sprite.svg      88 original line icons, 24 grid, currentColor
  art/patterns/*.svg    generated masks: contours rosette arcs waves
                        constellation horizon (scripts/art.py)
  art/illustrations/    empty search success offline not-found locked layers
examples/               fifteen pages: one per use case (serve, do not open as file)
human/
  designs.json          human-context briefs for all repo examples (drafts)
  templates/brief.json  starting contract for new work
  review-rubric.md      six-dimension human review and approval gate
scripts/
  human_check.py        structural human-context/rights/review evidence gate
  gradient_gate.py       rejects gradients in shipped CSS/JS/SVG/HTML
  check.py              the gate: CSS + HTML + contrast
  contrast.py           WCAG + APCA, every theme x brand, or two colours ad hoc
  shots.py              render pages x themes x widths with headless Chrome
  art.py                regenerate or reseed the pattern art
  bundle.py             one production stylesheet
  new_component.py      scaffold a component with every state
```

Preview: `python3 -m http.server -d <skill dir>` then open `/examples/`.

## Human expression is not a CSS feel

`references/feel.md` describes materials like glass and tonal surfaces;
`references/human-experience.md` describes real people, emotional context,
honest content, trust and visual storytelling. Both apply across the kit.
Human connection can mean natural photography in a newsletter, or simply
accurate pending-payment feedback in a finance console.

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
