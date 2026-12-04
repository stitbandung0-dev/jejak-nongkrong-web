
import { createClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'

const env = loadEnv('production', process.cwd(), 'VITE_')

const supabaseUrl =
  process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL

const supabaseKey =
  process.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Konfigurasi Supabase tidak ditemukan.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

const siteUrl = 'https://jejak-nongkrong-web.pages.dev'

const staticPages = [
  '/',
  '/tentang-kami',
  '/kontak',
  '/kebijakan-privasi',
  '/syarat-ketentuan',
  '/disclaimer',
]

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function createUrlEntry(path, lastmod) {
  return `
  <url>
    <loc>${escapeXml(`${siteUrl}${path}`)}</loc>
    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
  </url>`
}

async function generateSitemap() {
  const { data: articles, error } = await supabase
    .from('articles')
    .select('id, published_at, updated_at')
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', new Date().toISOString())

  if (error) {
    throw new Error(`Gagal mengambil artikel: ${error.message}`)
  }

  const pageEntries = staticPages.map((path) =>
    createUrlEntry(path)
  )

  const articleEntries = (articles || []).map((article) => {
    const date = article.updated_at || article.published_at
    const lastmod = date
      ? new Date(date).toISOString().split('T')[0]
      : null

    return createUrlEntry(
      `/artikel/${encodeURIComponent(article.id)}`,
      lastmod
    )
  })

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pageEntries, ...articleEntries].join('\n')}
</urlset>`

  await mkdir('public', { recursive: true })
  await writeFile('public/sitemap.xml', sitemap, 'utf8')

  console.log(
    `Sitemap berhasil dibuat: ${staticPages.length} halaman dan ${articleEntries.length} artikel.`
  )
}

generateSitemap().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
