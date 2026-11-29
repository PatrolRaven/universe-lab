import './education.css'
import { lessons, lessonUI } from './education-copy'
import { explorationPreset, lessonScenario, projectedMoons, radialVelocity, type LessonId } from './education-physics'
import { createProgress } from './progress'
import { getLocale, numberFormat } from './i18n'
import { AU_KM } from './orbital-system'
import type { Scenario } from './data'

const lessonIds: LessonId[] = ['period', 'barycenter', 'galileo', 'radial']
const config = {
  period: { settings: [1, 2, 4], correct: 1 },
  barycenter: { settings: [1, 10, 100, 300], correct: 0 },
  galileo: { settings: [0, 1, 2, 3, 4], correct: 2 },
  radial: { settings: Array.from({ length: 65 }, (_, i) => i), correct: 1 },
}
const sources = {
  galileo: ['NASA', 'https://www.nasa.gov/general/415-years-ago-astronomer-galileo-discovers-jupiters-moons/'],
  radial: ['NASA Exoplanet Archive', 'https://exoplanetarchive.ipac.caltech.edu/overview/51%20Pegasi'],
}
type Feedback = '' | 'pick' | 'correct' | 'retry'
function initial(id: LessonId) {
  return { setting: config[id].settings[0], answer: -1, feedback: '' as Feedback, tableOpen: false }
}
let current: LessonId = 'period'
const sessions = new Map(lessonIds.map(id => [id, initial(id)]))
const progress = createProgress()

