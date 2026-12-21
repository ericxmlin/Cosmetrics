import { defineConfig } from '@playwright/test'

const origin = 'http://127.0.0.1:4177'
const baseURL = new URL((process.env.BASE_PATH || '').replace(/\/?$/, '/'), origin).href

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: {
    baseURL,
    reducedMotion: 'reduce',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4177 --strictPort --bypass-lock',
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
    url: baseURL,
  },
})
