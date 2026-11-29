import { getLocale } from './i18n'

export const comparisonMessages = {
  title: ['Сравнение', 'Comparison'], back: ['К библиотеке', 'Back to library'],
  mode: ['Сравнивать', 'Compare'], bodies: ['Небесные тела', 'Celestial bodies'], systems: ['Звёздные системы', 'Star systems'],
  firstBody: ['Первое тело', 'First body'], secondBody: ['Второе тело', 'Second body'],
  firstSystem: ['Первая система', 'First system'], secondSystem: ['Вторая система', 'Second system'],
  search: ['Поиск', 'Search'], parameter: ['Параметр', 'Parameter'], empty: ['Выберите два объекта для сравнения.', 'Select two objects to compare.'],
  choose: ['Выберите объект', 'Choose an object'], noMatch: ['Ничего не найдено', 'No matches'],
  noData: ['Нет данных', 'No data'], noPlanets: ['Неприменимо', 'Not applicable'],
  type: ['Тип', 'Type'], mass: ['Масса · кг', 'Mass · kg'], radius: ['Радиус · км', 'Radius · km'],
  period: ['Орбитальный период · сут.', 'Orbital period · days'], catalog: ['Каталог', 'Catalog'],
  model: ['Модель', 'Model'], educational: ['Учебная модель', 'Teaching model'],
  star: ['Звезда', 'Star'], planet: ['Планета', 'Planet'], stars: ['Звёзд в модели', 'Stars in model'],
  planets: ['Планет в модели', 'Planets in model'], stellarMass: ['Суммарная масса звёзд · M☉', 'Total stellar mass · M☉'],
  periodRange: ['Периоды планет · сут.', 'Planetary periods · days'], source: ['Источник', 'Source'],
  'оценка': ['оценка', 'estimate'], 'расчёт': ['расчёт', 'calculated'], 'нижняя оценка': ['нижняя оценка', 'lower bound'],
} as const

export function compareText(key: keyof typeof comparisonMessages) {
  return comparisonMessages[key][getLocale() === 'en' ? 1 : 0]
}
