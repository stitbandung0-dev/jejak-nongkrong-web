import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const whatsappChannelUrl = "https://chat.whatsapp.com/Cc5zl83J1lH99n8h96HZXh";

type ContentSection = {
  heading: string;
  paragraph: string;
};

type ArticleSource = {
  title: string;
  url: string;
};
type RelatedArticle = {
  id: string;
  title: string;
  excerpt: string;
  cover_image_url: string;
  category_id: string | null;
  published_at: string | null;
};
type ArticleNavigation = {
  id: string;
  title: string;
  excerpt: string;
  cover_image_url: string;
  published_at: string | null;
};
type Comment = {
  id: number;
  article_id: string;
  parent_id: number | null;
  name: string;
  content: string;
  created_at: string;
};

type Article = {
  id: string;
  title: string;
  views: number;
  seo_title: string;
  seo_description: string;
  excerpt: string;
  body: string;
  cover_image_url: string;
  cover_caption: string;
  category_id: string | null;
  author_id: string | null;
  sources: ArticleSource[];
  published_at: string | null;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  tiktok_url: string;
};
function getReporterToken() {
  const key = "jejak-nongkrong-reporter-token";
  let token = localStorage.getItem(key);

  if (!token) {
    token = `jn-${crypto.randomUUID()}-${crypto.randomUUID()}`;
    localStorage.setItem(key, token);
  }

  return token;
}