export function mountEducation(host: HTMLElement, onExplore?: (scenario: Scenario) => void) {
  const locale = getLocale()
  const t = lessonUI[locale]
  const lesson = lessons[locale][current]
  const state = sessions.get(current)!
  const fmt = numberFormat({ maximumFractionDigits: 2 })
  const scenario = lessonScenario(current, state.setting)
  if (current === 'period' || current === 'barycenter') {
    scenario.name = lesson.title
    scenario.objects[1].profile.name = t.planet
  }
  const samples = current === 'radial' ? radialVelocity(scenario) : []
  let measurement: string
  let figure = ''
  if (current === 'radial') {
    const range = Math.max(...samples.map(s => Math.abs(s.speed)))
    const y = (speed: number) => 76 - speed / range * 65
    const x = (i: number) => 50 + i / (samples.length - 1) * 344
    const points = samples.map((s, i) => x(i) + ',' + y(s.speed)).join(' ')
    const sample = samples[state.setting]
    measurement = fmt.format(sample.speed)
    figure = `<figure class="edu-figure"><figcaption>${t.chart}</figcaption><div class="edu-axis">${lesson.result}</div>
      <svg viewBox="0 0 400 152" role="img" aria-label="${lesson.result}">
        <g fill="currentColor" font-size="11" text-anchor="end">
          <text x="42" y="15">${fmt.format(range)}</text>
          <text x="42" y="80">0</text>
          <text x="42" y="145">${fmt.format(-range)}</text>
        </g>
        <path d="M50 11v130M50 76h344" stroke="currentColor" stroke-opacity=".4"/>
        <polyline points="${points}" fill="none" stroke="#71d2ed" stroke-width="2"/>
        <circle cx="${x(state.setting)}" cy="${y(sample.speed)}" r="4" fill="white"/>
      </svg><div class="edu-axis"><span>0</span><span>${lesson.control}</span><span>${fmt.format(samples.at(-1)!.days)}</span></div>
      </figure><details class="edu-data" ${state.tableOpen ? 'open' : ''}><summary>${t.table}</summary><table><thead><tr><th>${lesson.control}</th><th>${lesson.result}</th></tr></thead>
      <tbody>${samples.map(s => `<tr><td>${fmt.format(s.days)}</td><td>${fmt.format(s.speed)}</td></tr>`).join('')}</tbody></table></details>`
  } else if (current === 'galileo') {
    measurement = projectedMoons(scenario, state.setting).map((moon, i) =>
      `<span>${t.moons[i]} <strong>${fmt.format(Math.round(moon.offsetKm))}</strong></span>`).join('')
  } else {
    const result = current === 'period' ? scenario.objects[1].period : Math.hypot(...scenario.objects[0].position) * AU_KM
    measurement = fmt.format(result)
  }
  const source = current === 'galileo' || current === 'radial' ? sources[current] : undefined
  host.innerHTML = `<h2 id="education-title" tabindex="-1">${t.title}</h2>
    <nav class="edu-nav" aria-label="${t.choose}">${lessonIds.map(id => `<button type="button" class="planet-action" data-lesson="${id}" aria-pressed="${current === id}">
      ${lessons[locale][id].title}${progress.completed.has(id) ? ` <small>✓ ${t.done}</small>` : ''}</button>`).join('')}</nav>
    <section class="edu-lesson" aria-labelledby="edu-lesson-title">
      <h3 id="edu-lesson-title" tabindex="-1">${lesson.title}</h3><p>${lesson.intro}</p>
      <div class="edu-observation"><label class="model-field" for="edu-setting">${lesson.control}
        <select id="edu-setting">${config[current].settings.map(value => `<option value="${value}" ${value === state.setting ? 'selected' : ''}>${fmt.format(samples.length ? samples[value].days : value)}</option>`).join('')}</select></label>
        <div><div>${lesson.result}</div><output for="edu-setting">${measurement}</output></div>
      </div>${figure}
      ${onExplore ? `<button type="button" class="planet-action" id="edu-explore">${t.explore}</button>` : ''}
      <form><fieldset><legend>${lesson.question}</legend>
        ${lesson.answers.map((answer, i) => `<label><input type="radio" name="edu-answer" value="${i}" ${i === state.answer ? 'checked' : ''}>${answer}</label>`).join('')}
      </fieldset><div class="tool-actions"><button type="submit" class="planet-action">${t.check}</button><button type="button" class="planet-action" id="edu-replay">${t.replay}</button></div></form>
      <p class="edu-feedback" role="status" aria-live="polite"></p>
      <p id="edu-memory" class="tool-hint" ${progress.persistent ? 'hidden' : ''}>${t.memory}</p>
      ${source ? `<p><a href="${source[1]}" target="_blank" rel="noopener noreferrer">${t.source} · ${source[0]}</a></p>` : ''}
    </section>`
  const feedback = host.querySelector<HTMLElement>('.edu-feedback')!
  const updateFeedback = () => {
    feedback.textContent = state.feedback === 'correct' ? t.correct + ' ' + lesson.explanation
      : state.feedback === 'retry' ? t.retry + ' ' + lesson.hint
      : state.feedback === 'pick' ? t.pick : ''
  }
  updateFeedback()
  function redraw(focus: string) {
    mountEducation(host, onExplore)
    host.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true })
  }
  host.querySelectorAll<HTMLButtonElement>('[data-lesson]').forEach(button => {
    button.onclick = () => { current = button.dataset.lesson as LessonId; redraw('#edu-lesson-title') }
  })
  host.querySelector<HTMLSelectElement>('#edu-setting')!.onchange = event => {
    state.setting = Number((event.currentTarget as HTMLSelectElement).value)
    redraw('#edu-setting')
  }
  host.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(input => {
    input.onchange = () => { state.answer = Number(input.value); state.feedback = ''; updateFeedback() }
  })
  host.querySelector<HTMLFormElement>('form')!.onsubmit = event => {
    event.preventDefault()
    state.feedback = state.answer < 0 ? 'pick' : state.answer === config[current].correct ? 'correct' : 'retry'
    if (state.feedback === 'correct') {
      progress.complete(current)
      const button = host.querySelector<HTMLButtonElement>('[data-lesson="' + current + '"]')!
      if (!button.querySelector('small')) {
        const badge = document.createElement('small')
        badge.textContent = '✓ ' + t.done
        button.append(' ', badge)
      }
      host.querySelector<HTMLElement>('#edu-memory')!.hidden = progress.persistent
    }
    updateFeedback()
  }
  host.querySelector<HTMLButtonElement>('#edu-replay')!.onclick = () => { sessions.set(current, initial(current)); redraw('#edu-setting') }
  const explore = host.querySelector<HTMLButtonElement>('#edu-explore')
  if (explore && onExplore) explore.onclick = () => onExplore(explorationPreset(scenario, current, state.setting))
  const table = host.querySelector<HTMLDetailsElement>('details')
  if (table) table.ontoggle = () => { state.tableOpen = table.open }
}
