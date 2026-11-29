import { describe, expect, it, vi } from 'vitest'
import {
  buildCustomScenario, createPlanet, decodeModelLink, encodeModelLink, modelJSON,
  newModel, nextPhase, readModelFile, readModelJSON, readSavedModels, validateModel,
} from '../src/custom-model'
import { G, Simulation } from '../src/physics'
import { OrbitForecasts } from '../src/trajectories'

describe('Пользовательские модели', () => {
  it('сохраняет разметку как строку и отбрасывает URL вне схемы', () => {
    const model = newModel()
    const title = '<em>Орбита & β</em>'
    const json = JSON.stringify({
      ...model, name: title, href: 'https://example.invalid/model',
      star: { ...model.star, name: title, url: 'https://example.invalid/texture' },
    })
    const restored = readModelJSON(json)
    expect(restored).toEqual({ ...model, name: title, star: { ...model.star, name: title } })
    expect(decodeModelLink(encodeModelLink(restored))).toEqual(restored)
  })
  it('воспроизводит наклонённую эллиптическую орбиту после JSON и ссылки', async () => {
    const model = newModel()
    model.name = 'Звезда «Ё» & <орбита> / # + 🌍'
    Object.assign(model.planets[0], {
      eccentricity: .65, inclination: 45, meanAnomaly: 180, ascendingNode: -30, argumentOfPeriapsis: 450,
    })
    const json = modelJSON(model)
    expect(await readModelFile(new File([json], 'sample.json'))).toEqual(readModelJSON(json))
    const restored = decodeModelLink(encodeModelLink(model))
    expect(restored.planets[0]).toMatchObject({ ascendingNode: 330, argumentOfPeriapsis: 90 })
    const original = buildCustomScenario(model)
    const copy = buildCustomScenario(restored)
    expect(copy.objects).toEqual(original.objects)
    const [star, planet] = copy.objects
    const relative = planet.position.map((component, axis) => component - star.position[axis])
    expect(Math.hypot(...relative)).toBeCloseTo(1.65, 10)
    expect(Math.abs(relative[1])).toBeGreaterThan(.5)
    const speed = Math.hypot(...planet.velocity.map((component, axis) => component - star.velocity[axis]))
    expect(speed).toBeCloseTo(Math.sqrt(G * (star.mass + planet.mass) * (2 / 1.65 - 1)), 10)
    for (let axis = 0; axis < 3; axis++)
      expect(star.mass * star.velocity[axis] + planet.mass * planet.velocity[axis]).toBeCloseTo(0, 14)
  })

  it('выбирает середину максимального промежутка, сохраняя остальные фазы', () => {
    const first = { ...createPlanet([]), meanAnomaly: 100 }
    const second = { ...first, meanAnomaly: 260 }
    expect(nextPhase([])).toBe(0)
    expect(nextPhase([first, second])).toBe(0)
    expect(nextPhase([{ ...first, meanAnomaly: 0 }, { ...second, meanAnomaly: 180 }])).toBe(90)
    expect([first.meanAnomaly, second.meanAnomaly]).toEqual([100, 260])
  })

  it('отклоняет предельные конечные числа, пересечение поверхностей и слишком разные периоды', () => {
    const model = newModel()
    const planet = model.planets[0]
    expect(() => validateModel({ ...model, star: { ...model.star, mass: Number.MAX_VALUE } })).toThrow()
    expect(() => validateModel({ ...model, planets: [{ ...planet, axis: .001, eccentricity: .9 }] })).toThrow(/перицентре/)
    expect(() => validateModel({ ...model, planets: [planet, { ...planet, axis: 50 }] })).toThrow(/100:1/)
    const limiting = { ...model, star: { ...model.star, mass: 100, radius: 1 },
      planets: [{ ...planet, axis: .001, eccentricity: .9, mass: 10000, radius: 1 }] }
    const scenario = buildCustomScenario(limiting)
    expect(new Simulation(scenario.objects, scenario.stepSize).isRenderable()).toBe(true)
  })

  it('проверяет файл до чтения, строку ссылки до декодирования и версию до использования', async () => {
    const file = new File(['x'.repeat(16 * 1024 + 1)], 'large.json')
    const read = vi.spyOn(file, 'arrayBuffer')
    await expect(readModelFile(file)).rejects.toThrow(/16 КиБ/)
    expect(read).not.toHaveBeenCalled()
    const atobSpy = vi.spyOn(globalThis, 'atob')
    try {
      expect(() => decodeModelLink('a'.repeat(21847))).toThrow()
      expect(() => decodeModelLink('A+==')).toThrow()
      expect(atobSpy).not.toHaveBeenCalled()
    } finally { atobSpy.mockRestore() }
    expect(() => readModelJSON(JSON.stringify({ ...newModel(), version: 2 }))).toThrow(/верс/)
  })

  it('отделяет локальные ID от общего формата и допускает одинаковые названия', () => {
    const model = newModel()
    const items = [{ id: 'one', model }, { id: 'two', model }]
    expect(readSavedModels(JSON.stringify(items))).toEqual(items)
    expect(JSON.parse(modelJSON(model))).not.toHaveProperty('id')
    expect(() => readSavedModels(JSON.stringify([items[0], items[0]]))).toThrow()
  })

  it('отклоняет совпадающие начальные положения точечных масс', () => {
    const model = newModel()
    model.planets.push({ ...model.planets[0], name: 'Планета 2' })
    expect(() => buildCustomScenario(model)).toThrow(/Расчёт остановлен/)
  })

  it('ограничивает прогноз по числу шагов и подшагов', () => {
    const scenario = buildCustomScenario(newModel())
    const sim = new Simulation(scenario.objects, scenario.stepSize)
    const forecasts = new OrbitForecasts()
    expect(() => forecasts.get(scenario, sim, [sim.stepSize * 26001], true)).toThrow(/Расчёт остановлен/)
    const fork = sim.fork()
    vi.spyOn(sim, 'fork').mockReturnValue(fork)
    vi.spyOn(fork, 'step').mockImplementation(count => {
      for (let i = 0; i < 100001; i++) count?.()
    })
    expect(() => forecasts.get(scenario, sim, [sim.stepSize], true)).toThrow(/Расчёт остановлен/)
  })

  it('возвращается к корректному состоянию при переполнении координат', () => {
    const scenario = buildCustomScenario(newModel())
    const sim = new Simulation(scenario.objects, .01, 1e100)
    const before = structuredClone(sim.bodies)
    expect(sim.isRenderable()).toBe(true)
    expect(sim.advanceSafely(.01)).toBe(false)
    expect(sim.elapsed).toBe(0)
    expect(sim.bodies).toEqual(before)
    sim.bodies[0].position[0] = 1e50
    expect(sim.isRenderable()).toBe(false)
  })
})
