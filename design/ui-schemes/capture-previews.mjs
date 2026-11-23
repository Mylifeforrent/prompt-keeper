import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const output = join(here, 'previews')
mkdirSync(output, { recursive: true })

const pages = [
  ['scheme-01-linear.html', '01-linear.png'],
  ['scheme-02-raycast.html', '02-raycast.png'],
  ['scheme-03-notion.html', '03-notion.png'],
  ['scheme-04-supabase.html', '04-supabase.png'],
  ['scheme-05-cursor.html', '05-cursor.png'],
]

const browser = await chromium.launch({ channel: 'chrome' })

for (const [source, target] of pages) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  })
  const url = pathToFileURL(join(here, source)).href + '?capture=1'
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(150)
  await page.locator('.frame').screenshot({
    path: join(output, target),
    omitBackground: true,
  })
  await page.close()
  console.log(`captured ${target}`)
}

const gallery = await browser.newPage({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 1,
})
await gallery.goto(pathToFileURL(join(here, 'index.html')).href)
await gallery.evaluate(() => document.fonts.ready)
await gallery.waitForTimeout(300)
await gallery.screenshot({ path: join(output, '00-gallery.png'), fullPage: true })
await gallery.close()
console.log('captured 00-gallery.png')

await browser.close()
