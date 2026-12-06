
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

type SavedArticle = {
  id: string
  title: string
  excerpt: string
  cover_image_url: string
  published_at: string | null
}

function SavedArticles() {
  const [articles, setArticles] = useState<SavedArticle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSavedArticles() {
      const savedIds: string[] = JSON.parse(
        localStorage.getItem('jejak-nongkrong-bookmarks') || '[]'
      )

      if (savedIds.length === 0) {
        setArticles([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('articles')
        .select('id, title, excerpt, cover_image_url, published_at')
        .eq('status', 'published')
        .in('id', savedIds)
        .not('published_at', 'is', null)
        .lte('published_at', new Date().toISOString())

      if (!error && data) {
        const sortedArticles = savedIds
          .map((id) => data.find((article) => article.id === id))
          .filter((article): article is SavedArticle => Boolean(article))

        setArticles(sortedArticles)
      }

      setLoading(false)
    }

    fetchSavedArticles()
  }, [])

  function removeBookmark(id: string) {
    const savedIds: string[] = JSON.parse(
      localStorage.getItem('jejak-nongkrong-bookmarks') || '[]'
    )

    const updatedIds = savedIds.filter((savedId) => savedId !== id)

    localStorage.setItem(
      'jejak-nongkrong-bookmarks',
      JSON.stringify(updatedIds)
    )

    setArticles((current) =>
      current.filter((article) => article.id !== id)
    )
  }

  return (
    <>
      <Navbar />

      <main className="saved-articles-page">
        <div className="saved-articles-heading">
          <p className="eyebrow">KOLEKSI PRIBADI</p>
          <h1>Artikel Tersimpan</h1>
          <p>
            Kumpulan cerita pilihan yang ingin kamu baca kembali.
          </p>
        </div>

        {loading ? (
          <p className="empty-search">Memuat artikel tersimpan...</p>
        ) : articles.length > 0 ? (
          <div className="saved-articles-grid">
            {articles.map((article) => (
              <div className="saved-article-card" key={article.id}>
                <Link to={`/artikel/${article.id}`}>
                  {article.cover_image_url && (
                    <img
                      src={article.cover_image_url}
                      alt={article.title}
                      loading="lazy"
                    />
                  )}

                  <div className="saved-article-info">
                    <h2>{article.title}</h2>
                    <p>{article.excerpt}</p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => removeBookmark(article.id)}
                >
                  Hapus dari Simpanan
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="saved-articles-empty">
            <h2>Belum Ada Artikel Tersimpan</h2>
            <p>
              Simpan artikel yang menarik agar mudah kamu temukan kembali.
            </p>
            <Link to="/">Jelajahi Artikel</Link>
          </div>
        )}
      </main>

      <Footer />
    </>
  )
}

export default SavedArticles
