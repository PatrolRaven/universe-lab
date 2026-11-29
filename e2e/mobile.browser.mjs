import { expect, test } from '@playwright/test'
import { canvasPoint } from './camera.mjs'

test('touch drag pans the system and preserves the selected body', async ({ page, context }) => {
  await page.goto('/')
  await page.locator('#galaxy-select').tap()
  await page.locator('[data-galaxy-launch="solar"]').tap()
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
  await page.locator('#overview').tap()
  await page.locator('#nav-education').tap()
  await page.locator('[data-lesson="radial"]').tap()
  await expect(page.locator('.edu-figure')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
