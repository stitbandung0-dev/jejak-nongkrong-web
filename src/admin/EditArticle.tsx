import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

type Category = {
  id: string;
  name: string;
};

type Author = {
  id: string;
  name: string;
};

type ContentSection = {
  heading: string;
  paragraph: string;
};

type ArticleData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  seo_title: string;
  seo_description: string;
  body: string;
  category_id: string | null;
  author_id: string | null;
  cover_image_url: string;
  sources: { title: string; url: string }[];
  status: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  tiktok_url: string;
};

function EditArticle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [body, setBody] = useState<ContentSection[]>([
    { heading: "", paragraph: "" },
  ]);
  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [existingCoverUrl, setExistingCoverUrl] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [sources, setSources] = useState<string[]>([""]);
  const [status, setStatus] = useState("draft");

  const [instagramUrl, setInstagramUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");

  useEffect(() => {
    async function fetchData() {
      if (!id) {
        setMessage("ID artikel tidak ditemukan.");
        setLoading(false);
        return;
      }

      const [articleResult, categoryResult, authorResult] = await Promise.all([
        supabase.from("articles").select("*").eq("id", id).single(),

        supabase.from("categories").select("id, name").order("sort_order"),

        supabase.from("authors").select("id, name").order("name"),
      ]);

      if (articleResult.error || categoryResult.error || authorResult.error) {
        setMessage(
          articleResult.error?.message ||
            categoryResult.error?.message ||
            authorResult.error?.message ||
            "Gagal mengambil data artikel.",
        );
        setLoading(false);
        return;
      }

      const article = articleResult.data as ArticleData;

      setTitle(article.title || "");
      setSlug(article.slug || "");
      setExcerpt(article.excerpt || "");
      setSeoTitle(article.seo_title || "");
      setSeoDescription(article.seo_description || "");
      setCategoryId(article.category_id || "");
      setAuthorId(article.author_id || "");
      setStatus(article.status || "draft");

      setExistingCoverUrl(article.cover_image_url || "");

      setInstagramUrl(article.instagram_url || "");
      setFacebookUrl(article.facebook_url || "");
      setYoutubeUrl(article.youtube_url || "");
      setTiktokUrl(article.tiktok_url || "");

      let parsedBody: ContentSection[] = [];

      try {
        const parsed = JSON.parse(article.body || "[]");

        if (Array.isArray(parsed)) {
          parsedBody = parsed;
        }
      } catch {
        parsedBody = [];
      }

      setBody(
        parsedBody.length
          ? parsedBody
          : [{ heading: "", paragraph: article.body || "" }],
      );

      const articleSources = Array.isArray(article.sources)
        ? article.sources
        : [];

      setSources(
        articleSources.length
          ? articleSources.map((source) => source.url || "")
          : [""],
      );

      setCategories(categoryResult.data || []);
      setAuthors(authorResult.data || []);
      setLoading(false);
    }

    fetchData();
  }, [id]);

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function updateSection(
    index: number,
    field: keyof ContentSection,
    value: string,
  ) {
    setBody((current) =>
      current.map((section, i) =>
        i === index ? { ...section, [field]: value } : section,
      ),
    );
  }

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Format gambar harus JPG, PNG, atau WebP.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }

    setCoverImage(file);
    setCoverPreview(URL.createObjectURL(file));
    setRemoveCover(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!id) return;

    if (!categoryId || !authorId) {
      setMessage("Silakan pilih kategori dan penulis.");
      return;
    }

    if (!body.some((section) => section.paragraph.trim())) {
      setMessage("Isi minimal satu paragraf artikel.");
      return;
    }

    setSaving(true);

    try {
      let updatedCoverUrl = removeCover ? "" : existingCoverUrl;

      if (coverImage) {
        setUploading(true);

        const fileExt =
          coverImage.name.split(".").pop()?.toLowerCase() || "jpg";

        const filePath = `covers/${crypto.randomUUID()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(filePath, coverImage, {
            cacheControl: "3600",
            upsert: false,
            contentType: coverImage.type,
          });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("media").getPublicUrl(filePath);

        updatedCoverUrl = data.publicUrl;
      }

      const cleanBody = body.filter((section) => section.paragraph.trim());

      const cleanSources = sources
        .filter((source) => source.trim())
        .map((url) => ({ title: url, url }));

      const { error } = await supabase
        .from("articles")
        .update({
          title: title.trim(),
          slug: makeSlug(slug || title),
          excerpt: excerpt.trim(),
          seo_title: seoTitle.trim(),
          seo_description: seoDescription.trim(),
          body: JSON.stringify(cleanBody),
          category_id: categoryId,
          author_id: authorId,
          cover_image_url: updatedCoverUrl,
          sources: cleanSources,
          instagram_url: instagramUrl.trim(),
          facebook_url: facebookUrl.trim(),
          youtube_url: youtubeUrl.trim(),
          tiktok_url: tiktokUrl.trim(),
          status,
          published_at:
            status === "published" ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;

      setMessage("Artikel berhasil diperbarui!");
      setTimeout(() => navigate("/admin/artikel"), 1000);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Gagal memperbarui artikel.",
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  if (loading) {
    return <p>Memuat data artikel...</p>;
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
            <h1>Edit Artikel</h1>
          </div>

          <Link to="/admin/artikel">← Kembali</Link>
        </header>

        {message && <p>{message}</p>}

        <form className="article-editor-form" onSubmit={handleSubmit}>
          <label>Judul Artikel</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Slug URL</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />

          <label>Ringkasan Artikel</label>
          <textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            required
          />
          <div className="editor-divider">
            <h2>Pengaturan SEO</h2>
            <p>
              Atur judul dan deskripsi yang digunakan oleh mesin pencari seperti
              Google.
            </p>
          </div>

          <label>SEO Title</label>
          <input
            type="text"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            placeholder="Judul SEO artikel (opsional)"
            maxLength={60}
          />

          <label>SEO Description</label>
          <textarea
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            placeholder="Deskripsi SEO artikel (opsional)"
            maxLength={160}
          />

          <label>Kategori</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          >
            <option value="">Pilih kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label>Penulis</label>
          <select
            value={authorId}
            onChange={(e) => setAuthorId(e.target.value)}
            required
          >
            <option value="">Pilih penulis</option>
            {authors.map((author) => (
              <option key={author.id} value={author.id}>
                {author.name}
              </option>
            ))}
          </select>

          <label>Gambar Sampul</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleCoverChange}
          />

          {(coverPreview || existingCoverUrl) && !removeCover && (
            <div className="cover-preview">
              <img
                src={coverPreview || existingCoverUrl}
                alt="Preview gambar sampul"
              />

              <button
                type="button"
                onClick={() => {
                  if (coverPreview) {
                    URL.revokeObjectURL(coverPreview);
                  }

                  setCoverPreview("");
                  setCoverImage(null);
                  setRemoveCover(true);
                }}
              >
                Hapus Gambar
              </button>
            </div>
          )}

          <div className="editor-divider">
            <h2>Isi Artikel</h2>
          </div>

          {body.map((section, index) => (
            <div className="editor-content-section" key={index}>
              <h3>Bagian {index + 1}</h3>

              <label>Judul Subbab</label>
              <input
                value={section.heading}
                onChange={(e) =>
                  updateSection(index, "heading", e.target.value)
                }
              />

              <label>Paragraf</label>
              <textarea
                rows={6}
                value={section.paragraph}
                onChange={(e) =>
                  updateSection(index, "paragraph", e.target.value)
                }
              />

              {body.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setBody((current) => current.filter((_, i) => i !== index))
                  }
                >
                  Hapus Bagian
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setBody((current) => [...current, { heading: "", paragraph: "" }])
            }
          >
            + Tambah Bagian
          </button>

          <div className="editor-divider">
            <h2>Sumber Referensi</h2>
          </div>

          {sources.map((source, index) => (
            <input
              key={index}
              type="url"
              value={source}
              onChange={(e) =>
                setSources((current) =>
                  current.map((item, i) =>
                    i === index ? e.target.value : item,
                  ),
                )
              }
              placeholder="https://sumber-referensi.com"
            />
          ))}

          <button
            type="button"
            onClick={() => setSources((current) => [...current, ""])}
          >
            + Tambah Sumber
          </button>

          <div className="editor-divider">
            <h2>Link Konten Media Sosial</h2>
            <p>Masukkan link konten yang berkaitan dengan artikel ini.</p>
          </div>

          <label>Instagram</label>
          <input
            type="url"
            value={instagramUrl}
            onChange={(e) => setInstagramUrl(e.target.value)}
            placeholder="https://www.instagram.com/p/..."
          />

          <label>Facebook</label>
          <input
            type="url"
            value={facebookUrl}
            onChange={(e) => setFacebookUrl(e.target.value)}
            placeholder="https://www.facebook.com/..."
          />

          <label>YouTube</label>
          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
          />

          <label>TikTok</label>
          <input
            type="url"
            value={tiktokUrl}
            onChange={(e) => setTiktokUrl(e.target.value)}
            placeholder="https://www.tiktok.com/@.../video/..."
          />

          <label>Status Artikel</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="draft">Simpan sebagai Draft</option>
            <option value="published">Terbitkan Artikel</option>
          </select>

          <button type="submit" disabled={saving || uploading}>
            {uploading
              ? "Mengunggah Gambar..."
              : saving
                ? "Menyimpan Perubahan..."
                : "Simpan Perubahan"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default EditArticle;
