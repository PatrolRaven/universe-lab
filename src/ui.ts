import { prepareCatalogueEntry } from './catalogue-i18n'
import { bindAttribute, bindMarkup, bindText, getLocale, localeChanges, numberFormat, registerCatalogueNames, setLocale, t, translate } from './i18n'
import type { ObjectSpec, Scenario } from './data'
import type { CustomModel } from './custom-model'
import { createModelsView } from './models-view'
import { createCompareView } from './compare-view'
import './lab-tools.css'
import type { Body } from './physics'
import { AU_KM } from './orbital-system'
import type { Layers } from './scene'
import { galaxyDestinations } from './galaxy'
import type { ExplorerQuality, ExplorerState } from './planet-explorer'
import { createLibrary, filterCatalog, type CatalogAction, type CatalogEntry } from './library'
import { atlasKinds, atlasMap, atlasObjects, nearbyRadius, type AtlasMapPoint } from './stellar-atlas'
import { articleContent, handleMediaError, objectFigure } from './reference-view'

const escapeMarkup = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const icons = {
  logo: '<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="4.4" transform="rotate(-38 12 12)"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  binary: '<circle cx="8" cy="13" r="4"/><circle cx="16.5" cy="8" r="3"/><path d="M3 20c4 2 15-2 18-10"/>',
  sandbox: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  arrow: '<path d="m9 18 6-6-6-6"/>',
  focus: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  frame: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/><circle cx="12" cy="12" r="2"/>',
  orbit: '<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  trail: '<path d="M3 19c3-7 8-11 13-13M8 21c2-4 4-7 6-8"/><circle cx="18.5" cy="5.5" r="2.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  label: '<path d="M4 5h16M12 5v14M8.5 19h7M4 5v3m16-3v3"/>',
  effects: '<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
  mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  back: '<path d="m11 5-7 7 7 7M4 12h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="m8 5 12 7-12 7z"/>',
} as const

type Icon = keyof typeof icons
const icon = (name: Icon, size = 18) =>
  '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>'

const displays: { key: keyof Layers, title: string, icon: Icon }[] = [
  { key: 'orbits', title: 'Орбиты', icon: 'orbit' },
  { key: 'trails', title: 'Следы движения', icon: 'trail' },
  { key: 'labels', title: 'Подписи тел', icon: 'label' },
  { key: 'effects', title: 'Свечение и туманности', icon: 'effects' },
]

export type LabView = 'galaxy' | 'simulation' | 'library' | 'models' | 'compare' | 'education'

interface Actions {
  scenario: (id: string) => void
  exploreLesson: (scenario: Scenario) => void
  hasSimulation: () => boolean
  launchModel: (model: CustomModel) => void
  select: (id: string) => void
  focus: () => void
  overview: () => void
  zoomIn: () => void
  zoomOut: () => void
  layers: (layers: Layers) => void
  explore: (id: string) => void
  exitExplorer: () => void
  toggleExplorerPanel: () => void
  upgradePlanetSurface: () => void
  planetCameraKey: (key: string) => boolean
  togglePlayback: () => void
  playbackSpeed: (value: number) => void
  resetSimulation: () => void
  toggleTouchPan: (enabled: boolean) => void
  escapeExplorer: () => boolean
  navigate: (view: LabView) => void
  enterSystem: (id: string) => void
  galaxyOverview: () => void
  galaxyPan: (enabled: boolean) => void
  atlas: (ids: readonly string[], selected: string, nearby: boolean, focus?: AtlasMapPoint) => void
  locateSun: () => void
  galaxyKey: (key: string, shift: boolean) => boolean
  openCatalogEntry: (entry: CatalogEntry, action: CatalogAction) => void
  openReference: (id: string) => void
  closeReference: () => void
}

