import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'

const url = process.argv[2] ?? 'http://127.0.0.1:5173/'
const hardware = process.argv.includes('--hardware')
const browser = await chromium.launch(hardware
  ? { channel: 'msedge', args: ['--use-angle=d3d11'] }
  : { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
try {
  for (const mobile of [false, true]) {
    for (let run = 1; run <= 3; run++) {
      const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1365, height: 850 },
        isMobile: mobile,
        hasTouch: mobile,
        deviceScaleFactor: mobile ? 2 : 1,
      })
      try {
        if (hardware) {
          const cdp = await browser.newBrowserCDPSession()
          const { processInfo } = await cdp.send('SystemInfo.getProcessInfo')
          await cdp.detach()
          const pid = processInfo.find(process => process.type === 'GPU')?.id
          await page.exposeFunction('sampleGpuMemory', () => {
            if (!pid) return null
            const command = `(Get-Counter '\\GPU Process Memory(*)\\Dedicated Usage').CounterSamples | Where-Object InstanceName -like 'pid_${pid}_*' | Measure-Object -Property CookedValue -Sum | Select-Object Count,Sum | ConvertTo-Json -Compress`
            try {
              const { Count, Sum } = JSON.parse(execFileSync('powershell.exe', ['-NoProfile', '-Command', command], { encoding: 'utf8', timeout: 10000 }))
              return Count ? Sum : null
            } catch { return null }
          })
        }
        await page.routeWebSocket(socket => socket.host === new URL(url).host, () => {})
        await page.goto(url)
        await page.locator('canvas.space-canvas').waitFor()
        const result = await page.evaluate(async () => {
          const sceneModule = performance.getEntriesByType('resource').find(entry =>
            new URL(entry.name).pathname.endsWith('/src/scene.ts'))
          if (!sceneModule) throw Error('Run against the Vite development server.')
          const gl = document.querySelector('canvas.space-canvas').getContext('webgl2')
          const debug = gl.getExtension('WEBGL_debug_renderer_info')
          const renderer = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
          const { SpaceScene } = await import(sceneModule.name)
          const load = SpaceScene.prototype.load
          const durations = []
          let scene
          SpaceScene.prototype.load = function (...args) {
            const start = performance.now()
            const result = load.apply(this, args)
            durations.push(performance.now() - start)
            scene = this
            return result
          }

          const frame = () => new Promise(requestAnimationFrame)
          async function frameTimes() {
            const intervals = []
            let previous = await frame()
            for (let i = 0; i < 45; i++) {
              const now = await frame()
              intervals.push(now - previous)
              previous = now
            }
            intervals.sort((a, b) => a - b)
            return { median: intervals[22], p95: intervals[42] }
          }
          function resources() {
            const { geometries, textures } = scene.renderer.info.memory
            return { geometries, textures, objects: scene.contents.children.length }
          }
          const switchTo = id => document.querySelector('[data-scenario="' + id + '"]').click()
          const galaxy = await frameTimes()
          const solarStart = performance.now()
          document.querySelector('[data-galaxy-launch="solar"]').click()
          const solarFirstFrame = (await frame()) - solarStart
          const solar = await frameTimes()
          const saturnStart = performance.now()
          switchTo('saturn-system')
          const saturnFirstFrame = (await frame()) - saturnStart
          const saturn = await frameTimes()
          const before = resources()
          const gpuBefore = await window.sampleGpuMemory?.()
          for (let i = 0; i < 20; i++) {
            switchTo(i % 2 ? 'saturn-system' : 'solar')
            await frame()
          }
          await frame()
          const gpuAfter = await window.sampleGpuMemory?.()
          const ordered = durations.slice(2).sort((a, b) => a - b)
          return {
            renderer, galaxy, solar, saturn, before, after: resources(),
            solarFirstFrame, saturnFirstFrame, gpuBefore, gpuAfter,
            firstLoads: durations.slice(0, 2), warmLoadMedian: (ordered[9] + ordered[10]) / 2,
          }
        })
        console.log(JSON.stringify({ chromium: browser.version(), mobile, run, ...result }))
      } finally {
        await page.close()
      }
    }
  }
} finally {
  await browser.close()
}
