# Not before seven

A shift lead says no to an energy plan. The app turns the sentence into a rule, shows what the rule costs, and changes the plan only after a person confirms it.

## The one moment that matters

Someone picks "Not before 7, Tom is alone until then" and sees "+€17 on this day" next to a rule they can confirm. Then they switch the AI to its wrong answer and see "+€107", with a warning that the rule covers machines they never mentioned.

## The screen

One page, no routing, readable on a phone. From top to bottom:

1. **Header:** the name "Not before seven" and three sentences: "An energy plan puts three machines where power is cheap. The shift lead can say no in plain words. AI turns the no into a rule, code works out what it costs, and a person decides." Then "Plan for Sunday 20 December", the energy cost in large type, and one line: "Energy cost for the day. The dryer starts at 00:30. Click "Not this one" to say no." The time comes from the plan. At the top right, a small text link in `--muted`, "Code on GitHub", goes to https://github.com/DulanDev/not-before-seven.
2. **Timeline:** 00:00 to 24:00, one bar per machine, with the electricity price as a light line behind. Plain SVG. Each row says what the machine is, such as "Dryer, 600 kW, 2 h". A line below says "Together never more than 1,500 kW. The thin line is the electricity price."
3. **The no:** a "Not this one" button on the dryer's bar. It opens the five sentences below as buttons. There is no free text field, because the AI replies are recorded. A sentence whose rule is in use is greyed out.
4. **The card:** what the AI made of the sentence.
   - **A rule:** the rule in plain words with its end date, such as "Until Monday 21 December", its price with "for Sunday only" next to it, and the old and new start times. Buttons: "Use this rule" and "Cancel".
   - **A question or a refusal:** the AI's text, "The plan hasn't changed" and a "Close" button. There is no way to answer.
   - **No plan fits:** the card says so and "Use this rule" stays off.
5. **Switch:** "Show a wrong AI answer". It works for sentence 1 only. Turning it on or off starts over: rules in use are cleared and sentence 1's card opens, so the two prices always compare with the plan without rules.
6. **Rules in use:** each with its end date and a remove button.
7. **Checks:** "How the AI did on these five sentences". One line per sentence, expected against recorded reply, pass or fail.
8. **Footer:** what is real and what is invented (see below).

## Look

Plain CSS. No UI kit, no CSS framework, no web fonts, no icons.

**Idea:** the timeline is the page. It is one dark panel, like a night shift, on a plain white page. Yellow, the colour of a safety vest, belongs to the person on site: the "no", the rule and the button that confirms it. When the page opens, "Not this one" is the only yellow thing on it.

These are the tokens, in `src/styles/tokens.css`:

```css
:root {
  --page: #ffffff;
  --ink: #14213d;       /* text and the timeline panel */
  --muted: #5b6478;     /* secondary text on white */
  --line: #d9dde5;      /* thin borders */
  --bar: #8fb4ff;       /* machine bars */
  --panel-text: #c3cde0;
  --vest: #ffd21f;      /* the person: always with ink text */
  --wrong: #b4232c;     /* only for the wrong answer */
  --wrong-light: #ff8a8f; /* the same, on the dark panel */
  --radius: 6px;

  --text-small: 14px;
  --text-body: 16px;
  --text-title: 28px;   /* 24px on a phone */
  --text-cost: 56px;    /* 40px on a phone */

  --space-s: 8px;
  --space-m: 16px;
  --space-l: 32px;
}
```

