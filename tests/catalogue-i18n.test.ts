import { afterEach, expect, it } from 'vitest'
import { prepareCatalogueEntry } from '../src/catalogue-i18n'
import { scenarios } from '../src/data'
import { registerCatalogueNames, setLocale, translate } from '../src/i18n'
import { catalogEntries } from '../src/library'
import { objectMedia } from '../src/object-media'
import { satelliteScenarios } from '../src/satellite-systems'

const entries = catalogEntries([...scenarios, ...satelliteScenarios])
registerCatalogueNames(entries)
afterEach(() => setLocale('ru'))

it.each(entries.map(entry => [entry.id, entry] as const))('renders the complete %s article in both languages', (_, entry) => {
  const profile = entry.profile
  const sourceData = JSON.stringify(profile)
  prepareCatalogueEntry(entry)
  const media = objectMedia(entry.id)
  const text = [
    entry.name, entry.classification, profile.overview, profile.surface, profile.atmosphere, profile.interior,
    profile.surfaceTitle, profile.atmosphereTitle, profile.interiorTitle, profile.moons, profile.fact,
    ...profile.properties.flat(), ...(profile.history ?? []).flat(),
    ...[...profile.references, ...(profile.imagery ?? [])].map(([label]) => label),
    media?.alt, media?.kind, media?.credit,
  ].filter((value): value is string => Boolean(value))
  setLocale('en')
  const untranslated = text.filter(value => /[А-Яа-яЁё]/u.test(translate(value)))
  expect(untranslated).toEqual([])
  for (const [, value] of profile.properties) {
    const digitsAndBounds = (text: string) => text.replace(/[^\d⁰¹²³⁴⁵⁶⁷⁸⁹≥±−+]/gu, '')
    expect(digitsAndBounds(translate(value))).toBe(digitsAndBounds(value))
  }
  setLocale('ru')
  expect(text.map(translate)).toEqual(text)
  expect(JSON.stringify(profile)).toBe(sourceData)
})
