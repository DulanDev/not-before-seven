import { describe, expect, it } from 'vitest'
import expectedReplies from '../../data/expected-replies.json'
import recording from '../../data/replies.json'
import wrong from '../../data/wrong-reply.json'
import { checkReply, passes, toExpectedReply } from './check'
import type { AiReply, ExpectedReply, Rule } from './types'

const dryerRule: Rule = {
  machines: ['dryer'],
  earliestStart: '07:00',
  until: '2026-12-21',
  reason: 'Tom is alone until 07:00',
}

describe('checkReply', () => {
  it('accepts a rule that covers only the refused machine', () => {
    const reply = { type: 'rule', rule: dryerRule }

    expect(checkReply(reply, 'dryer')).toEqual({ ok: true, reply, extraMachines: [] })
  })

  it.each([
    ['no object at all', 'Not before 7'],
    ['no rule', { type: 'rule' }],
    ['an unknown kind of reply', { type: 'plan', rule: dryerRule }],
    ['no machines', { type: 'rule', rule: { ...dryerRule, machines: [] } }],
    ['an unknown machine', { type: 'rule', rule: { ...dryerRule, machines: ['dryer', 'oven'] } }],
    ['no time', { type: 'rule', rule: { ...dryerRule, earliestStart: undefined } }],
    ['a time between the half hours', { type: 'rule', rule: { ...dryerRule, earliestStart: '07:15' } }],
    ['a time that does not exist', { type: 'rule', rule: { ...dryerRule, earliestStart: '25:00' } }],
    ['an end date in words', { type: 'rule', rule: { ...dryerRule, until: 'Monday' } }],
    ['an end date without a day', { type: 'rule', rule: { ...dryerRule, until: '2026-12' } }],
    ['only a year as end date', { type: 'rule', rule: { ...dryerRule, until: '2026' } }],
    ['an end date that does not exist', { type: 'rule', rule: { ...dryerRule, until: '2026-02-30' } }],
    ['a question without a text', { type: 'question' }],
    ['a latest end between the half hours', { type: 'rule', rule: { ...dryerRule, latestEnd: '14:10' } }],
    ['no reason', { type: 'rule', rule: { ...dryerRule, reason: undefined } }],
    ['a rule for another machine only', { type: 'rule', rule: { ...dryerRule, machines: ['boiler'] } }],
  ])('rejects a reply with %s', (_, reply) => {
    expect(checkReply(reply, 'dryer')).toEqual({ ok: false, problem: expect.any(String) })
  })

  it('names the boiler and the compressor when only the dryer was refused', () => {
    expect(checkReply(wrong.reply, 'dryer')).toEqual({
      ok: true,
      reply: wrong.reply,
      extraMachines: ['boiler', 'compressor'],
    })
  })

  it('accepts a rule with only a latest end', () => {
    const { machines, until, reason } = dryerRule
    const reply = { type: 'rule', rule: { machines, latestEnd: '02:00', until, reason } }

    expect(checkReply(reply, 'dryer')).toEqual({ ok: true, reply, extraMachines: [] })
  })

  it.each(['question', 'refusal'])('accepts a %s', (type) => {
    const reply = recording.replies.find((recorded) => recorded.reply.type === type)?.reply

    expect(reply).toBeDefined()
    expect(checkReply(reply, 'dryer')).toEqual({ ok: true, reply, extraMachines: [] })
  })
})

describe('passes', () => {
  const notBefore7 = expectedReply('Not before 7')
  const maintenance = expectedReply('Maintenance')

  it('passes a rule with the expected machines, times and end date', () => {
    expect(passes({ type: 'rule', rule: dryerRule }, notBefore7)).toBe(true)
  })

  it.each<[string, Partial<Rule>]>([
    ['another end date', { until: '2026-12-22' }],
    ['another start', { earliestStart: '07:30' }],
    ['a latest end nobody asked for', { latestEnd: '12:00' }],
    ['an extra machine', { machines: ['boiler', 'dryer'] }],
  ])('fails a rule with %s', (_, change) => {
    const reply: AiReply = { type: 'rule', rule: { ...dryerRule, ...change } }

    expect(passes(reply, notBefore7)).toBe(false)
  })

  it('passes a question on its type, whatever it asks', () => {
    expect(passes({ type: 'question', text: 'Until what time?' }, maintenance)).toBe(true)
  })

  it('fails a question where a rule was expected, and a refusal where a question was', () => {
    expect(passes({ type: 'question', text: 'Why?' }, notBefore7)).toBe(false)
    expect(passes({ type: 'refusal', text: 'No.' }, maintenance)).toBe(false)
  })
})

function expectedReply(startOfSentence: string): ExpectedReply {
  const entry = expectedReplies.expected.find(({ sentence }) => sentence.startsWith(startOfSentence))
  const reply = toExpectedReply(entry?.reply)
  if (!reply) throw new Error(`No expected reply for "${startOfSentence}"`)
  return reply
}
