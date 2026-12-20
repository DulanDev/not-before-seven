# 2. The AI replies are recorded, not live

Date: 2026-12-20

**Context:** The page is public, has no backend and was planned as a 30-minute build. A live AI would need a server to keep the API key secret, and a limit on spending.

**Decision:** Five real replies were recorded before the build. One wrong reply was written by hand. The page labels both.

**Why:** Everyone sees the same thing every time, including the mistake. A live AI might never make that mistake while someone is watching.

**What follows:**

- There is no free text field. Visitors choose from five sentences.
- The checks on the page show how the AI did on those five sentences, not how reliable it is in general.
- The replies go through the same check as live ones would, so a live AI could be added later without changing the logic.
