import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "../config/db.js";
import { SITE_URL } from "../seo/staticSeoData.js";
import { ensureGuidesTable } from "./guides.js";
import { ensureCleanBlogSlugs } from "./blogs.js";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEGACY_TS_SUFFIX = /-(\d{10,14})$/;

let cachedShellHtml = "";
let cachedShellAt = 0;
const SHELL_TTL_MS = 60 * 1000;

export function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHtml(value = "") {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function absoluteUrl(pathOrUrl = "/") {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl.replace(/^https?:\/\/citraveller\.com/i, SITE_URL);
  }
  const clean = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${clean}`;
}

function resolveImgUrl(raw) {
  if (!raw || /^data:/i.test(raw)) return absoluteUrl("/og-hero.jpg");
  if (/^https?:\/\//i.test(raw)) return absoluteUrl(raw);
  if (raw.startsWith("/")) return absoluteUrl(raw);
  return absoluteUrl(`/uploads/${raw}`);
}

function parseJson(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function organizationNode() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${SITE_URL}/#organization`,
    name: "Celebrate India Traveller",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/favicon.png`,
    telephone: "+917030306620",
    email: "info@citraveller.com",
  };
}

function breadcrumbNode(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildDynamicHeadTags({
  title,
  description,
  canonical,
  ogImage,
  ogImageAlt,
  ogType = "website",
  robots = "index, follow",
  jsonLd,
}) {
  const safeTitle = escapeHtml(title || "CITraveller — Customized Tour Packages");
  const safeDesc = escapeHtml(
    stripHtml(description || "Explore customized domestic and international tour packages with CITraveller.").slice(0, 160)
  );
  const safeCanonical = escapeHtml(absoluteUrl(canonical || "/"));
  const safeImage = escapeHtml(resolveImgUrl(ogImage));
  const safeAlt = escapeHtml(ogImageAlt || title || "CITraveller Tour Packages");
  const safeRobots = escapeHtml(robots);

  const schemas = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : jsonLd ? [jsonLd] : [];
  const ldScript = schemas.length
    ? `\n  <script type="application/ld+json">${JSON.stringify(
        schemas.length === 1 ? schemas[0] : { "@context": "https://schema.org", "@graph": schemas }
      ).replace(/<\//g, "<\\/")}</script>`
    : "";

  return `
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <meta name="robots" content="${safeRobots}" />
  <link rel="canonical" href="${safeCanonical}" />
  <meta property="og:type" content="${escapeHtml(ogType)}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:url" content="${safeCanonical}" />
  <meta property="og:image" content="${safeImage}" />
  <meta property="og:image:alt" content="${safeAlt}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${safeImage}" />${ldScript}`;
}

export function injectSeoIntoHtml(baseHtml, { headHtml, bodyHtml }) {
  // Strip existing per-page SEO tags and homepage JSON-LD so there are never duplicates
  let html = String(baseHtml || "<!doctype html><html lang=\"en\"><head></head><body><div id=\"root\"></div></body></html>")
    .replace(/<title[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/<meta[^>]+name=["'](?:description|robots|twitter:[^"']+)["'][^>]*>/gi, "")
    .replace(/<meta[^>]+property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, "")
    .replace(/<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");

  html = html.replace(/<\/head>/i, `${headHtml}\n</head>`);

  if (bodyHtml) {
    // Replace existing #root contents (which may contain prerendered homepage markup)
    if (/<div id="root">[\s\S]*?<\/div>\s*(?=<script|<\/body>)/i.test(html)) {
      html = html.replace(
        /<div id="root">[\s\S]*?<\/div>(\s*(?=<script|<\/body>))/i,
        `<div id="root">${bodyHtml}</div>$1`
      );
    } else {
      html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${bodyHtml}</div>`);
    }
  }
  return html;
}

async function getBaseHtmlShell() {
  const now = Date.now();
  if (cachedShellHtml && now - cachedShellAt < SHELL_TTL_MS) {
    return cachedShellHtml;
  }

  // 1. Try local built dist/index.html first (local dev or shared mount)
  const localCandidates = [
    process.env.FRONTEND_INDEX_HTML,
    path.resolve(__dirname, "../../frontend/dist/index.html"),
    "/app/frontend-dist/index.html",
  ].filter(Boolean);

  for (const filePath of localCandidates) {
    try {
      if (fs.existsSync(filePath)) {
        cachedShellHtml = fs.readFileSync(filePath, "utf8");
        cachedShellAt = now;
        return cachedShellHtml;
      }
    } catch {
      // continue to HTTP fallback
    }
  }

  // 2. Fetch live shell from internal frontend nginx container in Docker
  const shellUrl = process.env.FRONTEND_SHELL_URL || "http://citraveller_frontend/index.html";
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const resp = await fetch(shellUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (resp.ok) {
      cachedShellHtml = await resp.text();
      cachedShellAt = now;
      return cachedShellHtml;
    }
  } catch {
    // fall back to minimal valid HTML shell if frontend container unreachable
  }

  return `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head><body><div id="root"></div></body></html>`;
}

async function sendSsrResponse(res, { status = 200, meta, bodyHtml }) {
  const baseHtml = await getBaseHtmlShell();
  const headHtml = buildDynamicHeadTags(meta);
  const finalHtml = injectSeoIntoHtml(baseHtml, { headHtml, bodyHtml });
  res.status(status).type("text/html; charset=utf-8").send(finalHtml);
}

function notFoundPayload(routePath) {
  return {
    status: 404,
    meta: {
      title: "Page Not Found | CITraveller",
      description: "The page you requested could not be found. Browse our domestic and international tour packages.",
      canonical: routePath,
      robots: "noindex, follow",
    },
    bodyHtml: `<main style="max-width:720px;margin:80px auto;padding:24px;font-family:sans-serif"><h1>Page Not Found</h1><p>We could not find the requested travel page. <a href="/tours">Explore all tour packages</a> or <a href="/">return home</a>.</p></main>`,
  };
}

// =============================================================================
//  DYNAMIC SSR HTML ROUTES (proxied from Nginx /ssr/*)
// =============================================================================

router.get("/ssr/package/:slug", async (req, res) => {
  try {
    const slug = decodeURIComponent(req.params.slug);
    const { rows } = await pool.query(
      `SELECT id, title, slug, description, destination, days, nights, price, discount,
              image, itinerary, inclusions, exclusions, package_type
       FROM packages WHERE slug = $1 LIMIT 1`,
      [slug]
    );
    const p = rows[0];
    if (!p) return sendSsrResponse(res, notFoundPayload(`/package/${slug}`));

    const basePrice = Number(p.price || 0);
    const discount = Number(p.discount || 0);
    const sellingPrice = discount > 0 && basePrice > 0 ? Math.round(basePrice * (1 - discount / 100)) : basePrice;
    const days = Number(p.days || 0);
    const nights = Number(p.nights || (days > 0 ? days - 1 : 0));
    const durationText = days > 0 ? `${days} Days / ${nights} Nights` : "";
    const itinerary = parseJson(p.itinerary, []);
    const inclusions = parseJson(p.inclusions, []);
    const desc = stripHtml(p.description) || `${p.title} (${durationText || "Customisable"}) tour package by CITraveller.`;

    const meta = {
      title: `${p.title} Tour Package | CITraveller`,
      description: desc.slice(0, 155),
      canonical: `/package/${p.slug}`,
      ogImage: p.image,
      ogImageAlt: `${p.title} — CITraveller`,
      jsonLd: [
        organizationNode(),
        breadcrumbNode([
          { name: "Home", path: "/" },
          { name: "Tours", path: "/tours" },
          { name: p.title, path: `/package/${p.slug}` },
        ]),
        {
          "@context": "https://schema.org",
          "@type": ["Product", "TouristTrip"],
          name: p.title,
          description: desc.slice(0, 260),
          image: resolveImgUrl(p.image),
          brand: { "@type": "Brand", name: "Celebrate India Traveller" },
          provider: { "@id": `${SITE_URL}/#organization` },
          offers: sellingPrice > 0
            ? {
                "@type": "Offer",
                price: sellingPrice,
                priceCurrency: "INR",
                availability: "https://schema.org/InStock",
                url: absoluteUrl(`/package/${p.slug}`),
              }
            : undefined,
        },
      ],
    };

    const daysHtml = Array.isArray(itinerary) && itinerary.length
      ? `<section><h2>Day-by-Day Itinerary</h2>${itinerary
          .map((d, i) => `<article><h3>Day ${d.day || i + 1}: ${escapeHtml(d.title || "")}</h3><p>${escapeHtml(stripHtml(d.description || ""))}</p></article>`)
          .join("")}</section>`
      : "";
    const incHtml = Array.isArray(inclusions) && inclusions.length
      ? `<section><h2>Inclusions</h2><ul>${inclusions.map((i) => `<li>${escapeHtml(stripHtml(i))}</li>`).join("")}</ul></section>`
      : "";

    const bodyHtml = `<main><h1>${escapeHtml(p.title)}</h1>${durationText ? `<p>${escapeHtml(durationText)}</p>` : ""}${sellingPrice > 0 ? `<p>Starting from INR ${sellingPrice.toLocaleString("en-IN")} per person</p>` : ""}<p>${escapeHtml(desc)}</p>${daysHtml}${incHtml}</main>`;

    return sendSsrResponse(res, { status: 200, meta, bodyHtml });
  } catch (err) {
    return sendSsrResponse(res, notFoundPayload(req.path));
  }
});

router.get("/ssr/destinations/:slug", async (req, res) => {
  try {
    const slug = decodeURIComponent(req.params.slug);
    const { rows } = await pool.query(
      `SELECT id, name, slug, country, destination_type, description, about_description,
              meta_title, meta_description, hero_title, hero_subtitle, image_url, starting_price,
              sub_destinations, guide_sections
       FROM destinations WHERE LOWER(slug) = LOWER($1) LIMIT 1`,
      [slug]
    );
    const d = rows[0];
    if (!d) return sendSsrResponse(res, notFoundPayload(`/destinations/${slug}`));

    const [pkgRes, faqRes] = await Promise.all([
      pool.query(
        `SELECT title, slug, days, nights, price, discount FROM packages
         WHERE destination_id = $1 OR $1 = ANY(destination_ids) OR LOWER(destination) = LOWER($2)
         ORDER BY id DESC LIMIT 20`,
        [d.id, d.name]
      ).catch(() => ({ rows: [] })),
      pool.query(
        `SELECT question, answer FROM destination_faqs WHERE destination_id = $1 AND is_active = true ORDER BY sort_order ASC`,
        [d.id]
      ).catch(() => ({ rows: [] })),
    ]);

    const title = d.meta_title || `${d.name} Tour Packages | CITraveller`;
    const desc = stripHtml(d.meta_description || d.hero_subtitle || d.description) ||
      `Explore customised ${d.name} tour packages with CITraveller.`;
    const h1 = d.hero_title || `${d.name} Tour Packages`;
    const isIntl = String(d.destination_type || "").toLowerCase() === "international";

    const schemas = [
      organizationNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: isIntl ? "International Tours" : "Domestic Tours", path: isIntl ? "/international-destinations" : "/domestic-destinations" },
        { name: d.name, path: `/destinations/${d.slug}` },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "TouristTrip",
        name: `${d.name} Tour Packages`,
        description: desc.slice(0, 260),
        image: resolveImgUrl(d.image_url),
        provider: { "@id": `${SITE_URL}/#organization` },
      },
    ];
    if (faqRes.rows.length > 0) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqRes.rows.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      });
    }

    const pkgListHtml = pkgRes.rows.length
      ? `<section><h2>${escapeHtml(d.name)} Tour Packages</h2><ul>${pkgRes.rows
          .map((p) => `<li><a href="/package/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`)
          .join("")}</ul></section>`
      : "";

    const bodyHtml = `<main><h1>${escapeHtml(h1)}</h1><p>${escapeHtml(desc)}</p>${pkgListHtml}</main>`;

    return sendSsrResponse(res, {
      status: 200,
      meta: {
        title,
        description: desc.slice(0, 155),
        canonical: `/destinations/${d.slug}`,
        ogImage: d.image_url,
        ogImageAlt: `${d.name} Tour Packages — CITraveller`,
        jsonLd: schemas,
      },
      bodyHtml,
    });
  } catch {
    return sendSsrResponse(res, notFoundPayload(req.path));
  }
});

router.get("/ssr/promos/:slug", async (req, res) => {
  try {
    const slug = decodeURIComponent(req.params.slug);
    const { rows } = await pool.query(
      `SELECT title, slug, meta_title, meta_description, hero_title, hero_subtitle, hero_image
       FROM promo_pages WHERE LOWER(slug) = LOWER($1) AND status = 'published' LIMIT 1`,
      [slug]
    );
    const p = rows[0];
    if (!p) return sendSsrResponse(res, notFoundPayload(`/promos/${slug}`));

    const title = p.meta_title || `${p.hero_title || p.title} | CITraveller`;
    const desc = stripHtml(p.meta_description || p.hero_subtitle) || `Explore ${p.title} offers on CITraveller.`;

    return sendSsrResponse(res, {
      status: 200,
      meta: {
        title,
        description: desc.slice(0, 155),
        canonical: `/promos/${p.slug}`,
        ogImage: p.hero_image,
        ogImageAlt: `${p.title} — CITraveller`,
        jsonLd: [
          organizationNode(),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: p.title, path: `/promos/${p.slug}` },
          ]),
        ],
      },
      bodyHtml: `<main><h1>${escapeHtml(p.hero_title || p.title)}</h1><p>${escapeHtml(desc)}</p></main>`,
    });
  } catch {
    return sendSsrResponse(res, notFoundPayload(req.path));
  }
});

router.get("/ssr/blogs/:slug", async (req, res) => {
  try {
    await ensureCleanBlogSlugs();
    const slug = decodeURIComponent(req.params.slug);
    let { rows } = await pool.query(
      `SELECT id, title, slug, description, content, image, author, created_at, updated_at
       FROM blogs WHERE slug = $1 AND status = 'published' LIMIT 1`,
      [slug]
    );

    // 301 redirect legacy unix-timestamp blog slugs to their clean canonical slug
    if (!rows[0] && LEGACY_TS_SUFFIX.test(slug)) {
      const cleanSlug = slug.replace(LEGACY_TS_SUFFIX, "");
      const cleanRes = await pool.query(
        `SELECT slug FROM blogs WHERE slug = $1 AND status = 'published' LIMIT 1`,
        [cleanSlug]
      );
      if (cleanRes.rows[0]) {
        return res.redirect(301, absoluteUrl(`/blogs/${cleanRes.rows[0].slug}`));
      }
    }

    const b = rows[0];
    if (!b) return sendSsrResponse(res, notFoundPayload(`/blogs/${slug}`));

    // If DB still holds a legacy timestamp slug, redirect to clean slug once migrated
    const desc = stripHtml(b.description || b.content || b.title).slice(0, 155);
    const meta = {
      title: `${b.title} | CITraveller Blog`,
      description: desc,
      canonical: `/blogs/${b.slug}`,
      ogImage: b.image,
      ogImageAlt: `${b.title} — CITraveller`,
      ogType: "article",
      jsonLd: [
        organizationNode(),
        breadcrumbNode([
          { name: "Home", path: "/" },
          { name: "Blogs", path: "/blogs" },
          { name: b.title, path: `/blogs/${b.slug}` },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: b.title,
          description: desc,
          image: resolveImgUrl(b.image),
          url: absoluteUrl(`/blogs/${b.slug}`),
          author: { "@type": "Organization", name: b.author || "Celebrate India Traveller" },
          publisher: { "@id": `${SITE_URL}/#organization` },
          datePublished: b.created_at ? new Date(b.created_at).toISOString() : undefined,
          dateModified: b.updated_at ? new Date(b.updated_at).toISOString() : undefined,
        },
      ],
    };

    const bodyHtml = `<main><article><h1>${escapeHtml(b.title)}</h1><p>${escapeHtml(desc)}</p><div>${escapeHtml(stripHtml(b.content || "").slice(0, 2000))}</div></article></main>`;
    return sendSsrResponse(res, { status: 200, meta, bodyHtml });
  } catch {
    return sendSsrResponse(res, notFoundPayload(req.path));
  }
});