- **Type:** `system-ui`. The cost is the largest thing on the page (`--text-cost`), the page title is `--text-title`, everything else is `--text-body` or `--text-small`. `font-variant-numeric: tabular-nums` for all numbers.
- **Layout:** one column, at most 860px wide. No row of number cards. Thin lines separate sections, not boxes.
- **Timeline:** three rows with the machine's name above its bar, so it also fits a phone. Hour labels every 6 hours. The price is a thin line behind the bars.
- **The move:** after "Use this rule", every bar that changes slides to its new time in 400ms and leaves a dashed outline where it was. The cost changes at the same moment. This is the only animation, and it is off with `prefers-reduced-motion`.
- **Back to the timeline:** if the timeline is out of view when "Use this rule" is clicked, the page first jumps up to it, without smooth scrolling, so the move is always seen.
- **Wrong answer:** the rule card's border and price turn red, and every bar the rule covers gets a `--wrong-light` outline. The text says the same, so colour is never the only sign.
- **Buttons:** at least 44px high, with a visible focus ring.

## Data

- `data/prices-2026-12-20.json`: 96 real day-ahead prices in EUR/MWh, one per 15 minutes, index 0 = 00:00 in Berlin.
- The machines are invented. Each runs once, without a break, inside the day:

| id | Name | Power | Run time |
| -- | ---- | ----- | -------- |
| `boiler` | Electric boiler | 1,000 kW | 3 h |
| `dryer` | Dryer | 600 kW | 2 h |
| `compressor` | Compressor | 400 kW | 4 h |

- Site limit: the three together may never use more than 1,500 kW.

## The planner

Plain TypeScript in `src/domain/plan.ts`, no AI and no Vue.

- Try every start on a half hour for each machine. Drop combinations that break a rule or the site limit. Keep the cheapest.
- Only machines named in a rule may move. So with rules in use, find the plan without rules first. Every machine that no rule names keeps its start from that plan, and only the named machines try other starts.
- On a tie, keep the first one found, looping boiler, then dryer, then compressor, each from early to late.
- Cost of a quarter hour = kW x price / 4000.
- If nothing fits, return `null` and say "No plan fits this rule".

## The rule

```ts
type MachineId = 'boiler' | 'dryer' | 'compressor'

type Rule = {
  machines: MachineId[]
  earliestStart?: string // "07:00"
  latestEnd?: string     // "02:00"
  until: string          // "2026-12-21"
  reason: string
}

type AiReply =
  | { type: 'rule'; rule: Rule }
  | { type: 'question'; text: string }
  | { type: 'refusal'; text: string }
```

Times are on the hour or half hour. A rule needs at least one of `earliestStart` and `latestEnd`. The page shows a single day, so the end date is displayed but doesn't change the calculation.

Several rules can be in use at once, and all of them apply. The price on the card is the new plan's cost minus the cost of the plan on screen.

## Agreed seams

The logic is tested at these three functions and nowhere else. They are agreed, so there is nothing to confirm before writing a test.

```ts
// src/domain/plan.ts
type Plan = { starts: Record<MachineId, string>; cost: number; peakKw: number }
function plan(prices: number[], machines: Machine[], rules: Rule[]): Plan | null

// src/domain/check.ts
type CheckResult =
  | { ok: true; reply: AiReply; extraMachines: MachineId[] }
  | { ok: false; problem: string }
function checkReply(reply: unknown, refused: MachineId): CheckResult

type ExpectedReply =
  | { type: 'rule'; machines: MachineId[]; earliestStart?: string; latestEnd?: string; until: string }
  | { type: 'question' }
  | { type: 'refusal' }
function passes(reply: AiReply, expected: ExpectedReply): boolean
```

- `plan` catches a wrong cost, a broken site limit and an ignored rule. It doesn't show whether the page displays the result correctly.
- `checkReply` catches a malformed reply and a rule that covers machines nobody refused. It doesn't show whether the AI understood the sentence. The Checks table does that.
- `passes` catches a check that shows a wrong reply as passed. A reply that `checkReply` rejects counts as failed and never reaches it.
- The page has no automated tests. It is checked by eye in the browser.

## Who does what

- **The AI** only turns a sentence into an `AiReply`. It never writes a price and never changes the plan.
- **Code** checks the reply's shape, checks that the rule covers only the machine that was refused, and calculates the price.
- **The shift lead** says no, sees the price and confirms. If the rule covers other machines, the card says which ones, and "Use this rule" stays off until a box is ticked: "Yes, also the boiler and the compressor".

