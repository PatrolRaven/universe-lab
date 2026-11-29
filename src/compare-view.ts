import { EARTH_MASS, planetPeriod, type SavedModel } from './custom-model'
import { filterCatalog, type CatalogEntry } from './library'

const SOLAR_KG = 1.9884e30
const YEAR_DAYS = 365.25
const format = new Intl.NumberFormat('ru-RU', { maximumSignificantDigits: 6 })
const scientific = new Intl.NumberFormat('ru-RU', { notation: 'scientific', maximumSignificantDigits: 5 })
const numberPattern = /\d[\d\u00a0\u202f ]*(?:[,.]\d+)?/
const numeric = (value: string) => Number(value.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'))
type Measurement = { value: number; qualifier?: string }
interface ComparisonBody {
  key: string
  name: string
  type: string
  source: string
  mass?: Measurement
  radius?: Measurement
  period?: Measurement
}

function measurement(text: string, multiplier = 1, qualifier?: string): Measurement | undefined {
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
    key: 'catalog:' + entry.id, name: entry.name, type: entry.classification,
    source: entry.category === 'model' ? 'Учебная модель' : 'Каталог',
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
          key: 'saved:' + id + ':' + index, name: item.name, type: planet ? 'Планета' : 'Звезда',
          source: 'Модель «' + model.name + '»',
          mass: { value: item.mass * SOLAR_KG * (planet ? EARTH_MASS : 1) },
          radius: { value: item.radius },
          period: planet ? { value: planetPeriod(model.star, planet) * YEAR_DAYS, qualifier: 'расчёт' } : undefined,
        },
      }
    }))
}

export function createCompareView(root: HTMLElement, entries: readonly CatalogEntry[], saved: () => SavedModel[], back: () => void, signal: AbortSignal) {
  root.innerHTML = `
    <div class="tool-heading"><h2 id="compare-title" tabindex="-1">Сравнение небесных тел</h2>
      <button class="planet-action" type="button" id="compare-back">К библиотеке</button></div>
    <div class="compare-selectors">
      ${[0, 1].map(index => `<div class="model-field">
        <label for="compare-search-${index}">Поиск ${index === 0 ? 'первого' : 'второго'} тела</label>
        <input type="search" id="compare-search-${index}" autocomplete="off">
        <label class="compare-choice-label" for="compare-choice-${index}">${index === 0 ? 'Первое' : 'Второе'} тело</label>
        <select id="compare-choice-${index}"></select>
        <p class="compare-source" hidden></p>
      </div>`).join('')}
    </div>
    <p class="tool-hint" id="compare-empty">Выберите два тела, чтобы сравнить их параметры.</p>
    <table class="comparison-table" hidden>
      <caption class="visually-hidden">Параметры выбранных тел</caption>
      <thead><tr><th scope="col">Параметр</th><th scope="col"></th><th scope="col"></th></tr></thead>
      <tbody></tbody>
    </table>`
  root.querySelector('#compare-back')!.addEventListener('click', back, { signal })
  const searches = [...root.querySelectorAll<HTMLInputElement>('input[type=search]')]
  const choices = [...root.querySelectorAll<HTMLSelectElement>('select')]
  const sources = [...root.querySelectorAll<HTMLElement>('.compare-source')]
  const table = root.querySelector<HTMLTableElement>('table')!
  const empty = root.querySelector<HTMLElement>('#compare-empty')!
  const options = new Map<string, ComparisonBody>()
  const catalog = new Map(entries.map(entry => [entry.id, catalogComparison(entry)]))
  const normalized = (value: string) => value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim()

  function optionsFor(index: number) {
    const select = choices[index]
    const previous = select.value
    const query = searches[index].value
    const matches = filterCatalog(entries, query, 'all').map(entry => catalog.get(entry.id)!)
    for (const entry of customBodies(saved())) {
      if (normalized(entry.search).includes(normalized(query))) matches.push(entry.body)
    }
    select.replaceChildren(new Option(matches.length ? 'Выберите тело' : 'Ничего не найдено', ''))
    for (const body of matches) {
      options.set(body.key, body)
      select.add(new Option(body.source.startsWith('Модель «') ? body.name + ' · ' + body.source : body.name, body.key))
    }
    if (matches.some(body => body.key === previous)) select.value = previous
    select.disabled = matches.length === 0
  }

  function render() {
    const bodies = choices.map(choice => options.get(choice.value))
    sources.forEach((element, index) => {
      element.textContent = bodies[index]?.source ?? ''
      element.hidden = !bodies[index]
    })
    table.hidden = bodies.some(body => !body)
    empty.hidden = !table.hidden
    if (table.hidden) return
    const [a, b] = bodies as [ComparisonBody, ComparisonBody]
    table.tHead!.rows[0].cells[1].textContent = a.name
    table.tHead!.rows[0].cells[2].textContent = b.name
    const rows = [
      ['Тип', a.type, b.type],
      ['Масса · кг', display(a.mass, true), display(b.mass, true)],
      ['Радиус · км', display(a.radius), display(b.radius)],
      ['Период · сут.', display(a.period), display(b.period)],
    ]
    table.tBodies[0].replaceChildren(...rows.map(([label, first, second]) => {
      const row = document.createElement('tr')
      const head = document.createElement('th')
      head.scope = 'row'
      head.textContent = label
      row.append(head)
      row.insertCell().textContent = first
      row.insertCell().textContent = second
      return row
    }))
  }

  function display(value?: Measurement, exponential = false) {
    if (!value) return 'Нет данных'
    const text = exponential ? scientific.format(value.value).replace('E', ' × 10^') : format.format(value.value)
    return value.qualifier ? text + ' · ' + value.qualifier : text
  }

  searches.forEach((input, index) => input.addEventListener('input', () => { optionsFor(index); render() }, { signal }))
  choices.forEach(select => select.addEventListener('change', render, { signal }))
  return {
    refresh() {
      options.clear()
      choices.forEach((_, index) => optionsFor(index))
      render()
    },
  }
}
