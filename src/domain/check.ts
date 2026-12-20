import { machines } from './machines'
import type { AiReply, CheckResult, ExpectedReply, MachineId, Rule } from './types'

const fullDate = /^\d{4}-\d{2}-\d{2}$/
const onTheHalfHour = /^([01]\d|2[0-3]):(00|30)$/

export function checkReply(reply: unknown, refused: MachineId): CheckResult {
  if (!isRecord(reply)) return rejected('The reply is empty')

  if (reply.type === 'question' || reply.type === 'refusal') {
    if (typeof reply.text !== 'string') return rejected('The text is missing')
    return { ok: true, reply: { type: reply.type, text: reply.text }, extraMachines: [] }
  }
  if (reply.type !== 'rule') return rejected('This kind of reply is unknown')

  const rule = toRule(reply.rule)
  if (typeof rule === 'string') return rejected(rule)
  if (!rule.machines.includes(refused)) return rejected(`The rule doesn't cover the ${refused}`)

  const extraMachines = rule.machines.filter((machine) => machine !== refused)
  return { ok: true, reply: { type: 'rule', rule }, extraMachines }
}

export function passes(reply: AiReply, expected: ExpectedReply): boolean {
  switch (reply.type) {
    case 'rule':
      return (
        expected.type === 'rule' &&
        sameMachines(reply.rule.machines, expected.machines) &&
        reply.rule.earliestStart === expected.earliestStart &&
        reply.rule.latestEnd === expected.latestEnd &&
        reply.rule.until === expected.until
      )
    case 'question':
    case 'refusal':
      return reply.type === expected.type
    default: {
      const exhaustive: never = reply
      return exhaustive
    }
  }
}

function sameMachines(some: MachineId[], others: MachineId[]): boolean {
  return machines.every(({ id }) => some.includes(id) === others.includes(id))
}

// Reads one expected reply from the data file. Returns null if it isn't one.
export function toExpectedReply(value: unknown): ExpectedReply | null {
  if (!isRecord(value)) return null
  if (value.type === 'question' || value.type === 'refusal') return { type: value.type }

  const terms = toTerms(value)
  return value.type !== 'rule' || typeof terms === 'string' ? null : { type: 'rule', ...terms }
}

// Returns the rule, or a sentence that says what is wrong with it.
function toRule(value: unknown): Rule | string {
  if (!isRecord(value)) return 'The rule is missing'

  const terms = toTerms(value)
  if (typeof terms === 'string') return terms
  if (typeof value.reason !== 'string') return 'The reason is missing'
  return { ...terms, reason: value.reason }
}

function toTerms(value: Record<string, unknown>): Omit<Rule, 'reason'> | string {
  const { machines, earliestStart, latestEnd, until } = value
  if (!Array.isArray(machines) || !machines.every(isMachineId)) return 'A machine is unknown'
  if (!isOptionalText(earliestStart) || !isOptionalText(latestEnd)) return 'A time is not a time'
  if (earliestStart === undefined && latestEnd === undefined) return 'The rule has no time'
  if (earliestStart !== undefined && !onTheHalfHour.test(earliestStart)) {
    return 'The earliest start is not on the hour or half hour'
  }
  // A run may end at midnight, but it can't start then.
  if (latestEnd !== undefined && latestEnd !== '24:00' && !onTheHalfHour.test(latestEnd)) {
    return 'The latest end is not on the hour or half hour'
  }
  if (typeof until !== 'string' || !isDate(until)) return 'The end date is not a date'
  return { machines, earliestStart, latestEnd, until }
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

function isOptionalText(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string'
}

function isDate(value: string): boolean {
  if (!fullDate.test(value)) return false

  const date = new Date(`${value}T00:00:00Z`)
  // 30 February would roll over to March, so compare the date with what was written.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
