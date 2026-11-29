import { getLocale, localeChanges } from './i18n'
import { compareText as t } from './scientific-strings'
import { systemComparisons } from './scientific-systems'
import { atlasObjects } from './stellar-atlas'
import { convertMeasurement, formatReading, type PlanetMeasurements } from './scientific-measurements'
import { EARTH_MASS, planetPeriod, type SavedModel } from './custom-model'
import { filterCatalog, type CatalogEntry } from './library'

const SOLAR_KG = 1.9884e30
const YEAR_DAYS = 365.25
const numberPattern = /\d[\d\u00a0\u202f ]*(?:[,.]\d+)?/
const numeric = (value: string) => Number(value.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'))
type Measurement = { value: number; qualifier?: 'оценка' | 'расчёт' | 'нижняя оценка' }
interface ComparisonBody {
  measurements?: PlanetMeasurements
  sourceUrl?: string
  key: string
  name: string
  type: string
  source: string
  mass?: Measurement
  radius?: Measurement
  period?: Measurement
}

function measurement(text: string, multiplier = 1, qualifier?: 'оценка' | 'расчёт' | 'нижняя оценка'): Measurement | undefined {
  const digits = text.match(numberPattern)
  if (!digits) return
  const exponent = text.match(/×\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/)?.[1]
  const power = exponent ? numeric(Array.from(exponent, char => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(char))).join('')) : 0
  const value = numeric(digits[0]) * 10 ** power * multiplier
  if (Number.isFinite(value) && value > 0)
    return { value, qualifier: qualifier ?? (/около|оценка|±/i.test(text) ? 'оценка' : undefined) }
}

function catalogComparison(entry: CatalogEntry): ComparisonBody {
  const props = entry.profile.properties
  const mass = props.find(([key]) => /^(Масса|Динамическая масса|Оценка (минимальной )?массы( звезды)?)(\s|$)/.test(key))
  const radius = props.find(([key]) => /^(Средний радиус|Радиус по покрытию звезды|Оценка радиуса)(\s|$)/.test(key))
  const period = props.find(([key]) => /^(Период обращения|Орбитальный период|Период по каталогу|Период пары)(\s|$)/.test(key))
  const result: ComparisonBody = {
    key: 'catalog:' + entry.id, name: getLocale() === 'en' ? entry.englishName.split(' · ')[0] : entry.name,
    type: getLocale() === 'en' ? entry.category.replaceAll('-', ' ') : entry.classification,
    source: entry.category === 'model' ? t('educational') : t('catalog'),
  }
  result.measurements = atlasObjects.find(object => object.id === entry.id)?.measurements
  if (result.measurements) {
    result.sourceUrl = result.measurements.mass.source
    return result
  }
  if (mass) {
    const [key, value] = mass
    const factor = value.includes('M☉') ? SOLAR_KG : value.includes('M⊕') ? SOLAR_KG * EARTH_MASS : 1
    result.mass = measurement(value, factor, key.includes('минимальной') ? 'нижняя оценка' : key.startsWith('Оценка') ? 'оценка' : undefined)
  }
  if (radius) {
    const [key, value] = radius
    result.radius = measurement(value, value.includes('R☉') ? 695700 : value.includes('R⊕') ? 6371 : 1,
      key.startsWith('Оценка') ? 'оценка' : undefined)
  }
  if (period) {
    const value = period[1]
    const hours = value.match(/(\d+)\s*ч\s*(\d+)?\s*(?:мин)?/)
    result.period = hours
      ? { value: Number(hours[1]) / 24 + Number(hours[2] ?? 0) / 1440, qualifier: 'оценка' }
      : measurement(value, /год|лет/.test(value) ? YEAR_DAYS : 1)
  }
  if (entry.category === 'model' && entry.scene) {
    const body = entry.scene.body
    if (!result.radius && body.profile.radiusKm > 0) result.radius = { value: body.profile.radiusKm }
    if (!result.period && body.period > 0 && body.id !== 'ember') result.period = { value: body.period * YEAR_DAYS }
  }
  return result
}

