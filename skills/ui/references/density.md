# Density: compact design for data-dense platforms

Consoles, admin and back-office tools, trading, monitoring, logs, analytics,
CRMs and developer tools are used for hours by experts who scan, compare and
act on many records. For them, **information per screen is the feature**.
Whitespace that helps a first-time visitor on a landing page slows an analyst
down. Design these platforms compact first, and keep them accessible.

Reference: `examples/console.html` (a risk review queue), and the
`data-density` axis in `assets/css/themes.css`.

## Choose the density by platform, not by page

| Platform | Density | Text | Controls / rows | Example |
|---|---|---|---|---|
| Consoles, admin, back office, trading, monitoring, logs, BI (opt in) | **compact** | 13 px (12 px secondary) | 28 px on pointer devices, 44 px on touch | `console.html` |
| Everything else: product apps, dashboards, public, transactional, reading | **comfortable (default)** | 16 px | 44 px | `dashboard.html`, `checkout.html` |
| Reading-heavy, POS, outdoor, low-vision comfort | **spacious** | 18 px | 48 px | `appearance.html` |

The default changed from 14 px / 36 px to 16 px / 44 px so that readable text and
generous targets need no opt-in (`references/visual-accessibility.md`). `data-density="comfortable"`
still works and means the default.

Set it once on `<html data-density="compact">` (or on one panel). Let people
change it: offer Compact / Comfortable / Spacious in the account menu
(`data-ui="pref" data-axis="density"`), remember the choice, and default to
the platform's density.

## What the compact tokens do

| Token | Default | Compact | Used by |
|---|---|---|---|
| `--density-text` / `-sm` | 16 / 14 px | 13 / 12 px | body, table cells, buttons, labels |
| `--density-control` | 44 px | 28 px | buttons, inputs, selects, search |
| `--density-row` | 12 px | 4 px | table cell, list and key/value padding (28 px rows) |
| `--density-pad` | 16 px | 12 px | panel and cell side padding |
| `--density-gap` / `-sm` | 24 / 12 px | 16 / 8 px | between sections / items |
| `--density-title` | 22 px | 18 px | page titles |
| `--density-figure`, `--density-hero` | 20, 44 px | 18, 24 px | stat strips, the hero figure |
| `--density-item`, `--density-tab`, `--density-chip` | 32, 40, 28 px | 28, 32, 24 px | nav and menu items, tabs, chips |
| `--density-sidebar`, `--density-icon` | 240, 16 px | 192, 14 px | the shell |

Components read these tokens; nothing in a page should hard-code a smaller
size to "make it compact". If a component does not shrink, fix the component.

## Rules for compact interfaces

**Structure**
1. **Reduce chrome, not content.** Shrink paddings, headers and gaps; never
   shrink data below 12 px or drop columns people rely on.
2. **One continuous work surface.** Panels with hairline rows; no cards inside
   panels; no decorative art behind data.
3. **Master/detail over navigation.** Keep the list and the selected record
   side by side (`c-workspace`) so people never lose their place.
4. **Sticky context.** Sticky table heads, sticky detail panes, sticky
   filters. The page scrolls the data, not the controls.
5. **Everything for the task on one screen** at 1440 × 900: summary strip,
   filters, at least 15 rows, and the selected record.

**Tables (the heart of dense tools)**
6. 28 px rows, 13 px text, tabular figures, numbers right-aligned with their
   unit, ids in mono and never broken.
7. **Priority columns:** mark cells `c-table__optional` (hidden first) and
   `c-table__secondary` (hidden next). Container queries hide them when the
   table's own box is narrow, so primary data (status, amount) is never cut off.
8. Show the count and the sort ("248 · sorted by time held"). Offer column
   choice and saved views; remember them.
9. The selected row has a tint **and** an accent edge; the active row is
   focusable and keyboard-movable.
10. Use compact encodings: a status word on an 18 px tint, a five-step score
    (`c-score`) **with its number**, sparklines in stat cells, relative times
    with exact times in `datetime`.

**Interaction**
11. **Keyboard first:** `/` search, `j`/`k` move, `x` select, letter
    shortcuts for frequent actions, `?` to list them. Show the shortcuts in
    the UI (`c-kbd`) where people look.
12. **Bulk actions** appear when rows are selected (`c-bulkbar`), with the count.
13. **Inline over modal:** edit in place or in the detail pane; reserve dialogs
    for irreversible actions.
14. **Filters as chips** with counts, plus one search field that accepts
    references, emails and amounts.

**Density without losing accessibility**
15. Targets stay at least **24 × 24 px** (WCAG 2.5.8): 28 px controls pass;
    checkboxes and icon buttons sit inside 28 px rows. On touch (`pointer:
    coarse`) controls grow to 44 px automatically.
16. Contrast is unchanged: 4.5:1 for 12-13 px text in every theme.
17. Focus rings stay 2 px and visible; never trimmed to save space.
18. Text reflows at 200% zoom; tables scroll inside their own box.
19. The density choice is the person's: never lock it.

**Performance**
20. Long lists: paginate or virtualise; `content-visibility: auto` with
    `contain-intrinsic-size` on off-screen rows; no layout work on scroll.

## Compact checklist

- [ ] `data-density` chosen for the platform, switchable, remembered.
- [ ] 15+ rows, filters, summary and the selected record visible at 1440 × 900.
- [ ] Primary columns never clipped; secondary columns marked and step aside.
- [ ] Keyboard: search, move, select, act; shortcuts shown.
- [ ] Bulk bar with count; sticky head and detail.
- [ ] 24 px targets, 4.5:1 text, visible focus, 44 px on touch.
- [ ] Looked at in compact, default and roomy, light and dark.
