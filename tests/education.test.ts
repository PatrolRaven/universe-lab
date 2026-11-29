import { describe, expect, it } from 'vitest'
import { DAYS_PER_YEAR, explorationPreset, lessonScenario, projectedMoons, radialVelocity } from '../src/education-physics'
import { AU_KM } from '../src/orbital-system'
import { scenarios } from '../src/data'
import { lessons, lessonUI } from '../src/education-copy'

describe('lesson experiments', () => {
  it('doubles the orbit without changing the mass or reference data', () => {
    const before = JSON.stringify(scenarios[0])
    const inner = lessonScenario('period', 1)
    const outer = lessonScenario('period', 2)
    expect(outer.objects[1].period / inner.objects[1].period).toBeCloseTo(Math.sqrt(8), 10)
    expect(outer.objects[1].mass).toBe(inner.objects[1].mass)
    expect(JSON.stringify(scenarios[0])).toBe(before)
  })

  it('moves the star farther from the barycenter as companion mass increases', () => {
    const starOffset = (mass: number) => Math.hypot(...lessonScenario('barycenter', mass).objects[0].position)
    expect(starOffset(300)).toBeGreaterThan(starOffset(1) * 299)
  })

  it('shows Io on different sides while keeping the observing session isolated', () => {
    const system = lessonScenario('galileo', 0)
    const before = JSON.stringify(system.objects)
    const first = projectedMoons(system, 0)
    const second = projectedMoons(system, 1)
    const [jupiter, io] = explorationPreset(system, 'galileo', 1).objects
    expect((io.position[0] - jupiter.position[0]) * AU_KM).toBe(second[0].offsetKm)
    expect(first).toHaveLength(4)
    expect(first[0].offsetKm * second[0].offsetKm).toBeLessThan(0)
    expect(JSON.stringify(system.objects)).toBe(before)
  })

  it('repeats a two-period stellar velocity series at fixed times without a renderer or playback clock', () => {
    const system = lessonScenario('radial', 0)
    const before = JSON.stringify(system.objects)
    const samples = radialVelocity(system)
    expect(radialVelocity({ ...system, timeScale: 999 })).toEqual(samples)
    expect(samples).toHaveLength(65)
    const star = explorationPreset(system, 'radial', 14).objects[0]
    expect(star.velocity[2] * AU_KM * 1000 / (DAYS_PER_YEAR * 86400)).toBe(samples[14].speed)
    expect(samples.at(-1)!.days).toBeCloseTo(2 * system.objects[1].period * DAYS_PER_YEAR, 12)
    expect(Math.max(...samples.map(s => s.speed))).toBeGreaterThan(0)
    expect(Math.min(...samples.map(s => s.speed))).toBeLessThan(0)
    expect(Math.abs(samples[0].speed - samples[32].speed)).toBeLessThan(1)
    expect(JSON.stringify(system.objects)).toBe(before)
  })

  it('offers the same tasks, controls and feedback in both languages', () => {
    expect(Object.keys(lessons.en)).toEqual(Object.keys(lessons.ru))
    expect(Object.keys(lessonUI.en)).toEqual(Object.keys(lessonUI.ru))
    for (const lesson of Object.values(lessons.en)) {
      expect(lesson.answers).toHaveLength(3)
      expect(lesson.explanation.length).toBeGreaterThan(0)
    }
  })
})
