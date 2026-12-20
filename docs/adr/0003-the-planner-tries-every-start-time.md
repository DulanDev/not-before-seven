# 3. The planner tries every start time

Date: 2026-12-20

**Context:** The planner has to find the cheapest start times for three machines while staying under a power limit.

**Decision:** It tries every combination of half-hour starts and keeps the cheapest one that fits. It doesn't use an optimisation library.

**Why:** There are about 79,000 combinations for a day, which takes a fraction of a second. The result is the cheapest one by definition, and the code is short enough to read in a minute.

**What follows:**

- A rule removes the starts it doesn't allow. Machines without a rule stay where they are ([decision 4](0004-only-machines-named-in-a-rule-may-move.md)).
- Each extra machine multiplies the work by about 40, so this stops being practical after four or five. A real site would need an optimiser.
- Starts are on the half hour, although prices change every 15 minutes. A slightly cheaper start in between is missed.
