# Components: the catalogue

Class names are the contract. Each entry says **what it is for, when not to use
it, the markup, and the accessibility it needs**. Live versions are in
`examples/index.html#components`; the CSS file header for each block lists
anatomy, variants and states.

## Layout objects (`objects.css`)

| Object | For | Knobs |
|---|---|---|
| `o-container` | Bounded, centred page column | `--narrow` 720, `--column` 440, `--wide` 1440 |
| `o-stack` | Vertical rhythm between siblings | `--2xs` `--xs` `--sm` `--lg` `--xl` `--section` |
| `o-cluster` | Wrapping row: toolbars, tags, actions | `--lg` `--between` `--end` `--center` `--baseline` |
| `o-grid` | Auto-fitting columns | `--sm` (11rem) `--lg` (22rem) `--2` (2-col) `--3` (3-col, no orphans) `--gap-lg` |
| `o-split` | Sidebar + main, stacks by itself | `--end` puts the sidebar last |
| `o-switcher` | Row that becomes a column under 40rem | |
| `o-center` | Centred measure | `--text` |
| `o-cover` | Vertically centre one thing in a tall box | `.o-cover__center` |
| `o-frame` | Aspect-ratio media | `--square` `--wide` |
| `o-reel` | Horizontal scroller with snap | |
| `o-query` | Makes the element a size container | |

## Actions

**Button** `c-button` · `--primary` `--quiet` `--danger` `--sm` `--lg` `--icon` `--block` · `__icon` `__label` · `c-button-group`
- Default is the secondary (outlined) button. One `--primary` per view.
- `--danger` for destructive; `--danger.--primary` only inside a confirmation.
- `--icon` needs `aria-label`. Toggle with `aria-pressed`. Loading with `aria-busy="true"` (keeps width, shows a spinner).
- Labels are verbs that say the outcome: "Save changes", "Pay USD 64.00", "Revoke key". Never "OK", "Submit", "Click here".

## Forms

**Field** `c-field` > `__label` (+ `__optional`) · `__hint` · control · `__error`
**Controls** `c-input` (`--mono`) · `c-select` · `c-textarea` (grows with `field-sizing`) · `c-input-group` > `__affix` · `c-check` (checkbox/radio row, `__text`, `__hint`) · `c-switch` (`role="switch"`) · `c-choice` (radio/checkbox as a card: plans, payment methods; `__body` `__title` `__meta` `__icon`) · `c-fieldset` > `__legend` · `c-form-grid` (`--tight`, `__full`)
- A switch applies immediately; a checkbox applies on submit.
- Use `c-choice` for 2-5 options that need explanation; `c-select` for 6+.
- See `accessibility.md#forms` for the full markup.

## Surfaces

**Panel** `c-panel` > `__head` (`__title`, `__meta`) · `__body` (`--flush`) · `__foot` · `--sunken` `--keep`
- The grouped section card of apps. One per section. Lists and tables go in `__body--flush` or directly after `__head`.
- Dissolves into the page on phones unless `--keep`.

**Card** `c-card` > `__media` `__icon` `__title` `__body` `__foot` `__eyebrow` `__preview` `__go` · `--featured` `--link` `--compare`

`c-card__eyebrow` is a quiet mono label above the title ("Compare", "01 · Source"). `c-card__preview` is a sunken inset that shows the thing itself (a log tail, a status line): it is a well, not a nested card, so it never contains another card; mark it `aria-hidden` unless its text matters. `c-card--compare` is the compact whole-card link (eyebrow, title, one line, `c-card__go` arrow) for comparisons, guides and integrations.
- Content and marketing: features, pricing, articles. `--link` makes the whole card clickable via the title's link (one link, one tab stop).

**Key/value** `c-kv` > `__key` (`<dt>`) `__value` (`<dd>`): details panes; stacks in narrow containers.
**List** `c-list` > `__item` > optional inline SVG icon + `__main` (`__title`, `__meta`) · `--interactive`: settings rows, people, activity. Direct SVG icons are sized by the component; do not borrow sidebar icon classes.
**Divider** `c-divider`: a hairline with an optional word ("or").

