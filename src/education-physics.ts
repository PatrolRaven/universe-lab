import { scenarios, type Scenario } from './data'
import { AU_KM, orbitalSystem } from './orbital-system'
import { G, Simulation } from './physics'
import { satelliteScenarios } from './satellite-systems'
import { atlasScenarios } from './stellar-atlas'

export type LessonId = 'period' | 'barycenter' | 'galileo' | 'radial'
export const DAYS_PER_YEAR = 365.25
const RV_TICKS_PER_PERIOD = 256
const RV_SAMPLE_INTERVAL = 8

export function lessonScenario(id: LessonId, setting: number): Scenario {
  if (id === 'galileo') return satelliteScenarios.find(s => s.id === 'jupiter-system')!
  if (id === 'radial') return atlasScenarios.find(s => s.id === '51-pegasi')!
  const solar = scenarios[0].objects
  const sun = solar.find(body => body.id === 'sun')!
  const earth = solar.find(body => body.id === 'earth')!
  const planet = {
    id: 'lesson-planet', mass: earth.mass * (id === 'barycenter' ? setting : 1),
    profile: { name: 'P', category: 'planet' as const, classification: '', radiusKm: 0 },
    appearance: { ...earth.appearance, thumbnail: undefined, kind: 'rock' as const, size: 0.055 },
  }
  return orbitalSystem({
    id: 'lesson-' + id, name: id === 'period' ? 'Kepler' : 'Barycenter',
    selection: planet.id, description: '', subtitle: '',
  }, { ...sun, appearance: { ...sun.appearance, size: .12 } }, [{
    axis: id === 'period' ? setting : 1, eccentricity: 0,
    body: planet,
  }])
}

function observationState(system: Scenario, id: 'radial' | 'galileo', setting: number) {
  const step = id === 'radial' ? system.objects[1].period / RV_TICKS_PER_PERIOD : system.stepSize
  const simulation = new Simulation(system.objects, step, G, system.softening)
  const steps = id === 'radial' ? setting * RV_SAMPLE_INTERVAL : Math.round(setting / DAYS_PER_YEAR / simulation.stepSize)
  for (let i = 0; i < steps; i++) simulation.step()
  return simulation
}

export function explorationPreset(system: Scenario, id: LessonId, setting: number): Scenario {
  if (id !== 'galileo' && id !== 'radial') return system
  const simulation = observationState(system, id, setting)
  return { ...system, objects: system.objects.map((spec, i) => ({
    ...spec, position: simulation.bodies[i].position, velocity: simulation.bodies[i].velocity,
  })) }
}

export function projectedMoons(system: Scenario, elapsedDays: number) {
  const simulation = observationState(system, 'galileo', elapsedDays)
  const [jupiter, ...moons] = simulation.bodies
  return moons.map(moon => ({ id: moon.id, offsetKm: (moon.position[0] - jupiter.position[0]) * AU_KM }))
}

export function radialVelocity(system: Scenario) {
  const simulation = observationState(system, 'radial', 0)
  const samples = []
  // The line of sight is the +z axis, in the orbital plane. Positive is receding.
  for (let tick = 0; tick <= 2 * RV_TICKS_PER_PERIOD; tick++) {
    if (tick % RV_SAMPLE_INTERVAL === 0) samples.push({
      days: simulation.elapsed * DAYS_PER_YEAR,
      speed: simulation.bodies[0].velocity[2] * AU_KM * 1000 / (DAYS_PER_YEAR * 86400),
    })
    if (tick < 2 * RV_TICKS_PER_PERIOD) simulation.step()
  }
  return samples
}
