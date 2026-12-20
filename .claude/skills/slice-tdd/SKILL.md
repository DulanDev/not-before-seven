---
name: slice-tdd
description: Test-first build loop for this repo. Use when building a slice from docs/spec.md or changing src/domain.
---

# Slice TDD

Build one slice from the "Slices" table in `docs/spec.md` at a time, from the logic to the page.

## The loop

1. **Red.** Write one test from the slice's "Tests first" column and run it. Done when it fails because the behaviour is missing, not because of a typo or an import.
2. **Green.** Write just enough code to pass. Done when every test passes.
3. Repeat until the column is covered.
4. **Page.** Connect the result to the page. Done when the browser shows what the slice's last column says.
5. **Check.** Run `npm run check`. Done when it passes.
6. **Commit** the slice, with its tests.

## Rules

The test rules are in `CLAUDE.md`. For this loop:

- **The seams are agreed**, so start with the first test without asking.
- **If a cost or start time disagrees** with `data/expected-plans.json`, stop and show both numbers.
- **Costs** match to the cent: `toBeCloseTo(expected.cost, 2)`.
- **A refused edit or a lint error is information.** Fix the code, or stop and ask.
- **Refactoring** waits until all four slices are done.

Based on the [tdd skill](https://github.com/mattpocock/skills) by Matt Pocock (MIT), cut down for this project.
