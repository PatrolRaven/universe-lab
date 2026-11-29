import { scenarios, type ObjectSpec } from './data'
import { AU_KM, orbitalSystem } from './orbital-system'
import { solarCatalog } from './solar-catalog'

const solarGm = 132712440041.2794
const solarBodies = scenarios[0].objects
type Moon = readonly [id: string, gm: number, radius: number, axisKm: number, eccentricity: number, inclination: number, color: string]

// GM and mean elements: JPL Solar System Dynamics. Inclinations are relative to the listed reference plane.
const systems: readonly {
  primary: string
  name: string
  gm: number
  moons: readonly Moon[]
}[] = [
  { primary: 'earth', name: 'Земля — Луна', gm: 398600.436, moons: [
    ['moon', 4902.800, 1737.4, 384400, .0554, 5.16, '#bdb9b3'],
  ] },
  { primary: 'jupiter', name: 'Система Юпитера', gm: 126686531.9, moons: [
    ['io', 5959.91547, 1821.49, 421800, .004, 0, '#e3bd54'],
    ['europa', 3202.71210, 1560.80, 671100, .009, .5, '#d3b29a'],
    ['ganymede', 9887.83275, 2631.20, 1070400, .001, .2, '#96897e'],
    ['callisto', 7179.28340, 2410.30, 1882700, .007, .3, '#8e7e70'],
  ] },
  { primary: 'saturn', name: 'Система Сатурна', gm: 37931206.23, moons: [
    ['mimas', 2.50349, 198.20, 186000, .020, 1.6, '#c1bcc0'],
    ['enceladus', 7.21037, 252.10, 238400, .005, 0, '#d5e7f0'],
    ['tethys', 41.21353, 531.10, 295000, .001, 1.1, '#d2c4b9'],
    ['dione', 73.11607, 561.40, 377700, .002, 0, '#aeb5c5'],
    ['rhea', 153.94175, 763.50, 527200, .001, .3, '#c9c4b9'],
    ['titan', 8978.13710, 2574.76, 1221900, .029, .3, '#d1a56a'],
    ['iapetus', 120.51511, 734.30, 3561700, .028, 7.6, '#9d8a78'],
  ] },
  { primary: 'pluto', name: 'Плутон — Харон', gm: 869.3, moons: [
    ['charon', 106.1, 606.0, 19600, 0, 0, '#aaa0a8'],
  ] },
]

function appearance(color: string, size: number): ObjectSpec['appearance'] {
  return { color, size, kind: 'rock', dark: '#493d45', accent: '#eadfd8' }
}

export const satelliteScenarios = systems.map(({ primary, name, gm, moons }) => {
  const planet = solarBodies.find(body => body.id === primary)
  const radiusKm = planet?.profile.radiusKm ?? 1188.3
  const innerAxis = moons[0][3] / AU_KM
  const size = Math.max(radiusKm / AU_KM, innerAxis * .10)
  const companions = moons.map(([id, moonGm, radius, axisKm, eccentricity, inclination, color], index) => {
    const entry = solarCatalog.find(item => item.id === id)!
    const neighborGap = Math.min(axisKm - (moons[index - 1]?.[3] ?? 0), (moons[index + 1]?.[3] ?? Infinity) - axisKm)
    const readableSize = Math.max(2 * radius, Math.min(axisKm * .06, neighborGap * .21)) / AU_KM
    const moonSize = Math.min(size * .55, readableSize)
    return {
      axis: axisKm / AU_KM, eccentricity, inclination: inclination * Math.PI / 180,
      body: {
        id, mass: moonGm / solarGm,
        profile: { name: entry.name, classification: entry.classification, category: 'moon' as const, radiusKm: radius },
        appearance: appearance(color, moonSize),
      },
    }
  })
  return orbitalSystem({
    id: primary + '-system', name, kind: 'satellites', selection: primary,
    subtitle: moons.length === 1 ? '2 тела' : `1 планета · ${moons.length} ${moons.length === 4 ? 'спутника' : 'спутников'}`,
    description: 'Модель по средним орбитальным элементам JPL. Начальные фазы условны, размеры тел на сцене увеличены.',
  }, {
    id: primary, mass: gm / solarGm,
    profile: planet?.profile ?? { name: 'Плутон', category: 'minor-body', classification: 'Карликовая планета', radiusKm },
    appearance: planet ? { ...planet.appearance, size } : appearance('#cbb4a0', size),
    detail: planet?.detail,
  }, companions)
})
