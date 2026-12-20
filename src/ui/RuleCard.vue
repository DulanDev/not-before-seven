<script setup lang="ts">
import { computed, ref } from 'vue'
import { machines } from '../domain/machines'
import type { MachineId, Plan, Rule } from '../domain/types'
import { capitalise, extraEuros, longDate, ruleInWords, theMachines, weekday } from './format'

interface Props {
  sentence: string
  rule: Rule
  refused: MachineId
  extraMachines: MachineId[]
  isHandWritten: boolean
  currentPlan: Plan
  newPlan: Plan | null
  date: string
}

const props = defineProps<Props>()
const emit = defineEmits<{ use: []; cancel: [] }>()

const acceptsExtra = ref(false)

const coversExtra = computed(() => props.extraMachines.length > 0)
const canUse = computed(() => props.newPlan !== null && (!coversExtra.value || acceptsExtra.value))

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
  <article class="card" :class="{ warned: coversExtra }">
    <p v-if="isHandWritten" class="sentence">A wrong AI answer, written by hand</p>
    <p class="sentence">“{{ sentence }}”</p>
    <h2>{{ ruleInWords(rule) }}</h2>
    <p>Until {{ longDate(rule.until) }}</p>

    <template v-if="newPlan">
      <p>
        <strong class="price">{{ extraEuros(newPlan.cost - currentPlan.cost) }}</strong>
        for {{ weekday(date) }} only
      </p>
      <ul>
        <li v-for="move in moves" :key="move.id">
          {{ capitalise(move.id) }} starts at {{ move.to }} instead of {{ move.from }}
        </li>
      </ul>
    </template>
    <p v-else><strong>No plan fits this rule</strong></p>

    <template v-if="coversExtra">
      <p class="warning">
        You only said no to the {{ refused }}. This rule also covers
        {{ theMachines(extraMachines) }}.
      </p>
      <label class="tick">
        <input v-model="acceptsExtra" type="checkbox" />
        Yes, also {{ theMachines(extraMachines) }}
      </label>
    </template>

    <div class="buttons">
      <button class="confirm" type="button" :disabled="!canUse" @click="emit('use')">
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

.warned {
  border-color: var(--wrong);
}

.warned .price {
  color: var(--wrong);
}

.warning {
  font-weight: 600;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-s);
  margin-top: var(--space-s);
}
</style>
