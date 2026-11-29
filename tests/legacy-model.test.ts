import { expect, it } from 'vitest'
import { buildCustomScenario, decodeModelLink, MODEL_STORAGE, readSavedModels } from '../src/custom-model'

// Frozen v1 payloads so a matching change to both encoder and decoder cannot hide a regression.
const hash = '#model=eyJ2ZXJzaW9uIjoxLCJuYW1lIjoi0J7RgNCx0LjRgtCwICYgzrIiLCJzdGFyIjp7Im5hbWUiOiLQl9Cy0LXQt9C00LAiLCJtYXNzIjoxLCJyYWRpdXMiOjY5NTcwMH0sInBsYW5ldHMiOlt7Im5hbWUiOiLQnNC40YAiLCJtYXNzIjoxLCJyYWRpdXMiOjYzNzEsImF4aXMiOjEsImVjY2VudHJpY2l0eSI6MCwiaW5jbGluYXRpb24iOjAsIm1lYW5Bbm9tYWx5IjoxODAsImFzY2VuZGluZ05vZGUiOjAsImFyZ3VtZW50T2ZQZXJpYXBzaXMiOjB9XX0'
const saved = '[{"id":"old-id","model":{"version":1,"name":"Орбита & β","star":{"name":"Звезда","mass":1,"radius":695700},"planets":[{"name":"Мир","mass":1,"radius":6371,"axis":1,"eccentricity":0,"inclination":0,"meanAnomaly":180,"ascendingNode":0,"argumentOfPeriapsis":0}]}}]'

it('opens stage 3 links and local records with the original orbital phase', () => {
  expect(MODEL_STORAGE).toBe('universe-lab.models.v1')
  const model = decodeModelLink(hash.slice(7))
  expect(readSavedModels(saved)).toEqual([{ id: 'old-id', model }])
  expect(model.name).toBe('Орбита & β')
  const [star, planet] = buildCustomScenario(model).objects
  expect(planet.position[0] - star.position[0]).toBeCloseTo(-1, 12)
  expect(planet.position[2] - star.position[2]).toBeCloseTo(0, 12)
})