function ArticleDetail() {
  const { id } = useParams();

  const [article, setArticle] = useState<Article | null>(null);
  const [categoryName, setCategoryName] = useState("Artikel");
  const [authorName, setAuthorName] = useState("Redaksi Jejak Nongkrong");
  const [contentSections, setContentSections] = useState<ContentSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [readingProgress, setReadingProgress] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);
  const [hasFinishedReading, setHasFinishedReading] = useState(false);
  const [relatedArticles, setRelatedArticles] = useState<RelatedArticle[]>([]);
  const [previousArticle, setPreviousArticle] =
    useState<ArticleNavigation | null>(null);

  const [nextArticle, setNextArticle] = useState<ArticleNavigation | null>(
    null,
  );
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [views, setViews] = useState(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentName, setCommentName] = useState("");
  const [commentContent, setCommentContent] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [commentSuccess, setCommentSuccess] = useState("");
  const [activeReplyId, setActiveReplyId] = useState<number | null>(null);
  const [replyName, setReplyName] = useState("");
  const [replyContent, setReplyContent] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);

  useEffect(() => {
    async function fetchArticle() {
      if (!id) {
        setError("Artikel tidak ditemukan.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const { data, error: articleError } = await supabase
        .from("articles")
        .select("*")
        .eq("id", id)
        .eq("status", "published")
        .not("published_at", "is", null)
        .lte("published_at", new Date().toISOString())
        .maybeSingle();

      if (articleError) {
        setError("Gagal mengambil artikel. Silakan coba lagi.");
        setLoading(false);
        return;
      }

      if (!data) {
        setError("Artikel tidak ditemukan atau belum dipublikasikan.");
        setLoading(false);
        return;
      }

      const currentArticle = data as Article;

      setArticle(currentArticle);

      // Mengambil nama kategori
      if (currentArticle.category_id) {
        const { data: category } = await supabase
          .from("categories")
          .select("name")
          .eq("id", currentArticle.category_id)
          .maybeSingle();

        if (category) {
          setCategoryName(category.name);
        }
      }

      // Mengambil nama penulis
      if (currentArticle.author_id) {
        const { data: author } = await supabase
          .from("authors")
          .select("name")
          .eq("id", currentArticle.author_id)
          .maybeSingle();

        if (author) {
          setAuthorName(author.name);
        }
      }

      // Membaca isi artikel
      try {
        const parsedBody = JSON.parse(currentArticle.body);

        if (Array.isArray(parsedBody)) {
          setContentSections(parsedBody);
        } else {
          setContentSections([{ heading: "", paragraph: currentArticle.body }]);
        }
      } catch {
        setContentSections([{ heading: "", paragraph: currentArticle.body }]);
      }

      setLoading(false);
    }

    fetchArticle();
  }, [id]);
  // MENGAMBIL ARTIKEL TERKAIT
  useEffect(() => {
    if (!article) return;

    const currentArticle = article;
    let cancelled = false;

    async function fetchRelatedArticles() {
      const selectFields =
        "id, title, excerpt, cover_image_url, category_id, published_at";

      let related: RelatedArticle[] = [];

      // Prioritaskan kategori yang sama
      if (currentArticle.category_id) {
        const { data } = await supabase
          .from("articles")
          .select(selectFields)
          .eq("status", "published")
          .eq("category_id", currentArticle.category_id)
          .neq("id", currentArticle.id)
          .not("published_at", "is", null)
          .lte("published_at", new Date().toISOString())
          .order("published_at", { ascending: false })
          .limit(3);

        related = (data || []) as RelatedArticle[];
      }

      // Lengkapi dengan artikel terbaru jika kurang dari 3
      if (related.length < 3) {
        const existingIds = new Set([
          currentArticle.id,
          ...related.map((item) => item.id),
        ]);

        const { data } = await supabase
          .from("articles")
          .select(selectFields)
          .eq("status", "published")
          .neq("id", currentArticle.id)
          .not("published_at", "is", null)
          .lte("published_at", new Date().toISOString())
          .order("published_at", { ascending: false })
          .limit(10);

        const additionalArticles = ((data || []) as RelatedArticle[])
          .filter((item) => !existingIds.has(item.id))
          .slice(0, 3 - related.length);

        related = [...related, ...additionalArticles];
      }

      if (!cancelled) {
        setRelatedArticles(related);
      }
    }

    fetchRelatedArticles();

    return () => {
      cancelled = true;
    };
  }, [article]);
  // MENGAMBIL ARTIKEL SEBELUMNYA DAN SELANJUTNYA
  useEffect(() => {
    if (!article || !article.published_at) {
      setPreviousArticle(null);
      setNextArticle(null);
      return;
    }

    const currentArticle = article;
    let cancelled = false;

    async function fetchArticleNavigation() {
      const selectFields = "id, title, excerpt, cover_image_url, published_at";

      // Artikel yang terbit lebih lama
      const { data: previous } = await supabase
        .from("articles")
        .select(selectFields)
        .eq("status", "published")
        .not("published_at", "is", null)
        .lt("published_at", currentArticle.published_at!)
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      // Artikel yang terbit lebih baru
      const { data: next } = await supabase
        .from("articles")
        .select(selectFields)
        .eq("status", "published")
        .not("published_at", "is", null)
        .gt("published_at", currentArticle.published_at!)
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (!cancelled) {
        setPreviousArticle(previous as ArticleNavigation | null);
        setNextArticle(next as ArticleNavigation | null);
      }
    }

    fetchArticleNavigation();

    return () => {
      cancelled = true;
    };
  }, [article]);

  // READING PROGRESS BAR + WAKTU TERSISA
  useEffect(() => {
    const totalWords = contentSections.reduce((total, section) => {
      const headingWords = section.heading
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

      const paragraphWords = section.paragraph
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

      return total + headingWords + paragraphWords;
    }, 0);

    let maxProgress = 0;
    let hasCompleted = false;

    setReadingProgress(0);
    setHasFinishedReading(false);
    setRemainingTime(Math.ceil((totalWords / 200) * 60));

    function updateReadingProgress() {
      const articleContent = document.querySelector(
        ".article-content",
      ) as HTMLElement | null;

      if (!articleContent) return;

      const rect = articleContent.getBoundingClientRect();

      const articleTop = rect.top + window.scrollY;
      const articleHeight = articleContent.offsetHeight;

      const maxScroll = Math.max(1, articleHeight - window.innerHeight);

      const rawProgress =
        articleHeight <= window.innerHeight
          ? rect.bottom <= window.innerHeight + 5
            ? 100
            : 0
          : Math.min(
              100,
              Math.max(0, ((window.scrollY - articleTop) / maxScroll) * 100),
            );

      // Progres tidak mundur ketika pembaca scroll ke atas
      maxProgress = Math.max(maxProgress, rawProgress);

      // Selesai hanya ketika penghujung isi artikel tercapai
      if (rect.bottom <= window.innerHeight + 5) {
        hasCompleted = true;
        maxProgress = 100;
      }

      setReadingProgress(maxProgress);
      setHasFinishedReading(hasCompleted);

      const remainingWords = Math.ceil(totalWords * (1 - maxProgress / 100));

      const seconds = Math.ceil((remainingWords / 200) * 60);

      setRemainingTime(hasCompleted ? 0 : seconds);
    }

    updateReadingProgress();

    window.addEventListener("scroll", updateReadingProgress, {
      passive: true,
    });

    window.addEventListener("resize", updateReadingProgress);

    return () => {
      window.removeEventListener("scroll", updateReadingProgress);
      window.removeEventListener("resize", updateReadingProgress);
    };
  }, [contentSections]);

  // PENGHITUNG KUNJUNGAN ARTIKEL
  useEffect(() => {
    if (!article) return;

    const viewedKey = `jejak-nongkrong-viewed-${article.id}`;
    const articleId = article.id;
    setViews(article.views || 0);

    if (sessionStorage.getItem(viewedKey)) {
      return;
    }

    // Tandai lebih dahulu agar tidak terhitung dua kali
    sessionStorage.setItem(viewedKey, "pending");

    async function countArticleView() {
      const { data, error } = await supabase.rpc("increment_article_views", {
        p_article_id: articleId,
      });

      if (error || data === null) {
        sessionStorage.removeItem(viewedKey);
        console.error("Gagal menghitung kunjungan:", error);
        return;
      }

      sessionStorage.setItem(viewedKey, "true");
      setViews(data);
    }

    countArticleView();
  }, [article]);
  // CEK STATUS BOOKMARK ARTIKEL
  useEffect(() => {
    if (!article) return;

    const savedBookmarks = JSON.parse(
      localStorage.getItem("jejak-nongkrong-bookmarks") || "[]",
    );

    setIsBookmarked(savedBookmarks.includes(article.id));
  }, [article]);

  // MENGAMBIL KOMENTAR ARTIKEL
  useEffect(() => {
    if (!article) return;

    let cancelled = false;

    async function fetchComments() {
      const { data, error } = await supabase
        .from("article_comments")
        .select("*")
        .eq("article_id", article!.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (cancelled) return;

      if (error) {
        setCommentError("Gagal mengambil komentar.");
        return;
      }

      setComments((data || []) as Comment[]);
    }

    fetchComments();

    return () => {
      cancelled = true;
    };
  }, [article]);

  // FUNGSI SIMPAN DAN HAPUS BOOKMARK
  function handleBookmark() {
    if (!article) return;

    const savedBookmarks: string[] = JSON.parse(
      localStorage.getItem("jejak-nongkrong-bookmarks") || "[]",
    );

    let updatedBookmarks: string[];

    if (savedBookmarks.includes(article.id)) {
      updatedBookmarks = savedBookmarks.filter(
        (bookmarkId) => bookmarkId !== article.id,
      );
    } else {
      updatedBookmarks = [...savedBookmarks, article.id];
    }

    localStorage.setItem(
      "jejak-nongkrong-bookmarks",
      JSON.stringify(updatedBookmarks),
    );

    setIsBookmarked(updatedBookmarks.includes(article.id));
  }
  // SEO DINAMIS PER ARTIKEL
  useEffect(() => {
    if (!article) return;
    const previousTitle = document.title;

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
    ];

    const previousMeta = metaSelectors.map((selector) => {
      const element = document.head.querySelector(
        selector,
      ) as HTMLMetaElement | null;

      return {
        selector,
        element,
        content: element?.content,
      };
    });

    const previousCanonical = document.head.querySelector(
      'link[rel="canonical"]',
    ) as HTMLLinkElement | null;

    const previousCanonicalHref = previousCanonical?.href;

    const seoTitle =
      article.seo_title?.trim() || `${article.title} | Jejak Nongkrong`;

    const seoDescription =
      article.seo_description?.trim() ||
      article.excerpt?.trim() ||
      "Baca cerita menarik dan temukan hal baru bersama Jejak Nongkrong.";

    const canonicalUrl = window.location.origin + window.location.pathname;

    document.title = seoTitle;

    function setMeta(
      attribute: "name" | "property",
      key: string,
      content: string,
    ) {
      let element = document.head.querySelector(
        `meta[${attribute}="${key}"]`,
      ) as HTMLMetaElement | null;

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }

      element.content = content;
    }

    setMeta("name", "description", seoDescription);

    // Open Graph
    setMeta("property", "og:type", "article");
    setMeta("property", "og:site_name", "Jejak Nongkrong");
    setMeta("property", "og:title", seoTitle);
    setMeta("property", "og:description", seoDescription);
    setMeta("property", "og:url", canonicalUrl);

    // Twitter Card
    setMeta(
      "name",
      "twitter:card",
      article.cover_image_url ? "summary_large_image" : "summary",
    );
    setMeta("name", "twitter:title", seoTitle);
    setMeta("name", "twitter:description", seoDescription);

    if (article.cover_image_url) {
      setMeta("property", "og:image", article.cover_image_url);
      setMeta("name", "twitter:image", article.cover_image_url);
    }

    // Canonical URL
    let canonical = document.head.querySelector(
      'link[rel="canonical"]',
    ) as HTMLLinkElement | null;

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }

    canonical.href = canonicalUrl;
    return () => {
      document.title = previousTitle;

      previousMeta.forEach(({ selector, element, content }) => {
        const current = document.head.querySelector(selector);

        if (element && content !== undefined) {
          element.content = content;
        } else {
          current?.remove();
        }
      });

      if (previousCanonical && previousCanonicalHref) {
        previousCanonical.href = previousCanonicalHref;
      } else {
        previousCanonical?.remove();
      }
    };
  }, [article]);

  // MENGIRIM KOMENTAR
  async function handleSubmitComment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!article) return;

    const name = commentName.trim();
    const content = commentContent.trim();

    if (name.length < 2 || content.length < 2) {
      setCommentError("Nama dan komentar minimal 2 karakter.");
      return;
    }

    if (name.length > 50 || content.length > 1000) {
      setCommentError("Nama maksimal 50 karakter dan komentar 1000 karakter.");
      return;
    }

    setCommentLoading(true);
    setCommentError("");
    setCommentSuccess("");

    const ownerToken = createCommentOwnerToken();

    const { data, error } = await supabase.rpc("create_article_comment", {
      p_article_id: article.id,
      p_name: name,
      p_content: content,
      p_parent_id: null,
      p_owner_token: ownerToken,
    });

    if (error) {
      console.error("Gagal mengirim komentar:", error);
      setCommentError("Komentar gagal dikirim. Silakan coba lagi.");
      setCommentLoading(false);
      return;
    }

    const newComment = data as Comment;

    localStorage.setItem(getCommentOwnerKey(newComment.id), ownerToken);
    setComments((current) => [newComment, ...current]);

    setCommentName("");
    setCommentContent("");
    setCommentSuccess("Komentar berhasil dikirim!");
    setCommentLoading(false);
  }
  // MENGIRIM BALASAN KOMENTAR
  async function handleSubmitReply(
    e: React.FormEvent<HTMLFormElement>,
    parentId: number,
  ) {
    e.preventDefault();

    if (!article) return;

    const name = replyName.trim();
    const content = replyContent.trim();

    if (name.length < 2 || content.length < 2) {
      setCommentError("Nama dan balasan minimal 2 karakter.");
      return;
    }

    if (name.length > 50 || content.length > 1000) {
      setCommentError("Nama maksimal 50 karakter dan balasan 1000 karakter.");
      return;
    }

    setReplyLoading(true);
    setCommentError("");
    setCommentSuccess("");

    const ownerToken = createCommentOwnerToken();

    const { data, error } = await supabase.rpc("create_article_comment", {
      p_article_id: article.id,
      p_name: name,
      p_content: content,
      p_parent_id: parentId,
      p_owner_token: ownerToken,
    });

    if (error) {
      console.error("Gagal mengirim balasan:", error);
      setCommentError("Balasan gagal dikirim. Silakan coba lagi.");
      setReplyLoading(false);
      return;
    }

    const newReply = data as Comment;

    localStorage.setItem(getCommentOwnerKey(newReply.id), ownerToken);
    setComments((current) => [...current, newReply]);

    setReplyName("");
    setReplyContent("");
    setActiveReplyId(null);
    setCommentSuccess("Balasan berhasil dikirim!");
    setReplyLoading(false);
  }
  async function handleDeleteOwnComment(commentId: number) {
    const ownerKey = getCommentOwnerKey(commentId);
    const ownerToken = localStorage.getItem(ownerKey);

    if (!ownerToken) {
      setCommentError("Komentar ini tidak bisa dihapus dari perangkat ini.");
      return;
    }

    if (!window.confirm("Yakin ingin menghapus komentar ini?")) return;

    setCommentError("");
    setCommentSuccess("");

    const { data, error } = await supabase.rpc("delete_own_article_comment", {
      p_comment_id: commentId,
      p_owner_token: ownerToken,
    });

    if (error || !data) {
      console.error("Gagal menghapus komentar:", error);
      setCommentError("Komentar gagal dihapus.");
      return;
    }

    localStorage.removeItem(ownerKey);

    setComments((current) =>
      current.filter(
        (comment) =>
          comment.id !== commentId && comment.parent_id !== commentId,
      ),
    );

    setCommentSuccess("Komentar berhasil dihapus.");
  }
  async function handleShare() {
    if (!article) return;

    const shareUrl = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          text: "Baca artikel menarik dari Jejak Nongkrong!",
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        alert("Link artikel berhasil disalin!");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        alert("Gagal membagikan artikel.");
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
    );
  }

  if (error || !article) {
    return (
      <>
        <Navbar />
        <main className="article-detail">
          <Link to="/" className="back-link">
            ← Kembali ke Beranda
          </Link>
          <p className="empty-search">{error || "Artikel tidak ditemukan."}</p>
        </main>
        <Footer />
      </>
    );
  }
  // ESTIMASI WAKTU BACA
  const totalWords = contentSections.reduce((total, section) => {
    const headingWords = section.heading
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const paragraphWords = section.paragraph
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    return total + headingWords + paragraphWords;
  }, 0);

  const readingSeconds = Math.max(1, Math.ceil((totalWords / 200) * 60));

  const readingTime =
    readingSeconds < 60
      ? `${readingSeconds} detik`
      : readingSeconds % 60 === 0
        ? `${Math.floor(readingSeconds / 60)} menit`
        : `${Math.floor(readingSeconds / 60)} menit ${readingSeconds % 60} detik`;
  // DAFTAR ISI OTOMATIS
  const tableOfContents = contentSections
    .map((section, index) => ({
      heading: section.heading.trim(),
      index,
    }))
    .filter((section) => section.heading.length > 0);
  const socialLinks = [
    { name: "Instagram", url: article.instagram_url },
    { name: "Facebook", url: article.facebook_url },
    { name: "YouTube", url: article.youtube_url },
    { name: "TikTok", url: article.tiktok_url },
  ];

  return (
    <>
      <Navbar />

      {/* READING PROGRESS BAR + WAKTU TERSISA */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          zIndex: 9999,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            padding: "5px 12px",
            backgroundColor: "rgba(255,255,255,0.95)",
            fontSize: "11px",
            color: "#863bff",
            fontWeight: 600,
          }}
        >
          {hasFinishedReading
            ? "✓ Selesai dibaca"
            : `${
                Math.floor(remainingTime / 60) > 0
                  ? `${Math.floor(remainingTime / 60)} menit `
                  : ""
              }${
                remainingTime % 60 > 0 ? `${remainingTime % 60} detik` : ""
              } tersisa`}
        </div>

        <div
          style={{
            width: "100%",
            height: "4px",
            backgroundColor: "rgba(134,59,255,0.12)",
          }}
        >
          <div
            style={{
              width: `${readingProgress}%`,
              height: "100%",
              backgroundColor: "#863bff",
              transition: "width 0.1s ease-out",
            }}
          />
        </div>
      </div>

      <main className="article-detail">
        <Link to="/" className="back-link">
          ← Kembali ke Beranda
        </Link>

        <p className="article-category">{categoryName}</p>

        <h1>{article.title}</h1>

        <div className="article-meta">
          <span>Oleh {authorName}</span>

          {article.published_at && (
            <span>
              {new Date(article.published_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          )}
          <span>{readingTime} membaca</span>
          <span>{views.toLocaleString("id-ID")} kali dibaca</span>
        </div>

        <p className="detail-description">{article.excerpt}</p>
        {/* TOMBOL BOOKMARK */}
        <button
          type="button"
          onClick={handleBookmark}
          className={`article-bookmark-button ${
            isBookmarked ? "bookmarked" : ""
          }`}
        >
          {isBookmarked ? "♥ Tersimpan" : "♡ Simpan Artikel"}
        </button>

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
        {/* DAFTAR ISI OTOMATIS */}
        {tableOfContents.length > 0 && (
          <nav className="article-toc">
            <h2>Daftar Isi</h2>
            <ol>
              {tableOfContents.map((item) => (
                <li key={item.index}>
                  <a href={`#section-${item.index}`}>{item.heading}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="article-content">
          {contentSections.map((section, index) => (
            <section
              key={index}
              id={`section-${index}`}
              style={{ scrollMarginTop: "100px" }}
            >
              {section.heading && <h2>{section.heading}</h2>}
              <p>{section.paragraph}</p>
            </section>
          ))}
        </div>
        {/* KOMENTAR PEMBACA */}
        <section className="article-comments">
          <h2>Komentar Pembaca ({comments.length})</h2>
          <p>Bagikan pendapatmu tentang artikel ini.</p>

          <form onSubmit={handleSubmitComment} className="comment-form">
            <input
              type="text"
              placeholder="Nama kamu"
              value={commentName}
              onChange={(e) => setCommentName(e.target.value)}
              maxLength={50}
              required
            />

            <textarea
              placeholder="Tulis komentar kamu..."
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              maxLength={1000}
              rows={4}
              required
            />

            {commentError && <p className="comment-error">{commentError}</p>}
            {commentSuccess && (
              <p className="comment-success">{commentSuccess}</p>
            )}

            <button type="submit" disabled={commentLoading}>
              {commentLoading ? "Mengirim..." : "Kirim Komentar"}
            </button>
          </form>

          <div className="comment-list">
            {comments.filter((comment) => comment.parent_id === null).length ===
            0 ? (
              <p>Belum ada komentar. Jadilah yang pertama berkomentar!</p>
            ) : (
              comments
                .filter((comment) => comment.parent_id === null)
                .map((comment) => {
                  const replies = comments.filter(
                    (reply) => reply.parent_id === comment.id,
                  );

                  return (
                    <article className="comment-item" key={comment.id}>
                      <div className="comment-item-header">
                        <strong>{comment.name}</strong>
                        <span>
                          {new Date(comment.created_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </div>

                      <p>{comment.content}</p>
                      {localStorage.getItem(getCommentOwnerKey(comment.id)) && (
                        <button
                          type="button"
                          className="comment-delete-button"
                          onClick={() => handleDeleteOwnComment(comment.id)}
                        >
                          Hapus komentar
                        </button>
                      )}
                      <button
                        type="button"
                        className="comment-report-button"
                        onClick={() => handleReportComment(comment.id)}
                      >
                        Laporkan
                      </button>
                      <button
                        type="button"
                        className="comment-reply-button"
                        onClick={() => {
                          setActiveReplyId(
                            activeReplyId === comment.id ? null : comment.id,
                          );
                          setCommentError("");
                        }}
                      >
                        {activeReplyId === comment.id ? "Batal" : "↳ Balas"}
                      </button>

                      {activeReplyId === comment.id && (
                        <form
                          className="comment-reply-form"
                          onSubmit={(e) => handleSubmitReply(e, comment.id)}
                        >
                          <input
                            type="text"
                            placeholder="Nama kamu"
                            value={replyName}
                            onChange={(e) => setReplyName(e.target.value)}
                            maxLength={50}
                            required
                          />

                          <textarea
                            placeholder={`Balas komentar ${comment.name}...`}
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            maxLength={1000}
                            rows={3}
                            required
                          />

                          <button type="submit" disabled={replyLoading}>
                            {replyLoading ? "Mengirim..." : "Kirim Balasan"}
                          </button>
                        </form>
                      )}

                      {replies.length > 0 && (
                        <div className="comment-replies">
                          {replies.map((reply) => (
                            <div className="comment-reply-item" key={reply.id}>
                              <div className="comment-item-header">
                                <strong>{reply.name}</strong>
                                <span>
                                  {new Date(
                                    reply.created_at,
                                  ).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  })}
                                </span>
                              </div>

                              <p>{reply.content}</p>
                              {localStorage.getItem(
                                getCommentOwnerKey(reply.id),
                              ) && (
                                <button
                                  type="button"
                                  className="comment-delete-button"
                                  onClick={() =>
                                    handleDeleteOwnComment(reply.id)
                                  }
                                >
                                  Hapus balasan
                                </button>
                              )}
                              <button
                                type="button"
                                className="comment-report-button"
                                onClick={() => handleReportComment(reply.id)}
                              >
                                Laporkan
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })
            )}
          </div>
        </section>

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
        {/* NAVIGASI ARTIKEL SEBELUMNYA DAN SELANJUTNYA */}
        {(previousArticle || nextArticle) && (
          <nav className="article-navigation">
            {previousArticle ? (
              <Link
                to={`/artikel/${previousArticle.id}`}
                className="article-navigation-card previous"
              >
                <span>← Artikel Sebelumnya</span>
                <strong>{previousArticle.title}</strong>
              </Link>
            ) : (
              <div />
            )}

            {nextArticle && (
              <Link
                to={`/artikel/${nextArticle.id}`}
                className="article-navigation-card next"
              >
                <span>Artikel Selanjutnya →</span>
                <strong>{nextArticle.title}</strong>
              </Link>
            )}
          </nav>
        )}
        {/* ARTIKEL TERKAIT */}
        {relatedArticles.length > 0 && (
          <section className="related-articles">
            <h2>Artikel Lainnya yang Mungkin Kamu Suka</h2>

            <div className="related-articles-grid">
              {relatedArticles.map((related) => (
                <Link
                  to={`/artikel/${related.id}`}
                  key={related.id}
                  className="related-article-card"
                >
                  {related.cover_image_url && (
                    <img
                      src={related.cover_image_url}
                      alt={related.title}
                      loading="lazy"
                    />
                  )}

                  <div className="related-article-info">
                    <h3>{related.title}</h3>
                    <p>{related.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
        {/* MEDIA SOSIAL PER ARTIKEL */}
        <section className="article-community">
          <h2>Ikuti Jejak Nongkrong</h2>

          <p>Temukan konten artikel ini di media sosial kami.</p>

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
              ) : null,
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

          <p>Bagikan cerita menarik ini kepada teman-temanmu.</p>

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
  );
  async function handleReportComment(commentId: number) {
    const reason = window.prompt(
      "Jelaskan alasan kamu melaporkan komentar ini (minimal 5 karakter):",
    );

    if (reason === null) return;

    const trimmedReason = reason.trim();

    if (trimmedReason.length < 5 || trimmedReason.length > 300) {
      alert("Alasan laporan harus 5–300 karakter.");
      return;
    }

    const { data, error } = await supabase.rpc(
      "create_article_comment_report",
      {
        p_comment_id: commentId,
        p_reason: trimmedReason,
        p_reporter_token: getReporterToken(),
      },
    );

    if (error) {
      console.error("Gagal mengirim laporan:", error);
      alert("Laporan gagal dikirim. Silakan coba lagi.");
      return;
    }

    if (!data) {
      alert("Kamu sudah pernah melaporkan komentar ini.");
      return;
    }

    alert("Terima kasih. Laporan berhasil dikirim ke admin.");
  }
}
function getCommentOwnerKey(commentId: number) {
  return `jejak-nongkrong-comment-owner-${commentId}`;
}

function createCommentOwnerToken() {
  return crypto.randomUUID();
}

export default ArticleDetail;
