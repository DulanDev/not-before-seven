<script setup lang="ts">
import { computed } from 'vue'
import type { Machine, Plan } from '../domain/types'
import { kilowatts } from './format'

interface Props {
  machines: Machine[]
  plan: Plan
  prices: number[]
  limitKw: number
}

const props = defineProps<Props>()

const rowHeight = 92
const labelBaseline = 24
const barTop = 36
const barHeight = 44
const hourLabels = [0, 6, 12, 18, 24]

const chartHeight = computed(() => props.machines.length * rowHeight)

const rows = computed(() =>
  props.machines.map((machine, index) => {
    const start = props.plan.starts[machine.id]
    return {
      id: machine.id,
      start,
      about: `${machine.name}, ${kilowatts(machine.powerKw)}, ${machine.hours} h`,
      top: index * rowHeight,
      left: shareOfDay(hours(start)),
      width: shareOfDay(machine.hours),
    }
  }),
)

const summary = computed(() =>
  rows.value.map((row) => `${row.about}, starts at ${row.start}`).join('. '),
)

const priceLine = computed(() => {
  const lowest = Math.min(...props.prices)
  const range = Math.max(...props.prices) - lowest
  return props.prices
    .map((price, index) => `${index + 0.5},${96 - ((price - lowest) / range) * 92}`)
    .join(' ')
})

function hours(time: string): number {
  const [hour = 0, minute = 0] = time.split(':').map(Number)
  return hour + minute / 60
}

function shareOfDay(amount: number): string {
  return `${(amount / 24) * 100}%`
}

function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

function hourAnchor(hour: number): string {
  if (hour === 0) return 'start'
  return hour === 24 ? 'end' : 'middle'
}
</script>

<template>
  <section class="panel" aria-label="Plan for the day">
    <svg class="chart" :height="chartHeight + 28" role="img" :aria-label="summary">
      <line
        v-for="hour in hourLabels"
        :key="hour"
        class="grid"
        :x1="shareOfDay(hour)"
        :x2="shareOfDay(hour)"
        y1="0"
        :y2="chartHeight"
      />
      <svg
        :height="chartHeight"
        width="100%"
        :viewBox="`0 0 ${prices.length} 100`"
        preserveAspectRatio="none"
      >
        <polyline class="price" :points="priceLine" />
      </svg>

      <g v-for="row in rows" :key="row.id">
        <text class="label" x="0" :y="row.top + labelBaseline">
          <tspan class="start">{{ row.start }}</tspan>
          <tspan dx="8">{{ row.about }}</tspan>
        </text>
        <rect
          class="bar"
          x="0"
          :y="row.top + barTop"
          :width="row.width"
          :height="barHeight"
          :style="{ transform: `translateX(${row.left})` }"
        />
      </g>

      <text
        v-for="hour in hourLabels"
        :key="hour"
        class="hour"
        :x="shareOfDay(hour)"
        :y="chartHeight + 22"
        :text-anchor="hourAnchor(hour)"
      >
        {{ hourLabel(hour) }}
      </text>
    </svg>
    <p class="note">
      Together never more than {{ kilowatts(limitKw) }}. The thin line is the electricity price.
    </p>
  </section>
</template>

<style scoped>
.panel {
  padding: var(--space-m);
  border-radius: var(--radius);
  background: var(--ink);
  color: var(--panel-text);
  font-size: var(--text-small);
}

.chart {
  display: block;
  width: 100%;
  overflow: visible;
}

.grid {
  stroke: var(--panel-text);
  stroke-opacity: 0.2;
}

.price {
  fill: none;
  stroke: var(--panel-text);
  stroke-opacity: 0.6;
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
}

/* The ink outline keeps the text readable where the price line runs behind it. */
.label {
  fill: var(--panel-text);
  stroke: var(--ink);
  stroke-width: 6;
  paint-order: stroke;
}

.start {
  fill: var(--page);
  font-weight: 600;
}

.hour {
  fill: var(--panel-text);
}

.bar {
  fill: var(--bar);
  rx: var(--radius);
  transform-box: view-box;
}

.note {
  margin-top: var(--space-m);
}
</style>
