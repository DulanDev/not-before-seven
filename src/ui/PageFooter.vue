<script setup lang="ts">
import { fullDate } from './format'

interface Props {
  date: string
}

defineProps<Props>()
</script>

<template>
  <footer class="section">
    <h2>What is real and what isn't</h2>
    <ul class="facts">
      <li>
        The prices are real day-ahead prices for {{ fullDate(date) }}. Source:
        <a href="https://www.smard.de">Bundesnetzagentur | SMARD.de</a>,
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </li>
      <li>The plant, which runs seven days a week, and the people are invented.</li>
      <li>The five AI replies are recorded. The wrong answer was written by hand.</li>
      <li>Cost means the energy price only, without grid fees, taxes or levies.</li>
      <li>This version covers one day. A rule's price is for that day only.</li>
      <li>
        A price shows what a rule costs. It doesn't show whether the reason behind it is true.
      </li>
    </ul>
  </footer>
</template>

<style scoped>
.facts {
  display: grid;
  gap: var(--space-s);
  margin-top: var(--space-s);
  color: var(--muted);
  font-size: var(--text-small);
}
</style>
