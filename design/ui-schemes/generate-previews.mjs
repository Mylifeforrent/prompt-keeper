import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const template = readFileSync(join(here, 'preview.template.html'), 'utf8')

const schemes = [
  {
    index: '01',
    file: 'scheme-01-linear.html',
    class: 'linear',
    css: 'linear.css',
    brand: 'Linear',
    title: 'Precision Dark',
    tagline: 'Midnight surfaces, dense rows, and one acid-lime action signal.',
    keywords: 'Dark · Dense · Monochrome',
  },
  {
    index: '02',
    file: 'scheme-02-raycast.html',
    class: 'raycast',
    css: 'raycast.css',
    brand: 'Raycast',
    title: 'Command Dark',
    tagline: 'Near-black desktop chrome, keycaps, and saturated category accents.',
    keywords: 'Dark · Product-native · Playful',
  },
  {
    index: '03',
    file: 'scheme-03-notion.html',
    class: 'notion',
    css: 'notion.css',
    brand: 'Notion',
    title: 'Warm Library',
    tagline: 'Warm paper, flat white cards, and a quiet blue primary action.',
    keywords: 'Light · Warm · Editorial',
  },
  {
    index: '04',
    file: 'scheme-04-supabase.html',
    class: 'supabase',
    css: 'supabase.css',
    brand: 'Supabase',
    title: 'Developer Green',
    tagline: 'White technical surfaces, emerald signal, and monospace metadata.',
    keywords: 'Light · Technical · Sharp',
  },
  {
    index: '05',
    file: 'scheme-05-cursor.html',
    class: 'cursor',
    css: 'cursor.css',
    brand: 'Cursor',
    title: 'Editor Paper',
    tagline: 'Cream editorial canvas, orange CTA, and an IDE-like prompt editor.',
    keywords: 'Light · Warm · Editor-first',
  },
]

for (const scheme of schemes) {
  const page = template
    .replaceAll('{{PAGE_TITLE}}', `${scheme.index} · ${scheme.brand} — ${scheme.title} · Prompt Keeper UI study`)
    .replaceAll('{{INDEX}}', scheme.index)
    .replaceAll('{{CLASS}}', scheme.class)
    .replaceAll('{{CSS}}', scheme.css)
    .replaceAll('{{BRAND}}', scheme.brand)
    .replaceAll('{{TITLE}}', scheme.title)
    .replaceAll('{{TAGLINE}}', scheme.tagline)
    .replaceAll('{{KEYWORDS}}', scheme.keywords)

  writeFileSync(join(here, scheme.file), page)
  console.log(`wrote ${scheme.file}`)
}
