# Open Questions & Owner Confirmations Required

Per project rules, **no claims, ratings, counts, policies, or credentials have been fabricated**. Please confirm the items below so we can replace placeholders with verified business data.

## 1. Marketing Claims & Trust Metrics to Confirm
- [ ] **Years in Business:** `TrustRow.jsx` currently says **`9+ Years Industry Experience`**, while `AboutUs.jsx` says **`10+ Years Experience`**. We unified this behind a single constant (`BRAND_FACTS.yearsExperience` in `frontend/src/constants/brand.js`, currently set to `"9+ Years"`). Please confirm the exact verified number (e.g., `"9+ Years"` or `"10+ Years"`).
- [ ] **"200+ Destinations" Claim (`AboutUs.jsx`):** Currently the live site lists 12 destinations in navigation and 25 packages in `/tours`. Please confirm the accurate number of destinations you actively operate so Meta Ads and Google don't flag misleading claims.
- [ ] **"5000+ Happy Travelers" Claim (`AboutUs.jsx` & `DestinationDetails.jsx`):** Please confirm whether you have verifiable records supporting `"5000+"` or provide the exact verified number.
- [ ] **"Up to 50% OFF!" Claim (`Footer.jsx` & promo banners):** Live packages currently show 5%–15% discounts. Please confirm whether to change this to `"Exclusive Travel Deals & Custom Savings"` (recommended for Meta Ads compliance) or confirm a real maximum discount percentage.
- [ ] **Hardcoded Aggregate Rating (`4.8 / 250 reviews`):** Previously hardcoded in `schema.js` (`reviewSchema` and `localBusinessSchema`) and `DestinationDetails.jsx` (`⭐ 4.8 Rated`). We removed hardcoded fake ratings from schema until real verified review data is supplied. Please provide your official Google Business Profile rating & review count (or add real reviews in the CMS).

## 2. Content, Policies & CMS Data to Supply
- [ ] **Real Customer Reviews / Testimonials:** Provide verified customer reviews (name, trip taken, date, rating, review text, optional photo) to populate the CMS `reviews` table.
- [ ] **Standard Cancellation & Refund Policy Summary:** We added a data-driven Cancellation & Refund Policy box on package pages that renders from package policy fields or falls back to a clear summary linking to `/terms-and-conditions`. Please confirm the exact tiered cancellation slabs (e.g., 30+ days, 15–29 days, <15 days before departure).
- [ ] **WhatsApp Number Discrepancy:** `docker-compose.yml` defaults `VITE_WHATSAPP_NUMBER` to `917588800770`, while `frontend/src/app/config.js` and `PackageQuoteForm.jsx` hardcode `917030306620`. Please confirm which WhatsApp number is the official live business number.
- [ ] **CMS Package Data Cleanup (Database):** Some typos observed on live cards (`"Thekaddy"`, `"Alleppy"`, `"1N Thekkaddy, 1N Thekkady"`, `"Kerala Nature escape"`, `/package/bali-honeymoon-gateway` slug) live inside the PostgreSQL database rows. We added frontend display normalization where safe, but please also update those strings in the `/admin` dashboard.
- [ ] **Published Blogs in DB:** Live `/api/blogs` embeds a large base64 JPEG inside the JSON response for blog ID 9 (`Ultimate Monsoon Travel Guide 2026`). Re-uploading blog cover images as files under `/uploads/` will significantly speed up `/blogs`.

## 3. Infrastructure & Credentials (Needed for Phases 3, 4 & 6)
- [ ] **Phase 3 Approval:** Please review `/docs/enhancement-plan.md` and confirm approval of **Option A (Vite Prerender/SSG + Nginx + dynamic meta fallback)** before we start Phase 3.
- [ ] **Cloudflare Redirect Rule:** We added the `citraveller.com` → `https://www.citraveller.com` 301 redirect in `frontend/nginx.conf`, and recommend also enabling a Cloudflare Redirect Rule at the edge so non-www redirects happen before hitting origin.
- [ ] **Phase 4 Meta Ads Credentials:** Confirm Meta Pixel ID (`867438419732514` currently in `index.html`), provide Conversions API (CAPI) Access Token (via `.env` on server — never in git), and confirm Cloudflare Turnstile site/secret keys if you prefer Turnstile over honeypot spam protection.
- [ ] **Phase 6 (Optional) Razorpay Test Keys:** If you want Phase 6 implemented, confirm whether to include it behind `VITE_ENABLE_SEAT_LOCK=false`.
