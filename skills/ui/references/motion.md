# Motion: interface animation and motion graphics

Motion is information about change: where something came from, where it went,
what caused what, that the system heard you. If an animation explains nothing,
remove it.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 120 ms | hover, press, colour, small fades |
| `--duration-base` | 200 ms | menus, toggles, tooltips, tabs indicator |
| `--duration-slow` | 320 ms | dialogs, drawers, toasts in, panels |
| `--duration-slower` | 480 ms | page-level and view transitions, flips |
| `--duration-story` | 1200 ms | motion graphics and hero sequences only |
| `--stagger` | 40 ms | delay between items in a group |
| `--ease-standard` | cubic-bezier(.2,0,0,1) | most UI movement |
| `--ease-enter` | cubic-bezier(.05,.7,.1,1) | things arriving (decelerate) |
| `--ease-exit` | cubic-bezier(.3,0,.8,.15) | things leaving (accelerate) |
| `--ease-spring` | `linear()` spring | toggles, playful confirmations |
| `--ease-linear` | linear | progress, loops, scroll-linked |
| `--motion-distance` | 8 px | default travel for enter/exit |

Bigger and farther = longer. Exits are faster than entrances (about 70%).
Anything a person triggers responds within 100 ms and settles under 300 ms.

## Principles

1. **Responsive**: feedback starts on press (`:active` translate 1 px), not on release.
2. **Continuous**: elements move from where they are to where they go; nothing
   teleports if it can travel. Use view transitions for layout changes.
3. **Directional**: enter from the direction of the cause (a sheet from the
   bottom, a drawer from its side, a menu from its trigger:
   `transform-origin` at the trigger).
4. **Choreographed**: related items move together; groups stagger by
   `--stagger`, capped (8 items max) so long lists never wait.
5. **Hierarchy**: the most important element moves first and most; supporting
   elements fade.
6. **Interruptible**: transitions (not keyframes) for state changes, so a second
   click reverses smoothly from mid-flight.
7. **Calm**: no bounce on serious things (money, errors); spring only on small
   affirmative toggles.

## Performance

- Animate **`transform` and `opacity`** (and `filter` sparingly). Never animate
  `width`, `height`, `top`, `left`, `margin` per frame; for height use
  `interpolate-size: allow-keywords` + `height: auto` or `::details-content`
  (the kit's disclosure does this) or a grid `0fr → 1fr` trick.
- Use the individual transform properties (`translate`, `scale`, `rotate`) so
  states compose without overwriting each other.
- `will-change` only on elements that are about to animate, and remove it after.
- Pause anything off-screen (`IntersectionObserver`) or in a hidden tab.
- Test on a low-end phone with CPU throttling (DevTools 4× or 6×).

## Reduced motion

`prefers-reduced-motion: reduce` (or `data-motion="reduce"`) is honoured in
tokens: durations collapse to 1 ms, `--motion-distance` and `--stagger` go to
zero. Continuous loops (marquee, spin, drift, flow) stop. That means:

- State changes are still visible (colour and opacity still change).
- Travel, parallax, zoom, tilt and spin are removed.
- Motion graphics rest on their final, meaningful frame.
- Do not remove *essential* motion (a progress bar still progresses).

`data-motion="full"` lets a person opt back in on a site that defaults to less.

## Patterns in the kit

| Pattern | How | Where |
|---|---|---|
| Hover/press | transition colours + 1 px translate | `.c-button` |
| Menu open | `c-pop-in` from the trigger, scale .97 → 1 | `.c-menu__panel` |
| Dialog | fade + rise; bottom sheet slide on phones | `.c-dialog` |
| Toast | rise in, fade out; region is `aria-live` | `.c-toast` |
| Tabs indicator | `scale` from 0 to 1 on the active tab | `.c-tabs__tab::after` |
| Accordion | `::details-content` block-size transition | `.c-disclosure` |
| Switch | spring translate of the knob | `.c-switch` |
| Stagger | `.c-stagger` on the parent, index from `:nth-child` | lists |
| Arrive | `.c-arrive` on a hero group, one load-in, reduced-motion safe | masthead copy |
| Scroll reveal | `animation-timeline: view()` | `.c-reveal` |
| View transitions | same-document `startViewTransition`, cross-document `@view-transition` | theme switch, page links |
| Skeleton loading | solid opacity pulse, off when reduced | `.c-skeleton` |
| Outcome draw | stroke-dashoffset on the check | `.c-result--draw` |

## View transitions

- **Same document**: wrap the DOM change in `document.startViewTransition(fn)`.
  Give moving elements a unique `view-transition-name` (unique per page). The
  browser cross-fades the rest. Skip it when motion is reduced.
- **Across pages**: `@view-transition { navigation: auto; }` (inside a
  `prefers-reduced-motion: no-preference` query) gives same-origin navigations
  a cross-fade. Name persistent elements (header, sidebar) so they stay put.
- Customise with `::view-transition-old(name)` / `::view-transition-new(name)`.

## Motion graphics (product explainers, heroes, loaders)

Build them from **SVG + CSS keyframes + tokens**, not video or a runtime
library: they are crisp, themeable, tiny, accessible and pausable.

1. **Storyboard** in 3-5 beats (e.g. depart → travel → arrive → confirm). Each
   beat maps to a keyframe percentage of one loop.
2. **One loop variable** (`--loop: 4.8s`) drives every element so timing stays
   in sync. Use `animation-delay` or keyframe percentages, not separate
   durations.
3. **Paths**: `offset-path: path(...)` moves an object along the same path the
   trail draws (`stroke-dasharray` + `stroke-dashoffset`).
4. **Easing per beat**: travel uses `--ease-standard`, arrivals `--ease-spring`,
   confirmations `--ease-enter`.
5. **Hold** the meaningful final frame (≈ 20-30% of the loop) so people can read it.
6. **Accessibility**: `role="img"` + a title that tells the story; a
   **pause/play button** if it loops longer than 5 s (WCAG 2.2.2); the final
   frame under reduced motion; no flashing (WCAG 2.3.1).
7. **Theme**: every fill and stroke is a token.

See `examples/motion.html` (`.c-mograph`).

## Easing cheat sheet

- Appear: opacity 0 → 1 + translate 8 px → 0, `--duration-slow`, `--ease-enter`.
- Disappear: opacity → 0 + translate 4 px, `--duration-base`, `--ease-exit`.
- Expand/collapse: height + opacity, `--duration-slow`, `--ease-standard`.
- Move/reorder: view transition or FLIP, `--duration-slow`, `--ease-standard`.
- Attention (once, rarely): a 2-step scale 1 → 1.04 → 1, never shake for errors
  (it is inaccessible and feels punitive); use text.

## Checklist

- [ ] Every animation explains a change. The one exception is a single orchestrated load-in (`c-arrive`, 8 children max) on a hero; no other element animates on load.
- [ ] Durations and easings come from tokens.
- [ ] Only transform/opacity animate per frame.
- [ ] Reduced motion tested: meaning kept, travel gone, loops stopped.
- [ ] Anything looping > 5 s can be paused.
- [ ] Nothing flashes more than 3 times per second.
