import { formatReading, planetMeasurements, type PlanetMeasurements } from './scientific-measurements'
import type { CatalogEntry } from './library'
import type { ObjectSpec, Scenario } from './data'
import type { Vector } from './physics'
import { G } from './physics'
import { orbitalSystem, orbitingBody } from './orbital-system'

export const atlasKinds = {
  star: 'Звёзды',
  'multiple-star': 'Кратные системы',
  exoplanet: 'Экзопланеты',
  nebula: 'Туманности',
  cluster: 'Скопления',
  'black-hole': 'Чёрные дыры',
} as const

export type AtlasKind = keyof typeof atlasKinds
type Source = readonly [string, string]
type Coordinates = readonly [raDeg: number, decDeg: number, distancePc: number]

export interface AtlasObject {
  id: string
  name: string
  englishName: string
  category: AtlasKind
  classification: string
  coordinates: Coordinates
  overview: string
  englishOverview?: string
  sources: readonly Source[]
  properties?: readonly Source[]
  measurements?: PlanetMeasurements
  systemId?: string
  hostId?: string
}

const nasa = (name: string): Source => ['NASA Exoplanet Archive · PSCompPars',
  'https://exoplanetarchive.ipac.caltech.edu/overview/' + encodeURIComponent(name)]
const simbad = (name: string): Source => ['SIMBAD · CDS',
  'https://simbad.u-strasbg.fr/simbad/sim-id?Ident=' + encodeURIComponent(name)]

export const orionImage: Source = ['NASA, ESA, M. Robberto и команда Hubble Treasury', 'https://science.nasa.gov/asset/hubble/orion-nebula/']
export const trappistImage: Source = ['NASA, ESA, CSA, Joseph Olmsted (STScI)', 'https://science.nasa.gov/asset/webb/trappist-1-system-artists-concept/']
const gravity: Source = ['GRAVITY Collaboration · A&A 625, L10', 'https://doi.org/10.1051/0004-6361/201935656']
const centerCoordinates: Coordinates = [266.4168, -29.0078, 8178]
export const galacticCenterDistance = centerCoordinates[2] / 1000
export const nearbyRadius = 30

export interface AtlasMapPoint {
  id: string
  name: string
  category?: AtlasKind
  local: Vector
  galactic: Vector
  hostId?: string
}

// Equatorial to Galactic (Hipparcos). Right-handed scene axes: −Galactic Y,
// +Galactic Z (north), −Galactic X (anticentre). Local positions are in pc.
export function localPosition([ra, dec, distance]: Coordinates): Vector {
  const a = ra * Math.PI / 180
  const d = dec * Math.PI / 180
  const x = Math.cos(a) * Math.cos(d) * distance
  const y = Math.sin(a) * Math.cos(d) * distance
  const z = Math.sin(d) * distance
  return [
    -0.4941094279 * x + 0.4448296300 * y - 0.7469822445 * z,
    -0.8676661490 * x - 0.1980763734 * y + 0.4559837762 * z,
    0.0548755604 * x + 0.8734370902 * y + 0.4838350155 * z,
  ]
}