## Data

**Table** `c-table-wrap` > `table.c-table` · cells `__num` `__mono` `__wrap` `__actions` `__muted` · `--dense` `--striped` `--sticky` · `th[aria-sort] > button`
- Numbers right-aligned, mono, with currency. Status cells use `c-status`. Row actions at the end, as quiet icon buttons or a menu.
- Long tables: sticky head, pagination or "load more" with a count, filters above as chips.

**Hero** `c-hero` > `__text` (`__label`, `__figure`, `__unit`, `__caption`) + one action. The one number that matters. At most one per page.
**Stats** `c-stats` > `__item` > `__label` `__value` `__foot`: several figures in one strip. Use `c-delta--up|--down` for change (sign + word, not colour alone).
**Money** `c-money` > `__currency`. **Avatar** `c-avatar` (`--sm` `--lg` `--square`), `c-avatar-group`.
**Timeline** `c-timeline` > `__item` (`--ok` `--bad` `--accent`) > `__dot` + `__title` `__meta`.
**Chart** `c-chart` > `svg.c-chart__svg` (`__grid` `__axis` `__line` `__area` `__bar` `__point` `__label`), `__legend` > `__key`, series `c-chart__s1..s4`; `c-spark` sparkline. See `diagrams.md#charts`.

## Feedback

**Status** `c-status` `--ok` `--warn` `--bad` `--info` `--live`: a word on a tint with a dot. 20 px tall, 4 px corners.
**Badge** `c-badge` (`--accent`): counts only.
**Chip** `c-chip` (+ `aria-pressed` or `aria-current`, `__remove`): filters and tokens.
**Environment** `c-env` (`--live`): TEST/LIVE marker; safety information, always visible.
**Alert** `c-alert` `--ok` `--warn` `--bad` `--neutral` > `__icon` `__title` `__body` `__actions`: inline messages. `role="alert"` only for blocking errors.
**Toast** `c-toast-region` > `c-toast` (`--ok` `--bad` `--info`): via `ui.toast(text, {tone})`. Brief confirmations of something that already happened; never the only record of an error; never needs an action to dismiss in time.
**Tooltip** `c-tooltip` > trigger + `__bubble[role=tooltip]`: supplementary hints only.
**Progress** `c-progress` (`--indeterminate`, `--ok|warn|bad`, set `--progress` via CSSOM), `c-spinner`, `c-skeleton` (`--short` `--circle` `--block`), `c-orbit` (a branded loader).
**Empty state** `c-empty` > `__art` `__title` `__body` `__action`: what this is, why empty, one next step.
**Result** `c-result` (`--bad` `--wait` `--draw`): the big mark on outcome pages.

## Navigation

