# Architecture: CSS that is still easy to change in five years

The kit is built to be maintained by people who did not write it. Three ideas
carry it: **layers decide precedence, BEM decides names, tokens decide values.**
Nothing depends on a build tool, a framework or a third-party package.

## 1. Layers (ITCSS, expressed with `@layer`)

```css
@layer reset, tokens, base, objects, components, utilities, overrides;
```

| Layer | Contains | Selectors allowed | Example |
|---|---|---|---|
| `reset` | Removes browser quirks | elements | `*, *::before { box-sizing: border-box }` |
| `tokens` | Custom properties, themes | `:root`, `[data-*]` | `--color-fg-default` |
| `base` | Bare-element defaults | elements, attributes, pseudo-classes | `a`, `h1`, `:focus-visible` |
| `objects` | Layout primitives, no paint | `.o-*` | `.o-stack`, `.o-grid` |
| `components` | Things people see | `.c-*` | `.c-button`, `.c-panel__head` |
| `utilities` | Single-purpose overrides | `.u-*` | `.u-visually-hidden` |
| `overrides` | Product-specific, page-specific | anything | an app's own tweaks |

A later layer always beats an earlier one, whatever the specificity. So a
utility beats a component without `!important`, and product code in
`overrides` beats the kit without fighting it. **Never** put product code in the
kit's layers; add it to `overrides` or a new layer declared after it.

Gotcha: a component declaration beats an object declaration on the same element
(components is the later layer). Components therefore never set layout sizing
on themselves (`min-inline-size`, `flex-basis`, grid placement); the objects
own the sizing of their children (`.o-grid > * { min-inline-size: 0 }`).

## 2. Naming: BEM with namespaces (BEMIT)

```
.c-block                 a standalone component           .c-panel
.c-block__element        a part that only lives in block  .c-panel__head
.c-block--modifier       a variant of the block           .c-panel--sunken
.c-block__element--mod   a variant of a part              .c-steps__item--done (prefer data-state)
.o-name                  a layout object                  .o-split
.u-name                  a utility                        .u-mono
.is-state / .has-state   a transient state (rare)         .is-leaving
```

- Blocks and elements are **nouns** (`__title`, `__icon`), modifiers are
  **adjectives** (`--primary`, `--sm`, `--sticky`).
- One level of element only: `.c-card__foot-button` not `.c-card__foot__button`.
  If a part needs parts, it is probably its own block.
- A modifier never appears without its block: `class="c-button c-button--primary"`.
- **Prefer ARIA and native state to state classes**: `[aria-current="page"]`,
  `[aria-selected="true"]`, `[aria-expanded]`, `[aria-pressed]`, `[aria-invalid]`,
  `[aria-busy]`, `:disabled`, `:checked`, `[open]`. The state is then correct for
  assistive technology *and* for styling, with one source of truth. Use
  `data-state="done"` when no ARIA attribute fits.
- **Script hooks are data attributes** (`data-ui="tabs"`), never classes. Styling
  never targets `data-ui`. A designer can rename a class without breaking script.
- Scoped token classes are the one exception: `t-red` inside `.c-terminal`,
  `tok-k` inside `.c-code`. They are syntax-highlighting vocabulary, always
  written under their block (`.c-terminal .t-red`).
- No ID selectors in CSS. No tag-qualified classes (`div.c-card`). No deep
  descendant chains: at most four compound parts, ideally two.

## 3. Tokens: three tiers

```
--ref-blue-600: #1a56db;                       primitive: a raw value
--color-bg-accent: light-dark(var(--ref-blue-600), var(--ref-blue-300));   semantic: a meaning
.c-button--primary { --button-bg: var(--color-bg-accent); }               component: a knob
```

- **Primitives** (`--ref-*`) are referenced only by semantic tokens.
- **Semantic tokens** are what components read. Name by role, not by value:
  `--color-fg-muted`, not `--color-grey-600`. Categories: `--color-bg-*`,
  `--color-fg-*`, `--color-border-*`, `--color-viz-*`, `--color-term-*`,
  `--space-*`, `--radius-*`, `--text-*`, `--leading-*`, `--weight-*`,
  `--size-*`, `--shadow-*`, `--z-*`, `--duration-*`, `--ease-*`.
