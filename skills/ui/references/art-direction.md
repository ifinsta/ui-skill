# Art direction & website revamps: Mobbin-grade craft without slop

Clean tokens and passing accessibility gates eliminate *broken* UI, not
*generic* UI. An agent that stops at "tokens + hairline cards + centered hero"
replaces flashy AI slop with wireframe uniformity. This guide adds **visual
direction, composition variety, and brownfield revamp discipline** on top of
the kit's foundations.

## 1. Pick a visual direction before writing markup

Before touching HTML or CSS on a website or revamp, lock four decisions in
writing (3–5 lines in your plan or brief):

1. **Surface temperature & brand tone**:
   - *Cool operational* (default slate canvas, crisp white surfaces, blue accent) — fintech, developer tools, ops consoles.
   - *Warm editorial* (`data-feel="tonal"` with warm `--seed` or warm off-white canvas) — consumer commerce, hospitality, learning, healthcare.
   - *High-contrast ink* (deep charcoal band contrasts against crisp paper white, restrained single accent) — developer platforms, security, infrastructure.
2. **Hero composition archetype** (do **not** default blindly to centered pill + centered H1 + 2 buttons + giant box):
   - **Asymmetric split showcase** (`.c-masthead--split`): left column carries sharp overline, tight display headline (`max-inline-size: 14ch`), concise lede, primary + secondary CTA, and concrete proof; right column shows a real, information-dense product preview (`.c-showcase`) or authentic photograph. Best for SaaS, fintech, B2B tools.
   - **Editorial typographic lead**: left-aligned large display statement + structured two-column narrative or immediate interactive control, zero decorative background noise. Best for docs, studios, policy/trust-heavy products.
   - **Product-first workspace**: drop the marketing masthead completely and open straight into the live tool, interactive calculator, or directory. Best for utilities, marketplaces, search-first products.
   - **Centered focal statement**: use *only* when a single unmistakable visual anchor (a real product composition, video frame, or documentary photograph) justifies centered symmetry—never to frame an empty wireframe chart.
3. **Typography & numeric craft**:
   - **Display numbers** (hero balances, KPI figures, pricing amounts, checkout totals) use the **proportional sans / display face with `font-variant-numeric: tabular-nums`** and tight tracking (`-0.03em`).
   - **Monospace** (`--font-mono`) is reserved for **identifiers, hashes, API keys, timestamps, codes, and aligned table/receipt columns**—never giant display headings where monospace punctuation looks clumsy.
   - Self-host a crisp geometric or neo-grotesk WOFF2 typeface whenever shipping a public brand site; system fonts are fine for internal consoles, not a ceiling for flagship marketing pages.
4. **Visual evidence over placeholder chrome**:
   - Every hero media slot must show real product density (balances + status + live rows + trend, or a genuine photograph with provenance), never a sparse 1200 px empty box with one floating metric.

## 2. Anti-slop composition rules

Run through these checks on every rendered screenshot before declaring a revamp done:

- **Zero orphan grids.** Match column counts to item counts: 6 features belong in a balanced **3 × 2** grid (`.o-grid--3`), 4 items in **2 × 2** (`.o-grid--2`) or **4 × 1** (`.c-flow`). Never let `auto-fit` render `4 + 2` or `3 + 1` with empty voids.
- **No floating metrics across wide voids.** Never push a delta badge (`+12.4%`) 900 px away from the figure it qualifies. Keep related signal tight via proximity groups.
- **Background art must never fight copy.** Pattern masks (`.c-art`) behind headlines must stay subtle (`.c-art--subtle`, low opacity on `--color-art-soft`) or sit cleanly inside a bounded card/band—never heavy lines slicing across display type or ending in a jarring mid-page seam.
- **Strictly one primary CTA per viewport.** On consoles and dashboards with headers, bulk bars, and detail drawers, decide which single surface owns `.c-button--primary` and keep competing triggers secondary (`.c-button`) or quiet (`.c-button--quiet`).
- **Break vertical monotony.** Alternate band rhythm intentionally (asymmetric split → tight proof strip → balanced 3-col grid → surface split → sunken hairline flow → pricing → quote → framed CTA) so no two adjacent bands repeat the same silhouette.
- **Honest restraint beats decorative clichés.** Avoid unprompted "New!" glowing pills, fabricated logo marquees on non-enterprise products, fake 5-star counters, 4 px left-accent callout bars, or rainbow icon boxes.

## 3. Brownfield website revamp protocol

Most real revamps happen inside an existing codebase (Django templates, Tailwind, React, CSS Modules, or an existing design system like `ifinsta-*`), not a blank HTML file.

1. **Audit first, never fork a second design system.** Map the existing tokens, typography scale, spacing rhythm, and layout shell before writing new CSS.
2. **Adopt the principles even when keeping existing class prefixes.** Keep the project's naming convention (e.g. `.ifinsta-*` or Tailwind theme tokens) while enforcing `ui-skill`'s contrast contract, flat surfaces, hairline hierarchy, density tokens, and state coverage.
3. **Run the brownfield gate:**
   ```bash
   python3 skills/ui/scripts/check.py --brownfield --css path/to/css --html path/to/html
   # Or enforce your project's own class prefix instead of c-/o-/u-:
   python3 skills/ui/scripts/check.py --prefix ifinsta- --css path/to/css --html path/to/html
   ```
   Brownfield mode enforces contrast, accessibility, CSP, third-party isolation, no gradients, no `outline: none`, and no `transition: all`, without failing on legacy class names or `@layer` adoption.
4. **Verify rendered viewports, not just code.** Run `scripts/shots.py` at desktop (`1280`) and phone (`390`) in light and dark themes. Check both the rendered PNGs and the automated layout audit (horizontal overflow, primary CTA count, broken images).