**Skip link** `c-skip-link`: first element in `<body>`.
**App shell** `c-shell` (`data-collapsed`) > `c-sidebar` + `c-shell__main` > `c-shell__content`. Sidebar: `__top` (`__brand`, `__mark`, `__wordmark`, `c-env`), `__nav` > `__group-label` + `__group` > `__item[aria-current]` (`__icon`, `__label`, `c-badge`), `__foot` (`c-account`, `__collapse[data-ui=sidebar-toggle]`). On phones the sidebar is a drawer: `c-shell__bar` (`c-shell__menu[data-ui=nav-open]`, `c-shell__bar-brand`, a `c-status`), `aside#nav`, `c-sidebar__close[data-ui=nav-close]` as its first child, and `c-shell__scrim` after it. Shell parts (`components/shell.css`): `c-sidebar__top--bar` + `c-sidebar__brand--lg` (brand with the collapse control in the head), `c-sidebar--pinned` (hairline under the head), `c-sidebar--roomy` (44 px rows), `c-account__sub--mono` and `c-account__chevron` (account block), `c-topbar` (`__tools`) with `c-breadcrumb`, `c-command` (`__key`) and a `c-status`, `c-page-head__meta` / `__id` / `__prov` (identity and provenance rows) and `c-datanote` (`__title`: what the totals cover). Fill-height workspaces (console, agent) skip the top bar and page head.
**Account menu** `c-account` (a `details.c-menu`) > `__trigger` (`__text` > `__name` `__sub`) + `c-menu__panel` with Appearance and Sign out.
**Site header** `c-site-header` > `__inner` > `__brand` (`__icon` when needed) `__nav` (`__link`) `__actions` `__menu` (phone). `--quiet` (add `data-ui="header"`) drops the hairline and blur until the page scrolls, mutes the links, marks the current page with a short underline, and pairs one `c-button--quiet` (Sign in) with one primary button. Without script the hairline simply stays.
**Site footer** `c-site-footer` > `__grid` (`__title`, `__links`) `__base`.
**Page head** `c-page-head` > `__text` (`__kicker`, `__title`, `__aside`) + `__actions`.
**Tabs** `c-tabs[data-ui=tabs]` > `__list[role=tablist]` > `__tab[role=tab]`, `__panel[role=tabpanel]`. Page-level tabs are links with `aria-current`.
**Segmented** `c-segmented` (`--block`) > `__option` > `input[type=radio]` + `__label`: 2-5 mutually exclusive views or settings (also the theme picker).
**Menu** `c-menu[data-ui=menu]` (a `<details>`) > `summary` + `__panel` > `__item` (`--danger`) `__label` `__sep` `__head` `__section`.
**Breadcrumb** `c-breadcrumb` > `__list` > `__item` (last has `aria-current="page"`).
**Pagination** `c-pagination` > `__pages` > `__page[aria-current]`. Always show the total.
**Steps** `c-steps` > `__item` (`data-state="done"`, `aria-current="step"`) > `__label`.
**TOC** `c-toc` > `__title` `__list` > `__link[aria-current]`.

## Overlays

**Dialog** `dialog.c-dialog` (`--lg`, `data-dismiss="backdrop"`) > `__head` (`__title`, `__close`) `__body` `__foot`. Becomes a bottom sheet on phones.
**Drawer** `dialog.c-drawer`: side sheet for details and filters.
- Use a dialog for a decision that blocks; a drawer for detail you can close; a page for anything with more than one step.

## Content

**Prose** `c-prose` (`--sm`): long text from Markdown/CMS. **Lede** `c-lede`. **Overline** `c-overline`.
**Code** `c-code` > `__bar` (+ copy button) `__pre`, token classes `tok-k|s|n|c|f|p`. **Kbd** `c-kbd`.
**Disclosure** `c-disclosure` > `__summary` `__body`. FAQs; `name="group"` makes an exclusive accordion.
**Quote** `c-quote` > `__text` `__by`.

## Public and transactional

**Band** `c-band` (`--tight` `--sunken` `--surface`) > `__head` (`--center`) `__title`. **Masthead** `c-masthead` (`--split` > `__grid` > `__copy` (`__eyebrow` `__title` `__lede` `__actions` `__proof`) + `__stage`) or centered `__inner` (`__eyebrow` `__title` `__lede` `__actions` `__media`). **Showcase** `c-showcase` > `__frame` > `__bar` (`__title`) + `__body` (`__lead` `__figure` `__unit` `__sub` `__metrics` `__rows`). **Feature** `c-feature`. **Pricing** `c-pricing` (cards inside, `c-card--featured`), `__price` `__amount` `__period` `__list`. **Logo cloud** `c-logo-cloud` in a `c-marquee`. **CTA** `c-cta`. **Flow** `c-flow` (an `<ol>`) > `__item` `__title` `__body`: a numbered process as one grouped strip with hairline dividers, each item optionally holding a `c-card__preview`. Not the progress stepper `c-steps` in Navigation.
**Transactional** `c-page-center` > `c-sheet` > `__section` (`__hero`) `__foot`; `c-who` (who is asking), `c-amount`, `c-receipt` (`__key` `__value` `__total`).

## Dense tools (workspace.css)

