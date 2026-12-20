import { describe, expect, it } from 'vitest'
import expectedPlans from '../../data/expected-plans.json'
import day from '../../data/prices-2026-12-20.json'
import { machines, siteLimitKw } from './machines'
import { plan } from './plan'
import type { Rule } from './types'

const dryerNotBefore7: Rule = {
  machines: ['dryer'],
  earliestStart: '07:00',
  until: '2026-12-21',
  reason: 'Tom is alone until 07:00',
}

const allNotBefore7: Rule = {
  ...dryerNotBefore7,
  machines: ['boiler', 'dryer', 'compressor'],
}

const dryerDoneBy2: Rule = {
  machines: ['dryer'],
  latestEnd: '02:00',
  until: '2026-12-20',
  reason: 'Cleaning starts early',
}

describe('plan', () => {
  it('finds the cheapest plan within the site limit when there are no rules', () => {
    const found = plan(day.prices, machines, [])

    expect(found?.starts).toEqual(expectedPlans.noRules.starts)
    expect(found?.cost).toBeCloseTo(expectedPlans.noRules.cost, 2)
    expect(found?.peakKw).toBeLessThanOrEqual(siteLimitKw)
  })
  it('moves only the dryer when the dryer may not start before 07:00', () => {
    const found = plan(day.prices, machines, [dryerNotBefore7])

    expect(found?.starts).toEqual(expectedPlans.dryerNotBefore7.starts)
    expect(found?.cost).toBeCloseTo(expectedPlans.dryerNotBefore7.cost, 2)
    expect(found?.peakKw).toBeLessThanOrEqual(siteLimitKw)
  })

  it('moves every machine when none may start before 07:00', () => {
    const found = plan(day.prices, machines, [allNotBefore7])

    expect(found?.starts).toEqual(expectedPlans.allNotBefore7.starts)
    expect(found?.cost).toBeCloseTo(expectedPlans.allNotBefore7.cost, 2)
    expect(found?.peakKw).toBeLessThanOrEqual(siteLimitKw)
  })

  it('finishes the dryer by 02:00 when it has to be done by then', () => {
    const found = plan(day.prices, machines, [dryerDoneBy2])

    expect(found?.starts).toEqual(expectedPlans.dryerDoneBy2.starts)
    expect(found?.cost).toBeCloseTo(expectedPlans.dryerDoneBy2.cost, 2)
    expect(found?.peakKw).toBeLessThanOrEqual(siteLimitKw)
  })

  it('finds no plan when the dryer has to be done before it can finish', () => {
    const found = plan(day.prices, machines, [{ ...dryerDoneBy2, latestEnd: '01:00' }])

    expect(found).toBe(expectedPlans.dryerDoneBy1)
  })
})