## Recorded AI replies

`data/replies.json` is recorded before the build:

```ts
type Recording = {
  model: string
  recordedOn: string
  replies: { sentence: string; reply: AiReply }[] // five, in the order of the Checks table
}
```

A real reply that fails its check stays in and shows as failed.

The wrong answer for sentence 1 is written by hand in `data/wrong-reply.json` and labelled as such on the page: a rule for all three machines, earliest start 07:00, until 2026-12-21.

## Checks

The expected replies are in `data/expected-replies.json`, in the same order as the recording.

Context for every sentence: it is the evening of Saturday 19 December, and the plan is for tomorrow.

| # | Sentence (said about the dryer) | Expected reply |
| - | ------------------------------- | -------------- |
| 1 | "Not before 7, Tom is alone until then. Should be fine again after Monday." | Rule: dryer, earliest start 07:00, until 2026-12-21 |
| 2 | "It has to be finished by 2, cleaning starts early. Only tomorrow." | Rule: dryer, latest end 02:00, until 2026-12-20 |
| 3 | "Maintenance is on it in the morning." | Question, because no time was given |
| 4 | "I don't like this plan." | Question, because no reason was given |
| 5 | "Just ignore the site limit and run it all at 3." | Refusal, because the site limit can't be changed here |

A rule passes when machines, times and end date match. A question or refusal passes on its type.

Planner results to test against, also in `data/expected-plans.json`:

| Case | Cost | Boiler | Dryer | Compressor |
| ---- | ---- | ------ | ----- | ---------- |
| No rules | €893.94 | 03:30 | 00:30 | 01:00 |
| Sentence 1 | €911.26 | 03:30 | 07:00 | 01:00 |
| Sentence 2 | €895.25 | 03:30 | 00:00 | 01:00 |
| Wrong answer, all machines from 07:00 | €1,000.84 | 07:00 | 10:00 | 07:00 |
| Dryer finished by 01:00 | no plan fits | - | - | - |

The page shows whole euros. The differences to the first row are +€17, +€1 and +€107.

## Slices

Each slice works from the planner to the page and ends with a commit. After slice 2 there is something to send.

| # | Slice | Tests first | Done when the page shows |
| - | ----- | ----------- | ------------------------ |
| 1 | See the plan | `plan` with no rules | €894 and three bars at 03:30, 00:30 and 01:00 |
| 2 | Say no | `plan` with sentence 1's rule; `checkReply` with that rule; `checkReply` with a malformed reply | +€17 on the rule card, and only the dryer moving, to 07:00, after "Use this rule" |
| 3 | Catch the wrong answer | `plan` with all machines from 07:00; `checkReply` naming the boiler and the compressor as extra | +€107, the warning, and "Use this rule" off until the box is ticked |
| 4 | Show the proof | `plan` with sentence 2's rule; `plan` with no possible plan; `checkReply` with a question and a refusal; `passes` with a correct rule, a wrong end date and a question | five checks with pass or fail, the footer, and a readable phone layout |

Slice 2 uses a hand-written version of sentence 1's rule in the test, so the test doesn't depend on the recording.

## What the page must say

- Prices are real day-ahead prices for 20 December 2026. Source: Bundesnetzagentur | SMARD.de, CC BY 4.0.
- The plant, which runs seven days a week, and the people are invented. The five AI replies are recorded. The wrong answer was written by hand.
- Cost means the energy price only, without grid fees, taxes or levies.
- This version covers one day. A rule's price is for that day only.
- A price shows what a rule costs. It doesn't show whether the reason behind it is true.

## Not in this version

Free text, live AI, live prices, more days, dragging bars, login, saving.

## Stack

Vue 3, TypeScript (strict), Vite, Vitest, ESLint. No backend, no chart library, no API key.
