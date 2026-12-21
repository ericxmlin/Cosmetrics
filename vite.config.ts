import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import copy from './src/content/site.json' with { type: 'json' }
import { isSiteCopy } from './src/content/validation.ts'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'cosmetrics-meta',
      buildStart() {
        if (!isSiteCopy(copy)) this.error('Check the text and links in src/content/site.json')
      },
      transformIndexHtml(html) {
        return html
          .replaceAll('__SITE_TITLE__', () => escapeHtml(copy.site.title))
          .replaceAll('__SITE_DESCRIPTION__', () => escapeHtml(copy.site.description))
      },
      generateBundle() {
        if (!process.env.BASE_PATH || process.env.BASE_PATH === '/') {
          this.emitFile({ type: 'asset', fileName: 'CNAME', source: readFileSync('CNAME') })
        }
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js/ },
            { name: 'three-webgl', test: /three\.module\.js/ },
          ],
        },
      },
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
      },
    },
  },
})
