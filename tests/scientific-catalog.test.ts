import { describe, expect, it } from 'vitest'
import { convertMeasurement, formatReading } from '../src/scientific-measurements'
import { atlasObjects } from '../src/stellar-atlas'
import { systemComparisons } from '../src/scientific-systems'

describe('Scientific catalogue', () => {
  const trappist = atlasObjects.find(o => o.id === 'trappist-1-b')!.measurements!
  const peg = atlasObjects.find(o => o.id === '51-pegasi-b')!.measurements!

  it('retains published uncertainties and their sources during unit conversion', () => {
    expect(trappist.period).toMatchObject({ kind: 'symmetric', value: 1.510826, error: .000006 })
    expect(convertMeasurement(trappist.mass, 'kg')).toMatchObject({
      source: 'https://doi.org/10.3847/PSJ/abd022', value: 1.374 * 5.9722e24, error: .069 * 5.9722e24,
    })
    expect(convertMeasurement(trappist.radius, 'km')).toMatchObject({
      kind: 'asymmetric', value: 1.116 * 6371, minus: .012 * 6371, plus: .014 * 6371,
    })
  })

  it('preserves lower bounds and distinguishes a missing radius from zero', () => {
    const mass = convertMeasurement(peg.mass, 'kg')
    expect(mass).toMatchObject({ kind: 'lower', value: 147 * 5.9722e24 })
    expect(formatReading(mass, 'ru')).toMatch(/^≥ /)
    expect(convertMeasurement(peg.radius, 'km')).not.toHaveProperty('value')
    expect(formatReading(peg.radius, 'en')).toBe('No data')
    expect(() => convertMeasurement(peg.mass, 'km')).toThrow(RangeError)
  })

  it('compares only modeled planets and uses observed periods even for the scaled Solar overview', () => {
    expect(systemComparisons.find(s => s.id === 'solar')).toMatchObject({ planetCount: 8, starCount: 1, periods: [.2408467 * 365.25, 164.79132 * 365.25] })
    expect(systemComparisons.find(s => s.id === 'sirius')).toMatchObject({ planetCount: 0, starCount: 2, stellarMass: 2.063 + 1.018, periods: undefined })
    expect(systemComparisons.find(s => s.id === '51-pegasi')).toMatchObject({ planetCount: 1, periods: [4.2307969, 4.2307969] })
  })
})
