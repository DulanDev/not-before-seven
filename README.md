# Not before seven

A shift lead says no to an energy plan. This page turns the sentence into a rule, shows what the rule costs, and changes the plan only after a person confirms it.

**Try it:** [dulandev.github.io/not-before-seven](https://dulandev.github.io/not-before-seven/)

![The plan for Sunday costs €894. Below the timeline, a card shows the rule "The dryer can't start before 07:00" and its price, +€17 for Sunday only.](docs/screenshot.png)

## What happens on the page

1. The cheapest plan for the day starts the dryer at 00:30.
2. The shift lead refuses. "Not before 7, Tom is alone until then."
3. The sentence becomes a rule. The dryer can't start before 07:00, until Monday.
4. The page shows that the rule costs €17 more on this day. Once it's confirmed, the dryer moves to 07:00.

You can also switch to a wrong AI answer that stops all three machines before 07:00. It would cost €107, and the page warns that the rule covers machines nobody mentioned.

## Who does what

- **The AI** turns a sentence into a rule, asks a question or refuses. It never writes a price and never changes the plan.
- **Code** checks the rule, calculates the price and finds the new plan.
- **A person** decides.

The price shows what a rule costs. It doesn't show whether the reason behind it is true.

## What is real and what isn't

- **Real:** the day-ahead electricity prices for 20 December 2026, in 15-minute steps.
- **Invented:** the factory, which runs seven days a week, its three machines and the people.
- **Recorded:** the AI replies. They were recorded before the build, so the page needs no API key. The wrong answer was written by hand and is labelled on the page.

## Run it

Needs Node 24, or 22.13 and later.

```bash
npm install
npm run dev
npm run check   # lint, types and tests
```

## How it's organised

| Folder        | What's in it                                                                     |
| ------------- | -------------------------------------------------------------------------------- |
| `data/`       | Prices, expected plans and replies, recorded replies and the wrong reply         |
| `src/domain/` | The planner and the rule check, with their tests. No Vue, no browser, no network |
| `src/ui/`     | The page and its components                                                      |
| `src/styles/` | Colours, spacing and type sizes, in plain CSS                                    |

The planner tries every half-hour start for the three machines and keeps the cheapest plan that stays within 1,500 kW. After a no, only the machines named in the rule may move.

## How I worked with AI

I planned and built this with Claude Code. In a grilling session, Claude questioned me about the plan to sharpen it, and I made the decisions.

**Planning**

- Claude drafted the [spec](docs/spec.md) and I set the scope. Live AI is out because it didn't fit in 30 minutes.
- The expected plans and replies were fixed before the app existed. The agent that builds the app never decides what a correct result is.
- The AI replies were recorded in an empty folder, where Claude couldn't see the expected answers.

**Guardrails**

- [CLAUDE.md](CLAUDE.md) holds the boundaries and the three functions to test.
- Claude can't edit anything in `data/`, so it can't change an expected result to make a test pass. A deny rule in the [settings](.claude/settings.json) blocks it. I had another agent try, and every edit was refused.
- ESLint keeps the logic apart from the page and rejects skipped tests.
- The [slice-tdd](.claude/skills/slice-tdd/SKILL.md) skill is a short version of Matt Pocock's `tdd`, changed for this project. If a cost doesn't match the expected plan, Claude stops and shows both numbers.

**The build**

- Claude built the app in four slices. Each one started with a failing test and ended with something new on the page.
- Two separate agents reviewed the finished code. They found a date check that was too loose, and I had it fixed with a test.

The four biggest decisions and their reasons are in [docs/adr](docs/adr/).

## Left out on purpose

- Live AI and typing your own sentence
- Other days and live prices
- Grid fees, taxes and levies. The cost is the energy price only
- More machines, and limits such as warm-up times
- The reason the AI wrote into a rule. The card quotes the shift lead's own sentence instead
- A scale for the price line. It runs from the day's lowest to its highest price and only shows the shape
- A dashed outline after removing a rule. The bars slide back, and only a new rule leaves one
- Rules that don't name the refused machine. They're rejected, because they don't answer the no

## Credits

- Prices: Bundesnetzagentur | [SMARD.de](https://www.smard.de), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- The [slice-tdd](.claude/skills/slice-tdd/SKILL.md) skill is based on the tdd skill by [Matt Pocock](https://github.com/mattpocock/skills) (MIT)
