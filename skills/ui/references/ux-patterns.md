# UX patterns: flows, states, words

Good interfaces are mostly good decisions about **what to show, in what order,
in which words**. This guide covers the decisions; `components.md` covers the
parts.

## Heuristics to design and review against

1. **Visibility of status**: people always know what is happening (loading,
   saved, sent, failed) and what mode they are in (test vs live).
2. **Match the real world**: their words, not the database's. "Paid", not
   `SUCCEEDED`. Dates as people say them ("Monday 3 November").
3. **Control and freedom**: undo over confirmation; Escape closes; Back works;
   drafts survive a refresh.
4. **Consistency**: same thing, same name, same place, same look.
5. **Error prevention**: constrain input (pickers, `inputmode`), confirm only
   what is destructive and irreversible, make the safe option the default.
6. **Recognition over recall**: show options, recent items, examples.
7. **Flexibility**: shortcuts for experts (`?` lists them), defaults for novices.
8. **Minimalism**: every element competes with every other; remove until it breaks.
9. **Recover from errors**: plain language, the cause, the fix, input kept.
10. **Help in context**: hints next to fields, docs links next to settings.

Plus: **Fitts** (big, close targets for frequent actions), **Hick** (fewer
choices, faster decisions), **Jakob** (people expect your site to work like the
others they use), **Doherty** (respond in under 400 ms or show progress),
**Peak-end** (make the end of a flow, the receipt, feel good).

## Page anatomy

- **App page**: page head (kicker, title, one-line aside, actions on the right),
  then content in order of importance: the hero figure, the stat strip, the
  main work surface (table, chart), secondary panels.
- **Detail page**: breadcrumb, title with status, key facts (`c-kv`), timeline
  of what happened, actions grouped by risk (destructive last, separated).
- **Settings**: sections as panels with a title and a one-line explanation;
  each row is label, current value, change action. Save per section, or
  autosave with a visible "Saved".
- **Marketing page**: one message per band, alternating rhythm (statement,
  proof, detail, price, objections, ask). Every band has a single job.

## States: design all of them

| State | Say | Show | Action |
|---|---|---|---|
| **First use / empty** | What this is and what it will hold | Illustration (`c-illo`) | The one way to fill it |
| **No results** | What was searched | The query | Clear or broaden the search |
| **Loading < 1 s** | Nothing | Nothing (avoid flicker) | — |
| **Loading 1-10 s** | Nothing or "Loading payments" | Skeleton in the shape of the content | — |
| **Long task > 10 s** | What is happening, how long | Progress with steps or percent | Cancel, or "we'll email you" |
| **Waiting on others** | "Checking with your bank" | Indeterminate progress | Safe to leave; never "failed" until it has |
| **Partial** | What loaded and what did not | The parts that work | Retry the part that failed |
| **Error** | What happened, why, what to do | Inline near the cause | Retry, fix, or contact |
| **Offline** | Changes are kept | Banner | Retry when back |
| **No permission** | Who can grant it | Locked illustration | Request access |
| **Success** | What changed, where it went | Result mark, receipt | The natural next step, undo |

`examples/states.html` shows each one.

## Forms

- One column. Labels above fields. Group with headings and fieldsets.
- Ask only what you need now; explain why for sensitive fields.
- Defaults that are right for most people. Smart formatting (spaces in card
  numbers) without blocking paste.
- Validate inline after a field is left, never while typing a first time.
- The submit button says what will happen ("Pay USD 64.00", "Create link") and
  is disabled only while submitting (then `aria-busy`), not to signal errors.
- Long forms: steps (`c-steps`) with a summary before the final submit, and
  progress that is saved.

## Transactional flows (checkout, payment, sign-in, sign-up)

- **Phone first, one 440 px column**, no navigation to leak out of the flow.
- Open with **who is asking, how much, for what** (`c-who`, `c-amount`).
- Show the environment when no real money moves (`c-env`: TEST MODE).
- Methods as a list that works without JavaScript; the most likely one first
  (by country/device).
