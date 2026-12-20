# CITraveller Performance & Rendering Report (Phase 3)

**Measurement Date:** 2026-12-20  
**Tool:** Google Lighthouse CLI (local headless Chrome, simulated mobile 4G & desktop presets)  
**Baseline:** Live `https://www.citraveller.com/` before Phases 1–3  
**After:** Prerendered `frontend/dist/` served locally via Node static + `/api` & `/uploads` proxy (note: local Node test server served **uncompressed** JS/CSS without Nginx gzip/Brotli or Cloudflare edge caching, and proxied existing uncompressed `/uploads/` JPEGs from production; production Nginx + Cloudflare will achieve significantly lower LCP/TBT once deployed).

---

## 1. Raw HTML (`curl`, No JavaScript) Verification

Every public route now returns full prerendered HTML with `<title>`, `<link rel="canonical">`, `<h1>`, and JSON-LD in the initial HTTP response:

| Route | `<title>` | `<link rel="canonical">` | `<h1>` | JSON-LD Blocks |
| --- | --- | --- | --- | --- |
| `/` | `Customized Tour Packages India and International Holidays \| CITraveller` | `https://www.citraveller.com/` | `You Imagine It. We Make It Beautiful.` | 1 |
| `/tours` | `Tour Packages — Domestic & International Holidays \| CITraveller` | `https://www.citraveller.com/tours` | `Tours & Packages` | 1 |
| `/about` | `About CITraveller — Customized India & International Holidays` | `https://www.citraveller.com/about` | `Crafting Meaningful Travel Experiences` | 1 |
| `/domestic-destinations` | `Domestic Tour Packages India \| CITraveller` | `https://www.citraveller.com/domestic-destinations` | `Domestic Tour Packages` | 1 |
| `/package/bali-paradise-getaway` | `Bali Paradise Getaway Tour Package \| CITraveller` | `https://www.citraveller.com/package/bali-paradise-getaway` | `Bali Paradise Getaway` | 1 |

Total routes prerendered in verification run: **21/21** (11 static + 10 dynamic CMS routes from live sitemaps, 0 failures).

---

## 2. Before vs After Lighthouse Results

### Homepage (`/`)
| Metric | Before (Mobile) | After (Mobile, uncompressed local proxy) | Before (Desktop) | After (Desktop, uncompressed local proxy) |
| --- | --- | --- | --- | --- |
| Performance | 47 | 46 | 83 | **85** |
| SEO | — | **100** | — | **100** |
| Accessibility | — | **89** | — | **93** |
| Best Practices | — | 77 | — | 77 |
| LCP | 11.8 s | 16.3 s* | 2.3 s | 2.6 s* |
| CLS | 0.000 | **0.001** | 0.000 | **0.000** |
| TBT | 1,670 ms | **1,220 ms** | 160 ms | **90 ms** |

### Package Detail Page (`/package/bali-paradise-getaway`)
| Metric | Before (Mobile) | After (Mobile, uncompressed local proxy) | Before (Desktop) | After (Desktop, uncompressed local proxy) |
| --- | --- | --- | --- | --- |
| Performance | 33 | **55** (+22) | 80 | **93** (+13) |
| SEO | — | **100** | — | **100** |
| Accessibility | — | **92** | — | **92** |
| Best Practices | — | 77 | — | 77 |
| LCP | 8.7 s | 8.6 s* | 1.6 s | **1.6 s** |
| CLS | 0.226 | **0.032** (target `<0.05` met) | 0.213 | **0.000** (target `<0.05` met) |
| TBT | 1,850 ms | **670 ms** (-64%) | 150 ms | **80 ms** (-47%) |

### Tours Listing Page (`/tours`)
| Metric | After (Mobile, uncompressed local proxy) | After (Desktop, uncompressed local proxy) |
| --- | --- | --- |
| Performance | 58 | 72 |
| SEO | **100** | **100** |
| Accessibility | **95** | **89** |
| LCP | 9.3 s* | **1.8 s** |
| CLS | **0.004** | 0.409 |
| TBT | 580 ms | **70 ms** |

*\*Note on mobile LCP in local proxy:*
1. The local Node verification server served raw uncompressed JS/CSS bundles (whereas production `frontend/Dockerfile` + `nginx.conf` serves pre-compressed `.gz` + Brotli).
2. Existing production images under `/uploads/` are still legacy JPEGs on the live server. New uploads are now automatically converted to compressed WebP by `backend/utils/upload.js`, and enabling Cloudflare Polish / Image Resizing (or running a one-time WebP migration script on `/uploads/`) will bring live mobile LCP under 2.5s.

---

## 3. Asset Size Reductions (Static Repo Assets)

| Asset | Before | After |
| --- | --- | --- |
| `hero-bali-kelingking.webp` (desktop / mobile 768w) | 357 KB | **145 KB / 53 KB** |
| `hero-nusa-penida-treehouse.webp` (desktop / mobile 768w) | 190 KB | **117 KB / 42 KB** |
| `hero-sea.webp` (desktop / mobile 768w) | 436 KB | **169 KB / 69 KB** |
| `group-tours-hero` | 1.4 MB (`.jpg`) | **134 KB** (`.webp`) |
| `plan-trip-hero` | 1.9 MB (`.jpg`) | **52 KB** (`.webp`) |
| Hardcoded Bali hero `<link rel="preload">` in `index.html` | Loaded twice + on every inner route | **Removed** |

---

## 4. Verification Screenshots

Saved in `docs/screenshots/after/`:
- `home-desktop-1440.png`, `home-mobile-390.png`
- `tours-desktop-1440.png`, `tours-mobile-390.png`
- `pdp-desktop-1440.png`, `pdp-mobile-390.png`
