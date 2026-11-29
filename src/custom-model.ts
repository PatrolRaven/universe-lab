import type { ObjectSpec, Scenario } from './data'
import { AU_KM, orbitalSystem } from './orbital-system'
import { Simulation } from './physics'

export const EARTH_MASS = 3.00349e-6
const MAX_BYTES = 16 * 1024
const MAX_ENCODED = Math.ceil(MAX_BYTES * 4 / 3)
export const MODEL_STORAGE = 'universe-lab.models.v1'
export const unstableMessage = 'Расчёт остановлен. Проверьте параметры и сближения тел или сократите разброс орбитальных периодов.'

export interface ModelBody { name: string; mass: number; radius: number }
export interface ModelPlanet extends ModelBody {
  axis: number
  eccentricity: number
  inclination: number
  meanAnomaly: number
  ascendingNode: number
  argumentOfPeriapsis: number
}
export interface CustomModel { version: 1; name: string; star: ModelBody; planets: ModelPlanet[] }
export interface SavedModel { id: string; model: CustomModel }

export class ModelError extends Error {
  constructor(message: string, readonly field?: string) { super(message) }
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new ModelError('Неверная структура модели.')
  return value as Record<string, unknown>
}

function name(value: unknown, field: string) {
  if (typeof value !== 'string' || !value.trim() || Array.from(value.trim()).length > 60)
    throw new ModelError('Введите название длиной от 1 до 60 символов.', field)
  return value.trim()
}

function number(data: Record<string, unknown>, key: string, path: string, min = -Infinity, max = Infinity) {
  const value = data[key]
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    const message = Number.isFinite(min) ? `Введите число от ${min} до ${max}.` : 'Введите конечное число.'
    throw new ModelError(message, path + '.' + key)
  }
  return value
}

const angle = (degrees: number) => {
  const reduced = degrees % 360
  return reduced < 0 ? (reduced + 360) % 360 : reduced || 0
}
const radians = (degrees: number) => degrees * Math.PI / 180

function body(data: Record<string, unknown>, path: string, star: boolean): ModelBody {
  return {
    name: name(data.name, path + '.name'),
    mass: number(data, 'mass', path, star ? .01 : 1e-6, star ? 100 : 10_000),
    radius: number(data, 'radius', path, 1, 1e7),
  }
}

export function validateModel(value: unknown): CustomModel {
  const raw = record(value)
  if (raw.version !== 1) throw new ModelError('Эта версия формата модели не поддерживается.')
  const title = name(raw.name, 'name')
  const star = body(record(raw.star), 'star', true)
  if (!Array.isArray(raw.planets) || raw.planets.length < 1 || raw.planets.length > 8)
    throw new ModelError('Добавьте от одной до восьми планет.')
  const planets = raw.planets.map((item: unknown, index): ModelPlanet => {
    const data = record(item)
    const path = 'planets.' + index
    const planet = {
      ...body(data, path, false),
      axis: number(data, 'axis', path, .001, 50),
      eccentricity: number(data, 'eccentricity', path, 0, .9),
      inclination: number(data, 'inclination', path, 0, 180),
      meanAnomaly: angle(number(data, 'meanAnomaly', path)),
      ascendingNode: angle(number(data, 'ascendingNode', path)),
      argumentOfPeriapsis: angle(number(data, 'argumentOfPeriapsis', path)),
    }
    if (planet.axis * (1 - planet.eccentricity) * AU_KM <= star.radius + planet.radius)
      throw new ModelError('В перицентре поверхности звезды и планеты соприкасаются или пересекаются.', path + '.axis')
    return planet
  })
  const periods = planets.map(planet => planetPeriod(star, planet))
  if (Math.max(...periods) / Math.min(...periods) > 100)
    throw new ModelError('Отношение самого длинного периода к самому короткому должно быть не выше 100:1.')
  return { version: 1, name: title, star, planets }
}

export function planetPeriod(star: ModelBody, planet: ModelPlanet) {
  return Math.sqrt(planet.axis ** 3 / (star.mass + planet.mass * EARTH_MASS))
}

export function nextPhase(planets: readonly ModelPlanet[]) {
  if (!planets.length) return 0
  const phases = planets.map(planet => angle(planet.meanAnomaly)).sort((a, b) => a - b)
  let largest = -1
  let midpoint = 0
  phases.forEach((start, index) => {
    const gap = (phases[index + 1] ?? phases[0] + 360) - start
    if (gap > largest) {
      largest = gap
      midpoint = angle(start + gap / 2)
    }
  })
  return midpoint
}

export function createPlanet(planets: readonly ModelPlanet[]): ModelPlanet {
  const axes = planets.map(planet => planet.axis).filter(axis => Number.isFinite(axis) && axis >= .001 && axis <= 50)
  return {
    name: 'Планета ' + (planets.length + 1), mass: 1, radius: 6371,
    axis: axes.length ? Math.min(50, Math.max(...axes) * 1.3) : 1,
    eccentricity: 0, inclination: 0, meanAnomaly: nextPhase(planets),
    ascendingNode: 0, argumentOfPeriapsis: 0,
  }
}