- Idempotent submit: pressing twice never charges twice, and say so.
- **Never claim an outcome you are not sure of.** Pending is "checking", not
  "failed". Failed says why and what to try next. Paid shows a receipt.
- Sign-in: passkey first, email + password as fallback, allow paste and
  password managers, "Forgot password?" next to the field, rate-limit messages
  that say how long to wait. Never "invalid credentials" alone.
- The footer says who processed it, with privacy and help links.

## Dashboards and data-heavy tools

- Lead with the **answer**: the one figure (hero), then the few that explain it
  (stat strip), then the evidence (chart, table).
- Every number has a unit, a period ("last 30 days") and a comparison
  ("vs last month"). Show change with a sign and words, not only colour.
- Tables: filters as chips above, sort on the column people sort by, the count
  of results, pagination with totals, empty and error states inside the panel.
- Bulk actions appear when rows are selected, with the count.
- Real-time data: mark it `Live`; animate changes subtly; never reorder rows
  under the cursor.

## Destructive actions

- Prefer **undo** (a toast with "Undo" for 10 s) over a confirmation dialog for
  reversible actions.
- For irreversible ones: a dialog whose title is the question ("Revoke this API
  key?"), body says the consequence, buttons say the outcome ("Revoke key" /
  "Keep key"). For high-risk deletes, ask to type the name.
- Destructive buttons are red text or red fill *inside the confirmation only*;
  never the primary accent.

## Notifications

- Toast: confirmation of something just done. Auto-dismiss (4-10 s based on
  length), pause on hover/focus, never the only record of an error.
- Inline alert: about this page, stays until resolved.
- Banner: about the whole account or system (maintenance, billing), dismissible
  and remembered.
- Email/push: only what the person would want to be interrupted for.

## Search and filtering

- Search is always visible on data pages; `/` focuses it.
- Results update as you type for local data; on Enter for server queries.
- Show active filters as removable chips with a "Clear all".
- Zero results: say what was searched and suggest the broader query.

## Onboarding

- Show the product working as soon as possible (sample data, test mode).
- A checklist of 3-5 steps with progress, dismissible, resumable.
- Teach in context (empty states, hints), not with tours that block the UI.

## Writing for interfaces

Apply `content-and-voice.md` and `emotional-design.md` to every state:
the objective is truthful clarity and dignity, not an artificially cheerful
tone. Trust is earned by accuracy, recovery and informed agency.

- **Plain, short, specific.** "Payouts arrive in 1 to 2 working days" beats
  "Funds will be disbursed in accordance with the payout schedule".
- Sentence case. No ALL CAPS sentences. No exclamation marks in errors.
- **Buttons are verbs + object**: "Export CSV", "Invite member". The same verb
  in the title, the button and the toast ("Delete project?" / "Delete project" /
  "Project deleted").
- **Errors**: what happened + why (if known) + what to do. No blame, no codes
  without words, no "Oops". "That card was declined by the bank. Try another
  card or call the bank." not "Error 402".
- **Empty states**: what it is + what to do. Not "No data".
- Numbers: digits, thousands separators, units, currencies; relative times for
  the recent past ("2 h ago") with the exact time on hover/title.
- Be consistent with terms: pick "sign in" (not login/log on), "payment" (not
  transaction/charge) and keep them.
- Write for translation: no idioms, no text in images, no concatenated strings.

## Marketing pages

- Masthead: one sentence of value (what + for whom + outcome), a lede that
  proves it, one primary call to action, a secondary that lets people look.
- Proof early (logos, a number, a quote). Features as outcomes, not specs.
- Pricing that can be understood in 10 seconds; the recommended plan marked
  with a word, not just colour.
- FAQ answers objections (cost, effort, lock-in, security).
- End with the same call to action as the masthead.
- Performance is design: the page renders in under a second on a phone.
