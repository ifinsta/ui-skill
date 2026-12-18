# UI Skill

**Design governance and verification for AI-assisted software engineering.**

[Design gates](https://github.com/ifinsta/ui-skill/actions/workflows/check.yml) · [Changelog](CHANGELOG.md) · [Getting started](#install) · [Examples](#see-the-examples) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Apache-2.0](LICENSE)

UI Skill is developed by [ifinsta](https://github.com/ifinsta). It combines agent guidance, reusable design primitives, example experiences and inspectable quality gates. Use it with coding agents or directly as a small web design kit.

**Status:** development toolkit with working examples, not certified production UI. Static checks do not establish full accessibility, privacy, security or human approval. Android examples are illustrative; controlled agent evaluation results are not yet available. See [release readiness](RELEASE_READINESS.md).

A dedicated design skill for building interfaces that are **powerful,
human-centred, trustworthy, accessible, health-inclusive, responsive, themeable, compact where density matters, and
maintainable**, across every surface:
web apps and dashboards, checkouts and sign-in, marketing and docs sites,
diagrams and charts, terminal and CLI output, voice assistants and dictation, agentic platforms,
motion graphics and 3D, and professional editorial / print production.

It ships as an agent skill (`skills/ui/SKILL.md`) with everything it needs:
deep reference guides, a zero-dependency CSS kit, original icons and generative
art, sixteen digital and eleven print examples, and gates that keep the rules honest.

> The web kit bundles no third-party runtime code or fonts and needs no CDN or build step. Plain HTML, CSS, SVG and a little JavaScript; designed for a strict `default-src 'self'` Content Security Policy that your deployment must enforce. Optional browser, print and platform tooling have separate dependencies.

## Solid-colour design: no gradients

UI Skill now enforces a **strict no-gradients policy** across web,
Android/mobile, dashboards, charts, animations, 3D, print collateral,
brand graphics and posters. Prefer solid brand colour, human
photography, purposeful flat vector composition and strong typography.

```bash
python3 skills/ui/scripts/gradient_gate.py
python3 -m unittest discover -s skills/ui/tests -p 'test_gradient_gate.py' -v
```

CSS/SVG/Canvas/JS violations fail the source gate. Human visual review
must also reject gradients already flattened into photos, raster art
or exported PDFs. Read `skills/ui/references/flat-visual-design.md`.

## Artwork must be composed for each surface

A 1536×680 course poster is **not** source material for an 8:7
thumbnail. Each usage receives an independently composed asset
with its own native dimensions, framing, source-resolution check
and human-context review. Do not magnify and crop a completed poster,
or embed blurry photo pixels inside SVG and call them high-resolution.
See `skills/ui/references/media-assets.md` for the contract and gate.

## Human experience is mandatory

Every design starts with an audience, a real-world task, an emotional and
trust context, and a reason for its photography (or lack of photography).
Agents must document this in a brief and pass a structural design gate.
Releasing a design requires an actual human review. A bot cannot certify
empathy or fabricate a reviewer's approval.

The discipline covers emotionally intelligent states, responsible
photography, human language, cultural relevance and truthful product
claims. See [the foundation](skills/ui/references/human-experience.md),
[photo guide](skills/ui/references/human-photography.md),
[emotional design](skills/ui/references/emotional-design.md),
[content and voice](skills/ui/references/content-and-voice.md), and
[human design gate](skills/ui/human/README.md).

## Health-inclusive and illness-aware design

Interfaces are often used while people are ill, in pain, fatigued, dizzy,
interrupted, recovering, anxious, medicated, caring for someone or using
assistive technology. UI Skill now includes a dedicated
[health-inclusive design guide](skills/ui/references/health-inclusive-design.md)
and a [worked care-day example](skills/ui/examples/health-inclusive.html).
The guidance focuses on fluctuating capacity, interaction cost, interruption
recovery, sensitive-data privacy, caregiver/proxy control, trauma-informed
language and clinical-content boundaries. It is not medical advice and does
not replace research with people who have lived experience.

The repository also includes [1,000 improvement opportunities](IMPROVEMENT_CATALOG.md),
including 240 prompts across 40 representative sensory, motor, cognitive,
neurological, mental-health, chronic and palliative situations (not an
exhaustive list of illnesses or disabilities).

```bash
python3 skills/ui/scripts/human_check.py --root skills/ui --check-examples
python3 -m unittest discover -s skills/ui/human/tests -v
# After real human sign-off, use --release with the project's reviewed briefs
```

## What's inside

```
skills/ui/
  SKILL.md                 the skill: when to use it, the workflow, the 20 rules
  references/              the guides
    foundations.md         colour, type, space, shape, depth, icons, layout
    architecture.md        layers (ITCSS), BEM naming, token tiers, adding components
    theming.md             light, dark, dim, contrast, forced colours, brands, densities
    accessibility.md       WCAG 2.2 AA patterns and testing routine
    health-inclusive-design.md fluctuating capacity, illness-aware privacy, support and verification
    responsive.md          intrinsic layout, container queries, the phone layout, RTL
    components.md          the catalogue: what each component is for and when not to use it
    ux-patterns.md         flows, states, forms, dashboards, checkout, writing
    diagrams.md            architecture, flow, sequence, state, timeline; charts
    terminal.md            CLI output, colour, progress, errors, help, TUIs
    motion.md              tokens, choreography, view transitions, motion graphics
    3d.md                  CSS 3D and responsible WebGL
    density.md             compact design for consoles, admin and other data-dense tools
    feel.md                seed colour, surface levels, glass and tonal feels, mobile patterns
    flat-visual-design.md  strict no-gradient visual direction
    human-experience.md    all-surface human context and experience contract
    human-photography.md   authentic people imagery, rights and narrative
    emotional-design.md   user uncertainty, agency and trustworthy emotion
    content-and-voice.md  humane copy, honest error states and editorial voice
    voice.md               voice assistants: turn-taking, captions, barge-in, dictation
    agents.md              agentic platforms: runs, plans, tool calls, approval gates, steering
    art-direction.md       visual direction, anti-slop composition archetypes, brownfield revamps
    distinctiveness.md     signature move, looks (data-look), solid-colour composition, motion with a point
    art.md                 page art, illustrations, icons, marks
    review.md              render, look, interact, run the gates
  assets/
    css/                   the kit: tokens, themes, reset, base, objects, 19 component files, utilities
    js/theme.js            no-flash theme loader
    js/ui.js               progressive enhancement (tabs, menus, dialogs, toasts, copy, tilt…)
    js/orb.js              a simulated globe of points: satellites, links, beams
    icons/sprite.svg       88 original line icons
    art/                   generated patterns, spot illustrations, a sample mark
  examples/                index (style guide), dashboard, checkout, signin, landing,
                           docs, diagrams, terminal, motion, 3d, states, assistant, console,
                           mobile, agent, health-inclusive,
                           cli/demo.py
  print/                   physical page presets, editorial guides, templates and print CSS
  human/                   27 example human briefs, review rubric, source template and tests
  scripts/                 check.py, contrast.py, shots.py, art.py, bundle.py, new_component.py
                           print_export.py, print_preflight.py, print_proof.py
                           human_check.py (human context and accountable review)
                           gradient_gate.py (strict CSS/JS/SVG/HTML gradient checks)
```

## Install

**As a Claude Code plugin** (this repository is a plugin marketplace):

```
/plugin marketplace add ifinsta/ui-skill
/plugin install ui-skill
```

**As a plain skill**: copy `skills/ui` to `~/.claude/skills/ui` (personal) or
`.claude/skills/ui` (one project).

**The kit alone** in any web project: copy `skills/ui/assets` to your static
folder and add three lines to `<head>`:

```html
<meta name="color-scheme" content="light dark">
<script src="/static/ui/js/theme.js"></script>
<link rel="stylesheet" href="/static/ui/css/ui.css">
<script src="/static/ui/js/ui.js" defer></script>
```

For production, bundle to one file: `python3 skills/ui/scripts/bundle.py --entry static/ui/css/ui.css --out static/ui/ui.css --minify`.

## See the examples

Serve the skill folder (sprites and masks are blocked on `file://`):

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory skills/ui
```

Open <http://localhost:8000/examples/>. Switch themes from the picker, shrink
the window to phone width, tab through the pages. All examples are illustrative; do not use real credentials or payment information. Browser speech recognition may use a remote speech service; use the scripted demo or synthetic input.

## Print media

Print is a native surface, not merely the browser's print button. See
[print/README.md](skills/ui/print/README.md) for newsletters, brochures, business
cards, posters, certificates, physical bleed/trim specifications, production
geometry validation, and PDF/X boundaries.

```bash
python3 -m pip install 'PyMuPDF>=1.24,<2'
python3 skills/ui/scripts/print_export.py skills/ui/print/examples/newsletter.html --preset a4 --mode press --marks --out newsletter.pdf
python3 skills/ui/scripts/print_preflight.py newsletter.pdf --preset a4 --mode press
python3 skills/ui/scripts/print_proof.py newsletter.pdf --out-dir proofs --guides
python3 skills/ui/scripts/print_verify.py --out-dir dist/print --strict-images
```

## Gates

Read the [agent verification contract](skills/ui/references/verification-contract.md) for the evidence states, limitations and release receipt. The bundler supports plain local imports and layer imports; it rejects unsupported import conditions. Minification is intentionally conservative to preserve CSS semantics.

Core source gates need Python 3.9+. Browser proofs need a local Chrome or Chromium; optional print verification also needs PyMuPDF.

```bash
python3 skills/ui/scripts/check.py           # CSS architecture + HTML accessibility + contrast
python3 skills/ui/scripts/check.py --brownfield --css static/css --html templates/ # existing sites
python3 skills/ui/scripts/contrast.py        # every text pair, every theme x brand (WCAG + APCA)
python3 skills/ui/scripts/shots.py --fail-on-overflow # render desktop/phone via CDP + overflow audit
python3 skills/ui/scripts/human_check.py --root skills/ui --check-examples # every example needs human context
python3 skills/ui/scripts/gradient_gate.py  # rejects gradients in shipped source
```

`check.py` enforces BEM naming, tokens-only colours/radii/shadows/z-indexes,
logical properties, no removed focus outlines, no third-party requests, no
inline styles or scripts, labelled controls, alt text, skip links, heading
order, valid id references, and that every class a page uses exists in the CSS.

## Principles in one breath

Tokens only · every colour written once for light and dark · hairlines, not
heavy lines · flat in-flow surfaces · one grouped surface per section · one
accent means interactive · status is a word on a tint · data is mono and
tabular · restrained corners · quiet type · accessible by construction ·
intrinsic responsive layout · motion explains change · art is decoration ·
BEM, layered, dependency-free · **human connection, credible expression,
health-inclusive recovery and accountable trust before release** · **never use gradients**.

## Design system v2 foundation

See [Android](skills/ui/platforms/android/README.md), [design profiles](skills/ui/profiles/README.md), [task routing](skills/ui/references/task-routing.md), and [agent evaluations](skills/ui/evaluations/README.md). The native Android guidance complements rather than replaces the web kit. Contrast checks without a test contract exit 2 (not verified); explicitly use `--no-contrast` for a deliberately scoped structural audit. Release review requires hashes of the reviewed artifacts and their dependencies.

## License and community

[Apache License 2.0](LICENSE) · [NOTICE](NOTICE) · [Asset provenance](ASSET_PROVENANCE.md) · [Code of conduct](CODE_OF_CONDUCT.md)

The license applies to contributions for which the licensors hold the necessary rights; it does not grant trademark permissions. See [public-release readiness](RELEASE_READINESS.md) for outstanding ownership and review gates.
