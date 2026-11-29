import type { ObjectSpec, Scenario } from './data'
import { G, type Vector } from './physics'
import { YEARS_PER_SECOND } from './clock'

export const AU_KM = 149597870.7

type OrbitalBody = Omit<ObjectSpec, 'position' | 'velocity' | 'period'>

export interface OrbitElements {
  axis: number
  eccentricity: number
  inclination?: number
  orientation?: { meanAnomaly: number; ascendingNode: number; argumentOfPeriapsis: number }
}

export function orbitingBody(primary: OrbitalBody, body: OrbitalBody, orbit: OrbitElements, angle: number): ObjectSpec {
  const { axis, eccentricity, inclination = 0, orientation } = orbit
  const totalMass = primary.mass + body.mass
  if (orientation) {
    const { meanAnomaly, ascendingNode, argumentOfPeriapsis } = orientation
    let low = 0
    let high = 2 * Math.PI
    for (let i = 0; i < 48; i++) {
      const mid = (low + high) / 2
      if (mid - eccentricity * Math.sin(mid) < meanAnomaly) low = mid
      else high = mid
    }
    const anomaly = meanAnomaly === 0 ? 0 : (low + high) / 2
    const cosine = Math.cos(anomaly)
    const sine = Math.sin(anomaly)
    const minorAxisRatio = Math.sqrt(1 - eccentricity ** 2)
    const speed = Math.sqrt(G * totalMass / axis) / (1 - eccentricity * cosine)
    const rotate = (x: number, z: number): Vector => {
      const p = x * Math.cos(argumentOfPeriapsis) - z * Math.sin(argumentOfPeriapsis)
      const q = x * Math.sin(argumentOfPeriapsis) + z * Math.cos(argumentOfPeriapsis)
      const projected = q * Math.cos(inclination)
      return [p * Math.cos(ascendingNode) - projected * Math.sin(ascendingNode), q * Math.sin(inclination),
        p * Math.sin(ascendingNode) + projected * Math.cos(ascendingNode)]
    }
    return {
      ...body, position: rotate(axis * (cosine - eccentricity), axis * minorAxisRatio * sine),
      velocity: rotate(-speed * sine, speed * minorAxisRatio * cosine),
      period: Math.sqrt(axis ** 3 / totalMass),
    }
  }
  const distance = axis * (1 - eccentricity)
  const speed = Math.sqrt(G * totalMass * (1 + eccentricity) / distance)
  const x = Math.cos(angle)
  const z = Math.sin(angle)
  return {
    ...body,
    position: [distance * x, distance * z * Math.sin(inclination), distance * z * Math.cos(inclination)],
    velocity: [-speed * z, speed * x * Math.sin(inclination), speed * x * Math.cos(inclination)],
    period: Math.sqrt(axis ** 3 / totalMass),
  }
}

export function center(objects: ObjectSpec[]) {
  const mass = objects.reduce((total, body) => total + body.mass, 0)
  for (let axis = 0; axis < 3; axis++) {
    const position = objects.reduce((total, body) => total + body.mass * body.position[axis], 0) / mass
    const velocity = objects.reduce((total, body) => total + body.mass * body.velocity[axis], 0) / mass
    for (const body of objects) {
      body.position[axis] -= position
      body.velocity[axis] -= velocity
    }
  }
  return objects
}

export function orbitalSystem(
  config: Pick<Scenario, 'id' | 'name' | 'subtitle' | 'description' | 'selection' | 'kind'>,
  primary: OrbitalBody,
  companions: readonly (OrbitElements & { body: OrbitalBody })[],
): Scenario {
  const satellites = companions.map(({ body, ...elements }, i) => orbitingBody(primary, body, elements, i * 2.39996))
  const shortest = Math.min(...satellites.map(body => body.period))
  const longest = Math.max(...satellites.map(body => body.period))
  return {
    ...config,
    objects: center([{ ...primary, position: [0, 0, 0], velocity: [0, 0, 0], period: longest }, ...satellites]),
    frame: 1.22 * Math.max(...companions.map(({ axis, eccentricity }) => axis * (1 + eccentricity))),
    softening: 0,
    stepSize: shortest / 256,
    timeScale: shortest / (8 * YEARS_PER_SECOND),
    trailInterval: shortest / 32,
  }
}