export function newModel(): CustomModel {
  return { version: 1, name: 'Новая система', star: { name: 'Звезда', mass: 1, radius: 695700 }, planets: [createPlanet([])] }
}

export function buildCustomScenario(input: CustomModel): Scenario {
  const model = validateModel(input)
  const inner = Math.min(...model.planets.map(planet => planet.axis * (1 - planet.eccentricity)))
  const outer = Math.max(...model.planets.map(planet => planet.axis * (1 + planet.eccentricity)))
  function spec(item: ModelBody, id: string, star: boolean): Omit<ObjectSpec, 'position' | 'velocity' | 'period'> {
    const cap = inner * (star ? .2 : .085)
    const size = Math.min(cap, Math.max(item.radius / AU_KM, outer * (star ? .015 : .004)))
    return {
      id, mass: item.mass * (star ? 1 : EARTH_MASS),
      profile: { name: item.name, category: star ? 'star' : 'planet', classification: star ? 'Звезда' : 'Планета', radiusKm: item.radius },
      appearance: { kind: star ? 'star' : 'rock', size, color: star ? '#ffac78' : '#a3a9e8', dark: '#39323d', accent: '#ffe1b4' },
    }
  }
  const scenario = orbitalSystem({
    id: 'custom-preview', name: model.name, subtitle: 'Пользовательская модель',
    description: 'Начальные условия заданы в редакторе. Размеры тел на сцене иллюстративны.',
    kind: 'custom', selection: 'custom-star',
  }, spec(model.star, 'custom-star', true), model.planets.map((planet, index) => ({
    body: spec(planet, 'custom-planet-' + index, false),
    axis: planet.axis, eccentricity: planet.eccentricity, inclination: radians(planet.inclination),
    orientation: {
      meanAnomaly: radians(planet.meanAnomaly), ascendingNode: radians(planet.ascendingNode),
      argumentOfPeriapsis: radians(planet.argumentOfPeriapsis),
    },
  })))
  const simulation = new Simulation(scenario.objects, scenario.stepSize, undefined, scenario.softening)
  if (![scenario.frame, scenario.timeScale, scenario.stepSize, scenario.trailInterval].every(value => Number.isFinite(value) && value! > 0)
      || !simulation.bodies.every(body => Number.isFinite(body.mass) && body.mass > 0)
      || !scenario.objects.every(body => Number.isFinite(body.period) && body.period > 0)
      || !simulation.isRenderable()) throw new ModelError(unstableMessage)
  return scenario
}

export function modelJSON(model: CustomModel) {
  return JSON.stringify(validateModel(model))
}

export function readModelJSON(json: string): CustomModel {
  if (json.length > MAX_BYTES || new TextEncoder().encode(json).length > MAX_BYTES)
    throw new ModelError('Размер модели превышает 16 КиБ.')
  let value: unknown
  try { value = JSON.parse(json) } catch { throw new ModelError('Файл или ссылка содержит некорректный JSON.') }
  return validateModel(value)
}

export async function readModelFile(file: File) {
  if (file.size > MAX_BYTES) throw new ModelError('Размер файла превышает 16 КиБ.')
  const bytes = await file.arrayBuffer()
  return decodeModelBytes(new Uint8Array(bytes))
}

function decodeModelBytes(bytes: Uint8Array) {
  if (bytes.length > MAX_BYTES) throw new ModelError('Размер модели превышает 16 КиБ.')
  let json: string
  try { json = new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  catch { throw new ModelError('Модель должна быть закодирована в UTF-8.') }
  return readModelJSON(json)
}

export function encodeModelLink(model: CustomModel) {
  const bytes = new TextEncoder().encode(modelJSON(model))
  if (bytes.length > MAX_BYTES) throw new ModelError('Размер модели превышает 16 КиБ.')
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

export function decodeModelLink(encoded: string) {
  if (!encoded.length || encoded.length > MAX_ENCODED || encoded.length % 4 === 1 || !/^[A-Za-z0-9_-]+$/.test(encoded))
    throw new ModelError('Ссылка на модель повреждена или слишком длинная.')
  const bin = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'))
  return decodeModelBytes(Uint8Array.from(bin, char => char.charCodeAt(0)))
}

export function readSavedModels(raw: string | null): SavedModel[] {
  if (raw === null) return []
  const items: unknown = JSON.parse(raw)
  if (!Array.isArray(items)) throw new ModelError('Не удалось прочитать список сохранённых моделей.')
  const ids = new Set<string>()
  return items.map((item: unknown) => {
    const entry = record(item)
    if (typeof entry.id !== 'string' || !entry.id || ids.has(entry.id)) throw new ModelError('Повреждён список сохранённых моделей.')
    ids.add(entry.id)
    return { id: entry.id, model: validateModel(entry.model) }
  })
}
