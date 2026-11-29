import { messages } from './messages'

export type Locale = 'ru' | 'en'
export type MessageKey = keyof typeof messages
const localeKey = 'universe-lab.locale.v1'
let locale: Locale = 'ru'
try { if (typeof window !== 'undefined' && window.localStorage.getItem(localeKey) === 'en') locale = 'en' } catch { /* Storage is optional. */ }
if (typeof document !== 'undefined') document.documentElement.lang = locale

export const getLocale = () => locale
export const localeChanges = new EventTarget()
export function setLocale(next: Locale) {
  if (next === locale) return
  locale = next
  try { if (typeof window !== 'undefined') window.localStorage.setItem(localeKey, next) } catch { /* Keep the in-memory choice. */ }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      updates.get(node)?.forEach(render => render())
    }
  }
  localeChanges.dispatchEvent(new Event('change'))
}

export function t(key: MessageKey, values: Record<string, string | number> = {}) {
  return messages[key][locale === 'en' ? 1 : 0].replace(/\{(\w+)\}/g, (token, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : token)
}

export function numberFormat(options: Intl.NumberFormatOptions = {}) {
  const formats = { ru: new Intl.NumberFormat('ru-RU', options), en: new Intl.NumberFormat('en-US', options) }
  return { format: (value: number) => formats[locale].format(value) }
}

// Legacy markup and the model validator already supply Russian captions.
// Resolve captions at those presentation boundaries so files and models keep their original strings.
const captions = new Map<string, MessageKey>(Object.entries(messages).map(([key, [ru]]) => [ru, key as MessageKey]))
const catalogueCaptions = new Map<string, string>()
export function registerCatalogueCaption(source: string, english: string) {
  if (source !== english) catalogueCaptions.set(source, english)
}
export function englishCaption(source: string) {
  const key = captions.get(source)
  return key ? messages[key][1] : catalogueCaptions.get(source) ?? source
}
export function registerCatalogueNames(entries: readonly { name: string; englishName: string }[]) {
  for (const entry of entries) registerCatalogueCaption(entry.name, entry.englishName.split(' · ')[0])
}
export function translate(source: string): string {
  if (locale === 'ru') return source
  const key = captions.get(source)
  if (key) return t(key)
  if (source === messages.unstable[0] + ' ' + messages.adjustModel[0]) return t('unstable') + ' ' + t('adjustModel')
  const range = /^Введите число от (\S+) до (\S+)\.$/.exec(source)
  if (range) return t('rangeError', { min: range[1], max: range[2] })
  return englishCaption(source)
}

// Bind only UI-owned text. Detached views may be collected, and changing the language
// updates existing nodes without reconstructing forms, replacing inputs, or moving focus.
const updates = new WeakMap<Node, Map<string, () => void>>()
function bind(node: Node, property: string, render: () => void) {
  let bindings = updates.get(node)
  if (!bindings) { bindings = new Map(); updates.set(node, bindings) }
  bindings.set(property, render)
  render()
}
export function bindText(element: Element, source: string | (() => string)) {
  const text = document.createTextNode('')
  element.replaceChildren(text)
  bind(text, 'text', () => { text.data = typeof source === 'string' ? translate(source) : source() })
}
export function bindAttribute(element: Element, attribute: string, source: string | (() => string)) {
  bind(element, attribute, () => element.setAttribute(attribute, typeof source === 'string' ? translate(source) : source()))
}

// Call only on freshly rendered, application-owned markup, before inserting user data.
export function bindMarkup(root: Element) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node instanceof Text) {
      const raw = node.data
      const source = raw.trim()
      if (captions.has(source) || catalogueCaptions.has(source)) {
        const leading = raw.slice(0, raw.indexOf(source))
        const trailing = raw.slice(leading.length + source.length)
        const target = node
        bind(target, 'text', () => { target.data = leading + translate(source) + trailing })
      }
    } else if (node instanceof Element) {
      for (const name of ['aria-label', 'title', 'placeholder', 'alt']) {
        const source = node.getAttribute(name)
        if (source && (captions.has(source) || catalogueCaptions.has(source))) bindAttribute(node, name, source)
      }
    }
  }
}
