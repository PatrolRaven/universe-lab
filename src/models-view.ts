import { bindMarkup, bindText, numberFormat, t, translate } from './i18n'
import {
  createPlanet, decodeModelLink, encodeModelLink, modelJSON, ModelError, MODEL_STORAGE, newModel,
  readModelFile, readSavedModels, validateModel, EARTH_MASS, type CustomModel, type SavedModel,
} from './custom-model'

const orbitFields = [
  ['axis', 'Большая полуось', 'а.е.'], ['eccentricity', 'Эксцентриситет', ''],
  ['inclination', 'Наклон', '°'], ['meanAnomaly', 'Начальная средняя аномалия', '°'],
  ['ascendingNode', 'Долгота восходящего узла', '°'], ['argumentOfPeriapsis', 'Аргумент перицентра', '°'],
] as const
const massFormat = numberFormat({ maximumSignificantDigits: 7 })
const message = (error: unknown, fallback: string) => error instanceof ModelError ? error.message : fallback

export function createModelsView(
  root: HTMLElement, launch: (model: CustomModel) => void, signal: AbortSignal,
) {
  root.innerHTML = `
    <div class="tool-heading">
      <h2 id="models-title" tabindex="-1">Мои системы</h2>
      <div class="tool-actions">
        <button class="planet-action" type="button" id="model-new">Создать систему</button>
        <button class="planet-action" type="button" id="model-import">Импорт JSON</button>
        <input id="model-file" type="file" accept=".json,application/json" hidden>
      </div>
    </div>
    <p id="model-storage" role="status" hidden></p>
    <section aria-labelledby="model-list-title">
      <h3 id="model-list-title">Сохранённые модели</h3>
      <p id="model-empty">Здесь появятся сохранённые системы.</p>
      <ul id="model-saved" class="model-saved"></ul>
    </section>
    <p id="model-status" role="status" tabindex="-1" hidden></p>
    <form id="model-editor" class="model-editor" novalidate hidden>
      <div class="tool-heading"><h3 id="model-editor-title" tabindex="-1">Редактор системы</h3>
        <span id="model-dirty" hidden>Несохранённые изменения</span></div>
      <div id="model-name"></div>
      <p id="model-mass"></p>
      <div class="model-workbench">
        <div>
          <h4>Тела системы</h4>
          <ul id="model-bodies" class="model-bodies"></ul>
          <button class="planet-action" type="button" id="model-add">Добавить планету</button>
        </div>
        <div id="model-fields"></div>
      </div>
      <p class="tool-hint">Даже при допустимых параметрах сближения тел могут сделать систему неустойчивой.</p>
      <p id="model-error" role="alert" tabindex="-1" hidden></p>
      <div class="tool-actions">
        <button class="focus-button" type="submit">Запустить модель</button>
        <button class="planet-action" type="button" id="model-save">Сохранить</button>
        <button class="planet-action" type="button" id="model-export">Экспорт JSON</button>
        <button class="planet-action" type="button" id="model-share">Поделиться</button>
      </div>
      <label id="model-link-field" hidden>Ссылка на модель<input id="model-link" type="url" readonly></label>
    </form>`

  bindMarkup(root)
  const node = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
  const editor = node<HTMLFormElement>('model-editor')
  const status = node('model-status')
  const storageStatus = node('model-storage')
  const error = node('model-error')
  const names = node('model-name')
  const fields = node('model-fields')
  const bodies = node('model-bodies')
  const savedList = node('model-saved')
  const file = node<HTMLInputElement>('model-file')
  const add = node<HTMLButtonElement>('model-add')
  let saved: SavedModel[] = []
  let draft: CustomModel | undefined
  let id: string | undefined
  let active = -1
  let dirty = false

  function announce(value: string, target = status) {
    target.hidden = !value
    bindText(target, value)
  }

  function beforeUnload(event: BeforeUnloadEvent) {
    event.preventDefault()
    event.returnValue = true
  }

  function markDirty(value: boolean) {
    dirty = value
    node('model-dirty').hidden = !value
    if (value) window.addEventListener('beforeunload', beforeUnload, { signal })
    else window.removeEventListener('beforeunload', beforeUnload)
  }

  function refresh() {
    try {
      saved = readSavedModels(localStorage.getItem(MODEL_STORAGE))
      announce('', storageStatus)
    } catch {
      announce('Не удалось прочитать локальное хранилище. Черновик можно экспортировать в JSON.', storageStatus)
    }
    renderSaved()
  }

  function write(update: (items: SavedModel[]) => SavedModel[]) {
    const next = update(readSavedModels(localStorage.getItem(MODEL_STORAGE)))
    if (!next.length) localStorage.removeItem(MODEL_STORAGE)
    else localStorage.setItem(MODEL_STORAGE, JSON.stringify(next))
    saved = next
    announce('', storageStatus)
    renderSaved()
  }

  function button(label: string, action: () => void, userLabel = false) {
    const element = document.createElement('button')
    element.type = 'button'
    element.className = 'planet-action'
    if (userLabel) element.textContent = label
    else bindText(element, label)
    element.onclick = action
    return element
  }

  function item(text: string) {
    const li = document.createElement('li')
    const title = document.createElement('span')
    title.textContent = text
    li.append(title)
    return li
  }

  function renderSaved() {
    node('model-empty').hidden = saved.length > 0
    savedList.replaceChildren(...saved.map(entry => {
      const li = item(entry.model.name)
      const actions = document.createElement('div')
      actions.className = 'tool-actions'
      actions.append(
        button('Открыть', () => { if (replace(entry.model, entry.id)) { clearHash(); run() } }),
        button('Редактировать', () => { if (replace(entry.model, entry.id)) clearHash() }),
        button('Удалить', () => {
          const warning = id === entry.id && dirty ? ' ' + t('deleteWarning') : ''
          if (!window.confirm(t('deleteConfirm', { name: entry.model.name }) + warning)) return
          try {
            write(items => items.filter(item => item.id !== entry.id))
            if (id === entry.id) {
              draft = undefined
              id = undefined
              editor.hidden = true
              markDirty(false)
            }
            announce('Модель удалена.')
            status.focus()
          } catch { announce('Не удалось удалить модель из локального хранилища.') }
        }),
      )
      li.append(actions)
      return li
    }))
  }

  function field(parent: HTMLElement, path: string, label: string, unit: string, value: string | number, update: (input: HTMLInputElement) => void) {
    const wrapper = document.createElement('div')
    wrapper.className = 'model-field'
    const caption = document.createElement('label')
    const input = document.createElement('input')
    const feedback = document.createElement('small')
    input.id = 'model-field-' + path
    input.type = typeof value === 'string' ? 'text' : 'number'
    input.step = 'any'
    input.value = typeof value === 'number' && !Number.isFinite(value) ? '' : String(value)
    caption.htmlFor = input.id
    bindText(caption, () => unit ? translate(label) + ' · ' + translate(unit) : translate(label))
    feedback.id = input.id + '-error'
    feedback.className = 'model-field-error'
    feedback.hidden = true
    input.setAttribute('aria-describedby', feedback.id)
    input.oninput = () => {
      update(input)
      markDirty(true)
      updateMass()
      node('model-link-field').hidden = true
      input.removeAttribute('aria-invalid')
      feedback.hidden = true
    }
    wrapper.append(caption, input, feedback)
    parent.append(wrapper)
  }

  function updateMass() {
    if (!draft) return
    const total = draft.star.mass + draft.planets.reduce((sum, planet) => sum + planet.mass * EARTH_MASS, 0)
    bindText(node('model-mass'), () => Number.isFinite(total) ? t('systemMass') + ' · ' + massFormat.format(total) + ' M☉' : t('allMasses'))
  }

  function renderBodyList() {
    if (!draft) return
    bodies.replaceChildren(...[draft.star, ...draft.planets].map((body, index) => {
      const li = document.createElement('li')
      const select = button(body.name.trim() || (index === 0 ? 'Звезда' : 'Планета ' + index), () => {
        active = index - 1
        renderFields()
        bodies.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
      }, Boolean(body.name.trim()))
      select.setAttribute('aria-pressed', String(active === index - 1))
      li.append(select)
      return li
    }))
    add.disabled = draft.planets.length === 8
  }

  function renderFields(expanded = false) {
    if (!draft) return
    const star = active === -1
    const index = active
    const planet = draft.planets[index]
    const body = star ? draft.star : planet
    const path = star ? 'star' : 'planets.' + index
    renderBodyList()
    fields.replaceChildren()
    const grid = document.createElement('div')
    grid.className = 'model-input-grid'
    fields.append(grid)
    field(grid, path + '.name', 'Название тела', '', body.name, input => {
      body.name = input.value
      renderBodyList()
    })
    field(grid, path + '.mass', 'Масса', star ? 'M☉' : 'M⊕', body.mass, input => { body.mass = input.valueAsNumber })
    field(grid, path + '.radius', 'Физический радиус', 'км', body.radius, input => { body.radius = input.valueAsNumber })
    if (!planet) return

    const details = document.createElement('details')
    const heading = document.createElement('summary')
    bindText(heading, 'Начальная фаза и ориентация')
    details.open = expanded
    details.append(heading)
    const advanced = document.createElement('div')
    advanced.className = 'model-input-grid'
    details.append(advanced)
    fields.append(details)
    orbitFields.forEach(([key, label, unit], idx) => {
      field(idx < 3 ? grid : advanced, path + '.' + key, label, unit, planet[key], input => { planet[key] = input.valueAsNumber })
    })

    const order = document.createElement('div')
    order.className = 'tool-actions model-order'
    for (const [offset, label] of [[-1, 'Выше'], [1, 'Ниже']] as const) {
      const destination = index + offset
      const move = button(label, () => {
        if (!draft) return
        const other = draft.planets[destination]
        draft.planets[destination] = planet
        draft.planets[index] = other
        active = destination
        markDirty(true)
        renderFields(details.open)
        bodies.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
      })
      move.disabled = destination < 0 || destination >= draft.planets.length
      order.append(move)
    }
    const remove = button('Убрать планету', () => {
      if (!draft) return
      draft.planets.splice(index, 1)
      active = Math.min(index, draft.planets.length - 1)
      markDirty(true)
      renderFields()
      updateMass()
      bodies.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
    })
    remove.disabled = draft.planets.length === 1
    order.append(remove)
    fields.append(order)
  }

  function replace(model: CustomModel, localId?: string, confirmLoss = true) {
    if (confirmLoss && !mayReplace()) return false
    draft = structuredClone(model)
    id = localId
    active = -1
    markDirty(!localId)
    names.replaceChildren()
    field(names, 'name', 'Название системы', '', draft.name, input => { if (draft) draft.name = input.value })
    renderFields()
    updateMass()
    announce('', error)
    announce('')
    node('model-link-field').hidden = true
    editor.hidden = false
    node('model-editor-title').focus()
    return true
  }

  function mayReplace() {
    return !dirty || window.confirm(t('discard'))
  }

  function clearHash() {
    if (location.hash.startsWith('#model=')) history.replaceState(history.state, '', location.pathname + location.search)
  }

  function showError(problem: unknown) {
    if (problem instanceof ModelError && problem.field) {
      const path = problem.field
      if (path.startsWith('star.')) active = -1
      else if (path.startsWith('planets.')) active = Number(path.split('.')[1])
      if (path !== 'name') {
        const advanced = orbitFields.slice(3).some(([key]) => path.endsWith('.' + key))
        renderFields(advanced)
      }
      const input = document.getElementById('model-field-' + path)
      const feedback = document.getElementById('model-field-' + path + '-error')
      if (input && feedback) {
        announce('', error)
        input.setAttribute('aria-invalid', 'true')
        announce(problem.message, feedback)
        input.focus()
        return
      }
    }
    announce(message(problem, 'Не удалось обработать модель.'), error)
    error.focus()
  }

  function withModel(action: (model: CustomModel) => void) {
    announce('', error)
    announce('')
    for (const input of editor.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid')
    for (const feedback of editor.querySelectorAll<HTMLElement>('.model-field-error')) feedback.hidden = true
    try { action(validateModel(draft)) } catch (problem) { showError(problem) }
  }

  function run() { withModel(launch) }

  node('model-new').addEventListener('click', () => {
    const model = newModel()
    model.name = t('newSystem')
    model.star.name = t('star')
    model.planets[0].name = t('planet') + ' 1'
    if (replace(model)) clearHash()
  }, { signal })
  node('model-import').addEventListener('click', () => file.click(), { signal })
  file.addEventListener('change', async () => {
    const selected = file.files?.[0]
    file.value = ''
    if (!selected) return
    try { if (replace(await readModelFile(selected))) clearHash() }
    catch (problem) { announce(message(problem, 'Не удалось прочитать файл.'), status); status.focus() }
  }, { signal })
  add.addEventListener('click', () => {
    if (!draft || draft.planets.length >= 8) return
    if (draft.planets.some(planet => !Number.isFinite(planet.meanAnomaly))) {
      showError(new ModelError('Введите конечную фазу существующей планеты.', 'planets.' +
        draft.planets.findIndex(planet => !Number.isFinite(planet.meanAnomaly)) + '.meanAnomaly'))
      return
    }
    const planet = createPlanet(draft.planets)
    planet.name = t('planet') + ' ' + (draft.planets.length + 1)
    draft.planets.push(planet)
    active = draft.planets.length - 1
    markDirty(true)
    renderFields()
    updateMass()
    fields.querySelector('input')?.focus()
  }, { signal })
  editor.addEventListener('submit', event => { event.preventDefault(); run() }, { signal })
  node('model-save').addEventListener('click', () => withModel(model => {
    const existing = id
    const localId = existing ?? crypto.randomUUID()
    try {
      write(items => {
        if (existing && !items.some(entry => entry.id === existing))
          throw new ModelError('Модель удалена в другой вкладке. Экспортируйте черновик или создайте его копию через импорт.')
        return existing ? items.map(entry => entry.id === existing ? { id: localId, model } : entry)
          : [...items, { id: localId, model }]
      })
    } catch (problem) { throw new ModelError(message(problem, 'Не удалось сохранить модель. Черновик можно экспортировать в JSON.')) }
    id = localId
    const expanded = fields.querySelector('details')?.open
    draft = model
    const titleInput = document.getElementById('model-field-name') as HTMLInputElement
    titleInput.value = model.name
    renderFields(expanded)
    updateMass()
    markDirty(false)
    clearHash()
    announce('Модель сохранена.')
  }), { signal })
  node('model-export').addEventListener('click', () => withModel(model => {
    const url = URL.createObjectURL(new Blob([modelJSON(model)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'universe-lab-model.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }), { signal })
  node('model-share').addEventListener('click', () => withModel(model => {
    const url = new URL(location.href)
    url.hash = 'model=' + encodeModelLink(model)
    const link = node<HTMLInputElement>('model-link')
    node('model-link-field').hidden = false
    link.value = url.href
    void (async () => {
      try {
        await navigator.clipboard.writeText(url.href)
        announce('Ссылка скопирована.')
      } catch {
        link.focus()
        link.select()
        announce('Скопируйте ссылку из поля.')
      }
    })()
  }), { signal })
  window.addEventListener('storage', event => { if (event.key === MODEL_STORAGE || event.key === null) refresh() }, { signal })
  refresh()

  return {
    openLink(encoded: string) {
      try { if (!replace(decodeModelLink(encoded))) clearHash() }
      catch (problem) { announce(message(problem, 'Не удалось открыть ссылку.'), status); status.focus() }
    },
    saved: () => saved,
    reportSimulationError(problem: string) { announce(problem, error) },
  }
}
