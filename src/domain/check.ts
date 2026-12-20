import { machines } from './machines'
import type { CheckResult, MachineId, Rule } from './types'

const onTheHalfHour = /^([01]\d|2[0-3]):(00|30)$/

export function checkReply(reply: unknown, refused: MachineId): CheckResult {
  if (!isRecord(reply) || reply.type !== 'rule') return rejected('This kind of reply is unknown')

  const rule = toRule(reply.rule)
  if (typeof rule === 'string') return rejected(rule)
  if (!rule.machines.includes(refused)) return rejected(`The rule doesn't cover the ${refused}`)
  const extraMachines = rule.machines.filter((machine) => machine !== refused)
  return { ok: true, reply: { type: 'rule', rule }, extraMachines }
}

// Returns the rule, or a sentence that says what is wrong with it.
function toRule(value: unknown): Rule | string {
  if (!isRecord(value)) return 'The rule is missing'

  const { machines, earliestStart, until, reason } = value
  if (!Array.isArray(machines) || !machines.every(isMachineId)) return 'A machine is unknown'
  if (typeof earliestStart !== 'string') return 'The rule has no time'
  if (!onTheHalfHour.test(earliestStart)) return 'A time is not on the hour or half hour'
  if (typeof until !== 'string' || !isDate(until)) return 'The end date is not a date'
  if (typeof reason !== 'string') return 'The reason is missing'
  return { machines, earliestStart, until, reason }
}

function rejected(problem: string): CheckResult {
  return { ok: false, problem }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isMachineId(value: unknown): value is MachineId {
  return machines.some((machine) => machine.id === value)
}

function isDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`)
  // 30 February would roll over to March, so compare the date with what was written.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
