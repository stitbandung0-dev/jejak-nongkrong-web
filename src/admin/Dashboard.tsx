
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

function Dashboard() {
  const navigate = useNavigate()

  const [articles, setArticles] = useState<Article[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchDashboardData() {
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

    fetchDashboardData()
  }, [])

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert('Gagal logout: ' + error.message)
      return
    }

    navigate('/admin/login', { replace: true })
  }

  function getCategoryName(categoryId: string | null) {
    return categories.find(
      (category) => category.id === categoryId
    )?.name || 'Tanpa kategori'
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          JEJAK <span>NONGKRONG.</span>
        </Link>

        <p className="admin-label">MENU UTAMA</p>

        <nav>
          <Link to="/admin" className="active">Dashboard</Link>
          <Link to="/admin/artikel">Kelola Artikel</Link>
          <Link to="/admin/tambah-artikel">Tambah Artikel</Link>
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
            <h1>Dashboard</h1>
          </div>

          <div className="admin-header-actions">
            <span className="admin-status">Mode Admin</span>
            <button
              type="button"
              className="admin-logout"
              onClick={handleLogout}
            >
              Keluar
            </button>
          </div>
        </header>

        <section className="admin-welcome">
          <h2>Selamat Datang, Redaksi!</h2>
          <p>
            Kelola cerita, pengetahuan, dan artikel
            Jejak Nongkrong dari satu tempat.
          </p>
        </section>

        {error && <p className="login-error">{error}</p>}

        <section className="admin-stats">
          <div className="admin-stat-card">
            <p>Total Artikel</p>
            <h2>{loading ? '...' : articles.length}</h2>
            <small>Artikel dalam database</small>
          </div>

          <div className="admin-stat-card">
            <p>Total Kategori</p>
            <h2>{loading ? '...' : categories.length}</h2>
            <small>Kategori tersedia</small>
          </div>

          <div className="admin-stat-card">
            <p>Artikel Published</p>
            <h2>
              {loading
                ? '...'
                : articles.filter((article) => article.status === 'published').length}
            </h2>
            <small>Artikel sudah diterbitkan</small>
          </div>
        </section>

        <section className="admin-articles">
          <div className="admin-section-heading">
            <div>
              <h2>Artikel Terbaru</h2>
              <p>Data langsung dari Supabase.</p>
            </div>

            <Link to="/admin/tambah-artikel">
              + Tambah Artikel
            </Link>
          </div>

          <div className="admin-table">
            <div className="admin-table-header">
              <span>Judul Artikel</span>
              <span>Kategori</span>
              <span>Status</span>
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
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default Dashboard