router.get("/ssr/guides/:slug", async (req, res) => {
  try {
    await ensureGuidesTable();
    const slug = decodeURIComponent(req.params.slug);
    const { rows } = await pool.query(
      `SELECT * FROM travel_guides WHERE slug = $1 AND is_published = true LIMIT 1`,
      [slug]
    );
    const g = rows[0];
    if (!g) return sendSsrResponse(res, notFoundPayload(`/guides/${slug}`));

    const content = parseJson(g.content_json, {});
    const h1 = g.h1 || g.title;
    const desc = stripHtml(g.meta_description || g.intro || h1).slice(0, 155);
    const faqs = Array.isArray(content.faqs) ? content.faqs : [];

    const schemas = [
      organizationNode(),
      breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Travel Guides", path: "/guides" },
        { name: h1, path: `/guides/${g.slug}` },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: h1,
        description: desc,
        image: resolveImgUrl(g.cover_image),
        url: absoluteUrl(`/guides/${g.slug}`),
        author: { "@type": "Organization", name: g.author || "CITraveller Editorial Team" },
        publisher: { "@id": `${SITE_URL}/#organization` },
        datePublished: g.date_published || undefined,
        dateModified: g.date_modified || undefined,
      },
    ];
    if (faqs.length > 0) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs
          .map((f) => ({ q: f.question || f.q, a: f.answer || f.a }))
          .filter((f) => f.q && f.a)
          .map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
      });
    }

    const bodyHtml = `<main><article><h1>${escapeHtml(h1)}</h1><p>${escapeHtml(stripHtml(g.intro || desc))}</p></article></main>`;
    return sendSsrResponse(res, {
      status: 200,
      meta: {
        title: g.meta_title || g.title,
        description: desc,
        canonical: `/guides/${g.slug}`,
        ogImage: g.cover_image,
        ogImageAlt: g.cover_image_alt || h1,
        ogType: "article",
        jsonLd: schemas,
      },
      bodyHtml,
    });
  } catch {
    return sendSsrResponse(res, notFoundPayload(req.path));
  }
});

