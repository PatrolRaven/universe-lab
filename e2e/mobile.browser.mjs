import { expect, test } from '@playwright/test'
import { canvasPoint } from './camera.mjs'

test('the galaxy opens a model from the mobile catalogue', async ({ page }) => {
  const shortcut = page.locator('#galaxy-models-open')
  for (const [width, height] of [[320, 568], [390, 844], [430, 932], [932, 430]]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    for (const name of ['3D-модели', '3D models']) {
      await expect(shortcut).toHaveAccessibleName(name)
      await expect(shortcut).toBeInViewport({ ratio: 1 })
      expect((await shortcut.boundingBox()).height).toBeGreaterThanOrEqual(44)
      await shortcut.tap({ trial: true })
      for (const control of await page.locator('.galaxy-tools button:visible').all()) {
        await control.tap({ trial: true })
      }
      await page.locator('#locale-choice').tap()
    }
    for (let visit = 0; visit < 2; visit++) {
      await shortcut.tap()
      await page.locator('#galaxy-model-search').fill('солнечная')
      await expect(page.locator('#galaxy-model-results button:visible')).toHaveCount(1)
      await page.locator('#galaxy-model-results button:visible').tap()
      await expect(page.locator('#app')).toHaveAttribute('data-view', 'simulation')
      await expect(page.locator('#view-title')).toHaveText('Солнечная система')
      await expect(page.locator('.object-label[data-object="earth"]')).toBeVisible()
      await page.locator('#galaxy-back').tap()
      await expect(page.locator('#app')).toHaveAttribute('data-view', 'galaxy')
    }
  }
})

test('zoom buttons and a two-finger gesture change the camera without zooming the page', async ({ page, context }) => {
  await page.goto('/')
  await page.locator('#galaxy-select').tap()
  await page.locator('#galaxy-solar [data-galaxy-launch="solar"]').tap()
  await page.locator('#simulation-toggle').tap()
  await page.locator('#viewport').press('h')
  await expect(page.locator('#simulation-step, .view-help-touch')).toHaveCount(0)
  await expect(page.locator('.object-label[data-object="earth"]')).toBeVisible()

  const separation = () => page.locator('#viewport').evaluate(viewport => {
    const scene = viewport.getBoundingClientRect()
    const earth = viewport.querySelector('[data-object="earth"]').getBoundingClientRect()
    return Math.abs(earth.x + earth.width / 2 - scene.x - scene.width / 2)
  })
  const initial = await separation()
  await page.locator('#zoom-in').tap()
  await expect.poll(separation).toBeGreaterThan(initial)
  const closer = await separation()
  await page.locator('#zoom-out').tap()
  await expect.poll(separation).toBeLessThan(closer)

  const cdp = await context.newCDPSession(page)
  const { x, y } = await canvasPoint(page)
  const pageScale = () => page.evaluate(() => visualViewport.scale)
  const pinch = async (points, distances) => {
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
    await send('touchStart', points(15))
    for (const distance of distances) await send('touchMove', points(distance))
    expect(await pageScale()).toBe(1)
    await send('touchEnd', [])
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    expect(await pageScale()).toBe(1)
  }
  const beforePinch = await separation()
  const canvasPinch = distance => [{ x: x - distance, y }, { x: x + distance, y }]
  await pinch(canvasPinch, [20, 25])
  await expect.poll(separation).toBeGreaterThan(beforePinch)
  await pinch(canvasPinch, [30, 60, 100])
  await page.locator('#viewport').press('h')
  await expect.poll(separation).toBeCloseTo(initial, 0)

  const button = await page.locator('#zoom-out').boundingBox()
  await pinch(distance => [
    { x: button.x + button.width / 2, y: button.y + button.height / 2 - (distance - 15) / 2 },
    { x: button.x - distance, y: button.y + button.height / 2 + distance },
  ], [30, 60, 100])
  await page.locator('#simulation-toggle').tap()
  await expect(page.locator('#simulation-toggle')).toHaveAttribute('aria-pressed', 'false')
})

test('mobile scene controls fit in portrait and landscape', async ({ page }) => {
  await page.goto('/')
  await page.locator('#galaxy-select').tap()
  await page.locator('#galaxy-solar [data-galaxy-launch="solar"]').tap()
  for (const [width, height] of [
    [320, 568], [360, 640], [365, 667], [366, 667], [375, 667], [390, 844], [412, 915],
    [430, 932], [431, 932], [490, 900], [491, 900], [540, 960], [580, 960], [600, 960],
    [720, 960], [721, 960], [768, 1024], [820, 1180], [850, 1180], [851, 1180], [1024, 1366],
    [568, 320], [667, 375], [844, 390], [850, 430], [851, 430], [932, 430], [1024, 768], [1180, 820],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('#zoom-in')).toBeVisible()
    const layout = await page.locator('#viewport').evaluate(viewport => {
      const scene = viewport.getBoundingClientRect()
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        clipped: ['zoom-in', 'zoom-out', 'simulation-toggle', 'simulation-speed', 'simulation-reset']
          .filter(id => {
            const bounds = document.getElementById(id).getBoundingClientRect()
            return bounds.width === 0 || bounds.left < scene.left || bounds.right > scene.right
              || bounds.top < scene.top || bounds.bottom > scene.bottom
          }),
      }
    })
    expect(layout, `${width} × ${height}`).toEqual({ overflow: false, clipped: [] })
  }
})

test('touch drag pans the system and preserves the selected body', async ({ page, context }) => {
  await page.goto('/')
  await page.locator('#galaxy-select').tap()
  await page.locator('#galaxy-solar [data-galaxy-launch="solar"]').tap()
  await expect(page.locator('#app')).toHaveAttribute('data-view', 'simulation')
  await page.locator('#simulation-toggle').tap()
  await page.locator('#pan-toggle').tap()
  await expect(page.locator('#pan-toggle')).toHaveAttribute('aria-pressed', 'true')
  const point = await canvasPoint(page)
  // Use trusted Chromium touch input so OrbitControls receives the device's pointer sequence.
  const cdp = await context.newCDPSession(page)
  const earth = page.locator('.object-label[data-object="earth"]')
  await expect(earth).toBeVisible()
  const before = await earth.getAttribute('style')
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + 40, y: point.y + 20 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => earth.getAttribute('style')).not.toBe(before)
  await expect(page.locator('[data-body="earth"]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#viewport').press('h')
  await page.locator('#nav-education').tap()
  await page.locator('[data-lesson="radial"]').tap()
  await expect(page.locator('.edu-figure')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
