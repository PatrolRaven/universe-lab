import { afterEach, describe, expect, it, vi } from 'vitest'
import { getLocale, numberFormat, setLocale, t, translate } from '../src/i18n'
import { messages } from '../src/messages'
import { atlasKinds } from '../src/stellar-atlas'

afterEach(() => { setLocale('ru'); vi.unstubAllGlobals() })

describe('interface locales', () => {
  it('supplies both texts and the same named parameters for every message', () => {
    const fields = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()
    for (const [key, [ru, en]] of Object.entries(messages)) {
      expect(ru.trim(), key).not.toBe('')
      expect(en.trim(), key).not.toBe('')
      expect(fields(en), key).toEqual(fields(ru))
    }
    setLocale('en')
    for (const caption of Object.values(atlasKinds)) expect(translate(caption)).not.toBe(caption)
    expect(t('deleteConfirm', { name: '{name} 🌎' })).toBe('Delete “{name} 🌎”?')
    expect(translate('Введите число от 0.001 до 50.')).toBe('Enter a number between 0.001 and 50.')
  })

  it('formats existing numeric displays with the active locale', () => {
    const formatter = numberFormat({ maximumFractionDigits: 2, useGrouping: false })
    expect(formatter.format(12.34)).toBe('12,34')
    setLocale('en')
    expect(formatter.format(12.34)).toBe('12.34')
  })

  it('stores the language separately and keeps it in memory when storage fails', () => {
    const setItem = vi.fn()
    vi.stubGlobal('window', { localStorage: { setItem } })
    setLocale('en')
    expect(setItem.mock.calls).toEqual([['universe-lab.locale.v1', 'en']])
    setItem.mockImplementation(() => { throw new Error('Storage unavailable') })
    setLocale('ru')
    expect(getLocale()).toBe('ru')
  })
})
