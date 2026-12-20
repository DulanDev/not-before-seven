import { describe, expect, it } from 'vitest'
import expectedPlans from '../../data/expected-plans.json'
import day from '../../data/prices-2026-12-20.json'
import { machines, siteLimitKw } from './machines'
import { plan } from './plan'

describe('plan', () => {
  it('finds the cheapest plan within the site limit when there are no rules', () => {
    const found = plan(day.prices, machines, [])

    expect(found?.starts).toEqual(expectedPlans.noRules.starts)
    expect(found?.cost).toBeCloseTo(expectedPlans.noRules.cost, 2)
    expect(found?.peakKw).toBeLessThanOrEqual(siteLimitKw)
  })
})