function customBodies(saved: readonly SavedModel[]) {
  return saved.flatMap(({ id, model }): { body: ComparisonBody; search: string }[] =>
    [model.star, ...model.planets].map((item, index) => {
      const planet = model.planets[index - 1]
      return {
        search: item.name + ' ' + model.name,
        body: {
          key: 'saved:' + id + ':' + index, name: item.name, type: planet ? t('planet') : t('star'),
          source: t('model') + ' «' + model.name + '»',
          mass: { value: item.mass * SOLAR_KG * (planet ? EARTH_MASS : 1) },
          radius: { value: item.radius },
          period: planet ? { value: planetPeriod(model.star, planet) * YEAR_DAYS, qualifier: 'расчёт' } : undefined,
        },
      }
    }))
}

export function createCompareView(root: HTMLElement, entries: readonly CatalogEntry[], saved: () => SavedModel[], back: () => void, signal: AbortSignal) {
  root.innerHTML = `
    <div class="tool-heading"><h2 id="compare-title" tabindex="-1"></h2>
      <button class="planet-action" type="button" id="compare-back"></button></div>
    <div class="model-field"><label for="compare-mode"></label>
      <select id="compare-mode"><option value="bodies"></option><option value="systems"></option></select></div>
    <div class="compare-selectors">
      ${[0, 1].map(index => `<div class="model-field">
        <label for="compare-search-${index}"></label><input type="search" id="compare-search-${index}" autocomplete="off">
        <label for="compare-choice-${index}"></label><select id="compare-choice-${index}"></select>
        <p class="compare-source" hidden></p></div>`).join('')}
    </div>
    <p class="tool-hint" id="compare-empty"></p>
    <table class="comparison-table" hidden><caption class="visually-hidden"></caption>
      <thead><tr><th scope="col"></th><th scope="col"></th><th scope="col"></th></tr></thead><tbody></tbody></table>`
  root.querySelector('#compare-back')!.addEventListener('click', back, { signal })
  const mode = root.querySelector<HTMLSelectElement>('#compare-mode')!
  const searches = [...root.querySelectorAll<HTMLInputElement>('input[type=search]')]
  const choices = [...root.querySelectorAll<HTMLSelectElement>('.compare-selectors select')]
  const sources = [...root.querySelectorAll<HTMLElement>('.compare-source')]
  const table = root.querySelector<HTMLTableElement>('table')!
  const empty = root.querySelector<HTMLElement>('#compare-empty')!
  const options = new Map<string, ComparisonBody>()
  const systems = () => mode.value === 'systems'
  const name = (system: typeof systemComparisons[number]) => getLocale() === 'en' ? system.englishName : system.name

  function optionsFor(index: number) {
    const select = choices[index]
    const previous = select.value
    const query = searches[index].value.toLocaleLowerCase().trim()
    const matches: [string, string][] = []
    if (systems()) {
      for (const system of systemComparisons) {
        if ((system.name + ' ' + system.aliases).toLocaleLowerCase().includes(query))
          matches.push([name(system), system.id])
      }
    } else {
      const bodies = filterCatalog(entries, query, 'all').map(catalogComparison)
      for (const { search, body } of customBodies(saved()))
        if (search.toLocaleLowerCase().includes(query)) bodies.push(body)
      for (const body of bodies) {
        options.set(body.key, body)
        matches.push([body.key.startsWith('saved:') ? body.name + ' · ' + body.source : body.name, body.key])
      }
    }
    select.replaceChildren(new Option(matches.length ? t('choose') : t('noMatch'), ''))
    for (const [label, value] of matches) select.add(new Option(label, value))
    if (matches.some(([, value]) => value === previous)) select.value = previous
    select.disabled = !matches.length
  }

  function display(body: ComparisonBody, field: 'mass' | 'radius' | 'period') {
    if (body.measurements) {
      const unit = { mass: 'kg', radius: 'km', period: 'd' } as const
      return formatReading(convertMeasurement(body.measurements[field], unit[field]), getLocale())
    }
    const value = body[field]
    if (!value) return t('noData')
    const text = new Intl.NumberFormat(getLocale(), {
      maximumSignificantDigits: 6, notation: field === 'mass' ? 'scientific' : 'standard',
    }).format(value.value)
    return value.qualifier ? text + ' · ' + t(value.qualifier) : text
  }

  function source(index: number, label?: string, url?: string) {
    const el = sources[index]
    el.textContent = label ?? ''
    el.hidden = !label
    if (!url) return
    const link = document.createElement('a')
    link.href = url
    link.textContent = label ?? t('source')
    el.replaceChildren(link)
  }

  function render() {
    const cols = table.tHead!.rows[0].cells
    cols[0].textContent = t('parameter')
    let rows: string[][] = []
    if (systems()) {
      const pair = choices.map(choice => systemComparisons.find(system => system.id === choice.value))
      pair.forEach((system, i) => source(i, system?.source[0], system?.source[1]))
      if (pair[0] && pair[1]) {
        const selected = [pair[0], pair[1]]
        selected.forEach((system, i) => { cols[i + 1].textContent = name(system) })
        const num = new Intl.NumberFormat(getLocale(), { maximumSignificantDigits: 7 })
        rows = [
          [t('stars'), ...selected.map(s => num.format(s.starCount))],
          [t('planets'), ...selected.map(s => num.format(s.planetCount))],
          [t('stellarMass'), ...selected.map(s => num.format(s.stellarMass))],
          [t('periodRange'), ...selected.map(s => s.periods ? [...new Set(s.periods)].map(v => num.format(v)).join(' – ') : t('noPlanets'))],
        ]
      }
    } else {
      const pair = choices.map(choice => options.get(choice.value))
      pair.forEach((body, i) => source(i, body?.source, body?.sourceUrl))
      if (pair[0] && pair[1]) {
        const [a,b] = [pair[0], pair[1]]
        cols[1].textContent = a.name
        cols[2].textContent = b.name
        rows = [[t('type'), a.type, b.type], ...(['mass', 'radius', 'period'] as const).map(key =>
          [t(key), display(a, key), display(b, key)])]
      }
    }
    table.hidden = rows.length === 0
    empty.hidden = !table.hidden
    table.tBodies[0].replaceChildren(...rows.map(([label, a, b]) => {
      const row = document.createElement('tr')
      const header = document.createElement('th')
      header.scope = 'row'
      header.textContent = label
      row.append(header)
      row.insertCell().textContent = a
      row.insertCell().textContent = b
      return row
    }))
  }

  function refresh() {
    root.querySelector('#compare-title')!.textContent = t('title')
    root.querySelector('#compare-back')!.textContent = t('back')
    mode.labels![0].textContent = t('mode')
    mode.options[0].textContent = t('bodies')
    mode.options[1].textContent = t('systems')
    table.caption!.textContent = systems() ? t('systems') : t('bodies')
    empty.textContent = t('empty')
    options.clear()
    choices.forEach((select, i) => {
      const label = systems() ? t(i ? 'secondSystem' : 'firstSystem') : t(i ? 'secondBody' : 'firstBody')
      searches[i].labels![0].textContent = t('search') + ' · ' + label
      select.labels![0].textContent = label
      optionsFor(i)
    })
    render()
  }
  searches.forEach((input, i) => input.addEventListener('input', () => { optionsFor(i); render() }, { signal }))
  choices.forEach(select => select.addEventListener('change', render, { signal }))
  mode.addEventListener('change', () => { searches.forEach(input => { input.value = '' }); refresh() }, { signal })
  localeChanges.addEventListener('change', refresh, { signal })
  refresh()
  return { refresh }
}
