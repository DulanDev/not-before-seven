<script setup lang="ts">
import type { Rule } from '../domain/types'
import { longDate, ruleInWords } from './format'

interface Props {
  rules: { sentence: string; rule: Rule }[]
}

defineProps<Props>()
const emit = defineEmits<{ remove: [sentence: string] }>()
</script>

<template>
  <section class="section">
    <h2>Rules in use</h2>
    <ul>
      <li v-for="{ sentence, rule } in rules" :key="sentence" class="rule">
        <p>{{ ruleInWords(rule) }} Until {{ longDate(rule.until) }}.</p>
        <button
          type="button"
          :aria-label="`Remove the rule: ${ruleInWords(rule)}`"
          @click="emit('remove', sentence)"
        >
          Remove
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.rule {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-m);
  margin-top: var(--space-m);
  padding-left: var(--space-m);
  border-left: var(--space-s) solid var(--vest);
}
</style>
