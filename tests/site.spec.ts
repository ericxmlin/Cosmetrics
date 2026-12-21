import { test, expect } from '@playwright/test'
import copy from '../src/content/site.json' with { type: 'json' }

test('navigation, product deep links, and footer', async ({ page }) => {
  const failures: string[] = []
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(response.url())
  })
  page.on('pageerror', (e) => failures.push(e.message))
  await page.goto('./')
  await expect(page).toHaveTitle(copy.site.title)
  await expect(page.locator('header .repository')).toHaveAttribute('href', copy.site.githubUrl)
  for (const link of [
    '.primary',
    '.secondary',
    '.scroll-note',
    '.node.why',
    '.node.course',
    'header nav a',
    'footer nav a',
    '.copyright a',
  ]) {
    for (const target of await page.locator(link).all()) {
      const id = await target.getAttribute('href')
      if (!id?.startsWith('#')) continue
      await target.click()
      await expect(page.locator(id)).toBeInViewport()
      expect(new URL(page.url()).hash).toBe(id)
    }
  }
  await expect(page.locator('picture img')).toHaveJSProperty('complete', true)
  expect(failures).toEqual([])
})

test('WhyNote recognizes answers and gives bilingual feedback and review dates', async ({ page }) => {
  await page.goto('./#whynote')
  const options = page.locator('.why-answers button')
  const feedback = page.locator('.why-feedback [role=status]')
  const { feedback: languages, tomorrow, threeDays } = copy.whyNoteDemo
  await options.first().press('Enter')
  await expect(feedback).toHaveText(languages.english.missing)
  await expect(page.locator('.why-plan')).toContainText(tomorrow)
  await page.locator('.why-lang button').last().click()
  await expect(feedback).toHaveText(languages.chinese.missing)
  await options.nth(1).click()
  await expect(feedback).toHaveText(languages.chinese.partial)
  await options.last().click()
  await expect(feedback).toHaveText(languages.chinese.correct)
  await expect(page.locator('.why-plan')).toContainText(threeDays)
})

test('CourseCanary calculates target and boundary cases', async ({ page }) => {
  await page.goto('./#coursecanary')
  const range = page.getByRole('slider')
  const result = page.locator('.course-controls output strong')
  await expect(result).toHaveText('94%')
  await range.press('ArrowRight')
  await expect(result).toHaveText('98%')
  await range.press('End')
  await expect(result).toHaveText('142%')
  await expect(page.locator('.course-tip')).toContainText('89.5%')
  await range.press('Home')
  await expect(result).toHaveText('0%')
  await expect(page.locator('.course-tip')).toHaveText(copy.courseDemo.achieved)
})

test('mobile menu and responsive product labels', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 768, 820, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const selector of ['.node.course span', '.node.why span', '.intro h1', '.repository']) {
      const bounds = await page.locator(selector).first().boundingBox()
      expect(bounds!.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  const toggle = page.locator('.menu-toggle')
  await toggle.click()
  await expect(page.locator('#nav')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await toggle.click()
  await page.locator('#nav a[href="#vision"]').click()
  await expect(page.locator('#nav')).toBeHidden()
  await expect(page.locator('#vision')).toBeInViewport()
})

test('editor keeps drafts local, previews them, validates links and exports JSON', async ({ page }) => {
  await page.goto('admin/')
  const heading = page.locator('#hero-heading')
  const preview = page.frameLocator('iframe').locator('h1')
  const draft = 'New heading'
  await heading.fill(draft)
  await expect(preview).toContainText(draft)
  await page.reload()
  await expect(heading).toHaveValue(draft)
  await expect(preview).toContainText(draft)
  await page.locator('select').selectOption('site')
  const contact = page.locator('#site-contactUrl')
  await contact.fill('invalid')
  await expect(page.getByRole('button', { name: '准备发布' })).toBeDisabled()
  await contact.fill('')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '下载文案' }).click(),
  ])
  const { readFile } = await import('node:fs/promises')
  const json = JSON.parse(await readFile(await download.path(), 'utf8'))
  expect(json.hero.heading).toBe(draft)
  await page.goto('./')
  await expect(page.locator('h1')).toContainText(copy.hero.heading)
})

test('motion can be paused and restarted', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  await page.getByLabel(copy.hero.pause).click()
  await expect(page.locator('.field')).toHaveCSS('animation-play-state', 'paused')
  await page.getByLabel(copy.hero.play).click()
  await expect(page.locator('.field')).toHaveCSS('animation-play-state', 'running')
})
