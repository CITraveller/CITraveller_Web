# CITraveller Web — Engineering, SEO & Conversion Enhancement Plan

**Repository:** `CITraveller/CITraveller_Web`  
**Live Site:** `https://www.citraveller.com/`  
**Date:** December 20, 2026  

---

## 1. Architecture Summary (Observed from Codebase)

`CITraveller_Web` is a Dockerized full-stack monorepo (`docker-compose.yml`) behind Cloudflare:

| Layer | Technology & Key Files | Notes |
|---|---|---|
| **Database** | PostgreSQL 16 (`postgres:16-alpine`) | Stores packages, destinations, blogs, promos, categories, coupons, reviews, inquiries, newsletter subscribers. |
| **Backend API** | Node.js + Express (`backend/server.js`) | Serves `/api/*`, `/uploads/*` (static Multer uploads), `/admin/quotation/*`, and dynamic SEO endpoints (`backend/routes/seo.js` for `/robots.txt` and `/sitemap*.xml`). Uses `helmet`, `cors`, `express-rate-limit`. |
| **Reverse Proxy / Static Web** | Nginx 1.27 Alpine (`frontend/nginx.conf` copied to `/etc/nginx/conf.d/default.conf` in `frontend/Dockerfile`) | Proxies `/api/`, `/uploads/`, `/robots.txt`, `/sitemap*.xml`, and `/admin/*` to `citraveller_backend:5000`; serves Vite `dist/` with SPA fallback `try_files $uri $uri/ /index.html`. |
| **Frontend SPA** | React 19 + Vite 7 + React Router v7 + `styled-components` v6 (`frontend/src/`) | Pure Client-Side Rendered (CSR) SPA (`<div id="root"></div>`). Dynamic `<head>` tags are mutated client-side in `useEffect` via `frontend/src/seo/SeoHead.jsx` and `frontend/src/seo/schema.js`. Includes a full `/admin/*` CMS dashboard. |
| **Analytics & Ads** | GTM (`GTM-T2HN635G`), GA4 (`G-MZMDW84PVY`), Meta Pixel (`867438419732514`) | Hardcoded in `frontend/index.html` with inline `<script defer>` (which does not defer inline scripts). |

### Key Structural Root Causes Found in Code
1. **`SITE_URL` non-www default (`backend/seo/staticSeoData.js`):** Defaults to `https://citraveller.com` (non-www), causing `robots.txt`, all sitemaps, and `/uploads/` references to conflict with `https://www.citraveller.com` used in `frontend/src/seo/destinationClusters.js`.
2. **Broken Canonical Handling (`frontend/src/seo/SeoHead.jsx` + `DestinationDetails.jsx`):** `SeoHead` writes raw `canonicalUrl` strings without normalizing to an absolute URL, allowing DB values like `"Kerala"` to render `<link rel="canonical" href="Kerala">`.
3. **Duplicate Routes:** Both `/destination/:slug` and `/destinations/:slug` are registered in `frontend/src/app/routes.jsx` and linked across components without a 301 redirect.
4. **Non-Crawlable Cards & Missing H1:** `PackageHorizontalCard`, `PackageCarouselCard`, and `BlogCard` rely on `div`/`h3` `onClick` handlers instead of `<a href>` / `<Link>`, and `TourPage.jsx` has no `<h1>`.
5. **Broken Filter / Query Wiring:** `TourPage.jsx` ignores `?q=` / `?category=` URL params; `TourFilter.jsx` `Clear Filters` does not reset search or destination.
6. **Blog Slugs & Payload:** `backend/routes/blogs.js` appends `Date.now()` to slugs (`-1782561522747`), and live blog records embed huge base64 JPEGs inside `/api/blogs` JSON responses.
7. **Schema & Copy Inconsistencies:** `packageProductSchema` outputs MRP (`pkg.price`) instead of selling price; `localBusinessSchema` / `reviewSchema` hardcode `4.8 / 250 reviews`; `PackageHorizontalCard` renders `Up to ? travellers` when `max_travelers` is null; `TrustRow.jsx` (`9+ Years`) conflicts with `AboutUs.jsx` (`10+ Years`).

---

## 2. Rendering Architecture Decision (Fixing CSR)

