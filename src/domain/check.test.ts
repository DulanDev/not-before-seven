import { describe, expect, it } from 'vitest'
import wrong from '../../data/wrong-reply.json'
import { checkReply } from './check'

const dryerRule = {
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
    ['an end date that does not exist', { type: 'rule', rule: { ...dryerRule, until: '2026-02-30' } }],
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
})
