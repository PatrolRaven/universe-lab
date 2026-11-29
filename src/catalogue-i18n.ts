import { englishArticles } from './catalogue-articles.en'
import { catalogueLabels, imageDescriptions } from './catalogue-labels.en'
import { englishCaption, registerCatalogueCaption } from './i18n'
import type { CatalogEntry } from './library'
import { objectMedia } from './object-media'

// The historical catalogue stores formatted readings. Translate their vocabulary
// without parsing or rounding the digits, bounds, exponents or uncertainties.
const valuePhrases: ReadonlyArray<readonly [string, string]> = [
  ['От −180 °C ночью до +430 °C днём у поверхности', 'From −180 °C at night to +430 °C by day at the surface'],
  ['в среднем по справочнику NASA для Марса', 'on average, according to the NASA Mars Fact Sheet'],
  ['в среднем у поверхности', 'on average at the surface'], ['у поверхности в среднем', 'on average at the surface'],
  ['на уровне давления 1 бар', 'at the 1 bar pressure level'], ['по вращению магнитного поля (система III)', 'from magnetic-field rotation (System III)'],
  ['по магнитным измерениям', 'from magnetic measurements'], ['по полярным сияниям', 'from auroras'],
  ['по волнам в кольцах', 'from ring waves'], ['оценка JPL', 'JPL estimate'], ['обратное', 'retrograde'],
  ['не менее', 'at least'], ['Около', 'About'], ['около', 'about'], ['земного года', 'Earth years'],
  ['земных суток', 'Earth days'], ['свет. лет', 'light-years'], ['млн км', 'million km'],
  ['кг/м³', 'kg/m³'], ['г/см³', 'g/cm³'], ['м/с²', 'm/s²'], ['суток', 'days'], ['сут.', 'days'],
  ['а.е.', 'AU'], ['пк', 'pc'], ['км', 'km'], ['кг', 'kg'], ['Вт', 'W'], [' К', ' K'],
  ['года', 'years'], ['лет', 'years'], ['часа', 'hours'], [' ч', ' h'], [' мин', ' min'], [' с', ' s'],
]

function reading(value: string) {
  const caption = catalogueLabels[value] ?? englishCaption(value)
  if (caption !== value) return caption
  let text = value.replace(/(\d),(?=\d)/g, '$1.').replace(/(\d)[\u00a0 ](?=\d{3}(?:\D|$))/g, '$1,')
  for (const [ru, en] of valuePhrases) text = text.replaceAll(ru, en)
  return text
}

function sourceLabel(label: string) {
  return catalogueLabels[label] ?? label
    .replace(/^Миссия ([^·]+?)( · NASA)?$/, (_, mission: string, credit?: string) => mission + ' mission' + (credit ?? ''))
    .replace(/^(.+) · NASA Science$/, (_, name: string) => englishCaption(name) + ' · NASA Science')
}

const prepared = new WeakSet<CatalogEntry>()
export function prepareCatalogueEntry(entry: CatalogEntry) {
  if (prepared.has(entry)) return
  prepared.add(entry)
  const { profile } = entry
  const english = englishArticles[entry.id]
  const overview = entry.englishOverview ?? english?.overview
  if (overview) registerCatalogueCaption(profile.overview, overview)
  for (const field of ['surface', 'atmosphere', 'interior', 'moons', 'fact'] as const) {
    const ru = profile[field], en = english?.[field]
    if (ru && en) registerCatalogueCaption(ru, en)
  }
  for (const title of [profile.surfaceTitle, profile.atmosphereTitle, profile.interiorTitle]) {
    if (title) registerCatalogueCaption(title, catalogueLabels[title] ?? englishCaption(title))
  }
  for (const [label, value] of profile.properties) {
    registerCatalogueCaption(label, catalogueLabels[label] ?? englishCaption(label))
    registerCatalogueCaption(value, reading(value))
  }
  profile.history?.forEach(([date, event], index) => {
    registerCatalogueCaption(date, catalogueLabels[date] ?? date.replace(/ годы?$/, ''))
    const translated = english?.history?.[index]
    if (translated) registerCatalogueCaption(event, translated)
  })
  for (const [label] of [...profile.references, ...(profile.imagery ?? [])]) registerCatalogueCaption(label, sourceLabel(label))
  if (entry.category === 'model') {
    registerCatalogueCaption('Учебная модель · ' + entry.classification, 'Teaching model · ' + englishCaption(entry.classification))
  }
  const media = objectMedia(entry.id)
  if (media) {
    const alt = imageDescriptions[entry.id] ?? entry.englishName + ', rendered in a Universe Lab teaching scenario'
    registerCatalogueCaption(media.alt, alt)
    registerCatalogueCaption(media.kind, catalogueLabels[media.kind] ?? englishCaption(media.kind))
    registerCatalogueCaption(media.credit, catalogueLabels[media.credit] ?? media.credit.replace('обработка ', 'processed by ').replace(' и ', ' and '))
  }
}
