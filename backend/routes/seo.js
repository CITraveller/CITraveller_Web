import express from "express";
import pool from "../config/db.js";
import { SITE_URL, staticBlogRoutes, staticSeoRoutes } from "../seo/staticSeoData.js";
import { ensureCleanBlogSlugs } from "./blogs.js";

const router = express.Router();
const today = () => new Date().toISOString().slice(0, 10);

function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function absolute(path) {
  if (/^https?:\/\//i.test(path)) {
    return path.replace(/^https?:\/\/citraveller\.com/i, SITE_URL);
  }
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function safeImageUrl(value) {
  if (!value || /^data:/i.test(value)) return undefined;
  if (/^https?:\/\//i.test(value)) return absolute(value);
  if (value.startsWith("/uploads/")) return absolute(value);
  return absolute(`/uploads/${value}`);
}

function urlSet(rows) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows
  .map((row) => `  <url>
    <loc>${escapeXml(absolute(row.path))}</loc>
    <lastmod>${escapeXml(row.lastmod || today())}</lastmod>
    <changefreq>${escapeXml(row.changefreq || "weekly")}</changefreq>
    <priority>${escapeXml(row.priority || "0.7")}</priority>${row.image ? `
    <image:image><image:loc>${escapeXml(row.image)}</image:loc></image:image>` : ""}
  </url>`)
  .join("\n")}
</urlset>`;
}

async function getPackageRows() {
  try {
    const result = await pool.query(
      `SELECT slug, image, created_at
       FROM packages
       WHERE slug IS NOT NULL AND slug <> ''
       ORDER BY created_at DESC NULLS LAST, id DESC
       LIMIT 5000`
    );
    return result.rows.map((row) => ({
      path: `/package/${row.slug}`,
      lastmod: (row.created_at || new Date()).toISOString().slice(0, 10),
      changefreq: "weekly",
      priority: "0.78",
      image: safeImageUrl(row.image),
    }));
  } catch {
    return [];
  }
}

async function getDestinationRows() {
  try {
    const result = await pool.query(
      `SELECT slug, image_url, created_at
       FROM destinations
       WHERE slug IS NOT NULL AND slug <> ''
       ORDER BY id ASC
       LIMIT 1000`
    );
    return result.rows.map((row) => ({
      path: `/destinations/${row.slug}`,
      lastmod: (row.created_at || new Date()).toISOString().slice(0, 10),
      changefreq: "weekly",
      priority: "0.85",
      image: safeImageUrl(row.image_url),
    }));
  } catch {
    return [];
  }
}

async function getBlogRows() {
  try {
    await ensureCleanBlogSlugs();
    const result = await pool.query(
      `SELECT slug, image, updated_at, created_at
       FROM blogs
       WHERE status = 'published' AND slug IS NOT NULL AND slug <> ''
       ORDER BY updated_at DESC NULLS LAST, created_at DESC
       LIMIT 5000`
    );
    return result.rows.map((row) => ({
      path: `/blogs/${row.slug}`,
      lastmod: (row.updated_at || row.created_at || new Date()).toISOString().slice(0, 10),
      changefreq: "monthly",
      priority: "0.72",
      image: safeImageUrl(row.image),
    }));
  } catch {
    return [];
  }
}

async function getPromoRows() {
  try {
    const result = await pool.query(
      `SELECT slug, updated_at, created_at
       FROM promo_pages
       WHERE status = 'published' AND slug IS NOT NULL AND slug <> ''
       ORDER BY updated_at DESC NULLS LAST`
    );
    return result.rows.map((row) => ({
      path: `/promos/${row.slug}`,
      lastmod: (row.updated_at || row.created_at || new Date()).toISOString().slice(0, 10),
      changefreq: "weekly",
      priority: "0.8",
    }));
  } catch {
    return [];
  }
}

router.get("/robots.txt", (_req, res) => {
  res.type("text/plain").send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /admindashboard
Disallow: /api/

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`);
});

router.get("/sitemap.xml", (_req, res) => {
  res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE_URL}/sitemap-destinations.xml</loc><lastmod>${today()}</lastmod></sitemap>
  <sitemap><loc>${SITE_URL}/sitemap-packages.xml</loc><lastmod>${today()}</lastmod></sitemap>
  <sitemap><loc>${SITE_URL}/sitemap-blogs.xml</loc><lastmod>${today()}</lastmod></sitemap>
  <sitemap><loc>${SITE_URL}/sitemap-images.xml</loc><lastmod>${today()}</lastmod></sitemap>
</sitemapindex>`);
});

async function getGuideRows() {
  try {
    const result = await pool.query(
      `SELECT slug, cover_image, updated_at, created_at
       FROM travel_guides
       WHERE is_published = true AND slug IS NOT NULL AND slug <> ''
       ORDER BY updated_at DESC NULLS LAST, id DESC
       LIMIT 2000`
    );
    return result.rows.map((row) => ({
      path: `/guides/${row.slug}`,
      lastmod: (row.updated_at || row.created_at || new Date()).toISOString().slice(0, 10),
      changefreq: "weekly",
      priority: "0.82",
      image: safeImageUrl(row.cover_image),
    }));
  } catch {
    return [];
  }
}

router.get("/sitemap-destinations.xml", async (_req, res) => {
  const [destRows, promoRows, guideRows] = await Promise.all([
    getDestinationRows(),
    getPromoRows(),
    getGuideRows(),
  ]);
  const seen = new Set();
  const merged = [...staticSeoRoutes, ...destRows, ...promoRows, ...guideRows, ...staticBlogRoutes].filter((row) => {
    if (seen.has(row.path)) return false;
    seen.add(row.path);
    return true;
  });
  res.type("application/xml").send(urlSet(merged));
});

router.get("/sitemap-packages.xml", async (_req, res) => {
  const rows = await getPackageRows();
  res.type("application/xml").send(urlSet(rows));
});

router.get("/sitemap-blogs.xml", async (_req, res) => {
  const rows = [...staticBlogRoutes, ...(await getBlogRows())];
  res.type("application/xml").send(urlSet(rows));
});

router.get("/sitemap-images.xml", async (_req, res) => {
  const [destRows, packageRows, blogRows] = await Promise.all([
    getDestinationRows(),
    getPackageRows(),
    getBlogRows(),
  ]);
  const rows = [...destRows, ...packageRows, ...blogRows].filter((row) => row.image);
  res.type("application/xml").send(urlSet(rows));
});

export default router;
