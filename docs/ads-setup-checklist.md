# Meta (Instagram & Facebook) Ads Setup Checklist — CITraveller

Use this checklist before launching paid Instagram/Facebook campaigns to `https://www.citraveller.com`.

---

## 1. Environment Variables to Configure on Production Server

Set these in your backend `.env` (never commit them to Git; see `.env.example`):
- `META_PIXEL_ID` — Your Meta Pixel ID (currently `867438419732514` in `frontend/index.html`; verify in Events Manager).
- `META_CAPI_ACCESS_TOKEN` — Generate in **Meta Events Manager → Data Sources → Pixel → Settings → Conversions API → Generate access token**.
- `META_TEST_EVENT_CODE` — Set temporarily while testing in **Events Manager → Test Events**; remove once live.
- `VITE_WHATSAPP_NUMBER` — Confirm official WhatsApp Business number (currently `917030306620`).

---

## 2. Domain Verification (Required for Aggregated Event Measurement)

1. Open **Meta Business Settings → Brand Safety and Suitability → Domains → Add → `citraveller.com`**.
2. Choose **DNS TXT Verification** (cleanest with Cloudflare): add the TXT record Meta provides in Cloudflare DNS (`@`).
3. Click **Verify Domain** and assign your Ad Account + Pixel as connected assets.

---

## 3. Pixel & Conversions API (CAPI) Deduplication Verification

All frontend events flow through `frontend/src/utils/tracking.js` with a shared `event_id` sent to both `fbq("track", ..., { eventID })` and `POST /api/tracking/meta-capi`:

| User Action | Standard Event | Browser Pixel | Server CAPI | Key Parameters |
| --- | --- | --- | --- | --- |
| Any page load | `PageView` | Yes | — | — |
| Package detail / `/lp/:slug` view | `ViewContent` | Yes | — | `content_ids`, `content_name`, `value`, `currency: "INR"` |
| `/tours` search | `Search` | Yes | — | `search_string`, `content_category` |
| Quote / LP form submit | `Lead` | Yes | Yes (hashed email/phone + `fbp`/`fbc` + `event_id`) | `content_name`, `value`, `currency: "INR"` |
| WhatsApp / Call click | `Contact` | Yes | Yes (`fbp`/`fbc` + `event_id`) | `contact_channel`, `content_name` |

**Verification steps:**
1. Set `META_TEST_EVENT_CODE` in backend `.env`, restart backend.
2. Open **Events Manager → Test Events** and visit `https://www.citraveller.com/lp/bali-paradise-getaway?utm_source=instagram&utm_medium=paid_social&utm_campaign=test`.
3. Submit a test inquiry and click WhatsApp.
4. Confirm both **Browser** and **Server** events appear with status **Deduplicated** and Event Match Quality ≥ 6.0.
5. Remove `META_TEST_EVENT_CODE` before scaling spend.

---

## 4. Aggregated Event Measurement (Priority Order)

In **Events Manager → Aggregated Event Measurement → Web Event Configurations** for `citraveller.com`, prioritize from highest to lowest:
1. `Purchase` (when Phase 6 seat-lock is enabled)
2. `InitiateCheckout` (when Phase 6 seat-lock is enabled)
3. `Lead` (Quote / LP form submission + `/thank-you` custom conversion backup)
4. `Contact` (WhatsApp click)
5. `ViewContent` (Package detail / LP view)
6. `Search`

---

## 5. Recommended Campaign Structure (Starter Budget)

- **Campaign 1 — Prospecting (Conversions → `Lead`):**
  - Objective: **Leads** (Website conversion event: `Lead`).
  - Ad Set A: Destination-specific Broad + Travel Interest (India Tier-1/2 metros: Mumbai, Pune, Bengaluru, Delhi NCR, Hyderabad, Ahmedabad), Age 24–45.
  - Ad Set B: Honeymoon / Couples (Engaged / Newlyweds / Relationship status + Luxury Travel).
  - Creative: 3 Reels/9:16 short videos + 2 Carousel ads per destination.
  - Destination URL: `https://www.citraveller.com/lp/<package-slug>?utm_source=instagram&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`
- **Campaign 2 — Retargeting (Conversions → `Lead` or `Contact`):**
  - Audience: 30-day `ViewContent` visitors who did NOT trigger `Lead` or visit `/thank-you`.
  - Creative: Itinerary highlights, transparent pricing breakdown, direct WhatsApp CTA.
- **UTM Hygiene:** Every ad URL must include `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`. The site automatically captures first-touch and last-touch UTMs + `fbclid` and attaches them to every lead in the Admin Inquiries panel.

---

## 6. Five Ad-Ready Landing Page Suggestions

The reusable `/lp/:slug` template is live for any package slug in your CMS (`noindex, follow`, canonical to `/package/:slug`, 3-field form, sticky WhatsApp bar):

1. **Bali Paradise Getaway** → `/lp/bali-paradise-getaway`  
   *Angle:* Couples & honeymooners looking for private pool villa + Nusa Penida day trip with transparent INR pricing.
2. **Whispers of Kerala** → `/lp/whispers-of-kerala`  
   *Angle:* Family & couples escape (Munnar + Thekkady + Alleppey houseboat) for long weekends and school breaks.
3. **God’s Own Country Kerala** → `/lp/gods-own-country-kerala`  
   *Angle:* Comprehensive Kerala sightseeing package from Mumbai/Pune/Bengaluru.
4. **Manali Snow Peaks** → `/lp/manali-snow-peaks`  
   *Angle:* Young groups & couples seeking Himachal mountains with customizable transfers.
5. **Honeymoon Special Dalhousie** → `/lp/honeymoon-special-dalhousie`  
   *Angle:* Quieter, less-crowded hill-station honeymoon alternative to Shimla/Manali.

---

## 7. Social Sharing Preview Check (OG 1200×630)

Before publishing ads or sharing links on WhatsApp/Instagram:
- Verify preview in [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/) for each `/lp/:slug` and `/package/:slug`.
- Ensure every featured package image in the CMS is at least 1200×630 (landscape) so WhatsApp and Facebook render full-width link cards.
