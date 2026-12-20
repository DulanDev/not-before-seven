# CLAUDE.md

A one-page Vue 3 and TypeScript app with no backend. A shift lead says no to an energy plan, the
page turns the sentence into a rule and shows what it costs, and the plan changes only after a
person confirms.

## Read first

1. `docs/spec.md`: the screen, the look, the planner, the expected results and the four slices.
2. `CODING_STANDARDS.md`, before writing code in `src/`.
3. `docs/adr/`, before changing who does what between the AI, the code and the person.

## Commands

- While iterating: `npm run test -- <file>`.
- Before every commit: `npm run check` (lint, types, tests). It must pass.
- The page: `npm run dev`. It's usually running already in my own terminal.

## Boundaries

**Always**

- Build with the `slice-tdd` skill, one slice at a time.
- Send every AI reply through `checkReply` before using it, the recorded ones and the wrong one too.
- Let `plan` calculate every price and start time on the page. No number from the spec is typed
  into the page.

**Ask first**

- Adding a package. Vue is the only runtime dependency.
- Adding anything the spec doesn't ask for.

**Never**

- Change, skip or delete a test to make it pass. If a test looks wrong, stop and report it.
- Weaken a lint rule or a compiler setting. If a rule blocks you, stop and report it.
- Edit anything in `data/`, the spec, this file, `CODING_STANDARDS.md` or the config files, with a
  tool or with a script. (A deny rule blocks the tools for `data/`.) If one looks wrong, stop and say so.
- Commit with `--no-verify`, or rebase, reset, amend or force-push.

## Tests

- Test through three seams only: `plan(prices, machines, rules)`, `checkReply(reply, refused)` and
  `passes(reply, expected)`.
- Expected plans come from `data/expected-plans.json` and expected replies from
  `data/expected-replies.json`, never from the code's own output.
- Use the real prices in `data/`. No mocks and no snapshots.
- The page has no automated tests. Check it in the browser.

## Easy to get wrong

- Prices are in EUR per MWh, power is in kW, and one price covers 15 minutes. That's where the
  `/ 4000` comes from.
- Starts move in half hours, so one step is two prices.
- Only machines named in a rule may move. The others keep their start from the plan without rules,
  even when moving them would be a few cents cheaper.
- `latestEnd` is when the machine must be finished, not when it may start.
- A run may end at 24:00, so 22:00 is the dryer's last possible start.
- The wrong reply has a valid shape. `checkReply` returns `ok: true` and lists the extra machines.
- A recorded reply may be wrong. It stays in and shows as failed.
- Subtract first, then round: €911.26 - €893.94 shows as +€17.

## When a slice is done

The browser shows what the slice's last column says, `npm run check` passes and the slice is
committed. Tell me in one line what to look at, then start the next slice.
