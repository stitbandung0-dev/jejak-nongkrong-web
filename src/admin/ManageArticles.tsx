
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type Article = {
  id: string
  title: string
  category_id: string | null
  status: string
  created_at: string
}

type Category = {
  id: string
  name: string
}

function ManageArticles() {
  const [articles, setArticles] = useState<Article[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchArticles() {
    setLoading(true)
    setError('')

    const [articleResult, categoryResult] = await Promise.all([
      supabase
        .from('articles')
        .select('id, title, category_id, status, created_at')
        .order('created_at', { ascending: false }),

      supabase
        .from('categories')
        .select('id, name')
        .order('sort_order', { ascending: true }),
    ])

    if (articleResult.error || categoryResult.error) {
      setError(
        articleResult.error?.message ||
        categoryResult.error?.message ||
        'Gagal mengambil data.'
      )
    } else {
      setArticles(articleResult.data || [])
      setCategories(categoryResult.data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchArticles()
  }, [])

  function getCategoryName(categoryId: string | null) {
    return categories.find(
      (category) => category.id === categoryId
    )?.name || 'Tanpa kategori'
  }

  async function handleDelete(article: Article) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus artikel "${article.title}"?`
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', article.id)

    if (error) {
      alert('Gagal menghapus artikel: ' + error.message)
      return
    }

    alert('Artikel berhasil dihapus.')
    fetchArticles()
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          JEJAK <span>NONGKRONG.</span>
        </Link>

        <p className="admin-label">MENU UTAMA</p>

        <nav>
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/artikel" className="active">
            Kelola Artikel
          </Link>
          <Link to="/admin/tambah-artikel">
            Tambah Artikel
          </Link>
          <Link to="/">Lihat Website ↗</Link>
        </nav>

        <div className="admin-sidebar-bottom">
          <p>JEJAK NONGKRONG</p>
          <small>Panel Administrasi</small>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="eyebrow">PANEL ADMINISTRASI</p>
            <h1>Kelola Artikel</h1>
          </div>

          <Link to="/admin">← Kembali</Link>
        </header>

        <section className="admin-articles">
          <div className="admin-section-heading">
            <div>
              <h2>Semua Artikel</h2>
              <p>Kelola artikel Draft maupun Published.</p>
            </div>

            <Link to="/admin/tambah-artikel">
              + Tambah Artikel
            </Link>
          </div>

          {error && <p className="login-error">{error}</p>}

          <div className="admin-table">
            <div className="admin-table-header">
              <span>Judul Artikel</span>
              <span>Kategori</span>
              <span>Status</span>
              <span>Aksi</span>
            </div>

            {loading ? (
              <p>Memuat artikel...</p>
            ) : articles.length === 0 ? (
              <p>Belum ada artikel di database.</p>
            ) : (
              articles.map((article) => (
                <div className="admin-table-row" key={article.id}>
                  <span>{article.title}</span>
                  <span>{getCategoryName(article.category_id)}</span>
                  <span>{article.status}</span>
                  <span className="article-actions">
                    <Link to={`/admin/edit-artikel/${article.id}`}>
                      Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(article)}
                    >
                      Hapus
                    </button>
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default ManageArticles
