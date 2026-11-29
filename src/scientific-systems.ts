import { scenarios } from './data'
import { atlasObjects, atlasScenarios } from './stellar-atlas'

export const systemComparisons = [scenarios.find(s => s.id === 'solar')!, ...atlasScenarios].map(scenario => {
  const host = atlasObjects.find(object => object.id === scenario.id)
  const stars = scenario.objects.filter(body => body.profile.category === 'star')
  const planets = scenario.objects.filter(body => body.profile.category === 'planet')
  // The Solar System overview uses illustrative orbital distances. Use JPL sidereal periods here.
  const periods = scenario.id === 'solar' ? [.2408467 * 365.25, 164.79132 * 365.25] : planets.flatMap(body => {
    const period = atlasObjects.find(object => object.id === body.id)?.measurements?.period
    return period && period.kind !== 'missing' ? [period.value] : []
  })
  return {
    id: scenario.id, name: scenario.name, aliases: host?.englishName ?? 'Solar System', englishName: host?.englishName.split(' · ')[0] ?? 'Solar System',
    planetCount: planets.length, starCount: stars.length, stellarMass: stars.reduce((sum, star) => sum + star.mass, 0),
    periods: periods.length ? [Math.min(...periods), Math.max(...periods)] as const : undefined,
    source: (scenario.id === 'sirius' ? host?.sources.find(([, url]) => url.includes('arxiv.org')) : undefined) ?? host?.sources[0]
      ?? ['JPL · Planetary Physical Parameters', 'https://ssd.jpl.nasa.gov/planets/phys_par.html'],
  }
})
