import { siteLimitKw } from './machines'
import type { Machine, MachineId, Plan, Rule } from './types'

// Inside the planner a time is a number of half hours since 00:00.
type Option = { start: number; cost: number }
type Choice = { machine: Machine; options: Option[] }
type Found = { starts: Record<MachineId, number>; cost: number; peakKw: number }

export function plan(prices: number[], machines: Machine[], rules: Rule[]): Plan | null {
  const noLoad = new Array<number>(prices.length / 2).fill(0)
  const choices = machines.map((machine) => ({ machine, options: everyStart(machine, prices) }))
  const withoutRules = cheapest(choices, noLoad)
  if (!withoutRules || rules.length === 0) return withoutRules && toPlan(withoutRules)

  // Only machines named in a rule may move. The others keep their start from the plan without rules.
  const choicesWithRules = choices.map(({ machine, options }) => {
    const ownRules = rules.filter((rule) => rule.machines.includes(machine.id))
    const keptStart = withoutRules.starts[machine.id]
    return {
      machine,
      options: options.filter(({ start }) =>
        ownRules.length === 0
          ? start === keptStart
          : ownRules.every((rule) => isAllowed(start, start + length(machine), rule)),
      ),
    }
  })
  const found = cheapest(choicesWithRules, noLoad)
  return found && toPlan(found)
}

function isAllowed(start: number, end: number, { earliestStart, latestEnd }: Rule): boolean {
  return (
    (earliestStart === undefined || start >= toStep(earliestStart)) &&
    (latestEnd === undefined || end <= toStep(latestEnd))
  )
}

function everyStart(machine: Machine, prices: number[]): Option[] {
  const lastStart = prices.length / 2 - length(machine)
  return Array.from({ length: lastStart + 1 }, (_, start) => ({
    start,
    cost: runCost(machine, start, prices),
  }))
}

function runCost(machine: Machine, start: number, prices: number[]): number {
  // One half hour is two prices. EUR per MWh times kW for a quarter of an hour gives the / 4000.
  return prices
    .slice(start * 2, (start + length(machine)) * 2)
    .reduce((sum, price) => sum + (machine.powerKw * price) / 4000, 0)
}

function cheapest(choices: Choice[], load: number[]): Found | null {
  const [choice, ...others] = choices
  if (!choice) {
    return { starts: { boiler: 0, dryer: 0, compressor: 0 }, cost: 0, peakKw: Math.max(...load) }
  }

  let best: Found | null = null
  for (const { start, cost } of choice.options) {
    const newLoad = addLoad(load, choice.machine, start)
    if (Math.max(...newLoad) > siteLimitKw) continue

    const rest = cheapest(others, newLoad)
    // Strictly cheaper, so the first plan found wins a tie.
    if (rest && (!best || cost + rest.cost < best.cost)) {
      best = {
        starts: { ...rest.starts, [choice.machine.id]: start },
        cost: cost + rest.cost,
        peakKw: rest.peakKw,
      }
    }
  }
  return best
}

function addLoad(load: number[], machine: Machine, start: number): number[] {
  const end = start + length(machine)
  return load.map((kw, step) => (step >= start && step < end ? kw + machine.powerKw : kw))
}

function length(machine: Machine): number {
  return machine.hours * 2
}

function toPlan({ starts, cost, peakKw }: Found): Plan {
  return {
    starts: {
      boiler: toTime(starts.boiler),
      dryer: toTime(starts.dryer),
      compressor: toTime(starts.compressor),
    },
    cost,
    peakKw,
  }
}

function toTime(step: number): string {
  const hour = String(Math.floor(step / 2)).padStart(2, '0')
  return `${hour}:${step % 2 === 0 ? '00' : '30'}`
}

function toStep(time: string): number {
  const [hour = 0, minute = 0] = time.split(':').map(Number)
  return hour * 2 + minute / 30
}
