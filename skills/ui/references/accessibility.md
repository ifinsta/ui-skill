# Accessibility: WCAG 2.2 AA by construction

Accessibility is not a review step; it is how the markup is written. Semantic
HTML gives most of it for free. ARIA fills gaps and never replaces a native
element that already does the job.

## The non-negotiables

1. **Semantic structure**: one `<h1>`, headings in order, landmarks (`header`,
   `nav` with a label, `main id="main"`, `aside`, `footer`), lists for lists,
   tables for tabular data with `<th scope>`.
2. **Skip link** as the first focusable element: `<a class="c-skip-link" href="#main">`.
3. **Every control has an accessible name**: visible `<label for>`, or
   `aria-label` for icon-only buttons. Placeholder is never a label.
4. **Keyboard**: everything works with Tab, Shift+Tab, Enter, Space, Escape and
   arrows where the pattern expects them. No keyboard traps. No positive
   `tabindex`.
5. **Focus is always visible**: 2 px outline in `--color-focus` at 3:1, with no
   offset (the ring hugs the element; inset `-1px`/`-2px` only where a clipping
   container would hide it). Never `outline: none` without an equal replacement. Focus is not
   obscured by sticky headers (`scroll-margin`, WCAG 2.4.11).
6. **Contrast**: 4.5:1 text, 3:1 large text, control edges, focus and meaningful
   graphics, in every theme (`contrast.py`).
7. **Not colour alone**: status words, symbols, underlines on links in text.
8. **Target size**: at least 24 × 24 CSS px (2.5.8); 44 × 44 on touch (the kit
   raises controls automatically on coarse pointers).
9. **Reflow**: works at 320 CSS px wide and 400% zoom without horizontal page
   scroll (tables and code scroll inside their own box). Text spacing can be
   increased without loss.
10. **Motion**: honour `prefers-reduced-motion`; anything that moves for more
    than 5 s can be paused; nothing flashes more than 3 times a second.
11. **Errors**: identify the field, describe the problem in text, suggest the
    fix, keep the user's input. Don't rely on red borders.
12. **Language**: `<html lang>`; mark passages in other languages with `lang`.
13. **Consistent help** (3.2.6) and **redundant entry** (3.3.7): help is in the
    same place on every page; don't make people retype what they already gave.
14. **Accessible authentication** (3.3.8): no cognitive tests; allow password
    managers and paste (`autocomplete`), offer passkeys.

## Patterns (WAI-ARIA Authoring Practices)

### Buttons and links
- A link goes somewhere (`<a href>`); a button does something (`<button type="button">`).
- Toggle: `aria-pressed="true|false"`. Busy: `aria-busy="true"` and keep it
  focusable. Disabled: prefer `aria-disabled="true"` + explanation when people
  need to discover *why* it's disabled; native `disabled` removes it from tab order.

### Forms
```html
<div class="c-field">
  <label class="c-field__label" for="email">Billing email</label>
  <p class="c-field__hint" id="email-hint">We send receipts here.</p>
  <input class="c-input" id="email" type="email" autocomplete="email"
         aria-describedby="email-hint email-err" aria-invalid="true" required>
  <p class="c-field__error" id="email-err">Enter an email with a domain, like name@example.com.</p>
</div>
```
- Group related controls in `<fieldset>` with a `<legend>`.
- Use the right `type`, `inputmode` and `autocomplete` tokens (`email`,
  `tel`, `one-time-code`, `cc-number`, `postal-code`, `current-password`...).
- Validate on submit (and on blur after the first submit). On submit with
  errors, move focus to an error summary that links to each field.
- Mark optional fields, not required ones, when most are required.

### Dialogs
- Native `<dialog>` with `showModal()`: focus moves in, background is inert,
  Escape closes, focus returns to the trigger. Label with `aria-labelledby`.
- Open with invoker commands (`commandfor` + `command="show-modal"`); `ui.js`
  polyfills older browsers.
- The first focus goes to the least destructive action or the first field.

### Menus and disclosures
- Navigation dropdowns are **disclosures** (`<details>`/`<summary>` or a button
  with `aria-expanded`), not `role="menu"`. Use `role="menu"` only for
  application-style command menus with arrow-key navigation.
- Escape closes and returns focus to the trigger (`ui.js` does this for
  `details[data-ui="menu"]`).

### Tabs
- `role="tablist"` > `role="tab"` (`aria-selected`, `aria-controls`, roving
  `tabindex`) and `role="tabpanel"` (`aria-labelledby`, `tabindex="0"`).
- Arrow keys move between tabs, Home/End jump, Tab moves into the panel.
- If tabs navigate between pages, they are links with `aria-current="page"`, not ARIA tabs.

### Tables
- `<caption>` or `aria-labelledby` to name it. `<th scope="col|row">`.
- Sortable: `aria-sort` on the `<th>`, a `<button>` inside it.
- A scrolling wrapper gets `tabindex="0"`, `role="region"` and a label so
  keyboard users can scroll it.

### Live updates
- Polite status (`role="status"`, `aria-live="polite"`) for toasts, saved
  messages, search result counts. Assertive (`role="alert"`) only for errors
  that block the task.
- Put the live region in the DOM before you write to it.

### Images, icons, SVG
- Informative `<img>` has meaningful `alt`; decorative has `alt=""`.
- Decorative inline SVG: `aria-hidden="true"`. Meaningful SVG (charts,
  diagrams): `role="img"` + `aria-labelledby` pointing at `<title>` and
  `<desc>`, and a full text alternative nearby when the content is complex.
- Canvas/WebGL: the stage has `role="img"` and a label describing what is shown,
  plus a text fallback when WebGL is unavailable.

### Tooltips
- Supplementary only. Shown on hover *and* focus, dismissible with Escape,
  hoverable, persistent while hovered (1.4.13). Never the only place a
  piece of information lives. Icon-only buttons still need `aria-label`.

## Fluctuating ability and cognitive access

WCAG conformance is the floor. People may also be using the interface while
fatigued, in pain, dizzy, interrupted, medicated, anxious, recovering or
supporting someone else. For those journeys, follow `health-inclusive-design.md`:
preserve progress, reduce interaction cost, avoid memory-only authentication,
provide flexible input and output, make timeouts non-destructive and protect
sensitive information. Do not infer a condition or force disclosure in exchange
for flexibility. Accommodations can conflict, so independent user control is
safer than a single presumed "accessibility mode".

## Testing routine (10 minutes per page)

1. Tab through everything. Is the order logical? Is focus always visible? Can you
   reach and operate every control? Can you escape every overlay?
2. Zoom to 200% and to 400% / 320 px wide. Anything cut off or overlapping?
3. Switch to contrast mode and forced colours (Chrome DevTools > Rendering >
   Emulate forced-colors).
4. Turn on reduced motion (DevTools > Rendering).
5. Screen reader pass with the one built into your system, or NVDA. Headings
   list, landmarks list, form labels, live announcements.
6. Interruption pass: stop halfway, reload or return later. Work, context and
   dignity should survive without forcing disclosure or repeated effort.
7. `python3 scripts/check.py` for the mechanical rules.

## What the gate checks and what it can't

`check.py` catches: missing lang/viewport/title, missing alt, unnamed buttons
and links, unlabelled inputs, positive tabindex, missing skip link and main,
heading count and jumps, broken id references, removed focus outlines,
third-party requests, inline styles, contrast in every theme.

It cannot judge: whether alt text is *useful*, whether the focus order makes
sense, whether an error message helps, whether a custom widget follows its
ARIA pattern. Those need a human (or you) to look and listen.
