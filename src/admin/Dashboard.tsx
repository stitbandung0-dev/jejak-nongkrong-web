import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import CommentReports from "./CommentReports";

type Article = {
  id: string;
  title: string;
  category_id: string | null;
  status: string;
  created_at: string;
  views: number;
};

type Category = {
  id: string;
  name: string;
};
type AdminComment = {
  id: number;
  article_id: string;
  parent_id: number | null;
  name: string;
  content: string;
  created_at: string;
};

function Dashboard() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");

  const filteredArticles = articles.filter((article) => {
    const matchesSearch = article.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "semua" || article.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
  const [currentPage, setCurrentPage] = useState(1);

  const articlesPerPage = 10;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / articlesPerPage),
  );

  const paginatedArticles = filteredArticles.slice(
    (currentPage - 1) * articlesPerPage,
    currentPage * articlesPerPage,
  );
  const [adminComments, setAdminComments] = useState<AdminComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);
  const totalViews = articles.reduce(
    (total, article) => total + (article.views || 0),
    0,
  );
  const mostReadArticles = [...articles]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 5);

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      setError("");

      const [articleResult, categoryResult] = await Promise.all([
        supabase
          .from("articles")
          .select("id, title, category_id, status, created_at, views")
          .order("created_at", { ascending: false }),

        supabase
          .from("categories")
          .select("id, name")
          .order("sort_order", { ascending: true }),
      ]);

      if (articleResult.error || categoryResult.error) {
        setError(
          articleResult.error?.message ||
            categoryResult.error?.message ||
            "Gagal mengambil data.",
        );
      } else {
        setArticles(articleResult.data || []);
        setCategories(categoryResult.data || []);
      }

      setLoading(false);
    }

    fetchDashboardData();
  }, []);
  useEffect(() => {
    async function fetchAdminComments() {
      const { data, error } = await supabase
        .from("article_comments")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Gagal mengambil komentar admin:", error);
      } else {
        setAdminComments((data || []) as AdminComment[]);
      }

      setCommentsLoading(false);
    }

    fetchAdminComments();
  }, []);
  async function handleAdminDeleteComment(commentId: number) {
    if (
      !window.confirm(
        "Yakin ingin menghapus komentar ini beserta seluruh balasannya?",
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("article_comments")
      .delete()
      .eq("id", commentId);

    if (error) {
      console.error("Gagal menghapus komentar admin:", error);
      alert("Komentar gagal dihapus.");
      return;
    }

    setAdminComments((current) =>
      current.filter(
        (comment) =>
          comment.id !== commentId && comment.parent_id !== commentId,
      ),
    );
  }
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Gagal logout: " + error.message);
      return;
    }

    navigate("/admin/login", { replace: true });
  }

  function getCategoryName(categoryId: string | null) {
    return (
      categories.find((category) => category.id === categoryId)?.name ||
      "Tanpa kategori"
    );
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          JEJAK <span>NONGKRONG.</span>
        </Link>

        <p className="admin-label">MENU UTAMA</p>

        <nav>
          <Link to="/admin" className="active">
            Dashboard
          </Link>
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
            Kelola cerita, pengetahuan, dan artikel Jejak Nongkrong dari satu
            tempat.
          </p>
        </section>

        {error && <p className="login-error">{error}</p>}

        <section className="admin-stats">
          <div className="admin-stat-card">
            <p>Total Artikel</p>
            <h2>{loading ? "..." : articles.length}</h2>
            <small>Artikel dalam database</small>
          </div>

          <div className="admin-stat-card">
            <p>Total Kategori</p>
            <h2>{loading ? "..." : categories.length}</h2>
            <small>Kategori tersedia</small>
          </div>

          <div className="admin-stat-card">
            <p>Artikel Published</p>
            <h2>
              {loading
                ? "..."
                : articles.filter((article) => article.status === "published")
                    .length}
            </h2>
            <small>Artikel sudah diterbitkan</small>
          </div>
          <div className="admin-stat-card">
            <p>Total Kunjungan</p>
            <h2>{loading ? "..." : totalViews.toLocaleString("id-ID")}</h2>
            <small>Total pembacaan seluruh artikel</small>
          </div>
        </section>
        <section className="admin-articles">
          <div className="admin-section-heading">
            <h2>5 Artikel Paling Banyak Dibaca</h2>
          </div>

          <div className="admin-table">
            <div className="admin-table-header">
              <span>Judul Artikel</span>
              <span>Kategori</span>
              <span>Kunjungan</span>
            </div>

            {loading ? (
              <p>Memuat artikel populer...</p>
            ) : mostReadArticles.length > 0 ? (
              mostReadArticles.map((article) => (
                <div className="admin-table-row" key={article.id}>
                  <span>{article.title}</span>
                  <span>{getCategoryName(article.category_id)}</span>
                  <span>{(article.views || 0).toLocaleString("id-ID")}</span>
                </div>
              ))
            ) : (
              <p>Belum ada artikel.</p>
            )}
          </div>
        </section>

        <section className="admin-articles">
          <div className="admin-section-heading">
            <div>
              <h2>Artikel Terbaru</h2>
              <p>Data langsung dari Supabase.</p>
            </div>
            <section className="admin-comments-section">
              <h2>Kelola Komentar Pembaca</h2>

              {commentsLoading ? (
                <p>Memuat komentar...</p>
              ) : adminComments.length === 0 ? (
                <p>Belum ada komentar.</p>
              ) : (
                <div className="admin-comments-list">
                  {adminComments.map((comment) => {
                    const relatedArticle = articles.find(
                      (article) => article.id === comment.article_id,
                    );

                    return (
                      <div className="admin-comment-item" key={comment.id}>
                        <div>
                          <strong>{comment.name}</strong>

                          <p>
                            Artikel:{" "}
                            {relatedArticle?.title || comment.article_id}
                          </p>

                          {comment.parent_id !== null && (
                            <small>Balasan komentar #{comment.parent_id}</small>
                          )}

                          <p>{comment.content}</p>

                          <small>
                            {new Date(comment.created_at).toLocaleString(
                              "id-ID",
                            )}
                          </small>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdminDeleteComment(comment.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <Link to="/admin/tambah-artikel">+ Tambah Artikel</Link>
          </div>

          <div className="admin-table-filters">
            <input
              type="text"
              placeholder="Cari judul artikel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="semua">Semua Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className="admin-pagination">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Sebelumnya
            </button>

            <span>
              Halaman {currentPage} dari {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Selanjutnya
            </button>
          </div>

          <div className="admin-table">
            <div className="admin-table-header">
              <span>Judul Artikel</span>
              <span>Kategori</span>
              <span>Status</span>
              <span>Kunjungan</span>
            </div>

            {loading ? (
              <p>Memuat artikel...</p>
            ) : filteredArticles.length === 0 ? (
              <p>Artikel tidak ditemukan.</p>
            ) : (
              paginatedArticles.map((article) => (
                <div className="admin-table-row" key={article.id}>
                  <span>{article.title}</span>
                  <span>{getCategoryName(article.category_id)}</span>
                  <span>{article.status}</span>
                  <span>{(article.views || 0).toLocaleString("id-ID")}</span>
                </div>
              ))
            )}
          </div>
        </section>
         <CommentReports />
      </main>
    </div>
  );
}

export default Dashboard;