/**
 * Lightweight JSON dynamic metadata endpoint (kept for backward compatibility)
 * GET /api/seo-meta?path=/package/some-slug
 */
router.get("/api/seo-meta", async (req, res) => {
  const routePath = String(req.query.path || "/").split("?")[0];
  try {
    const pkgMatch = routePath.match(/^\/package\/([^/]+)$/);
    if (pkgMatch) {
      const slug = decodeURIComponent(pkgMatch[1]);
      const { rows } = await pool.query(
        `SELECT title, slug, description, destination, days, nights, price, discount, image
         FROM packages WHERE slug = $1 LIMIT 1`,
        [slug]
      );
      if (rows[0]) {
        const p = rows[0];
        const basePrice = Number(p.price || 0);
        const discount = Number(p.discount || 0);
        const sellingPrice = discount > 0 ? Math.round(basePrice * (1 - discount / 100)) : basePrice;
        const meta = {
          title: `${p.title} Tour Package | CITraveller`,
          description: stripHtml(p.description) || `${p.title} tour package by CITraveller.`,
          canonical: `/package/${p.slug}`,
          ogImage: resolveImgUrl(p.image),
          ogImageAlt: `${p.title} — CITraveller`,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "TouristTrip",
            name: p.title,
            description: stripHtml(p.description) || p.title,
            url: absoluteUrl(`/package/${p.slug}`),
            offers: sellingPrice > 0
              ? { "@type": "Offer", price: sellingPrice, priceCurrency: "INR", availability: "https://schema.org/InStock" }
              : undefined,
          },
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
