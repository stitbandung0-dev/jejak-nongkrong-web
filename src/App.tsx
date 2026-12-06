import "./App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ArticleCard from "./components/ArticleCard";

import { supabase } from "./lib/supabase";

import ArticleDetail from "./pages/ArticleDetail";
import SavedArticles from "./pages/SavedArticles";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import Disclaimer from "./pages/Disclaimer";
import AdminLogin from "./pages/AdminLogin";

import Dashboard from "./admin/Dashboard";
import AddArticle from "./admin/AddArticle";
import ManageArticles from "./admin/ManageArticles";
import EditArticle from "./admin/EditArticle";
import ProtectedRoute from "./components/ProtectedRoute";

type Article = {
  id: string;
  title: string;
  excerpt: string;
  cover_image_url: string;
  category_id: string | null;
  published_at: string | null;
   views: number
};

type Category = {
  id: string;
  name: string;
};

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [popularArticles, setPopularArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPublishedArticles() {
      setLoading(true);
      setError("");

      const [articleResult, categoryResult, popularResult] = await Promise.all([
  supabase
    .from('articles')
    .select('id, title, excerpt, cover_image_url, category_id, published_at, views')
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }),

  supabase
    .from('categories')
    .select('id, name')
    .order('sort_order', { ascending: true }),

  supabase
    .from('articles')
    .select('id, title, excerpt, cover_image_url, category_id, published_at, views')
    .eq('status', 'published')
    .not('published_at', 'is', null)
    .lte('published_at', new Date().toISOString())
    .order('views', { ascending: false })
    .limit(5),
])
      if (articleResult.error || categoryResult.error || popularResult.error) {
        setError(
          articleResult.error?.message ||
            categoryResult.error?.message ||
            popularResult.error?.message ||
            "Gagal mengambil artikel.",
        );
      } else {
        setArticles(articleResult.data || []);
        setCategories(categoryResult.data || []);
        setPopularArticles(popularResult.data || [])
      }

      setLoading(false);
    }

    fetchPublishedArticles();
  }, []);

  function getCategoryName(categoryId: string | null) {
    return (
      categories.find((category) => category.id === categoryId)?.name ||
      "Tanpa kategori"
    );
  }

  const availableCategories = [
    "Semua",
    ...new Set(articles.map((article) => getCategoryName(article.category_id))),
  ];

  const filteredArticles = articles.filter((article) => {
    const keyword = searchTerm.toLowerCase();
    const categoryName = getCategoryName(article.category_id);

    const matchesSearch =
      article.title.toLowerCase().includes(keyword) ||
      categoryName.toLowerCase().includes(keyword);

    const matchesCategory =
      selectedCategory === "Semua" || categoryName === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <main>
              <Navbar />

              <section className="hero">
                <p className="eyebrow">RUANG CERITA DAN PENGETAHUAN</p>

                <h1>
                  Setiap Jejak Punya
                  <br />
                  <em>Cerita.</em>
                </h1>

                <p className="hero-description">
                  Ngobrol Santai, Menelusuri Hal yang Tak Banyak Diketahui.
                  Temukan cerita sejarah, sains, budaya, dan misteri dunia.
                </p>

                <a href="#artikel" className="hero-link">
                  MULAI MENJELAJAH ↓
                </a>
              </section>

              <section className="featured">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">PILIHAN REDAKSI</p>
                    <h2>Cerita Unggulan</h2>
                  </div>

                  <span>01 — 03</span>
                </div>

                <div className="featured-card">
                  <img
                    src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1400"
                    alt="Pegunungan di bawah langit malam"
                  />

                  <div className="featured-overlay">
                    <span>EKSPEDISI PENGETAHUAN</span>

                    <h3>
                      Di Balik Hal-Hal
                      <br />
                      yang Belum Kita Ketahui
                    </h3>

                    <p>
                      Jelajahi dunia melalui cerita yang membuka perspektif
                      baru.
                    </p>
                  </div>
                </div>
              </section>
              <section className="articles popular-articles">
  <div className="section-heading">
    <div>
      <p className="eyebrow">PALING BANYAK DIBACA</p>
      <h2>Artikel Populer</h2>
    </div>

    <span>TOP 05</span>
  </div>

  {loading ? (
    <p className="empty-search">Memuat artikel populer...</p>
  ) : popularArticles.length > 0 ? (
    <div className="article-grid">
      {popularArticles.map((article) => (
        <div key={article.id} className="popular-article-item">
          <ArticleCard
            id={article.id}
            category={getCategoryName(article.category_id)}
            title={article.title}
            description={article.excerpt}
            image={article.cover_image_url}
          />

          <p className="popular-article-views">
            👁 {article.views.toLocaleString('id-ID')} kali dibaca
          </p>
        </div>
      ))}
    </div>
  ) : (
    <p className="empty-search">
      Belum ada artikel populer.
    </p>
  )}
</section>

              <section className="articles" id="artikel">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">TEMUKAN SESUATU YANG BARU</p>
                    <h2>Jelajahi Cerita</h2>

                    <div className="search-container">
                      <input
                        type="text"
                        placeholder="Cari cerita atau kategori..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>

                    <div className="category-filter">
                      {availableCategories.map((category) => (
                        <button
                          key={category}
                          className={
                            selectedCategory === category ? "active" : ""
                          }
                          onClick={() => setSelectedCategory(category)}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>

                  <a href="#artikel">Lihat Semua ↗</a>
                </div>

                {loading ? (
                  <p className="empty-search">Memuat artikel...</p>
                ) : error ? (
                  <p className="empty-search">Gagal memuat artikel: {error}</p>
                ) : (
                  <>
                    <div className="article-grid">
                      {filteredArticles.map((article) => (
                        <ArticleCard
                          key={article.id}
                          id={article.id}
                          category={getCategoryName(article.category_id)}
                          title={article.title}
                          description={article.excerpt}
                          image={article.cover_image_url}
                        />
                      ))}
                    </div>

                    {filteredArticles.length === 0 && (
                      <p className="empty-search">
                        Belum ada artikel yang tersedia. Coba kata kunci lain.
                      </p>
                    )}
                  </>
                )}
              </section>

              <Footer />
            </main>
          }
        />

        <Route path="/artikel/:id" element={<ArticleDetail />} />
        <Route path="/artikel-tersimpan" element={<SavedArticles />} />
        <Route path="/tentang-kami" element={<About />} />
        <Route path="/kontak" element={<Contact />} />
        <Route path="/kebijakan-privasi" element={<PrivacyPolicy />} />
        <Route path="/syarat-ketentuan" element={<TermsConditions />} />
        <Route path="/disclaimer" element={<Disclaimer />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/tambah-artikel"
          element={
            <ProtectedRoute>
              <AddArticle />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/artikel"
          element={
            <ProtectedRoute>
              <ManageArticles />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/edit-artikel/:id"
          element={
            <ProtectedRoute>
              <EditArticle />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