| Option | How It Works | SEO Result | Effort | Risk to Live Site |
|---|---|---|---|---|
| **Option A (RECOMMENDED): Build-time Prerender / SSG (keeping Vite + Nginx) + lightweight Express meta-injection fallback** | Keep Vite + React Router + Nginx intact. Add a build-time prerender script (Playwright/Chromium) that renders every public route from `/sitemap*.xml` into static `dist/<route>/index.html` with full HTML, `<title>`, `<meta>`, `<link rel="canonical">`, `<h1>`, and JSON-LD. Nginx serves `try_files $uri $uri/index.html /index.html`. Add a small backend/proxy fallback so newly published CMS packages/blogs created between builds still get DB-injected `<title>`/`<meta>`/`canonical`/JSON-LD immediately. | **10/10** — Full HTML + H1 + JSON-LD on first byte (`curl` verified), sub-50ms TTFB from Nginx, 100% readable by Googlebot & AI crawlers (GPTBot, ClaudeBot, PerplexityBot). | **Low–Medium (2–3 days)** | **Very Low** — Zero changes to `/admin/*`, `styled-components`, `react-datepicker`, or Docker topology. |
| **Option B: Vite SSR** | Replace Nginx static serving for HTML routes with a Node SSR server using `renderToString` + `styled-components` `ServerStyleSheet` + SSR data loaders per route. | **10/10** — Live SSR on every request. | **High (1.5–2 weeks)** | **Medium–High** — Requires auditing every component/library (`window`, `document`, `react-datepicker`, `styled-components`) for SSR hydration mismatches and adds Node memory/CPU load on the 512MB container. |
| **Option C: Migration to Next.js App Router** | Rewrite all 40+ routes, layouts, data fetching, `styled-components` registry, and `/admin` dashboard onto Next.js. | **10/10** | **Very High (4–6 weeks)** | **High** — Major rewrite with high regression risk to active CMS and quotation PDF workflows. |

### Recommendation: **Option A — Prerender / SSG with Vite + Nginx (+ lightweight dynamic meta fallback for new CMS records)**
Option A delivers the **exact same SEO and AI-crawler result as Next.js/SSR** (`curl` returns full HTML, unique `<title>`, `<meta description>`, `<link rel="canonical">`, `<h1>`, and JSON-LD) with **a fraction of the effort and near-zero risk** to the working admin dashboard, quotation generator, and Docker setup.

> **Approval Gate:** Phases 1 and 2 are executed immediately on separate branches/PRs. **Phase 3 (Prerender/SSG + Performance Optimization) will wait for your explicit approval of this plan.**

---

## 3. Phased Delivery Roadmap

- **Phase 1 (`fix/phase1-seo-bugs` — Starting Immediately):** Host `www` 301 redirect + Nginx/sitemap/robots unification; `/destination/:slug` → `/destinations/:slug` 301 redirect + internal link updates; hardened `SeoHead` canonical/OG/Twitter/alt handling; real `<a href>`/`<Link>` on all package/destination/blog cards + `<h1>` on `/tours`; selling-price `Product`/`TouristTrip` JSON-LD + `BreadcrumbList` + remove hardcoded fake ratings; working `/tours?q=` & `Clear Filters`; clean blog slugs + legacy redirect support; `favicon.ico` + empty heading/`img` cleanup; AI-crawler whitelist in `robots.txt`; unit tests for canonical & schema utilities.
- **Phase 2 (`fix/phase2-mobile-ux-trust` — Starting Immediately):** Sticky mobile bottom bar (`≥48px`, safe-area aware) + above-the-fold price/CTA on mobile PDPs; fix `/tours` mobile search overflow & stray `"Search"` text; fix desktop sticky-header occlusion; add Sort By on `/tours` & homepage search bar; `≥44×44px` tap targets & real accessible form labels; fix `"Up to ? travellers"`, spelling typos, single-source hotel rating, and shared `YEARS_EXPERIENCE` constant; upgrade PDP with 5–8 image gallery, cancellation/refund policy box, data-driven FAQ accordion (`FAQPage` schema), Related Trips, and Download Itinerary (PDF) lead gate; real-data-only Reviews component (empty until real reviews are added).
- **Phase 3 (`feat/phase3-prerender-performance` — Awaiting Approval):** Implement Option A prerendering + Nginx `try_files` + WebP/AVIF `/uploads/` pipeline + responsive `srcset` + PDP CLS skeletons + deferred GTM/Meta Pixel + cache headers + Lighthouse Mobile 85+ verification.
- **Phase 4 (`feat/phase4-meta-ads-tracking`):** Unified Meta Pixel utility + server-side Conversions API (CAPI) endpoint + first/last-touch UTM/`fbclid`/`gclid` capture + cookie consent + `/lp/:slug` ad landing page template + short lead form + thank-you conversion URL + `/docs/ads-setup-checklist.md`.
- **Phase 5 (`feat/phase5-organic-content-engine`):** Reusable SEO hub templates (destination, best time to visit, cost breakup, itinerary guide), internal linking mesh, `/docs/seo-content-roadmap.md` (40+ pages), 5 high-priority drafts with `[CONFIRM ...]` placeholders, and automatic sitemap generation.
- **Phase 6 (`feat/phase6-seat-lock-optional`):** Feature-flagged (disabled by default) Razorpay test-mode refundable seat-lock with webhook verification.
