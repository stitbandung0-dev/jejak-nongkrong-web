import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const env = loadEnv("production", process.cwd(), "VITE_");

const supabaseUrl = process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL;

const supabaseKey =
  process.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Konfigurasi Supabase tidak ditemukan.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

const siteUrl = "https://jejak-nongkrong-web.pages.dev";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function generateArticlePages() {
  const distIndexPath = path.resolve("dist/index.html");
  const template = await readFile(distIndexPath, "utf8");

  const { data: articles, error } = await supabase
    .from("articles")
    .select(
      "id, title, excerpt, seo_title, seo_description, cover_image_url, status, published_at, updated_at",
    )
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString());

  if (error) {
    throw new Error(`Gagal mengambil artikel: ${error.message}`);
  }

  const articlesDirectory = path.resolve("dist/artikel");

  await rm(articlesDirectory, { recursive: true, force: true });

  for (const article of articles || []) {
    const articlePath = `/artikel/${encodeURIComponent(article.id)}`;
    const articleUrl = `${siteUrl}${articlePath}`;

    const title =
      article.seo_title?.trim() || `${article.title} | Jejak Nongkrong`;

    const description =
      article.seo_description?.trim() ||
      article.excerpt?.trim() ||
      "Baca cerita menarik dan temukan hal baru bersama Jejak Nongkrong.";

    const safeTitle = escapeHtml(title);
    const safeDescription = escapeHtml(description);
    const safeUrl = escapeHtml(articleUrl);
    const socialPreviewImage =
      article.id === "ef3373f5-0f4a-4704-9a48-fd6134d7f95e"
        ? "https://jejak-nongkrong-web.pages.dev/previews/Meja%20Belajar%20Melawan%20Prokrastinasi.jpg"
        : article.cover_image_url;

    const safeImage = socialPreviewImage ? escapeHtml(socialPreviewImage) : "";
    // Structured Data: Article
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: description,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": articleUrl,
      },
      datePublished: article.published_at,
      dateModified: article.updated_at || article.published_at,
      publisher: {
        "@id": `${siteUrl}/#organization`,
      },
    };

    if (socialPreviewImage) {
      articleSchema.image = [socialPreviewImage];
    }

    const articleSchemaTag = `
    <script type="application/ld+json">
    ${JSON.stringify(articleSchema).replace(/</g, "\\u003c")}
    </script>`;
    // Structured Data: BreadcrumbList
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Beranda",
          item: `${siteUrl}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: article.title,
          item: articleUrl,
        },
      ],
    };

    const breadcrumbSchemaTag = `
    <script type="application/ld+json">
    ${JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c")}
    </script>`;

    let html = template;
    // Hapus canonical bawaan homepage dari template
    html = html.replace(/<link\s+rel="canonical"[^>]*\/>/g, "");

    // Hapus metadata gambar bawaan homepage
    html = html.replace(
      /<meta\s+(?:property="og:image(?::(?:secure_url|type|width|height|alt))?"|name="twitter:image(?::alt)?")[^>]*\/>/g,
      "",
    );

    const replacements = [
      [/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`],
      [
        /<meta\s+name="description"[\s\S]*?\/>/,
        `<meta name="description" content="${safeDescription}" />`,
      ],
      [
        /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
        '<meta property="og:type" content="article" />',
      ],
      [
        /<meta\s+property="og:title"[\s\S]*?\/>/,
        `<meta property="og:title" content="${safeTitle}" />`,
      ],
      [
        /<meta\s+property="og:description"[\s\S]*?\/>/,
        `<meta property="og:description" content="${safeDescription}" />`,
      ],
      [
        /<meta\s+property="og:url"[\s\S]*?\/>/,
        `<meta property="og:url" content="${safeUrl}" />`,
      ],
      [
        /<meta\s+name="twitter:card"[\s\S]*?\/>/,
        '<meta name="twitter:card" content="summary_large_image" />',
      ],
      [
        /<meta\s+name="twitter:title"[\s\S]*?\/>/,
        `<meta name="twitter:title" content="${safeTitle}" />`,
      ],
      [
        /<meta\s+name="twitter:description"[\s\S]*?\/>/,
        `<meta name="twitter:description" content="${safeDescription}" />`,
      ],
    ];

    for (const [pattern, replacement] of replacements) {
      html = html.replace(pattern, replacement);
    }

    const canonicalTag = `<link rel="canonical" href="${safeUrl}" />`;
    const isOptimizedPreview =
      article.id === "ef3373f5-0f4a-4704-9a48-fd6134d7f95e";

    const imageTags = safeImage
      ? `
    <meta property="og:image" content="${safeImage}" />
    ${
      isOptimizedPreview
        ? `
    <meta property="og:image:secure_url" content="${safeImage}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1672" />
    <meta property="og:image:height" content="941" />
    <meta property="og:image:alt" content="${safeTitle}" />`
        : ""
    }
    <meta name="twitter:image" content="${safeImage}" />
    ${
      isOptimizedPreview
        ? `<meta name="twitter:image:alt" content="${safeTitle}" />`
        : ""
    }`
      : "";

    html = html.replace(
      "</head>",
      `    ${canonicalTag}${imageTags}${articleSchemaTag}${breadcrumbSchemaTag}\n  </head>`,
    );

    const outputDirectory = path.join(
      articlesDirectory,
      encodeURIComponent(article.id),
    );

    await mkdir(outputDirectory, { recursive: true });

    await writeFile(path.join(outputDirectory, "index.html"), html, "utf8");
  }

  console.log(
    `Prerender berhasil: ${(articles || []).length} halaman artikel dibuat.`,
  );
}

generateArticlePages().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
