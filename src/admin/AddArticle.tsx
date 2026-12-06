import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

function AddArticle() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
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
  const [uploading, setUploading] = useState(false);
  const [sources, setSources] = useState<string[]>([""]);
  const [instagramUrl, setInstagramUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [status, setStatus] = useState("draft");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchOptions() {
      const [categoryResult, authorResult] = await Promise.all([
        supabase.from("categories").select("id, name").order("sort_order"),
        supabase.from("authors").select("id, name").order("name"),
      ]);

      if (categoryResult.error || authorResult.error) {
        setMessage(
          categoryResult.error?.message ||
            authorResult.error?.message ||
            "Gagal mengambil kategori dan penulis.",
        );
        return;
      }

      setCategories(categoryResult.data || []);
      setAuthors(authorResult.data || []);
    }

    fetchOptions();
  }, []);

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

  function addSection() {
    setBody((current) => [...current, { heading: "", paragraph: "" }]);
  }

  function removeSection(index: number) {
    setBody((current) => current.filter((_, i) => i !== index));
  }

  function updateSource(index: number, value: string) {
    setSources((current) =>
      current.map((source, i) => (i === index ? value : source)),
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

    setCoverImage(file);

    const previewUrl = URL.createObjectURL(file);
    setCoverPreview(previewUrl);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!categoryId || !authorId) {
      setMessage("Silakan pilih kategori dan penulis.");
      return;
    }

    if (!body.some((section) => section.paragraph.trim())) {
      setMessage("Isi minimal satu paragraf artikel.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      }

      const articleSlug = makeSlug(slug || title);

      if (!articleSlug) {
        throw new Error("Slug artikel tidak valid.");
      }

      // Upload gambar sampul ke Supabase Storage
      let uploadedCoverUrl = "";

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

        if (uploadError) {
          throw uploadError;
        }

        const { data } = supabase.storage.from("media").getPublicUrl(filePath);

        uploadedCoverUrl = data.publicUrl;
      }

      const cleanBody = body.filter((section) => section.paragraph.trim());

      const cleanSources = sources
        .filter((source) => source.trim())
        .map((url) => ({ title: url, url }));

      const { error } = await supabase.from("articles").insert({
        id: crypto.randomUUID(),
        title: title.trim(),
        slug: articleSlug,
        excerpt: excerpt.trim(),
        seo_title: seoTitle.trim(),
        seo_description: seoDescription.trim(),
        body: JSON.stringify(cleanBody),
        category_id: categoryId,
        author_id: authorId,
        cover_image_url: uploadedCoverUrl,
        sources: cleanSources,
        instagram_url: instagramUrl.trim(),
        facebook_url: facebookUrl.trim(),
        youtube_url: youtubeUrl.trim(),
        tiktok_url: tiktokUrl.trim(),
        status,
        published_at: status === "published" ? new Date().toISOString() : null,
        created_by: user.id,
      });

      if (error) throw error;

      setMessage("Artikel berhasil disimpan!");
      setTimeout(() => navigate("/admin"), 1000);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Gagal menyimpan artikel.",
      );
    } finally {
      setLoading(false);
      setUploading(false);
    }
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
          <Link to="/admin/artikel">Kelola Artikel</Link>
          <Link to="/admin/tambah-artikel" className="active">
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
            <h1>Tambah Artikel</h1>
          </div>
          <Link to="/admin">← Kembali</Link>
        </header>

        <form className="article-editor-form" onSubmit={handleSubmit}>
          <label>Judul Artikel</label>
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSlug(makeSlug(e.target.value));
            }}
            placeholder="Masukkan judul artikel"
            required
          />

          <label>Slug URL</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="judul-artikel"
            required
          />

          <label>Ringkasan Artikel</label>
          <textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Tuliskan ringkasan artikel..."
            required
          />

          <div className="editor-divider">
            <h2>Pengaturan SEO</h2>
            <p>
              Atur judul dan deskripsi yang akan digunakan untuk mesin pencari
              seperti Google.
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

          <label>Gambar Sampul Artikel</label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleCoverChange}
          />

          {coverPreview && (
            <div className="cover-preview">
              <img src={coverPreview} alt="Preview gambar sampul" />
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(coverPreview);
                  setCoverImage(null);
                  setCoverPreview("");
                }}
              >
                Hapus Gambar
              </button>
            </div>
          )}

          <div className="editor-divider">
            <h2>Isi Artikel</h2>
            <p>Tambahkan subbab dan paragraf artikel.</p>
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
                placeholder="Contoh: Awal Mula Cerita"
              />

              <label>Paragraf</label>
              <textarea
                rows={6}
                value={section.paragraph}
                onChange={(e) =>
                  updateSection(index, "paragraph", e.target.value)
                }
                placeholder="Tuliskan isi bagian ini..."
              />

              {body.length > 1 && (
                <button type="button" onClick={() => removeSection(index)}>
                  Hapus Bagian
                </button>
              )}
            </div>
          ))}

          <button type="button" onClick={addSection}>
            + Tambah Bagian
          </button>

          <div className="editor-divider">
            <h2>Sumber Referensi</h2>
          </div>

          {sources.map((source, index) => (
            <input
              key={index}
              type="text"
              value={source}
              onChange={(e) => updateSource(index, e.target.value)}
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
            <p>
              Masukkan link postingan atau video yang berkaitan dengan artikel
              ini. Kolom boleh dikosongkan.
            </p>
          </div>

          <label>Link Instagram</label>
          <input
            type="url"
            value={instagramUrl}
            onChange={(e) => setInstagramUrl(e.target.value)}
            placeholder="https://www.instagram.com/p/..."
          />

          <label>Link Facebook</label>
          <input
            type="url"
            value={facebookUrl}
            onChange={(e) => setFacebookUrl(e.target.value)}
            placeholder="https://www.facebook.com/..."
          />

          <label>Link YouTube</label>
          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
          />

          <label>Link TikTok</label>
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

          {message && <p>{message}</p>}

          <button type="submit" disabled={loading || uploading}>
            {uploading
              ? "Mengunggah Gambar..."
              : loading
                ? "Menyimpan Artikel..."
                : "Simpan Artikel"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default AddArticle;
