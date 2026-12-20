<script setup lang="ts">
import { computed } from 'vue'
import day from '../../data/prices-2026-12-20.json'
import { machines, siteLimitKw } from '../domain/machines'
import { plan } from '../domain/plan'
import PlanTimeline from './PlanTimeline.vue'
import { euros, longDate } from './format'

const currentPlan = computed(() => plan(day.prices, machines, []))
</script>

<template>
  <main>
    <header>
      <div class="top">
        <h1>Plan for {{ longDate(day.date) }}</h1>
        <a class="code" href="https://github.com/DulanDev/not-before-seven">Code on GitHub</a>
      </div>
      <template v-if="currentPlan">
        <p class="cost">{{ euros(currentPlan.cost) }}</p>
        <p>
          The dryer starts at {{ currentPlan.starts.dryer }}. The shift lead can say no.
        </p>
      </template>
    </header>

    <PlanTimeline
      v-if="currentPlan"
      :machines="machines"
      :plan="currentPlan"
      :prices="day.prices"
      :limit-kw="siteLimitKw"
    />
  </main>
</template>

<style scoped>
.top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-s);
}

.code {
  flex-shrink: 0;
  color: var(--muted);
  font-size: var(--text-small);
}

.cost {
  font-size: var(--text-cost);
  font-weight: 700;
  line-height: 1.2;
}
</style>
