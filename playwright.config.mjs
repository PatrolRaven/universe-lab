import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4176'
const softwareWebGL = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.browser.mjs',
  forbidOnly: !!process.env.CI,
  workers: 1,
  timeout: 60_000,
  use: { baseURL, reducedMotion: 'reduce', actionTimeout: 10_000, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', testMatch: '**/desktop.browser.mjs', use: {
      viewport: { width: 1280, height: 800 }, launchOptions: softwareWebGL,
    } },
    { name: 'mobile-touch', testMatch: '**/mobile.browser.mjs', use: {
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, launchOptions: softwareWebGL,
    } },
    { name: 'without-webgl', testMatch: '**/fallback.browser.mjs', use: {
      launchOptions: { args: ['--disable-webgl'] },
    } },
  ],
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 4176 --strictPort', url: baseURL },
})