const records: AtlasObject[] = [
  { id: 'alpha-centauri', name: 'Альфа Центавра', englishName: 'Alpha Centauri AB · Rigil Kentaurus · Toliman',
    category: 'multiple-star', classification: 'Кратная звёздная система', coordinates: [219.902, -60.835, 1.34],
    overview: 'Альфа Центавра A и B образуют тесную пару. Проксима находится значительно дальше от этой пары и имеет собственную планетную систему. Маркер отмечает пару AB.',
    sources: [simbad('alf Cen A'), simbad('alf Cen B')] },
  { id: 'sirius', name: 'Сириус', englishName: 'Sirius A/B · Alpha Canis Majoris',
    category: 'multiple-star', classification: 'Двойная звезда', coordinates: [101.287, -16.716, 2.64],
    overview: 'Две звезды обращаются вокруг общего центра масс, положение которого зависит от их масс. Яркий Сириус A ещё превращает водород в гелий в ядре, а Сириус B — белый карлик, горячий плотный остаток звезды, сбросившей внешние слои.',
    sources: [simbad('Sirius A'), simbad('Sirius B')] },
  { id: 'vega', name: 'Вега', englishName: 'Vega · Alpha Lyrae',
    category: 'star', classification: 'Звезда спектрального класса A', coordinates: [279.235, 38.784, 7.68],
    overview: 'Яркая звезда созвездия Лиры. Спектральный класс A определяют по особенностям её света. Быстрое вращение сплющивает Вегу у полюсов, а её экватор холоднее полюсов.',
    sources: [simbad('Vega')] },
  { id: 'wolf-359', name: 'Вольф 359', englishName: 'Wolf 359 · CN Leo',
    category: 'star', classification: 'Красный карлик', coordinates: [164.120, 7.015, 2.41],
    overview: 'Одна из ближайших звёзд. Это красный карлик — небольшая звезда, более холодная и тусклая, чем Солнце. Даже на таком расстоянии её видно только в телескоп.',
    sources: [simbad('Wolf 359')] },
  { id: 'barnard', name: 'Звезда Барнарда', englishName: "Barnard’s Star · GJ 699",
    category: 'star', classification: 'Красный карлик', coordinates: [269.449, 4.738, 1.827],
    overview: 'Небольшая холодная звезда, относящаяся к красным карликам. У неё велико собственное движение: на снимках разных лет она заметно смещается на фоне далёких звёзд.',
    sources: [simbad('GJ 699'), nasa("Barnard's star")] },
  { id: 'orion-nebula', name: 'Туманность Ориона', englishName: 'Orion Nebula · M42 · NGC 1976',
    category: 'nebula', classification: 'Светящееся облако водорода', coordinates: [83.822, -5.391, 414],
    overview: 'Одна из ближайших областей активного звездообразования. Четыре яркие молодые звезды в центре туманности образуют на небе фигуру, похожую на трапецию. Отсюда название группы. Их ультрафиолет, невидимый глазу свет, выбивает электроны из атомов водорода. Так газ становится ионизованным. Когда электроны вновь соединяются с ядрами, газ излучает свет. Точка показывает приблизительный центр области.',
    sources: [simbad('M 42'), ['Параллакс области Ориона · Menten и др.', 'https://doi.org/10.1051/0004-6361:20078247'], orionImage, ['NASA · Трапеция в Орионе', 'https://science.nasa.gov/image-article/apod-2024-january-5-trapezium-at-the-heart-of-orion/']] },
  { id: 'crab-nebula', name: 'Крабовидная туманность', englishName: 'Crab Nebula · M1 · NGC 1952',
    category: 'nebula', classification: 'Остаток сверхновой', coordinates: [83.633, 22.014, 2000],
    overview: 'Облако вещества, выброшенного при взрыве звезды. Свет взрыва достиг Земли в 1054 году. В центре остался пульсар — быстро вращающийся плотный остаток ядра звезды, который передаёт энергию туманности.',
    sources: [simbad('M 1'), ['Hubble · обзор M1', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/']] },
  { id: 'pleiades', name: 'Плеяды', englishName: 'Pleiades · M45 · Seven Sisters',
    category: 'cluster', classification: 'Рассеянное звёздное скопление', coordinates: [56.75, 24.117, 136],
    overview: 'Молодое рассеянное скопление в Тельце: группа звёзд, родившихся из общего облака газа и слабо связанных притяжением. Маркер отмечает примерный центр группы.',
    sources: [simbad('M 45'), ['Расстояние по VLBI · Melis и др.', 'https://doi.org/10.1126/science.1256101']] },
  { id: 'm13', name: 'Скопление Геркулеса', englishName: 'Hercules Globular Cluster · M13 · NGC 6205',
    category: 'cluster', classification: 'Шаровое звёздное скопление', coordinates: [250.422, 36.460, 7100],
    overview: 'Плотная, почти сферическая группа старых звёзд, связанных притяжением. Она находится в звёздном гало Млечного Пути — обширной, разреженной области, окружающей плоский диск Галактики.',
    sources: [simbad('M 13'), ['NASA · Диск и гало Млечного Пути', 'https://science.nasa.gov/asset/hubble/globular-clusters-around-milky-way/'], ['Hubble · обзор M13', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-13/']] },
  { id: 'sagittarius-a', name: 'Стрелец A*', englishName: 'Sagittarius A* · Sgr A*',
    category: 'black-hole', classification: 'Сверхмассивная чёрная дыра', coordinates: centerCoordinates,
    overview: 'Сверхмассивная чёрная дыра в центре Млечного Пути. Положение центра выдают радиоволны от вещества рядом с ней, а по движению ближайших звёзд можно оценить её массу и расстояние до неё.',
    sources: [simbad('Sgr A*'), gravity, ['Изображение EHT · ESO', 'https://www.eso.org/public/images/eso2208-eht-mwa/']] },
  { id: 'cygnus-x1', name: 'Лебедь X-1', englishName: 'Cygnus X-1 · Cyg X-1',
    category: 'black-hole', classification: 'Чёрная дыра звёздной массы', coordinates: [299.59036, 35.20158, 2220],
    overview: 'Чёрная дыра и массивная звезда обращаются вокруг общего центра масс. Часть газа, который звезда выбрасывает в виде звёздного ветра, захватывается чёрной дырой. Газ движется к ней по спирали и сильно нагревается, испуская рентгеновское излучение — невидимые лучи с длиной волны короче, чем у видимого света.',
    sources: [simbad('Cygnus X-1'), ['Chandra · Источник рентгеновского излучения', 'https://chandra.harvard.edu/photo/2009/cygx1/index.html'], ['Параллакс и масса · Miller-Jones и др.', 'https://doi.org/10.1126/science.abb3363']] },
]

type PlanetRow = readonly [letter: string, days: number, au: number, eccentricity: number, earthMass: number, earthRadius?: number, minimumMass?: boolean]
const trappistPlanets: readonly PlanetRow[] = [
  ['b', 1.510826, .01154, .00622, 1.374, 1.116], ['c', 2.421937, .01580, .00654, 1.308, 1.097],
  ['d', 4.049219, .02227, .00837, .388, .788], ['e', 6.101013, .02925, .00510, .692, .920],
  ['f', 9.20754, .03849, .01007, 1.039, 1.045], ['g', 12.352446, .04683, .00208, 1.321, 1.129],
  ['h', 18.772866, .06189, .00567, .326, .755],
]
const format = new Intl.NumberFormat('ru-RU', { maximumSignificantDigits: 7 })

function planetarySystem(host: AtlasObject, solarMass: number, solarRadius: number, planets: readonly PlanetRow[], radialVelocity = false, compact = false): Scenario {
  const method = radialVelocity
    ? 'Её обнаружили по радиальной скорости: притяжение планеты заставляет звезду поочерёдно приближаться к нам и удаляться.'
    : 'Её обнаружили по транзитам — ослаблениям света звезды, когда планета проходит перед ней.'
  const orbitNote = 'Размеры орбит (большие полуоси) и степень их вытянутости (эксцентриситеты) взяты из указанных источников. Начальные положения планет и направления на ближайшие к звезде точки орбит заданы условно. Орбиты показаны в общей плоскости. Размеры и цвета в сцене иллюстративны.'
  records.push({
    ...host,
    systemId: host.id,
    properties: [['Оценка массы звезды', format.format(solarMass) + ' M☉'], ['Оценка радиуса звезды', format.format(solarRadius) + ' R☉']],
  })
  const primary: Omit<ObjectSpec, 'position' | 'velocity' | 'period'> = {
    id: host.id, mass: solarMass,
    profile: { name: host.name, category: 'star', classification: host.classification, radiusKm: Math.round(solarRadius * 695700) },
    appearance: { kind: 'star', size: .006, color: '#ffac78', accent: '#ffe1b4', dark: '#ab3c24' },
  }
  const companions = planets.map(([letter, days, au, eccentricity, earthMass, earthRadius, minimumMass = radialVelocity]) => {
    const id = host.id + '-' + letter
    const name = host.name + ' ' + letter
    const englishName = host.englishName.split(' · ').map(alias => alias + ' ' + letter).join(' · ')
    const planetSource = nasa(englishName.split(' · ')[0])
    const measurements = planetMeasurements(host.id, letter, days, earthMass, earthRadius, minimumMass, planetSource[1])
    records.push({
      id, name, englishName, measurements, category: 'exoplanet', classification: 'Подтверждённая экзопланета',
      hostId: host.id, systemId: host.id, coordinates: host.coordinates,
      englishOverview: [
        `An exoplanet in the ${host.englishName.split(' · ')[0]} system.`,
        radialVelocity
          ? 'Its gravity moves the star alternately towards and away from us. Measurements of that radial velocity revealed the planet.'
          : 'It was discovered through transits, dips in starlight when the planet crosses the stellar disc.',
        radialVelocity && earthRadius !== undefined ? 'It also transits the star, allowing its radius to be estimated.' : '',
        minimumMass ? 'Without a precise orbital inclination, stellar motion gives a lower limit on the planet’s mass.' : '',
        'The sky map uses the host star’s position. Orbital sizes (semi-major axes) and shapes (eccentricities) come from the cited sources. Initial positions and directions of closest approach are illustrative. The orbits share one plane, and the displayed body sizes and colours are illustrative.',
      ].filter(Boolean).join(' '),
      overview: `Экзопланета, то есть планета у другой звезды, в системе «${host.name}». ${method}${radialVelocity && earthRadius !== undefined ? ' Она также проходит перед звездой, что позволило оценить её радиус.' : ''}${minimumMass ? ' Без точного наклона орбиты по движению звезды можно оценить нижнюю границу массы планеты.' : ''} На звёздной карте используется положение звезды. ${orbitNote}`,
      sources: [planetSource, ...host.sources.slice(1).filter(([, url]) => compact || url === measurements.mass.source)],
      properties: [
        ['Период по каталогу', formatReading(measurements.period, 'ru') + ' сут.'],
        ['Большая полуось · оценка', format.format(au) + ' а.е.'],
        ['Эксцентриситет · модель каталога', format.format(eccentricity)],
        [minimumMass ? 'Оценка минимальной массы (m sin i)' : 'Оценка массы', formatReading(measurements.mass, 'ru') + ' M⊕'],
        ['Оценка радиуса', formatReading(measurements.radius, 'ru') + (earthRadius === undefined ? '' : ' R⊕')],
      ],
    })
    const body: Omit<ObjectSpec, 'position' | 'velocity' | 'period'> = {
      id, mass: earthMass * 3.00349e-6,
      profile: { name, category: 'planet', classification: 'Подтверждённая экзопланета', radiusKm: earthRadius === undefined ? 0 : Math.round(earthRadius * 6371) },
      appearance: { kind: host.id === '51-pegasi' ? 'gas' : 'rock', size: compact ? .003 : .0013, dark: '#39323d', color: '#ab9690', accent: '#d9c8b2' },
    }
    return { body, axis: au, eccentricity }
  })
  const config = {
    id: host.id, name: host.name, subtitle: `${planets.length} экзопл. · модель орбит`,
    description: host.overview + ' ' + orbitNote,
    selection: companions[0].body.id, kind: 'stellar' as const,
  }
  return orbitalSystem(config, primary, companions)
}

function siriusSystem(): Scenario {
  const pair = records.find(object => object.id === 'sirius')!
  const source: Source = ['Динамические массы и орбита · Bond и др.', 'https://arxiv.org/abs/1703.10625']
  const period = 50.1284
  const eccentricity = .59142
  const totalMass = 2.063 + 1.018
  const axis = Math.cbrt(totalMass * period ** 2)
  const distance = axis * (1 - eccentricity)
  const speed = Math.sqrt(G * totalMass * (1 + eccentricity) / distance)
  const description = 'Орбита пары построена по опубликованным массам, времени оборота и вытянутости орбиты (эксцентриситету). Её размер (большая полуось) рассчитан по третьему закону Кеплера, который связывает размер орбиты с временем оборота и суммарной массой. Начальное положение звёзд, ориентация орбиты и размеры тел в сцене условны.'
  pair.sources = [...pair.sources, source]
  pair.systemId = pair.id
  pair.properties = [['Период пары', '50,1284 года'], ['Эксцентриситет', '0,59142'], ['Большая полуось · расчёт', format.format(axis) + ' а.е.']]

  const objects = ([
    ['a', 2.063, 1.018, -1, 'Звезда главной последовательности', '#c9eaff', .64],
    ['b', 1.018, 2.063, 1, 'Белый карлик', '#e4f3ff', .31],
  ] as const).map(([letter, mass, companionMass, sign, classification, color, size]): ObjectSpec => {
    const id = 'sirius-' + letter
    const label = letter.toUpperCase()
    const name = 'Сириус ' + label
    const fraction = sign * companionMass / totalMass
    records.push({
      id, name, englishName: 'Sirius ' + label, category: 'star', classification, coordinates: pair.coordinates,
      hostId: pair.id, systemId: pair.id, overview: `${letter === 'a' ? 'Яркая звезда двойной системы Сириуса. Она находится на главной последовательности: в её ядре водород превращается в гелий.' : 'Белый карлик в двойной системе Сириуса: горячий плотный остаток звезды, сбросившей внешние слои.'}`,
      sources: [simbad('Sirius ' + label), source],
      properties: [['Динамическая масса', format.format(mass) + ' M☉'], ['Орбитальный период', format.format(period) + ' года']],
    })
    return {
      id, mass, period, position: [distance * fraction, 0, 0], velocity: [0, 0, speed * fraction],
      profile: { name, classification, category: 'star', radiusKm: 0 },
      appearance: { kind: 'star', color, dark: '#577aae', accent: '#f2faff', size },
    }
  })
  return { id: pair.id, name: pair.name, subtitle: '2 звезды · модель орбит', description, kind: 'stellar', objects, frame: 23, selection: objects[0].id, timeScale: 22, stepSize: .02 }
}

export const atlasScenarios = [
  siriusSystem(),
  planetarySystem({
    id: '51-pegasi', name: '51 Пегаса', englishName: '51 Peg · 51 Pegasi', category: 'star',
    classification: 'Звезда солнечного типа', coordinates: [344.36754, 20.76909, 15.4614],
    overview: 'В 1995 году Мишель Майор и Дидье Кело обнаружили у этой звезды планету по периодическому изменению радиальной скорости. Для иллюстрации метода в модели используются параметры орбиты и минимальная масса из решения Rosenthal и др. (2021).',
    sources: [nasa('51 Peg'), ['Mayor & Queloz (1995)', 'https://doi.org/10.1038/378355a0']],
  }, 1.0693, 1.29, [['b', 4.2307969, .05235, .0042, 147]], true),
  planetarySystem({
    id: 'trappist-1', name: 'TRAPPIST-1', englishName: 'TRAPPIST-1', category: 'star',
    classification: 'Ультрахолодный красный карлик', coordinates: [346.6263919, -5.0434618, 12.42988881],
    overview: 'Семь небольших планет образуют компактную систему. Когда планета проходит перед звездой, её свет ненадолго тускнеет. Такие прохождения называют транзитами. По ним можно оценить размеры планет и изучать их атмосферы.',
    sources: [nasa('TRAPPIST-1'), ['Массы и орбиты · Agol и др.', 'https://doi.org/10.3847/PSJ/abd022'], trappistImage],
  }, .0898, .1192, trappistPlanets),
  planetarySystem({
    id: 'proxima-centauri', name: 'Проксима Центавра', englishName: 'Proxima Cen · Proxima Centauri', category: 'star',
    classification: 'Красный карлик', coordinates: [217.3934657, -62.6761821, 1.30119],
    overview: 'Ближайшая к Солнцу звезда. В модели показаны планеты b и d, обнаруженные по изменениям радиальной скорости: под их притяжением звезда движется то к нам, то от нас.',
    sources: [nasa('Proxima Cen'), simbad('Proxima Cen')],
  }, .1221, .141, [['b', 11.18465, .04848, 0, 1.055], ['d', 5.12338, .02881, 0, .260]], true),
  planetarySystem({
    id: 'kepler-11', name: 'Kepler-11', englishName: 'Kepler-11', category: 'star',
    classification: 'Звезда солнечного типа', coordinates: [297.115083, 41.909108, 646.346],
    overview: 'Модель показывает пять внутренних планет b–f. Их массы оценили по транзитам — прохождениям перед звездой. Из-за взаимного притяжения планеты проходят перед ней чуть раньше или позже ожидаемого.',
    sources: [nasa('Kepler-11'), ['Орбитальные и физические параметры · Lissauer и др.', 'https://doi.org/10.1088/0004-637X/770/2/131']],
  }, .95, 1.1, [
    ['b', 10.30375, .091, .045, 1.9, 1.80], ['c', 13.02502, .107, .026, 2.9, 2.87],
    ['d', 22.6845, .155, .004, 7.3, 3.12], ['e', 31.9996, .195, .012, 8.0, 4.19],
    ['f', 46.6888, .250, .013, 2.0, 2.49],
  ], false, true),
  planetarySystem({
    id: 'hd-219134', name: 'HD 219134', englishName: 'HD 219134', category: 'star',
    classification: 'Оранжевый карлик', coordinates: [348.337208, 57.169625, 6.53127],
    overview: 'Модель показывает четыре внутренние планеты b, c, f и d. Планеты b и c проходят перед звездой, поэтому по ослаблению её света можно оценить их размеры. Для f и d по движению звезды оценили нижнюю границу массы: точное значение зависит от наклона орбиты.',
    sources: [nasa('HD 219134'), ['Орбитальные и физические параметры · Bonfanti и Gillon', 'https://arxiv.org/abs/1912.12632']],
  }, .788, .7508, [
    ['b', 3.092926, .03839, 0, 4.62, 1.544, false], ['c', 6.76457, .06468, .060, 4.23, 1.458, false],
    ['f', 22.719, .1450, .157, 7.06], ['d', 46.854, .2350, .114, 15.67],
  ], true, true),
]

export const atlasObjects: readonly AtlasObject[] = records
// Use the observed direction of Sgr A*, which is slightly offset from l = b = 0.
const centerLocalPc = localPosition(centerCoordinates)
function galacticPosition([x, y, z]: Vector): Vector {
  return [(x - centerLocalPc[0]) / 1000, (y - centerLocalPc[1]) / 1000, (z - centerLocalPc[2]) / 1000]
}
export const solarGalacticKpc = galacticPosition([0, 0, 0])
export const atlasMap: readonly AtlasMapPoint[] = [
  { id: 'solar', name: 'Солнечная система', local: [0, 0, 0], galactic: solarGalacticKpc },
  ...records.map(({ id, name, category, coordinates, hostId }): AtlasMapPoint => {
    const local = localPosition(coordinates)
    return { id, name, category, local, hostId,
      galactic: galacticPosition(local) }
  }),
]

export function atlasCatalogEntries(): CatalogEntry[] {
  return records.map(object => {
    const scenario = atlasScenarios.find(item => item.id === object.systemId)
    const body = scenario?.objects.find(item => item.id === object.id) ?? scenario?.objects[0]
    const [ra, dec, distance] = object.coordinates
    return {
      id: object.id, name: object.name, englishName: object.englishName, category: object.category, classification: object.classification,
      englishOverview: object.englishOverview,
      scene: scenario && body ? { body, scenario } : undefined,
      profile: {
        overview: object.overview,
        references: object.sources,
        properties: [
          ['Небесные координаты (ICRS)' + (object.hostId ? ' · система' : ''), `α ${ra.toFixed(3)}°, δ ${dec.toFixed(3)}°`],
          ['Расстояние от Солнца · оценка', format.format(distance) + ' пк (≈ ' + format.format(Math.round(distance * 3.26156)) + ' свет. лет)'],
          ...(object.properties ?? []),
        ],
      },
    }
  })
}
