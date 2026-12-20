<script setup lang="ts">
import { computed } from 'vue'
import { machines } from '../domain/machines'
import type { Plan, Rule } from '../domain/types'
import { capitalise, extraEuros, longDate, ruleInWords, weekday } from './format'

interface Props {
  sentence: string
  rule: Rule
  currentPlan: Plan
  newPlan: Plan | null
  date: string
}

const props = defineProps<Props>()
const emit = defineEmits<{ use: []; cancel: [] }>()

const moves = computed(() =>
  machines
    .map(({ id }) => ({
      id,
      from: props.currentPlan.starts[id],
      to: props.newPlan?.starts[id],
    }))
    .filter(({ from, to }) => to !== undefined && from !== to),
)
</script>

<template>
  <article class="card">
    <p class="sentence">“{{ sentence }}”</p>
    <h2>{{ ruleInWords(rule) }}</h2>
    <p>Until {{ longDate(rule.until) }}</p>

    <template v-if="newPlan">
      <p>
        <strong>{{ extraEuros(newPlan.cost - currentPlan.cost) }}</strong>
        for {{ weekday(date) }} only
      </p>
      <ul>
        <li v-for="move in moves" :key="move.id">
          {{ capitalise(move.id) }} starts at {{ move.to }} instead of {{ move.from }}
        </li>
      </ul>
    </template>
    <p v-else><strong>No plan fits this rule</strong></p>

    <div class="buttons">
      <button class="confirm" type="button" :disabled="!newPlan" @click="emit('use')">
        Use this rule
      </button>
      <button type="button" @click="emit('cancel')">Cancel</button>
    </div>
  </article>
</template>

<style scoped>
.card {
  display: grid;
  gap: var(--space-s);
  padding: var(--space-m);
  border: 3px solid var(--vest);
  border-radius: var(--radius);
}

.sentence {
  color: var(--muted);
  font-size: var(--text-small);
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-s);
  margin-top: var(--space-s);
}
</style>
