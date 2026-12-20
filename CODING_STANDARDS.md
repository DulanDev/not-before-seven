# Coding standards

Judgement calls for this app. Rules a tool can check live in `eslint.config.js` and `tsconfig.json`.

## Modules

```
data/            prices, expected plans and replies, recorded replies, the wrong reply
src/domain/      the logic: types.ts, plan.ts, check.ts, each test next to its file
src/ui/          the page: App.vue and its components
src/styles/      tokens.css and base.css
src/main.ts      starts the app
docs/            the spec, the decisions (adr/) and the README's screenshot
```

- **`src/domain`** holds logic that would still be true without a page. It's plain TypeScript, and
  data reaches it as a parameter. It imports only from itself.
- **`src/ui`** holds what the user sees. It imports the domain and `data/`, but never
  `data/expected-plans.json`, which is for tests.
- **`src/styles`** holds `tokens.css` (colours, spacing and type sizes as CSS custom properties)
  and the global base styles, imported once in `main.ts`. A component's own styles stay in its
  `<style scoped>` block and use the tokens, never a raw colour or size.

## Types

- Domain types use `type` and live in `src/domain/types.ts`.
- An AI reply is a union on `type`. A `switch` on it ends with `const exhaustive: never = reply`,
  so a new kind of reply fails to compile until every place handles it.
- JSON from `data/replies.json` and `data/wrong-reply.json` is `unknown` until `checkReply` has
  accepted it. Narrow the type instead of using `as` or `!`.
- A time is a string such as "07:00". It becomes a number only inside the planner and where the
  timeline draws a bar.

## Vue components

- `<script setup lang="ts">`, with `interface Props`, `defineProps<Props>()` and `defineEmits<...>()`.
- `App.vue` holds the state: the rules in use and the reply on screen. Components get props and
  send events.
- The plan and its cost are `computed` from the rules. They're never stored or updated by hand.
- A component is worth its own file when it has a name a shift lead would understand, such as
  `PlanTimeline` or `RuleCard`.

## Comments and names

- Comments explain why, in one line. The code says what.
- Names use the reader's words, the same ones as the spec: plan, rule, reply, machine, start.
