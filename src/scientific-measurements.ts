export type MeasurementUnit = 'M⊕' | 'M☉' | 'R⊕' | 'R☉' | 'd' | 'kg' | 'km'
type Reading =
  | { kind: 'missing' }
  | { kind: 'estimate' | 'lower'; value: number }
  | { kind: 'symmetric'; value: number; error: number }
  | { kind: 'asymmetric'; value: number; minus: number; plus: number }

export type ScientificMeasurement = Reading & { unit: MeasurementUnit; source: string }
export type PlanetMeasurements = Record<'mass' | 'radius' | 'period', ScientificMeasurement>

const units = {
  'M⊕': ['mass', 5.9722e24], 'M☉': ['mass', 1.9884e30], kg: ['mass', 1],
  'R⊕': ['length', 6371], 'R☉': ['length', 695700], km: ['length', 1], d: ['time', 1],
} as const

export function convertMeasurement(input: ScientificMeasurement, unit: MeasurementUnit): ScientificMeasurement {
  const [dimension, scale] = units[input.unit]
  if (dimension !== units[unit][0]) throw new RangeError('Incompatible measurement units')
  const factor = scale / units[unit][1]
  if (input.kind === 'missing') return { ...input, unit }
  const value = input.value * factor
  switch (input.kind) {
    case 'symmetric': return { ...input, value, unit, error: input.error * factor }
    case 'asymmetric': return { ...input, value, unit, minus: input.minus * factor, plus: input.plus * factor }
    default: return { ...input, value, unit }
  }
}

export function formatReading(input: ScientificMeasurement, locale: string) {
  if (input.kind === 'missing') return locale.startsWith('ru') ? 'Нет данных' : 'No data'
  const f = new Intl.NumberFormat(locale, {
    maximumSignificantDigits: 9, notation: input.value >= 1e12 ? 'scientific' : 'standard',
  })
  const number = (value: number) => f.format(value)
  let text = number(input.value)
  if (input.kind === 'lower') text = '≥ ' + text
  if (input.kind === 'symmetric') text += ' ± ' + number(input.error)
  if (input.kind === 'asymmetric') text += ' (−' + number(input.minus) + ', +' + number(input.plus) + ')'
  return text
}

// Agol et al. (2021), Tables 2 and 6: 1σ errors in days, Earth masses and Earth radii.
const trappistErrors: Record<string, readonly [number, number, number, number]> = {
  b: [.000006, .069, .012, .014], c: [.000018, .056, .012, .014],
  d: [.000026, .012, .010, .011], e: [.000035, .022, .012, .013],
  f: [.000032, .031, .012, .013], g: [.000054, .038, .013, .015], h: [.000214, .020, .014, .014],
}

export function planetMeasurements(host: string, letter: string, days: number, mass: number, radius: number | undefined, minimum: boolean, source: string): PlanetMeasurements {
  const errors = host === 'trappist-1' ? trappistErrors[letter] : undefined
  if (errors) source = 'https://doi.org/10.3847/PSJ/abd022'
  return {
    mass: errors ? { unit: 'M⊕', source, kind: 'symmetric', value: mass, error: errors[1] }
      : { unit: 'M⊕', source, kind: minimum ? 'lower' : 'estimate', value: mass },
    period: errors ? { unit: 'd', source, kind: 'symmetric', value: days, error: errors[0] }
      : host === '51-pegasi' ? { unit: 'd', source, kind: 'asymmetric', value: days, minus: .0000078, plus: .0000073 }
      : { unit: 'd', source, kind: 'estimate', value: days },
    radius: radius === undefined ? { unit: 'R⊕', source, kind: 'missing' }
      : errors ? { unit: 'R⊕', source, kind: 'asymmetric', value: radius, minus: errors[2], plus: errors[3] }
      : { unit: 'R⊕', source, kind: 'estimate', value: radius },
  }
}
