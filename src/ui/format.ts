import type { AiReply, ExpectedReply, MachineId, Rule } from '../domain/types'

const wholeEuros = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 })

export function euros(amount: number): string {
  return `€${wholeEuros.format(amount)}`
}

// For the difference between two costs. Subtract first, then round.
export function extraEuros(amount: number): string {
  const rounded = Math.round(amount)
  return `${rounded < 0 ? '-' : '+'}${euros(Math.abs(rounded))}`
}

export function kilowatts(amount: number): string {
  return `${wholeEuros.format(amount)} kW`
}

// Dates have no time, so UTC keeps the day the same in every time zone.
export function longDate(date: string): string {
  return formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
}

export function fullDate(date: string): string {
  return formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' })
}

export function weekday(date: string): string {
  return formatDate(date, { weekday: 'long' })
}

function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' })
    .format(new Date(date))
    .replace(',', '')
}

const list = new Intl.ListFormat('en-GB')

export function theMachines(ids: MachineId[]): string {
  return list.format(ids.map((id) => `the ${id}`))
}

export function ruleInWords(rule: Rule): string {
  const limits = [
    rule.earliestStart && `can't start before ${rule.earliestStart}`,
    rule.latestEnd && `must be finished by ${rule.latestEnd}`,
  ]
  return capitalise(`${theMachines(rule.machines)} ${limits.filter(Boolean).join(' and ')}.`)
}

// Short enough to compare an expected reply with a recorded one.
export function replyInWords(reply: AiReply | ExpectedReply): string {
  if (reply.type !== 'rule') return capitalise(reply.type)

  const { machines, earliestStart, latestEnd, until } = 'rule' in reply ? reply.rule : reply
  const parts = [
    ...machines,
    earliestStart && `not before ${earliestStart}`,
    latestEnd && `finished by ${latestEnd}`,
    `until ${formatDate(until, { day: 'numeric', month: 'long' })}`,
  ]
  return `Rule: ${parts.filter(Boolean).join(', ')}`
}

export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
