import express from "express";
import pool from "../config/db.js";
import { SITE_URL } from "../seo/staticSeoData.js";

const router = express.Router();

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function absoluteUrl(pathOrUrl = "/") {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl.replace(/^https?:\/\/citraveller\.com/i, SITE_URL);
  }
  const clean = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${clean}`;
}

export function buildDynamicHeadTags({ title, description, canonical, ogImage, ogImageAlt, jsonLd }) {
  const safeTitle = escapeHtml(title || "CITraveller — Customized Tour Packages");
  const safeDesc = escapeHtml(
    (description || "Explore customized domestic and international tour packages with CITraveller.").slice(0, 155)
  );
  const safeCanonical = escapeHtml(absoluteUrl(canonical || "/"));
  const safeImage = escapeHtml(absoluteUrl(ogImage || "/og-hero.jpg"));
  const safeAlt = escapeHtml(ogImageAlt || title || "CITraveller Tour Packages");

  const ldScript = jsonLd
    ? `\n  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : "";

  return `
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <link rel="canonical" href="${safeCanonical}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:url" content="${safeCanonical}" />
  <meta property="og:image" content="${safeImage}" />
  <meta property="og:image:alt" content="${safeAlt}" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${safeImage}" />${ldScript}`;
}

/**
 * Lightweight dynamic metadata endpoint for newly-created CMS routes
 * between build-time prerender runs.
 * GET /api/seo-meta?path=/package/some-slug
 */
router.get("/api/seo-meta", async (req, res) => {
  const routePath = String(req.query.path || "/").split("?")[0];

  try {
    const pkgMatch = routePath.match(/^\/package\/([^/]+)$/);
    if (pkgMatch) {
      const slug = decodeURIComponent(pkgMatch[1]);
      const { rows } = await pool.query(
        `SELECT title, slug, description, destination, duration, price, discount, image
         FROM packages WHERE slug = $1 LIMIT 1`,
        [slug]
      );
      if (rows[0]) {
        const p = rows[0];
        const basePrice = Number(p.price || 0);
        const discount = Number(p.discount || 0);
        const sellingPrice = discount > 0 ? Math.round(basePrice * (1 - discount / 100)) : basePrice;
        const meta = {
          title: `${p.title} | CITraveller`,
          description: p.description || `${p.title} (${p.duration || "Customizable"}) tour package by CITraveller.`,
          canonical: `/package/${p.slug}`,
          ogImage: p.image ? (p.image.startsWith("/") ? p.image : `/uploads/${p.image}`) : "/og-hero.jpg",
          ogImageAlt: `${p.title} — CITraveller`,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "TouristTrip",
            name: p.title,
            description: p.description || p.title,
            url: absoluteUrl(`/package/${p.slug}`),
            offers: sellingPrice > 0 ? {
              "@type": "Offer",
              price: sellingPrice,
              priceCurrency: "INR",
              availability: "https://schema.org/InStock",
            } : undefined,
          },
        };
        return res.json({ ...meta, headHtml: buildDynamicHeadTags(meta) });
      }
    }

    const destMatch = routePath.match(/^\/destinations\/([^/]+)$/);
    if (destMatch) {
      const slug = decodeURIComponent(destMatch[1]);
      const { rows } = await pool.query(
        `SELECT name, slug, meta_title, meta_description, description, hero_subtitle, image_url
         FROM destinations WHERE LOWER(slug) = LOWER($1) LIMIT 1`,
        [slug]
      );
      if (rows[0]) {
        const d = rows[0];
        const rawImg = d.image_url || "";
        const ogImg = rawImg
          ? (/^https?:\/\//i.test(rawImg) || rawImg.startsWith("/") ? rawImg : `/uploads/${rawImg}`)
          : "/og-hero.jpg";
        const meta = {
          title: d.meta_title || `${d.name} Tour Packages – Best ${d.name} Holiday Deals | CITraveller`,
          description:
            d.meta_description ||
            d.hero_subtitle ||
            d.description ||
            `Explore customised ${d.name} tour packages with CITraveller.`,
          canonical: `/destinations/${d.slug}`,
          ogImage: ogImg,
          ogImageAlt: `${d.name} Tour Packages — CITraveller`,
        };
        return res.json({ ...meta, headHtml: buildDynamicHeadTags(meta) });
      }
    }

    const blogMatch = routePath.match(/^\/blogs\/([^/]+)$/);
    if (blogMatch) {
      const slug = decodeURIComponent(blogMatch[1]);
      const { rows } = await pool.query(
        `SELECT title, slug, excerpt, image FROM blogs WHERE slug = $1 AND status = 'published' LIMIT 1`,
        [slug]
      );
      if (rows[0]) {
        const b = rows[0];
        const meta = {
          title: `${b.title} | CITraveller Blog`,
          description: b.excerpt || b.title,
          canonical: `/blogs/${b.slug}`,
          ogImage: b.image || "/og-hero.jpg",
          ogImageAlt: `${b.title} — CITraveller`,
        };
        return res.json({ ...meta, headHtml: buildDynamicHeadTags(meta) });
      }
    }

    return res.status(404).json({ error: "No dynamic SEO metadata found for route." });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
