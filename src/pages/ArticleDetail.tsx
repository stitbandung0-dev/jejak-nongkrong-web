
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const whatsappChannelUrl =
  'https://chat.whatsapp.com/Cc5zl83J1lH99n8h96HZXh'

type ContentSection = {
  heading: string
  paragraph: string
}

type ArticleSource = {
  title: string
  url: string
}

type Article = {
  id: string
  title: string
  seo_title: string
  seo_description: string
  excerpt: string
  body: string
  cover_image_url: string
  cover_caption: string
  category_id: string | null
  author_id: string | null
  sources: ArticleSource[]
  published_at: string | null
  instagram_url: string
  facebook_url: string
  youtube_url: string
  tiktok_url: string
}

function ArticleDetail() {
  const { id } = useParams()

  const [article, setArticle] = useState<Article | null>(null)
  const [categoryName, setCategoryName] = useState('Artikel')
  const [authorName, setAuthorName] = useState('Redaksi Jejak Nongkrong')
  const [contentSections, setContentSections] = useState<ContentSection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchArticle() {
      if (!id) {
        setError('Artikel tidak ditemukan.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const { data, error: articleError } = await supabase
        .from('articles')
        .select('*')
        .eq('id', id)
        .eq('status', 'published')
        .not('published_at', 'is', null)
        .lte('published_at', new Date().toISOString())
        .maybeSingle()

      if (articleError) {
        setError('Gagal mengambil artikel. Silakan coba lagi.')
        setLoading(false)
        return
      }

      if (!data) {
        setError('Artikel tidak ditemukan atau belum dipublikasikan.')
        setLoading(false)
        return
      }

      const currentArticle = data as Article

      setArticle(currentArticle)

      // Mengambil nama kategori
      if (currentArticle.category_id) {
        const { data: category } = await supabase
          .from('categories')
          .select('name')
          .eq('id', currentArticle.category_id)
          .maybeSingle()

        if (category) {
          setCategoryName(category.name)
        }
      }

      // Mengambil nama penulis
      if (currentArticle.author_id) {
        const { data: author } = await supabase
          .from('authors')
          .select('name')
          .eq('id', currentArticle.author_id)
          .maybeSingle()

        if (author) {
          setAuthorName(author.name)
        }
      }

      // Membaca isi artikel
      try {
        const parsedBody = JSON.parse(currentArticle.body)

        if (Array.isArray(parsedBody)) {
          setContentSections(parsedBody)
        } else {
          setContentSections([
            { heading: '', paragraph: currentArticle.body },
          ])
        }
      } catch {
        setContentSections([
          { heading: '', paragraph: currentArticle.body },
        ])
      }

      setLoading(false)
    }

    fetchArticle()
  }, [id])
    // SEO DINAMIS PER ARTIKEL
  useEffect(() => {
    if (!article) return
    const previousTitle = document.title

const metaSelectors = [
  'meta[name="description"]',
  'meta[property="og:type"]',
  'meta[property="og:site_name"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:url"]',
  'meta[property="og:image"]',
  'meta[name="twitter:card"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
  'meta[name="twitter:image"]',
]

const previousMeta = metaSelectors.map((selector) => {
  const element = document.head.querySelector(
    selector
  ) as HTMLMetaElement | null

  return {
    selector,
    element,
    content: element?.content,
  }
})

const previousCanonical = document.head.querySelector(
  'link[rel="canonical"]'
) as HTMLLinkElement | null

const previousCanonicalHref = previousCanonical?.href

    const seoTitle =
      article.seo_title?.trim() ||
      `${article.title} | Jejak Nongkrong`

    const seoDescription =
      article.seo_description?.trim() ||
      article.excerpt?.trim() ||
      'Baca cerita menarik dan temukan hal baru bersama Jejak Nongkrong.'

    const canonicalUrl = window.location.origin + window.location.pathname

    document.title = seoTitle

    function setMeta(
      attribute: 'name' | 'property',
      key: string,
      content: string
    ) {
      let element = document.head.querySelector(
        `meta[${attribute}="${key}"]`
      ) as HTMLMetaElement | null

      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, key)
        document.head.appendChild(element)
      }

      element.content = content
    }

    setMeta('name', 'description', seoDescription)

    // Open Graph
    setMeta('property', 'og:type', 'article')
    setMeta('property', 'og:site_name', 'Jejak Nongkrong')
    setMeta('property', 'og:title', seoTitle)
    setMeta('property', 'og:description', seoDescription)
    setMeta('property', 'og:url', canonicalUrl)

    // Twitter Card
    setMeta(
      'name',
      'twitter:card',
      article.cover_image_url ? 'summary_large_image' : 'summary'
    )
    setMeta('name', 'twitter:title', seoTitle)
    setMeta('name', 'twitter:description', seoDescription)

    if (article.cover_image_url) {
      setMeta('property', 'og:image', article.cover_image_url)
      setMeta('name', 'twitter:image', article.cover_image_url)
    }

    // Canonical URL
    let canonical = document.head.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null

    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }

    canonical.href = canonicalUrl
    return () => {
  document.title = previousTitle

  previousMeta.forEach(({ selector, element, content }) => {
    const current = document.head.querySelector(selector)

    if (element && content !== undefined) {
      element.content = content
    } else {
      current?.remove()
    }
  })

  if (previousCanonical && previousCanonicalHref) {
    previousCanonical.href = previousCanonicalHref
  } else {
    previousCanonical?.remove()
  }
}
  }, [article])
  

  async function handleShare() {
    if (!article) return

    const shareUrl = window.location.href

    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          text: 'Baca artikel menarik dari Jejak Nongkrong!',
          url: shareUrl,
        })
      } else {
        await navigator.clipboard.writeText(shareUrl)
        alert('Link artikel berhasil disalin!')
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        alert('Gagal membagikan artikel.')
      }
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="article-detail">
          <p className="empty-search">Memuat artikel...</p>
        </main>
        <Footer />
      </>
    )
  }

  if (error || !article) {
    return (
      <>
        <Navbar />
        <main className="article-detail">
          <Link to="/" className="back-link">
            ← Kembali ke Beranda
          </Link>
          <p className="empty-search">
            {error || 'Artikel tidak ditemukan.'}
          </p>
        </main>
        <Footer />
      </>
    )
  }

  const socialLinks = [
    { name: 'Instagram', url: article.instagram_url },
    { name: 'Facebook', url: article.facebook_url },
    { name: 'YouTube', url: article.youtube_url },
    { name: 'TikTok', url: article.tiktok_url },
  ]

  return (
    <>
      <Navbar />

      <main className="article-detail">
        <Link to="/" className="back-link">
          ← Kembali ke Beranda
        </Link>

        <p className="article-category">
          {categoryName}
        </p>

        <h1>{article.title}</h1>

        <div className="article-meta">
          <span>Oleh {authorName}</span>

          {article.published_at && (
            <span>
              {new Date(article.published_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          )}
        </div>

        <p className="detail-description">
          {article.excerpt}
        </p>

        {article.cover_image_url && (
          <figure>
            <img
              className="detail-image"
              src={article.cover_image_url}
              alt={article.title}
            />

            {article.cover_caption && (
              <figcaption>{article.cover_caption}</figcaption>
            )}
          </figure>
        )}

        <div className="article-content">
          {contentSections.map((section, index) => (
            <section key={index}>
              {section.heading && <h2>{section.heading}</h2>}
              <p>{section.paragraph}</p>
            </section>
          ))}
        </div>

        {article.sources?.length > 0 && (
          <div className="article-sources">
            <h2>Sumber Referensi</h2>

            <ul>
              {article.sources.map((source, index) => (
                <li key={index}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {source.title} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* MEDIA SOSIAL PER ARTIKEL */}
        <section className="article-community">
          <h2>Ikuti Jejak Nongkrong</h2>

          <p>
            Temukan konten artikel ini di media sosial kami.
          </p>

          <div className="article-social-links">
            {socialLinks.map((social) =>
              social.url?.trim() ? (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {social.name} ↗
                </a>
              ) : null
            )}
          </div>

          <a
            href={whatsappChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-channel-button"
          >
            Gabung Saluran WhatsApp ↗
          </a>
        </section>

        {/* BAGIKAN ARTIKEL */}
        <section className="article-share">
          <h2>Bagikan Artikel Ini</h2>

          <p>
            Bagikan cerita menarik ini kepada teman-temanmu.
          </p>

          <button
            type="button"
            onClick={handleShare}
            className="article-share-button"
          >
            Bagikan Artikel ↗
          </button>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default ArticleDetail