**Toolbar** `c-toolbar` > `__group` `__sep` `__spacer`: one dense row of search, filters and actions.
**Search** `c-search` > `__icon` + `input.__input` + `kbd.__key`: search with its shortcut.
**Score** `c-score--1..5` (five spans): risk, health or confidence; always print the number beside it.
**Bulk bar** `c-bulkbar` > `__count` + actions: shows when rows are selected.
**Workspace** `c-workspace` > `__main` + `__detail`: the list beside the selected record; stacks under 72rem.
**Detail** `c-detail__head`, `__title`, `__section`, `__label`.
**Tables** add `c-table-wrap--scroll` for a scrolling body with a sticky head, `c-table__check` for selection, `c-table__optional` / `__secondary` for priority columns. See `density.md`.

## Touch (touch.css)

**App bar** `c-appbar` > `__lead` `__title` `__trail`; **large title** `c-largetitle` hands over to it on scroll.
**Grouped list** `c-group` > `__title`, `__list` (`--plain`) > `li` > `__row` (`a`, `button` or `label`) > `__icon` (`--ok|warn|bad|info`), `__text` > `__label` `__sub`, `__value`, `__chevron`; `__note`.
**Tab bar** `c-tabbar` (`--column`) > `__item[aria-current]` > `__icon` + label; `c-tabbar-spacer`.
**Floating action** `c-fab` (`--column`) > svg + `__label`.
**Sheet** `dialog.c-dialog.c-dialog--sheet[data-ui=sheet][data-detent]` > `__grabber` (a button).
**Hero card** `c-hero--card` stays rounded on phones. **Seed well** `input.c-seed[type=color][data-ui=seed]`.
Ripples (`c-ripple__wave`) are added by `ui.js` inside `data-feel="tonal"`. See `feel.md`.

## Voice

**Voice assistant** `c-voice` (`--page`, `data-state`, `data-mode`) > `__main` (`__stage` > `__halo` + `canvas.__orb`, `__state` > `__dot` + label + `__timer`, `__caption` > `__interim`, `__controls` > `__mic` + `__side-button`, `__suggestions`, `__type`, `__hint`) and `__side` (`__log` > `__turn--user|--assistant|--action` > `__who` `__text`, `__editor`). `__only-chat` / `__only-dictation` show per mode. See `voice.md`.

## Agents (agent.css)

**Agent runs** `c-agent` > `__runs` (`c-runlist` > `__group`, `__item[aria-current]` > `__title` `__meta` `__state`), `__run` (`c-run` > `__head` > `__goal` `__title` `__facts` `__controls`; `__scroll` > `__section` > `__label`; `__composer`), `__context` (sources with `c-cite`, permissions, `c-budget`, memory). Inside the run: `c-plan` > `__step--done|active|waiting|failed|skipped`; `c-stream` > `c-step--thought|tool|edit|message|steer|gate|error`; `c-approval` (`--approved`, `--rejected`) for gates; `c-diff` for edits. Use for any screen where software acts on someone's behalf. Not for a plain chat: use `c-voice` or a simple log. See `agents.md`.

## Orb (orb.css + js/orb.js)

**Orb** `c-orb[data-ui="orb"]` (`--faint`) > `canvas.c-orb__canvas`, optional `__label`. A simulated globe of points with satellites, ground links and signal beams. Decorative; one per view. See `3d.md`.

## Terminal, diagrams, art, motion, 3D

`c-terminal` (see `terminal.md`), `c-diagram` (see `diagrams.md`), `c-art` and `c-illo` and `c-mark` (see `art.md`), `c-reveal` `c-stagger` `c-tilt` `c-flip` `c-marquee` `c-ease` (see `motion.md`), `c-scene` `c-cube` `c-canvas-stage` (see `3d.md`).

## Choosing between similar things

| Need | Use | Not |
|---|---|---|
| Confirm something happened | toast | alert, dialog |
| Explain a problem on this page | alert | toast |
| Block until a decision | dialog | toast, alert |
| Show more detail of a row | drawer or a detail page | dialog |
| 2-5 exclusive options, visible | segmented or radios / `c-choice` | select |
| 6+ options | select (or combobox with search for 20+) | radios |
| On/off that applies now | switch | checkbox |
| Several figures | one `c-stats` strip | a card per figure |
| The one figure | `c-hero` | a big card |
| Navigate between pages | links, `aria-current` | ARIA tabs |
| Switch views in place | tabs or segmented | links |