- **Component tokens** are declared at the top of the block, default to
  semantic tokens, and are the only things modifiers change. A modifier that
  restates five properties should instead set two component tokens.
- **Derived tokens** (a token built from another semantic token) must be
  re-declared wherever a theme can change their inputs, because custom
  properties resolve `var()` where they are declared and then inherit the
  result. See `--focus-halo` in `tokens.css`.

## 4. Files

```
css/ui.css                    the only file a page links (dev); bundle for prod
css/reset.css                 @layer reset
css/tokens.css                @layer tokens  (primitives, semantic, motion, contrast contract)
css/themes.css                @layer tokens  (modes, brands, densities)
css/base.css                  @layer base
css/objects.css               @layer objects
css/components/<group>.css    @layer components, one group of related blocks per file
css/utilities.css             @layer utilities
```

Every file begins with a comment giving **anatomy, variants, states and rules**
for each block it defines. That comment is the documentation; keep it true.

## 5. Adding or changing a component

1. **Search first.** Can an existing block plus a modifier do it? Can objects
   compose it? Most "new components" are a layout of existing ones.
2. Scaffold: `python3 scripts/new_component.py rating --elements star label --modifiers sm`.
3. Fill the component tokens, every state (hover, focus-visible, active,
   disabled, invalid, busy, selected, current), forced colours, and the phone
   behaviour. Remove empty rules.
4. Use it in an example page (the gate fails on a class no page uses only if you
   add that check; it always fails on a class a page uses that CSS lacks).
5. `python3 scripts/check.py`, then render it in every theme with `shots.py`.

**Changing** a public class name is a breaking change. Keep the old name as an
alias in the same rule for one release with a `/* deprecated: use .c-new */`
comment, then remove it.

## 6. Zero dependencies, strict CSP

- No CDN links, web-font services, analytics, icon fonts, CSS frameworks or
  JavaScript libraries. Self-host anything you truly need (fonts: see
  `foundations.md`).
- The kit runs under `Content-Security-Policy: default-src 'self'` with no
  `'unsafe-inline'`: no `<style>` blocks, no `style=""` attributes, no inline
  `<script>`. Dynamic values are written through the CSSOM
  (`el.style.setProperty('--x', v)`), which CSP allows.
- Art is same-origin SVG used as masks, so it needs no `img-src` exceptions and
  recolours with the theme.
- `check.py` enforces all of this (`html/third-party`, `html/csp`,
  `css/third-party`).

## 7. Specificity budget

| Selector | Specificity | Where |
|---|---|---|
| `.c-block`, `.c-block__el`, `.c-block--mod` | 0,1,0 | almost everything |
| `.c-block--mod .c-block__el`, `.c-block[aria-x]` | 0,2,0 | variant reaching a part, state |
| `.c-table .c-table__num` | 0,2,0 | beat an element rule inside the block |
| `.c-shell[data-collapsed="true"] .c-sidebar__label` | 0,3,0 | the ceiling |

Above 0,3,0, restructure instead.

## 8. JavaScript

- One small file per concern, no framework required, loaded with `defer`.
- Progressive enhancement: the page works first; script adds keyboard
  shortcuts, persistence, smoother transitions. Controls that only work with
  script ship `hidden` and are revealed by it (theme picker, copy buttons).
- Storage access is always in `try/catch`; the page works in private mode.
- Never build HTML from user text with `innerHTML`; use `textContent`.

## 9. Review checklist for architecture

- [ ] No literal colours, radii, shadows or z-indexes outside token files.
- [ ] Every class is BEM and namespaced; no IDs in CSS; no tag-qualified classes.
- [ ] States use ARIA/native attributes where one exists.
- [ ] Modifiers change component tokens, not five properties.
- [ ] Logical properties only (`margin-inline`, `inset-inline-start`, `text-align: start`).
- [ ] No `!important` outside reset/utilities; no `transition: all`.
- [ ] No third-party requests; CSP-clean markup.
- [ ] `check.py` passes.
