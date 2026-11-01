# Terminal design: CLIs, TUIs and terminal output on the web

The terminal is an interface with a 16-colour palette you do not control, a
background you cannot see, a width you must ask for, and output that is piped
into other programs as often as it is read. Design for all four.

A reference implementation is `examples/cli/demo.py` (standard library only).

## Output: people and programs

- **stdout is data, stderr is conversation.** Results go to stdout; progress,
  hints, warnings and prompts go to stderr. `tool list | grep x` must work.
- **Machine mode**: `--json` (stable keys, no colour, no decoration), and/or
  `--plain` for line-oriented text. Never change machine output without a
  version bump.
- **Exit codes**: 0 success, 1 failure, 2 usage error, 130 interrupted (Ctrl+C).
  Document any others.
- **Quiet by default when piped**; `-q` to silence, `-v`/`--verbose` for detail.

## Colour

- Use **semantic roles**, not colour names: ok, warn, bad, info, accent, dim,
  bold, code. Map roles to the 8 basic ANSI colours (`31` red, `32` green,
  `33` yellow, `34` blue, `35` magenta, `36` cyan) so the user's terminal theme
  decides the exact shade and it stays legible on their background. Avoid
  true-colour (`38;2;r;g;b`) for text: you don't know the background.
- Never use `30` black or `37` white for text, and never set a background
  colour for whole lines; one of them will be invisible on someone's theme.
- **Turn colour off** when: `NO_COLOR` is set (any value), stdout/stderr is not
  a TTY (check each stream separately), `TERM=dumb`, or `--no-color`. Turn it
  on with `FORCE_COLOR` or `--color=always` (CI logs that render ANSI).
- **Meaning never depends on colour.** Every status has a word and a symbol:
  `✓ healthy`, `! degraded`, `✗ down`. With colour off the output still reads.
- Bold for headings and the one thing that matters; dim (`2`) for secondary
  detail (timings, hints, table headers). That is usually all the hierarchy you need.

## Symbols and Unicode

| Role | Unicode | ASCII fallback |
|---|---|---|
| ok | ✓ | + or [ok] |
| bad | ✗ | x or [error] |
| warn | ! or ⚠ (ambiguous width; prefer !) | ! |
| info / pointer | › ▸ | > |
| bullet | • | * |
| spinner | ⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏ | \| / - \\ |
| bar | █ ░ | # . |

Fall back to ASCII when the stream encoding is not UTF-8 (Windows consoles,
some CI). Avoid emoji in output: inconsistent width breaks alignment and many
screen readers read them aloud verbosely.

## Layout

- Ask for the width (`shutil.get_terminal_size`, `process.stdout.columns`),
  default to 80, and cap prose at 100 columns.
- **Tables**: left-align text, right-align numbers, two spaces between columns,
  a dim header row, no box borders for simple lists. Truncate the widest text
  column with `…`, never the ids. Pad *before* colouring (escape codes have
  no width).
- **Sections**: a bold heading, content indented two spaces, a blank line between.
- **Lists of results**: one per line so `grep`, `wc -l` and `head` work.

## Progress

- Under 1 s: print nothing until done. 1-10 s: a spinner with what is happening.
  Longer: a bar with counts (`3/4`) or percent and, if known, time left.
- Animate only when stderr is a TTY. In CI, print one line per completed step.
- Redraw a single line with `\r` and clear with `\x1b[2K`; never leave a
  half-drawn bar behind on error or Ctrl+C.
- Finish with a summary: what changed, where, and how to undo it.

## Errors

```
error: upload refused: the bucket static-eu is read-only
  why   the deploy key has the role viewer
  fix   grant writer:  tool keys grant deploy --role writer
  docs  https://example.com/docs/deploy#permissions
```

- Lowercase `error:` prefix (bold red), then what failed in plain words.
- Then the cause, a command that fixes it (copyable), and a docs link.
- No stack traces unless `--debug`; write them to a log file and print its path.
- Typo in a command: suggest the closest one ("Did you mean `deploy`?").

## Help

- `tool`, `tool -h`, `tool --help`, `tool help <cmd>` all work.
- Order: usage line, one-sentence description, commands, options (short and
  long, default values), **examples last** (people copy them).
- Keep option names conventional: `-h --help`, `-v --verbose`, `-q --quiet`,
  `-o --output`, `-f --force`, `-n --dry-run`, `--json`, `--no-color`, `--version`.
- No command at all: show help on stderr and exit 2.

## Interaction

- Prompts only when stdin is a TTY; otherwise require flags and fail clearly.
- Every prompt has a non-interactive flag equivalent (`--yes`, `--name x`).
- Destructive actions confirm, showing exactly what will happen; `--force` skips.
- Secrets are read without echo and never printed back.
- Support Ctrl+C at any point: clean up, restore the cursor, exit 130.

## TUIs (full-screen)

- Box-drawing frames, one focused pane (bright frame or inverse title), others dim.
- A key legend on the last line (`↑↓ move  enter open  q quit`); `?` for full help.
- Mouse is optional; everything works by keyboard. Vim keys as a bonus, not a requirement.
- Respect the terminal's colours and background; restore the screen on exit
  (alternate screen buffer).
- Resize gracefully; below a minimum size, say "Make the window at least 80×24".

## Accessibility in the terminal

- Screen-reader users often run with `NO_COLOR` and read line by line: put the
  key fact first on each line, avoid decorative ASCII art in normal output,
  provide `--plain`.
- Do not encode state only in colour or position.
- Avoid constant redraws (spinners) when `TERM=dumb` or not a TTY; they flood
  braille displays and logs.

## Terminal on the web (`c-terminal`)

- Real text in a `<pre>`, never an image. `tabindex="0"` so the scroll box is
  keyboard reachable.
- The prompt is decoration (`.c-terminal__prompt`, `user-select: none`) so copy
  gives runnable commands.
- ANSI roles map to `.t-red .t-green .t-yellow .t-blue .t-magenta .t-cyan .t-dim
  .t-bold .t-ul .t-inverse`, coloured by `--color-term-*`, re-tuned per theme to
  pass 4.5:1 (checked by `contrast.py`).
- It follows the page theme; add `data-theme="dark"` for an always-dark terminal.
- Show real output from the real tool, or output generated by the same code.