function referenceContent(entry: CatalogEntry) {
  prepareCatalogueEntry(entry)
  const { profile } = entry
  const links = (items: readonly (readonly [string, string])[]) =>
    items.map(([label, url]) => '<li><a href="' + (/^https?:/.test(url) ? url : import.meta.env.BASE_URL + url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a></li>').join('')
  const section = (title: string, description?: string) =>
    description ? `<details><summary>${title}</summary><p>${description}</p></details>` : ''
  const sources = [...profile.references, ...(profile.imagery ?? [])]
  return `
      <details open><summary>Обзор</summary><p>${profile.overview}</p></details>
      <details><summary>Характеристики</summary>
        <dl class="planet-values">${profile.properties.map(([label, value]) =>
          '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('')}</dl>
      </details>
      ${section(profile.surfaceTitle ?? 'Поверхность', profile.surface)}
      ${section(profile.atmosphereTitle ?? 'Атмосфера', profile.atmosphere)}
      ${section(profile.interiorTitle ?? 'Внутреннее строение', profile.interior)}
      ${section('Естественные спутники', profile.moons)}
      ${section('Интересный факт', profile.fact)}
      ${profile.history?.length ? `<details><summary>История исследований</summary><dl class="planet-history">${profile.history.map(([date, description]) =>
        '<div><dt>' + date + '</dt><dd>' + description + '</dd></div>').join('')}</dl></details>
      ` : ''}
      ${sources.length ? `<details><summary>Источники и изображения</summary><ul>${links(sources)}</ul></details>` : ''}
    `
}

const stars = (kind: ObjectSpec['appearance']['kind']) => kind === 'star'
const format = numberFormat({ maximumFractionDigits: 0 })
const precise = numberFormat({ maximumFractionDigits: 3, minimumFractionDigits: 3 })
const scientificFormat = numberFormat({ notation: 'scientific', maximumFractionDigits: 3, minimumFractionDigits: 3 })
const scientific = (value: number) => scientificFormat.format(value).replace('E', ' × 10')
const magnitude = (v: number[]) => Math.hypot(v[0], v[1], v[2])
const coordinate = (value: number) => precise.format(Math.abs(value) < 0.0005 ? 0 : value)

export function createUI(root: HTMLElement, scenarios: Scenario[], entries: CatalogEntry[], actions: Actions, modelScenarios = scenarios) {
  registerCatalogueNames(entries)
  const scenarioIcons: Record<string, Icon> = { solar: 'sun', binary: 'binary', sandbox: 'sandbox' }
  const satelliteSystems = scenarios.filter(scenario => scenario.kind === 'satellites')
  const scenarioButtonsFor = (items: readonly Scenario[]) => items.map(scenario => `
    <button type="button" class="scenario" data-scenario="${scenario.id}" aria-pressed="false">
      <span class="scenario-icon">${icon(scenarioIcons[scenario.id] ?? 'orbit', 19)}</span>
      <span class="scenario-copy"><strong>${scenario.name}</strong><small>${scenario.subtitle}</small></span>
      <span class="scenario-arrow">${icon('arrow', 13)}</span>
    </button>`).join('')
  root.innerHTML = `
    <a class="skip-link" id="skip-region" href="#body-selector">Перейти к выбору небесных тел</a>
    <div class="laboratory">
      <header class="topbar">
        <div class="brand">
          <div class="brand-mark">${icon('logo', 24)}</div>
          <div><h1>Universe<span> Lab</span></h1></div>
        </div>
        <div class="top-system">
          <span class="mode-label">${icon('orbit', 16)}<span class="mode-simulation">Симуляция</span><span class="mode-explorer">Исследователь планет</span></span>
          <span class="top-slash" aria-hidden="true">${icon('arrow', 12)}</span>
          <span id="top-system"></span>
        </div>
        <nav class="main-nav" id="main-nav" aria-label="Разделы лаборатории">
          <button class="planet-action" id="nav-galaxy" type="button" aria-current="page">Галактика</button>
          <button class="planet-action" id="nav-simulation" type="button" hidden>Система</button>
          <button class="planet-action" id="nav-library" type="button">Библиотека</button>
          <button class="planet-action" id="nav-models" type="button">Мои системы</button>
          <button class="planet-action" id="nav-education" type="button">Уроки</button>
        </nav>
        <button type="button" class="planet-action locale-choice" id="locale-choice"></button>
      </header>

      <main class="workspace" id="workspace" aria-label="Орбитальная симуляция">
        <dialog class="galaxy-models-dialog" id="galaxy-models-dialog" aria-labelledby="galaxy-models-title">
          <div class="galaxy-models-header">
            <h2 id="galaxy-models-title">3D-модели</h2>
            <form method="dialog"><button class="planet-action">Закрыть</button></form>
          </div>
          <div class="atlas-controls">
            <label for="galaxy-model-search">Найти 3D-модель</label>
            <input id="galaxy-model-search" type="search">
          </div>
          <div class="scenario-list galaxy-model-results" id="galaxy-model-results"></div>
          <p id="galaxy-model-empty" role="status" hidden>Модели не найдены</p>
        </dialog>
        <aside class="galaxy-panel" id="galaxy-panel" aria-label="Объекты и модели" hidden>
          <section aria-labelledby="galaxy-targets">
            <h2 id="galaxy-targets">Звёздный атлас</h2>
            <div class="atlas-controls">
              <label for="atlas-query">Поиск объекта</label>
              <input id="atlas-query" type="search" placeholder="Название или обозначение">
              <label for="atlas-kind">Слой объектов</label>
              <select id="atlas-kind">
                <option value="all">Все объекты</option>
                ${Object.entries(atlasKinds).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}
              </select>
              <p id="atlas-count" role="status"></p>
            </div>
            <button type="button" class="scenario" id="galaxy-select" aria-expanded="false" aria-controls="galaxy-solar">
              <span class="scenario-icon">${icon('sun', 19)}</span>
              <span class="scenario-copy"><strong>Солнечная система</strong><small>Локальный рукав Ориона</small></span>
              <span class="scenario-arrow">${icon('arrow', 13)}</span>
            </button>
            <div class="galaxy-solar" id="galaxy-solar" hidden>
              <p><strong>≈ 8,18 кпк</strong> (около 26 700 световых лет) от центра Млечного Пути. Расстояние оценено по наблюдениям.</p>
              <button type="button" class="focus-button" data-galaxy-launch="solar">Открыть систему ${icon('arrow', 13)}</button>
            </div>
            <div id="atlas-detail" class="atlas-detail" hidden></div>
            <div id="atlas-results" class="atlas-results" aria-label="Объекты атласа"></div>
          </section>
          <section aria-labelledby="galaxy-models">
            <h2 id="galaxy-models">Модели вне карты</h2>
            <div class="scenario-list">
              ${galaxyDestinations.filter(item => item.kind !== 'observed').map(item => `
                <button type="button" class="scenario" data-galaxy-launch="${item.id}">
                  <span class="scenario-icon">${icon(item.id, 19)}</span>
                  <span class="scenario-copy"><strong>${scenarios.find(scenario => scenario.id === item.id)!.name}</strong><small>${item.kind === 'educational' ? 'Учебная модель' : 'Сценарий из пяти тел'}</small></span>
                  <span class="scenario-arrow">${icon('arrow', 13)}</span>
                </button>`).join('')}
            </div>
          </section>
          <details class="galaxy-sources">
            <summary>О карте и источниках</summary>
            <p>Модель показывает спиральные рукава, центральное утолщение (балдж) и вытянутую звёздную перемычку (бар), а также звёзды, газ и пыль. Положение Солнца опирается на астрономические наблюдения.</p>
            <p>В окрестностях Солнца расстояния даны в парсеках от Солнца. В общем обзоре начало координат находится в Стрельце A*, а расстояния даны в килопарсеках. Вверх направлен северный галактический полюс.</p>
            <ul>
              <li><a href="https://doi.org/10.1051/0004-6361/201935656" target="_blank" rel="noopener noreferrer">Расстояние до центра · GRAVITY, 2019</a></li>
              <li><a href="https://arxiv.org/abs/1910.03357" target="_blank" rel="noopener noreferrer">Структура рукавов · Reid и соавторы, 2019</a></li>
            </ul>
          </details>
        </aside>
        <button type="button" class="planet-action scene-settings" id="scene-settings" aria-controls="scene-catalog" aria-expanded="true">${icon('orbit', 16)} Сценарии и слои</button>
        <aside class="catalog" id="scene-catalog" aria-label="Сценарии и слои">
          <section class="scenario-section">
            <h2 class="section-label">Сценарии</h2>
            <div class="scenario-list">${scenarioButtonsFor(scenarios.filter(scenario => scenario.kind !== 'satellites'))}</div>
          </section>
          <section class="scenario-section">
            <h2 class="section-label">Спутниковые системы</h2>
            <div class="scenario-list">${scenarioButtonsFor(satelliteSystems)}</div>
          </section>
          <p id="scenario-description" class="scenario-description" hidden></p>
          <section class="display" id="display-layers" tabindex="-1" aria-labelledby="display-title">
            <h2 id="display-title" class="section-label">Визуальные слои</h2>
            ${displays.map(item => `
              <label class="display-row">
                <span class="layer-icon">${icon(item.icon, 16)}</span><span>${item.title}</span>
                <input type="checkbox" role="switch" data-layer="${item.key}" checked><span class="toggle"></span>
              </label>`).join('')}
          </section>
          <div class="scene-credits" aria-label="Источники изображений">
            <a href="https://www.eso.org/public/images/eso0932a/" target="_blank" rel="noopener noreferrer">Космос: ESO / S. Brunier</a>
            <a href="${import.meta.env.BASE_URL}planets/SOURCES.md" target="_blank" rel="noopener noreferrer">Источники карт планет</a>
          </div>
        </aside>

        <section id="viewport" class="viewport" aria-labelledby="view-title" tabindex="-1">
          <div class="galaxy-overlay" id="galaxy-overlay" hidden>
            <div class="galaxy-heading">
              <h2 id="galaxy-title">Млечный Путь</h2>
              <p id="atlas-map-note">Модель Галактики • положения объектов по каталогам</p>
              <p>Метка с числом объединяет несколько объектов. Нажмите на неё, чтобы открыть список.</p>
              <button type="button" class="focus-button galaxy-models-open" id="galaxy-models-open" aria-haspopup="dialog">3D-модели</button>
              <button type="button" class="planet-action galaxy-atlas-open" id="galaxy-atlas-open">Звёздный атлас</button>
            </div>
            <button type="button" class="galaxy-marker" id="galaxy-marker" aria-expanded="false" aria-controls="galaxy-solar" hidden>
              <span aria-hidden="true"></span><strong>Солнечная система</strong>
            </button>
            <div id="atlas-markers"></div>
            <div class="camera-tools galaxy-zoom">
              <button type="button" id="galaxy-zoom-in" aria-label="Приблизить">+</button>
              <button type="button" id="galaxy-zoom-out" aria-label="Отдалить">−</button>
            </div>
            <div class="galaxy-tools" aria-label="Камера галактики">
              <button class="planet-action" id="galaxy-pan" type="button" aria-pressed="false">Перемещать карту</button>
              <button class="planet-action" id="galaxy-locate" type="button">${icon('focus', 17)} Найти Солнечную систему</button>
              <button class="planet-action" id="atlas-nearby" type="button" aria-pressed="false">Окрестности Солнца</button>
            </div>
            <div id="map-details" class="map-details" hidden>
              <button type="button" class="planet-action" id="map-details-close">Закрыть сведения</button>
              <div class="map-group-results" id="map-group-results" hidden></div>
            </div>
            <p id="galaxy-key-help" class="galaxy-key-help">Стрелки — вращение · Shift + стрелки — панорама · + / − — масштаб</p>
          </div>
          <div class="viewport-labels" id="viewport-labels"></div>
          <div class="view-header">
            <button class="planet-action" id="galaxy-back" type="button">${icon('back', 16)} К галактике</button>
            <button class="planet-action" id="solar-back" type="button" hidden>${icon('back', 16)} В Солнечную систему</button>
            <span id="atlas-model-label" class="atlas-model-label" hidden>Реконструкция орбит</span>
            <h2 id="view-title"></h2>
            <p id="model-simulation-error" role="alert" hidden></p>
          </div>
          <div class="planet-toolbar" id="planet-toolbar" hidden>
            <div class="planet-toolbar-actions">
              <button class="planet-action" type="button" id="planet-back">${icon('back', 16)} <span id="planet-back-label">К системе</span></button>
              <button class="planet-action" type="button" id="planet-info-toggle" aria-controls="planet-panel" aria-expanded="false" hidden>${icon('info', 16)} Справка</button>
            </div>
            <h2 id="planet-view-title">Исследование планеты</h2>
            <p class="planet-key-help" id="planet-key-help" hidden><kbd>↑ ↓ ← →</kbd> Вращение <span aria-hidden="true">·</span> <kbd>+ / = / −</kbd> Масштаб</p>
            <p class="planet-status" id="planet-status" role="status" hidden></p>
            <button class="planet-action planet-quality" type="button" id="planet-quality" hidden>Загрузить поверхность 4K</button>
          </div>
          <div class="camera-tools">
            <button type="button" id="zoom-in" class="camera-zoom" aria-label="Приблизить сцену" title="Приблизить">+</button>
            <button type="button" id="zoom-out" class="camera-zoom" aria-label="Отдалить сцену" title="Отдалить">−</button>
          </div>
          <div class="view-footer">
            <div class="view-actions">
              <div class="view-help view-help-mouse"><span>ЛКМ — вращение</span><span>ПКМ — перемещение</span><span>Двойной щелчок по планете — глобус</span></div>
              <button type="button" class="planet-action pan-toggle" id="pan-toggle" aria-pressed="false">Перемещать камеру</button>
              <div class="simulation-time">
                <button type="button" class="planet-action simulation-toggle" id="simulation-toggle" aria-pressed="false" aria-label="Остановить движение тел">${icon('pause', 15)} Пауза</button>
                <select id="simulation-speed" class="planet-action" aria-label="Темп симуляции">
                  <option value="0.25">0.25×</option><option value="1" selected>1×</option>
                  <option value="2">2×</option><option value="4">4×</option>
                </select>
                <button type="button" class="planet-action" id="simulation-reset">Сбросить сценарий</button>
              </div>
              <button type="button" class="inspect-link" id="inspect-open" aria-controls="inspector" aria-expanded="false">${icon('info', 14)}<span id="inspect-label"></span></button>
            </div>
            <div class="view-axis" aria-hidden="true"><span></span><span></span><span></span><i>X</i><i>Y</i><i>Z</i></div>
          </div>
          <div class="scene-error" id="scene-error" role="status" hidden></div>
        </section>

        <aside class="inspector" id="inspector" aria-labelledby="object-name" tabindex="-1">
          <button type="button" class="planet-action inspector-close" id="inspect-close" aria-label="Закрыть сведения">${icon('close', 18)}</button>
          <div class="inspector-media" id="inspector-media"></div>
          <div class="object-card">
            <div class="object-heading" id="object-heading">
              <div><p class="object-type" id="object-type"></p><h3 id="object-name"></h3></div>
            </div>
            <p id="profile-overview" class="profile-overview" hidden></p>
            <dl id="object-key-values" class="properties"></dl>
            <div class="object-actions">
              <button type="button" class="focus-button" id="focus">${icon('focus', 16)} Навести камеру</button>
              <button type="button" class="focus-button explore-planet" id="explore-planet" hidden>${icon('orbit', 17)} <span id="explore-planet-label">Открыть глобус</span></button>
              <button type="button" class="planet-action" id="satellite-system" hidden>${icon('orbit', 16)} Спутниковая система</button>
              <button type="button" class="planet-action" id="object-reference">${icon('info', 16)} Справка</button>
            </div>
            <p class="planet-entry-error" id="planet-entry-error" role="status" hidden></p>
          </div>
          <details class="statistics">
            <summary class="section-label">Показания симуляции</summary>
            <dl class="properties">
              <div><dt>Масса</dt><dd><span id="mass"></span> <small>M☉</small></dd></div>
              <div><dt>Радиус</dt><dd><span id="radius"></span> <small>км</small></dd></div>
              <div><dt>Скорость</dt><dd><span id="speed"></span> <small id="speed-units">км/с</small></dd></div>
              <div><dt>Ускорение</dt><dd><span id="acceleration"></span> <small id="acceleration-units">а.е./год²</small></dd></div>
            </dl>
            <h3 class="section-label coordinates-label">От барицентра <small id="coordinate-units">а.е.</small></h3>
            <dl class="coordinates">
              <div><dt>X</dt><dd id="coordinate-x"></dd></div>
              <div><dt>Y</dt><dd id="coordinate-y"></dd></div>
              <div><dt>Z</dt><dd id="coordinate-z"></dd></div>
            </dl>
          </details>
        </aside>
        <aside class="planet-panel" id="planet-panel" aria-labelledby="planet-panel-title" hidden></aside>
      </main>

      <main class="library" id="library" aria-labelledby="library-title" tabindex="-1" hidden></main>
      <main class="library" id="object-explorer" aria-labelledby="object-explorer-title" hidden>
        <div class="object-explorer-content">
          <button class="planet-action" type="button" id="reference-back">${icon('back', 16)} <span id="reference-back-label"></span></button>
          <div id="object-explorer-sections"></div>
        </div>
      </main>

      <main class="library laboratory-tool" id="models" aria-labelledby="models-title" hidden></main>
      <main class="library laboratory-tool" id="education" aria-labelledby="education-title" hidden></main>
      <main class="library laboratory-tool" id="compare" aria-labelledby="compare-title" hidden></main>
      <footer class="body-selector" id="body-selector" aria-label="Небесные тела"></footer>
    </div>`

  bindMarkup(root)
  function node<T extends HTMLElement = HTMLElement>(id: string) {
    const result = root.querySelector<T>('#' + id)
    if (!result) throw new Error('Missing UI element: ' + id)
    return result
  }

  const viewport = node('viewport')
  const workspace = node('workspace')
  const nav = node('main-nav')
  const navGalaxy = node<HTMLButtonElement>('nav-galaxy')
  const navSimulation = node<HTMLButtonElement>('nav-simulation')
  const navLibrary = node<HTMLButtonElement>('nav-library')
  const navModels = node<HTMLButtonElement>('nav-models')
  const education = node('education')
  const navEducation = node('nav-education')
  let educationRequest = 0
  async function showEducation(focus: boolean) {
    const request = ++educationRequest
    const { mountEducation } = await import('./education')
    if (request !== educationRequest || education.hidden || signal.aborted) return
    mountEducation(education, atlas3D ? actions.exploreLesson : undefined)
    if (focus) education.querySelector<HTMLElement>('#education-title')?.focus({ preventScroll: true })
  }
  const modelsElement = node('models')
  const compareElement = node('compare')
  const modelSimulationError = node('model-simulation-error')
  const libraryElement = node('library')
  const referenceElement = node('object-explorer')
  const referenceSections = node('object-explorer-sections')
  const referenceBackLabel = node('reference-back-label')
  const skip = node<HTMLAnchorElement>('skip-region')
  const labels = node('viewport-labels')
  const error = node('scene-error')
  const bodySelector = node('body-selector')
  const topSystem = node('top-system')
  const viewTitle = node('view-title')
  const galaxyPanel = node('galaxy-panel')
  const galaxyOverlay = node('galaxy-overlay')
  const galaxySelect = node<HTMLButtonElement>('galaxy-select')
  const galaxyMarker = node<HTMLButtonElement>('galaxy-marker')
  const galaxySolar = node('galaxy-solar')
  const galaxyPan = node<HTMLButtonElement>('galaxy-pan')
  const galaxyZoomIn = node<HTMLButtonElement>('galaxy-zoom-in')
  const galaxyZoomOut = node<HTMLButtonElement>('galaxy-zoom-out')
  const modelsOpen = node<HTMLButtonElement>('galaxy-models-open')
  const modelsDialog = node<HTMLDialogElement>('galaxy-models-dialog')
  const modelSearch = node<HTMLInputElement>('galaxy-model-search')
  const modelResults = node('galaxy-model-results')
  const modelEmpty = node('galaxy-model-empty')
  const mapDetails = node('map-details')
  const mapDetailsClose = node('map-details-close')
  const mapGroupResults = node('map-group-results')
  const galaxyLocate = node<HTMLButtonElement>('galaxy-locate')
  const atlasQuery = node<HTMLInputElement>('atlas-query')
  const atlasKind = node<HTMLSelectElement>('atlas-kind')
  const atlasResults = node('atlas-results')
  const atlasDetail = node('atlas-detail')
  const nearbyButton = node<HTMLButtonElement>('atlas-nearby')
  const atlasMarkers = atlasMap.filter(point => point.id !== 'solar').map(point => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'galaxy-marker atlas-marker'
    button.dataset.kind = point.category
    button.hidden = true
    button.innerHTML = '<span aria-hidden="true"></span><strong></strong>'
    bindText(button.querySelector('strong')!, point.name)
    bindAttribute(button, 'aria-label', point.name)
    node('atlas-markers').append(button)
    return { point, button }
  })
  const galaxyLaunches = root.querySelectorAll<HTMLButtonElement>('[data-galaxy-launch]')
  const objectType = node('object-type')
  const objectName = node('object-name')
  const profileOverview = node('profile-overview')
  const inspectLabel = node('inspect-label')
  const inspector = node('inspector')
  const inspectorMedia = node('inspector-media')
  const objectValues = node('object-key-values')
  const inspectOpen = node('inspect-open')
  const inspectClose = node('inspect-close')
  const settings = node('scene-settings')
  const sceneCatalog = node('scene-catalog')
  const mass = node('mass')
  const radius = node('radius')
  const speed = node('speed')
  const acceleration = node('acceleration')
  const x = node('coordinate-x')
  const y = node('coordinate-y')
  const z = node('coordinate-z')
  const focus = node<HTMLButtonElement>('focus')
  const zoomIn = node<HTMLButtonElement>('zoom-in')
  const zoomOut = node<HTMLButtonElement>('zoom-out')
  const playback = node<HTMLButtonElement>('simulation-toggle')
  const playbackSpeed = node<HTMLSelectElement>('simulation-speed')
  const simulationReset = node<HTMLButtonElement>('simulation-reset')
  const panToggle = node<HTMLButtonElement>('pan-toggle')
  const explore = node<HTMLButtonElement>('explore-planet')
  const exploreLabel = node('explore-planet-label')
  const planetToolbar = node('planet-toolbar')
  const planetViewTitle = node('planet-view-title')
  const planetKeyHelp = node('planet-key-help')
  const planetBack = node<HTMLButtonElement>('planet-back')
  const planetBackLabel = node('planet-back-label')
  const planetToggle = node<HTMLButtonElement>('planet-info-toggle')
  const planetPanel = node('planet-panel')
  const planetQuality = node<HTMLButtonElement>('planet-quality')
  const planetStatus = node('planet-status')
  const planetEntryError = node('planet-entry-error')
  const scenarioButtons = root.querySelectorAll<HTMLButtonElement>('[data-scenario]')
  const satelliteSystem = node<HTMLButtonElement>('satellite-system')
  const solarBack = node<HTMLButtonElement>('solar-back')
  const scenarioDescription = node('scenario-description')
  const coordinateUnits = node('coordinate-units')
  let activeScenario = scenarios[0]
  for (const button of scenarioButtons) {
    const item = scenarios.find(item => item.id === button.dataset.scenario)
    if (item?.kind === 'satellites' && item.objects.length > 2) {
      const count = item.objects.length - 1
      bindText(button.querySelector('small')!, () => t(count === 4 ? 'satelliteCount' : 'satelliteMany', { count }))
    }
  }
  const layerInputs = root.querySelectorAll<HTMLInputElement>('[data-layer]')
  const layers: Layers = { orbits: true, trails: true, labels: true, effects: true }

  const lifecycle = new AbortController()
  const { signal } = lifecycle
  // Safari can dispatch native pinch gestures over scene overlays.
  for (const type of ['gesturestart', 'gesturechange']) {
    viewport.addEventListener(type, event => event.preventDefault(), { passive: false, signal })
  }
  root.addEventListener('error', handleMediaError, { capture: true, signal })
  root.dataset.planetState = 'overview'
  root.dataset.view = 'simulation'
  const compact = matchMedia('(max-width: 720px), (orientation: landscape) and (max-height: 450px)')
  let displayedMedia = ''
  let explorerState: ExplorerState = 'overview'
  let selectedId = ''
  let explorerError = ''
  let selectedSpec: ObjectSpec | undefined
  let libraryOpen = false
  const entriesById = new Map(entries.map(entry => [entry.id, entry]))
  const library = createLibrary(libraryElement, entries, actions.openCatalogEntry, signal)
  const models = createModelsView(modelsElement, actions.launchModel, signal)
  const comparison = createCompareView(compareElement, entries, models.saved, () => actions.navigate('library'), signal)
  for (const button of libraryElement.querySelectorAll('[data-compare]'))
    button.addEventListener('click', () => actions.navigate('compare'), { signal })
  const language = node('locale-choice')
  function showLanguage() {
    language.textContent = getLocale() === 'ru' ? 'EN' : 'RU'
    language.lang = getLocale() === 'ru' ? 'en' : 'ru'
    language.setAttribute('aria-label', getLocale() === 'ru' ? 'Switch to English' : 'Переключить на русский')
  }
  showLanguage()
  language.addEventListener('click', () => setLocale(getLocale() === 'ru' ? 'en' : 'ru'), { signal })
  localeChanges.addEventListener('change', () => {
    showLanguage()
    if (!education.hidden) void showEducation(false)
  }, { signal })
  const pointIds = new Set(atlasMarkers.map(({ point }) => point.id))
  const atlasEntries = entries.filter(entry => pointIds.has(entry.id))
  let atlasSelection = ''
  let nearby = false
  let atlas3D = true

  for (const scenario of modelScenarios) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'scenario'
    bindText(button, scenario.name)
    button.onclick = () => {
      modelsDialog.close()
      actions.enterSystem(scenario.id)
    }
    modelResults.append(button)
  }
  function filterModels() {
    const query = modelSearch.value.trim().toLowerCase()
    let found = false
    for (const [index, button] of Array.from(modelResults.querySelectorAll('button')).entries()) {
      const name = modelScenarios[index].name
      const matches = [name, translate(name), modelScenarios[index].id].some(value => value.toLowerCase().includes(query))
      button.hidden = !matches
      found ||= matches
    }
    modelEmpty.hidden = found
  }
  modelsOpen.addEventListener('click', () => {
    filterModels()
    modelsDialog.showModal()
  }, { signal })
  modelSearch.addEventListener('input', filterModels, { signal })
  localeChanges.addEventListener('change', filterModels, { signal })
  node('galaxy-atlas-open').addEventListener('click', () => {
    atlasQuery.focus({ preventScroll: true })
    atlasQuery.scrollIntoView({
      block: 'nearest',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }, { signal })

  function placeDetails(card: HTMLElement, onMap: boolean) {
    mapGroupResults.hidden = true
    if (onMap) mapDetails.append(card)
    else atlasResults.before(card)
    mapDetails.hidden = !onMap
  }
  mapDetailsClose.addEventListener('click', () => {
    mapDetails.hidden = true
    viewport.focus({ preventScroll: true })
  }, { signal })

  function updateAtlas(focus?: AtlasMapPoint) {
    const matches = new Set(filterCatalog(atlasEntries, atlasQuery.value, atlasKind.value).map(entry => entry.id))
    const points = atlasMap.filter(point => matches.has(point.id) && (!nearby || Math.hypot(...point.local) <= nearbyRadius))
    const showSun = atlasKind.value === 'all' && (!atlasQuery.value.trim() ||
      'солнце солнечная система sun solar system'.includes(atlasQuery.value.trim().toLowerCase()))
    galaxySelect.hidden = !showSun
    if (!showSun) galaxySolar.hidden = true
    if (!points.some(point => point.id === atlasSelection)) {
      atlasSelection = ''
      atlasDetail.hidden = true
    }
    if (mapGroupResults.hidden && (atlasDetail.hidden || !mapDetails.contains(atlasDetail)) &&
      (galaxySolar.hidden || !mapDetails.contains(galaxySolar))) mapDetails.hidden = true
    const count = points.length + Number(showSun)
    bindText(node('atlas-count'), () => count ? t('results', { count }) : t('atlasNone'))
    atlasResults.replaceChildren(...points.map(point => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'scenario atlas-result'
      button.dataset.kind = point.category
      bindText(button, point.name)
      button.setAttribute('aria-pressed', String(atlasSelection === point.id))
      button.onclick = () => selectAtlas(point, true)
      return button
    }))
    nearbyButton.setAttribute('aria-pressed', String(nearby))
    for (const { point, button } of atlasMarkers) button.setAttribute('aria-pressed', String(atlasSelection === point.id))
    bindText(node('galaxy-title'), nearby ? 'Окрестности Солнца' : 'Млечный Путь')
    bindText(node('atlas-map-note'), nearby
      ? 'Кольца на расстоянии 5, 10, 20 и 30 пк от Солнца'
      : 'Модель Галактики • положения объектов по каталогам')
    actions.atlas([...(showSun ? ['solar'] : []), ...points.map(point => point.id)], atlasSelection, nearby, focus)
  }

  function selectAtlas(point: AtlasMapPoint, focus: boolean) {
    const entry = entriesById.get(point.id)
    if (!entry) return
    placeDetails(atlasDetail, !focus)
    atlasSelection = point.id
    galaxySolar.hidden = true
    for (const button of [galaxySelect, galaxyMarker]) button.setAttribute('aria-expanded', 'false')
    if (focus && Math.hypot(...point.local) <= nearbyRadius && atlas3D) nearby = true
    const title = document.createElement('h3')
    bindText(title, entry.name)
    const description = document.createElement('p')
    const object = atlasObjects.find(object => object.id === point.id)
    bindText(description, () => {
      if (!object) return translate(entry.classification)
      const distance = object.coordinates[2]
      const pc = distance.toLocaleString(getLocale(), { maximumSignificantDigits: 7 })
      const ly = Math.round(distance * 3.26156).toLocaleString(getLocale())
      return translate(entry.classification) + ' · ' + t('atlasDistance', { pc, ly })
    })
    const article = document.createElement('button')
    article.type = 'button'
    article.className = 'planet-action'
    bindText(article, 'Читать статью')
    article.onclick = () => actions.openCatalogEntry(entry, 'reference')
    atlasDetail.replaceChildren(title, description, article)
    const systemId = object?.systemId
    if (systemId) {
      const system = document.createElement('button')
      system.type = 'button'
      system.className = 'focus-button'
      bindText(system, 'Открыть 3D-модель')
      system.disabled = !atlas3D
      system.onclick = () => {
        if (entry.scene && point.hostId) actions.openCatalogEntry(entry, 'show')
        else actions.enterSystem(systemId)
      }
      atlasDetail.append(system)
    }
    atlasDetail.hidden = false
    updateAtlas(focus ? point : undefined)
    article.focus({ preventScroll: true })
  }

  const refreshAtlas = () => {
    mapGroupResults.hidden = true
    updateAtlas()
  }
  atlasQuery.addEventListener('input', refreshAtlas, { signal })
  atlasKind.addEventListener('change', refreshAtlas, { signal })
  nearbyButton.addEventListener('click', () => { nearby = !nearby; refreshAtlas() }, { signal })
  function selectMarker(button: HTMLButtonElement, select: () => void) {
    const ids = button.dataset.groupIds?.split(' ')
    if (!ids) { select(); return }
    atlasDetail.hidden = galaxySolar.hidden = true
    mapGroupResults.replaceChildren(...ids.map(id => {
      const point = atlasMap.find(item => item.id === id)
      const row = document.createElement('button')
      row.type = 'button'
      row.className = 'planet-action'
      bindText(row, point?.name ?? 'Солнечная система')
      row.onclick = () => id === 'solar' ? selectSun(true) : point && selectAtlas(point, false)
      return row
    }))
    mapDetails.hidden = mapGroupResults.hidden = false
    mapGroupResults.querySelector('button')?.focus({ preventScroll: true })
  }
  for (const { point, button } of atlasMarkers) {
    button.addEventListener('click', () => selectMarker(button, () => selectAtlas(point, false)), { signal })
  }
  updateAtlas()
  function selectSun(fromMap = false) {
    placeDetails(galaxySolar, fromMap)
    atlasSelection = ''
    atlasDetail.hidden = true
    galaxySolar.hidden = false
    for (const button of [galaxySelect, galaxyMarker]) button.setAttribute('aria-expanded', 'true')
    updateAtlas()
  }
  galaxyMarker.addEventListener('click', () => selectMarker(galaxyMarker, () => selectSun(true)), { signal })
  galaxySelect.addEventListener('click', () => selectSun(), { signal })
  for (const button of galaxyLaunches) {
    button.addEventListener('click', () => actions.enterSystem(button.dataset.galaxyLaunch!), { signal })
  }
  galaxyPan.addEventListener('click', () => {
    const enabled = galaxyPan.getAttribute('aria-pressed') !== 'true'
    galaxyPan.setAttribute('aria-pressed', String(enabled))
    bindText(galaxyPan, enabled ? 'Вращать карту' : 'Перемещать карту')
    actions.galaxyPan(enabled)
  }, { signal })
  galaxyLocate.addEventListener('click', () => {
    atlasQuery.value = ''
    atlasKind.value = 'all'
    selectSun()
    actions.locateSun()
  }, { signal })
  navGalaxy.addEventListener('click', () => actions.navigate('galaxy'), { signal })
  const galaxyBack = node('galaxy-back')
  galaxyBack.addEventListener('click', () => actions.navigate('galaxy'), { signal })
  solarBack.addEventListener('click', () => {
    actions.scenario('solar')
    viewport.focus({ preventScroll: true })
  }, { signal })
  satelliteSystem.addEventListener('click', () => {
    actions.scenario(selectedId + '-system')
    if (compact.matches) showInspector(false)
    viewport.focus({ preventScroll: true })
    viewport.scrollIntoView({ block: 'nearest' })
  }, { signal })
  navSimulation.addEventListener('click', () => actions.navigate('simulation'), { signal })
  navLibrary.addEventListener('click', () => actions.navigate('library'), { signal })
  navEducation.addEventListener('click', () => actions.navigate('education'), { signal })
  navModels.addEventListener('click', () => actions.navigate('models'), { signal })

  function showSettings(open: boolean) {
    sceneCatalog.hidden = !open
    settings.setAttribute('aria-expanded', String(open))
  }
  function showInspector(open: boolean) {
    inspector.hidden = !open
    inspectOpen.setAttribute('aria-expanded', String(open))
    if (open && selectedId && displayedMedia !== selectedId) {
      const entry = entriesById.get(selectedId)
      inspectorMedia.innerHTML = entry ? objectFigure(entry) : ''
      bindMarkup(inspectorMedia)
      displayedMedia = selectedId
    }
  }
  showSettings(!compact.matches)
  showInspector(!compact.matches)
  settings.addEventListener('click', () => {
    if (compact.matches && sceneCatalog.hidden) showInspector(false)
    showSettings(sceneCatalog.hidden)
  }, { signal })
  inspectOpen.addEventListener('click', () => {
    if (!inspector.hidden) {
      showInspector(false)
      return
    }
    if (compact.matches) showSettings(false)
    showInspector(true)
    inspectClose.focus({ preventScroll: true })
  }, { signal })
  inspectClose.addEventListener('click', () => {
    showInspector(false)
    inspectOpen.focus({ preventScroll: true })
  }, { signal })
  compact.addEventListener('change', event => {
    if (event.matches && !inspector.hidden) showSettings(false)
  }, { signal })

  function updateExploreButton() {
    explore.hidden = !selectedSpec?.detail?.surfaceMap || explorerState !== 'overview'
    const canRetry = !explore.hidden && Boolean(explorerError)
    bindText(exploreLabel, canRetry ? 'Повторить загрузку' : 'Открыть глобус')
    bindText(planetEntryError, canRetry ? explorerError : '')
    planetEntryError.hidden = !canRetry
  }
  for (const button of scenarioButtons) {
    button.addEventListener('click', () => {
      actions.scenario(button.dataset.scenario!)
      if (compact.matches) {
        showSettings(false)
        viewport.focus({ preventScroll: true })
      }
    }, { signal })
  }
  bodySelector.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-body]')
    if (button) actions.select(button.dataset.body!)
  }, { signal })
  for (const input of layerInputs) {
    input.addEventListener('change', () => {
      layers[input.dataset.layer as keyof Layers] = input.checked
      actions.layers(layers)
    }, { signal })
  }
  focus.addEventListener('click', () => {
    if (compact.matches) showInspector(false)
    actions.focus()
  }, { signal })
  zoomIn.addEventListener('click', actions.zoomIn, { signal })
  zoomOut.addEventListener('click', actions.zoomOut, { signal })
  galaxyZoomIn.addEventListener('click', actions.zoomIn, { signal })
  galaxyZoomOut.addEventListener('click', actions.zoomOut, { signal })
  playback.addEventListener('click', actions.togglePlayback, { signal })
  playbackSpeed.addEventListener('change', () => actions.playbackSpeed(Number(playbackSpeed.value)), { signal })
  simulationReset.addEventListener('click', actions.resetSimulation, { signal })
  panToggle.addEventListener('click', () => {
    const enabled = panToggle.getAttribute('aria-pressed') !== 'true'
    panToggle.setAttribute('aria-pressed', String(enabled))
    bindText(panToggle, enabled ? 'Вращать камеру' : 'Перемещать камеру')
    actions.toggleTouchPan(enabled)
  }, { signal })
  explore.addEventListener('click', () => actions.explore(selectedId), { signal })
  node('object-reference').addEventListener('click', () => actions.openReference(selectedId), { signal })
  node('reference-back').addEventListener('click', actions.closeReference, { signal })
  planetBack.addEventListener('click', () => {
    if (explorerState !== 'exiting') actions.exitExplorer()
  }, { signal })
  planetToggle.addEventListener('click', actions.toggleExplorerPanel, { signal })
  planetPanel.addEventListener('click', event => {
    if ((event.target as Element).closest('#planet-close')) actions.toggleExplorerPanel()
  }, { signal })
  planetQuality.addEventListener('click', () => {
    if (planetQuality.getAttribute('aria-disabled') !== 'true') actions.upgradePlanetSurface()
  }, { signal })

  viewport.addEventListener('keydown', event => {
    if (event.target !== viewport || event.altKey || event.ctrlKey || event.metaKey) return
    const handled = root.dataset.view === 'galaxy' ? actions.galaxyKey(event.key, event.shiftKey)
      : explorerState === 'exploring' && actions.planetCameraKey(event.key)
    if (handled) event.preventDefault()
  }, { signal })

  document.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape' && actions.escapeExplorer()) {
      event.preventDefault()
      return
    }
    if (event.target instanceof Element
      && event.target.closest('button, input, textarea, select, a, summary, [contenteditable]')) return
    if (event.code === 'KeyH' && referenceElement.hidden) {
      if (root.dataset.view === 'simulation') actions.overview()
      if (root.dataset.view === 'galaxy') actions.galaxyOverview()
    }
  }, { signal })

  return {
    viewport, labels, galaxyMarker, atlasMarkers, models,
    modelError(message: string) {
      modelSimulationError.hidden = !message
      bindText(modelSimulationError, message)
      models.reportSimulationError(message)
    },
    navigate(view: LabView, focusTarget?: 'navigation' | 'restore' | 'scene') {
      if (libraryOpen && view !== 'library') library.remember()
      libraryOpen = view === 'library'
      referenceElement.hidden = true
      nav.hidden = false
      root.dataset.view = view
      const galaxyOpen = view === 'galaxy'
      if (!galaxyOpen) mapDetails.hidden = true
      const toolOpen = view === 'models' || view === 'compare' || view === 'education'
      education.hidden = view !== 'education'
      if (!education.hidden) void showEducation(Boolean(focusTarget))
      modelsElement.hidden = view !== 'models'
      compareElement.hidden = view !== 'compare'
      if (view === 'compare') comparison.refresh()
      workspace.hidden = libraryOpen || toolOpen
      bodySelector.hidden = view !== 'simulation'
      libraryElement.hidden = !libraryOpen
      galaxyPanel.hidden = galaxyOverlay.hidden = !galaxyOpen
      navSimulation.hidden = galaxyOpen || (view !== 'simulation' && !actions.hasSimulation())
      viewport.tabIndex = galaxyOpen ? 0 : -1
      viewport.setAttribute('aria-labelledby', galaxyOpen ? 'galaxy-title' : 'view-title')
      bindAttribute(workspace, 'aria-label', galaxyOpen ? 'Галактический обзор' : 'Орбитальная симуляция')
      if (galaxyOpen) viewport.setAttribute('aria-describedby', 'galaxy-key-help')
      else viewport.removeAttribute('aria-describedby')
      const current = view === 'education' ? navEducation : libraryOpen || view === 'compare' ? navLibrary : view === 'models' ? navModels : galaxyOpen ? navGalaxy : navSimulation
      for (const button of [navLibrary, navGalaxy, navSimulation, navModels, navEducation]) button.removeAttribute('aria-current')
      current.setAttribute('aria-current', 'page')
      skip.href = libraryOpen ? '#library' : galaxyOpen ? '#viewport' : '#body-selector'
      bindText(skip, libraryOpen ? 'Перейти к библиотеке' : galaxyOpen ? 'Перейти к карте галактики' : 'Перейти к выбору небесных тел')
      if (toolOpen) {
        skip.href = '#' + view + '-title'
        bindText(skip, view === 'education' ? 'Перейти к урокам' : view === 'models' ? 'Перейти к моделям' : 'Перейти к сравнению')
        if (focusTarget && view !== 'education') node(view + '-title').focus({ preventScroll: true })
      } else if (focusTarget && libraryOpen) library.focus(focusTarget === 'restore')
      else if (focusTarget === 'navigation') current.focus({ preventScroll: true })
      else if (focusTarget === 'scene') {
        viewport.focus({ preventScroll: true })
        viewport.scrollIntoView({ block: 'nearest' })
      }
    },
    reference(entry: CatalogEntry, fromLibrary: boolean) {
      if (fromLibrary) library.remember()
      libraryOpen = false
      root.dataset.view = 'reference'
      workspace.hidden = bodySelector.hidden = libraryElement.hidden = modelsElement.hidden = compareElement.hidden = true
      referenceElement.hidden = false
      referenceElement.scrollTop = 0
      navLibrary.removeAttribute('aria-current')
      navSimulation.removeAttribute('aria-current')
      navGalaxy.removeAttribute('aria-current')
      education.hidden = true
      navEducation.removeAttribute('aria-current')
      navModels.removeAttribute('aria-current')
      referenceSections.innerHTML = articleContent(entry, { titleId: 'object-explorer-title' })
      bindMarkup(referenceSections)
      bindText(referenceBackLabel, fromLibrary ? 'К библиотеке' : galaxyPanel.hidden ? 'К системе' : 'К атласу')
      skip.href = '#object-explorer-title'
      bindText(skip, 'Перейти к справке')
      node('object-explorer-title').focus({ preventScroll: true })
    },
    libraryError: library.error,
    setPlaybackSpeed(speed: number) { playbackSpeed.value = String(speed) },
    playback(paused: boolean) {
      playback.setAttribute('aria-pressed', String(paused))
      bindAttribute(playback, 'aria-label', paused ? 'Продолжить движение тел' : 'Остановить движение тел')
      playback.innerHTML = paused ? `${icon('play', 15)} Продолжить` : `${icon('pause', 15)} Пауза`
      bindMarkup(playback)
    },
    scenario(scenario: Scenario) {
      activeScenario = scenario
      modelSimulationError.hidden = true
      const satellites = scenario.kind === 'satellites'
      const illustrative = scenario.illustrativeDistances
      bindText(coordinateUnits, illustrative ? 'мод. ед.' : satellites ? 'км' : 'а.е.')
      bindText(node('speed-units'), illustrative ? 'мод. ед./год' : 'км/с')
      bindText(node('acceleration-units'), illustrative ? 'мод. ед./год²' : 'а.е./год²')
      solarBack.hidden = !satellites
      galaxyBack.hidden = satellites
      scenarioDescription.hidden = scenario.kind === undefined
      bindText(scenarioDescription, () => scenario.kind === 'stellar' && getLocale() === 'en' ? t('reconstructed') : translate(scenario.description))
      bindText(topSystem, () => scenario.kind === 'custom' ? scenario.name : translate(scenario.name))
      bindText(viewTitle, () => scenario.kind === 'custom' ? scenario.name : translate(scenario.name))
      viewTitle.classList.toggle('custom-scenario-title', scenario.kind === 'custom')
      viewTitle.title = scenario.kind === 'custom' ? scenario.name : ''
      node('atlas-model-label').hidden = scenario.kind !== 'stellar'
      for (const button of scenarioButtons) button.setAttribute('aria-pressed', String(button.dataset.scenario === scenario.id))
      bodySelector.innerHTML = scenario.objects.map(spec => {
        const map = spec.detail?.surfaceMap?.url ?? spec.appearance.thumbnail
        const image = map
          ? `url('${new URL(map, new URL(import.meta.env.BASE_URL, location.href)).href}')`
          : `radial-gradient(circle at 34% 28%, ${spec.appearance.color}, #07101b 76%)`
        return `<button type="button" class="body-choice" data-body="${spec.id}" aria-pressed="false" aria-label="Выбрать ${escapeMarkup(spec.profile.name)}">
          <span class="body-thumbnail ${stars(spec.appearance.kind) ? 'stellar' : ''}" style="--body-color:${spec.appearance.color};--body-image:${image}"></span>
          <span>${escapeMarkup(spec.profile.name)}</span>
        </button>`
      }).join('')
      for (const [index, button] of [...bodySelector.querySelectorAll('button')].entries()) {
        const name = scenario.objects[index].profile.name
        const bodyName = () => scenario.kind === 'custom' ? name : translate(name)
        bindAttribute(button, 'aria-label', () => t('selectBody', { name: bodyName() }))
        bindText(button.lastElementChild!, bodyName)
      }
    },
    selected(spec: ObjectSpec, reveal: boolean) {
      if (selectedId !== spec.id) explorerError = ''
      selectedId = spec.id
      selectedSpec = spec
      satelliteSystem.hidden = activeScenario.id !== 'solar' || !satelliteSystems.some(scenario => scenario.selection === spec.id)
      const entry = entriesById.get(spec.id)
      planetPanel.innerHTML = entry ? `
        <div class="planet-panel-heading">
          <h2 id="planet-panel-title">${entry.name}</h2>
          <button class="planet-action planet-close" type="button" id="planet-close" aria-label="Закрыть справку">${icon('close', 18)}</button>
        </div>${referenceContent(entry)}` : ''
      node('object-reference').hidden = !entry
      updateExploreButton()
      for (const button of bodySelector.querySelectorAll<HTMLButtonElement>('[data-body]')) {
        button.setAttribute('aria-pressed', String(button.dataset.body === spec.id))
      }
      bindMarkup(planetPanel)
      const { profile } = spec
      bindText(objectType, profile.classification)
      bindText(objectName, () => activeScenario.kind === 'custom' ? profile.name : translate(profile.name))
      bindText(inspectLabel, () => activeScenario.kind === 'custom' ? profile.name : translate(profile.name))
      bindText(profileOverview, entry?.profile.overview ?? profile.overview ?? '')
      profileOverview.hidden = !profileOverview.textContent
      objectValues.innerHTML = (entry?.profile.properties ?? []).slice(0, 3).map(([key, value]) =>
        `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')
      if (reveal && compact.matches) showSettings(false)
      if (reveal || !inspector.hidden) showInspector(true)
      bindMarkup(objectValues)
      bindText(mass, () => scientific(spec.mass))
      bindText(radius, () => profile.radiusKm > 0 ? format.format(profile.radiusKm) : '—')
    },
    readings(body: Body) {
      speed.textContent = precise.format(magnitude(body.velocity) * (activeScenario.illustrativeDistances ? 1 : 4.74047))
      acceleration.textContent = precise.format(magnitude(body.acceleration))
      const position = activeScenario.kind === 'satellites'
        ? (value: number) => format.format(Math.round(value * AU_KM) || 0)
        : coordinate
      x.textContent = position(body.position[0])
      y.textContent = position(body.position[1])
      z.textContent = position(body.position[2])
    },
    explorer(state: ExplorerState, panelOpen: boolean, quality: ExplorerQuality, errorMessage = '', fromLibrary = false) {
      const previous = explorerState
      const wasInsidePanel = planetPanel.contains(document.activeElement)
      const wasInsideExplorer = wasInsidePanel || planetToolbar.contains(document.activeElement) || document.activeElement === viewport
      const qualityHadFocus = document.activeElement === planetQuality
      explorerState = state
      explorerError = errorMessage
      bindText(planetViewTitle, () => selectedSpec ? t('exploring', { name: translate(selectedSpec.profile.name) }) : t('planetExplorer'))
      const active = state !== 'overview'
      nav.hidden = active
      skip.href = active ? '#viewport' : '#body-selector'
      bindText(skip, active ? 'Перейти к сцене планеты' : 'Перейти к выбору небесных тел')
      const panelVisible = state === 'exploring' && panelOpen
      root.dataset.planetState = state
      root.dataset.planet = selectedId
      root.dataset.planetPanel = panelVisible ? 'open' : 'closed'
      viewport.setAttribute('aria-labelledby', active ? 'planet-view-title' : 'view-title')
      viewport.tabIndex = state === 'exploring' ? 0 : -1
      if (state === 'exploring') viewport.setAttribute('aria-describedby', 'planet-key-help')
      else viewport.removeAttribute('aria-describedby')
      planetKeyHelp.hidden = state !== 'exploring'
      planetToolbar.hidden = !active
      planetPanel.hidden = !panelVisible
      planetToggle.hidden = state !== 'exploring'
      planetToggle.setAttribute('aria-expanded', String(panelVisible))
      planetBack.setAttribute('aria-disabled', String(state === 'exiting'))
      bindText(planetBackLabel, fromLibrary ? 'К библиотеке' : 'К системе')
      planetQuality.hidden = state !== 'exploring' || quality === 'unavailable' || quality === 'high'
      if (planetQuality.hidden && qualityHadFocus && state === 'exploring') planetToggle.focus({ preventScroll: true })
      planetQuality.setAttribute('aria-disabled', String(quality === 'loading'))
      bindText(planetQuality, quality === 'loading' ? 'Загрузка 4K…' : 'Загрузить поверхность 4K')
      const planet = selectedSpec?.profile.name ?? 'планеты'
      bindText(planetStatus, () => translate(errorMessage) || (state === 'entering' ? t('prepare', { name: translate(planet) }) : state === 'exiting' ? t('returning') : ''))
      planetStatus.hidden = !active || !planetStatus.textContent
      updateExploreButton()
      if (previous === 'overview' && active) {
        if (matchMedia('(max-width: 850px)').matches) viewport.scrollIntoView({ block: 'start' })
        planetBack.focus({ preventScroll: true })
      }
      if (previous === 'entering' && state === 'exploring' && document.activeElement === planetBack) {
        viewport.focus({ preventScroll: true })
      }
      if (wasInsidePanel && !panelVisible && state === 'exploring') planetToggle.focus({ preventScroll: true })
      if (previous !== 'exiting' && state === 'exiting') planetBack.focus({ preventScroll: true })
      if (previous !== 'overview' && !active && !fromLibrary && wasInsideExplorer && !explore.hidden) {
        explore.focus({ preventScroll: true })
        if (matchMedia('(max-width: 850px)').matches) explore.scrollIntoView({ block: 'nearest' })
      }
    },
    sceneError(message: string) {
      error.innerHTML = '<div>' + icon('info', 23) + '<strong>3D-сцена недоступна</strong><p></p></div>'
      bindMarkup(error)
      bindText(error.querySelector('p')!, message)
      error.hidden = false
      focus.disabled = true
      explore.disabled = true
      galaxyMarker.hidden = true
      atlas3D = false
      for (const control of [playback, playbackSpeed, simulationReset]) control.disabled = true
      if (!education.hidden) void showEducation(false)
      nearbyButton.disabled = true
      for (const { button } of atlasMarkers) button.hidden = true
      for (const button of [galaxyPan, galaxyZoomIn, galaxyZoomOut, modelsOpen, galaxyLocate, ...galaxyLaunches]) button.disabled = true
      library.error(message)
      for (const input of layerInputs) input.disabled = true
    },
    dispose() { lifecycle.abort() },
  }
}
