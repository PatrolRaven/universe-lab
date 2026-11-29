import { expect, it } from 'vitest'
import { buildCustomScenario, decodeModelLink, MODEL_STORAGE, readSavedModels } from '../src/custom-model'
import hash from '../e2e/fixtures/v1-link.txt?raw'
import saved from '../e2e/fixtures/v1-saved.json?raw'

// Frozen v1 payloads so a matching change to both encoder and decoder cannot hide a regression.

it('opens stage 3 links and local records with the original orbital phase', () => {
  expect(MODEL_STORAGE).toBe('universe-lab.models.v1')
  const model = decodeModelLink(hash.trim().slice(7))
  expect(readSavedModels(saved)).toEqual([{ id: 'old-id', model }])
  expect(model.name).toBe('Орбита & β')
  const [star, planet] = buildCustomScenario(model).objects
  expect(planet.position[0] - star.position[0]).toBeCloseTo(-1, 12)
  expect(planet.position[2] - star.position[2]).toBeCloseTo(0, 12)
})
