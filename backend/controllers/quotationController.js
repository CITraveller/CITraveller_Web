// controllers/quotationController.js
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import logger from "../utils/logger.js";
import {
  getPackageForQuotation,
  getPricingSlab,
  getAllSlabs,
  calculatePricing,
  upsertSlab,
  deleteSlab,
  DEFAULT_TERMS,
} from "../services/quotationService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_PATH = path.join(__dirname, "../templates/quotationTemplate.html");
const UPLOADS_DIR = path.join(__dirname, "../uploads");
const FRONTEND_ASSETS_DIR = path.join(__dirname, "../../frontend/src/assets");
const LOCAL_ASSETS_DIR = path.join(__dirname, "../assets");

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const fmtDate = (d) => {
  if (!d) return "-";
  try {
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return d;
  }
};

const escHtml = (str) =>
  String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function fileToDataUri(fullPath) {
  try {
    if (!fs.existsSync(fullPath)) return null;
    const buf = fs.readFileSync(fullPath);
    const ext = path.extname(fullPath).slice(1).toLowerCase();
    const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch (err) {
    logger.warn(`quotation: could not read file ${fullPath}: ${err.message}`);
    return null;
  }
}

function imageToDataUri(filename) {
  if (!filename || /^https?:\/\//i.test(filename)) return null;
  const relPath = filename.startsWith("/uploads/")
    ? filename.slice("/uploads/".length)
    : filename;
  return fileToDataUri(path.join(UPLOADS_DIR, relPath));
}

function resolveLogoPath(variant = "light") {
  const baseName = variant === "dark" ? "cit-logo-dark" : "cit-logo-light";
  const exts = [".png", ".jpg", ".jpeg", ".webp"];

  // 0. Check /app/assets — direct placement inside backend container
  for (const ext of exts) {
    const p = path.join(LOCAL_ASSETS_DIR, `${baseName}${ext}`);
    if (fs.existsSync(p)) return p;
  }

  // 1. Check frontend/src/assets (manually placed logos + dev layout)
  for (const ext of exts) {
    const p = path.join(FRONTEND_ASSETS_DIR, `${baseName}${ext}`);
    if (fs.existsSync(p)) return p;
  }

  // 2. Check frontend/dist/assets (production build with hashed filenames)
  const distAssetsDir = path.join(__dirname, "../../frontend/dist/assets");
  if (fs.existsSync(distAssetsDir)) {
    try {
      const files = fs.readdirSync(distAssetsDir);
      const match = files.find(
        (f) => f.startsWith(baseName) && exts.some((e) => f.endsWith(e))
      );
      if (match) return path.join(distAssetsDir, match);
    } catch (err) {
      logger.warn(`quotation: could not scan dist/assets: ${err.message}`);
    }
  }

  // 3. Check frontend/dist root (flat dist layout)
  for (const ext of exts) {
    const p = path.join(__dirname, "../../frontend/dist", `${baseName}${ext}`);
    if (fs.existsSync(p)) return p;
  }

  return null;
}

function logoMarkup(variant = "light") {
  const logoPath = resolveLogoPath(variant);
  const logoSrc = logoPath ? fileToDataUri(logoPath) : null;
  return logoSrc
    ? `<img class="logo-img" src="${logoSrc}" alt="CITraveller" />`
    : `<span class="logo-fallback">CITraveller</span>`;
}

function buildHtml({ pkg, form, pricing }) {
  let tpl = fs.readFileSync(TEMPLATE_PATH, "utf-8");

  const imgSrc = imageToDataUri(pkg.images?.[0] || pkg.image);
  const coverImgTag = imgSrc
    ? `<img class="cover-img" src="${imgSrc}" alt="" />`
    : `<div style="width:100%;height:100%;background:linear-gradient(135deg,#222222 0%,#000000 100%)"></div>`;

  const destLine = [pkg.destination_name, pkg.destination_country].filter(Boolean).join(", ");
  const adults = Number.isFinite(form.adults) && form.adults > 0 ? form.adults : 1;
  const children = Number.isFinite(form.children) && form.children > 0 ? form.children : 0;
  const childrenBelow5 = Number.isFinite(form.childrenBelow5) && form.childrenBelow5 > 0 ? form.childrenBelow5 : 0;
  const childParts = [
    children > 0 ? `${children} Child${children > 1 ? "ren" : ""} above 5` : "",
    childrenBelow5 > 0 ? `${childrenBelow5} Child${childrenBelow5 > 1 ? "ren" : ""} below 5 complimentary` : "",
  ].filter(Boolean);
  const childrenLine = childParts.length ? `, ${childParts.join(", ")}` : "";
  const totalTravellers = adults + children + childrenBelow5;
  const totalPaxLabel = `${totalTravellers} Traveller${totalTravellers > 1 ? "s" : ""}`;

  const itinerary = Array.isArray(pkg.itinerary) ? pkg.itinerary : [];
  const itineraryHtml = itinerary.length
    ? itinerary.map((day, i) => `
        <div class="day-card no-break">
          <div class="day-number">
            <strong>${i + 1}</strong>
            <span>DAY</span>
          </div>
          <div class="day-body">
            <h3>${escHtml(day.title || day.day || `Day ${i + 1}`)}</h3>
            <p>${escHtml(day.description || day.details || day.content || "")}</p>
          </div>
        </div>`).join("")
    : `<p style="color:#6f756f;font-style:italic">Detailed itinerary available on request.</p>`;

  const inclusions = Array.isArray(pkg.inclusions) ? pkg.inclusions : [];
  const inclusionsHtml = inclusions.length
    ? inclusions.map((inc) => `<li>${escHtml(inc)}</li>`).join("")
    : `<li>As per package details</li>`;

  // ── Hotels section ────────────────────────────────────────────────────────
  // Collect unique hotels from itinerary days (each day may have hotelName + hotelCategory)
  const hotelRows = [];
  const seenHotels = new Set();
  itinerary.forEach((day, i) => {
    const name = (day.hotelName || day.hotel_name || "").trim();
    const cat  = (day.hotelCategory || day.hotel_category || "").trim();
    if (!name) return;
    const key = `${name}||${cat}`;
    if (seenHotels.has(key)) return;
    seenHotels.add(key);
    // Build star badges from category string like "3 Star"
    const stars = parseInt(cat) || 0;
    const starBadge = stars > 0
      ? `<span class="hotel-stars">${"★".repeat(stars)}</span>`
      : (cat ? `<span class="hotel-cat-label">${escHtml(cat)}</span>` : "");
    hotelRows.push(`
      <div class="hotel-row">
        <div class="hotel-icon">🏨</div>
        <div class="hotel-info">
          <span class="hotel-name">${escHtml(name)}</span>
          ${starBadge}
        </div>
      </div>`);
  });

  const hotelsSection = hotelRows.length
    ? `<div class="section no-break">
        <div class="section-title">Accommodation</div>
        <div class="hotels-grid">${hotelRows.join("")}</div>
       </div>`
    : "";
  // ── end hotels section ────────────────────────────────────────────────────


  const exclusions = Array.isArray(pkg.exclusions) ? pkg.exclusions : [];
  const exclusionsHtml = exclusions.length
    ? exclusions.map((exc) => `<li>${escHtml(exc)}</li>`).join("")
    : `<li>Personal expenses</li>`;

  let pricingSection = "";
  if (form.includePricing && pricing) {
    pricingSection = `
      <div class="section no-break">
        <div class="section-title">Pricing Details</div>
        <div class="price-card">
          <div>
            <div class="price-kicker">Total Package Cost</div>
            <div class="price-main">${fmt(pricing.totalPrice)}</div>
            <div class="price-sub">${escHtml(form.hotelCategory)} | ${escHtml(form.mealPlan)} | ${pricing.totalTravellers || pricing.totalPax} Traveller${(pricing.totalTravellers || pricing.totalPax) > 1 ? "s" : ""}</div>
          </div>
          <div class="price-lines">
            <div class="price-line">
              <label>Adult Price Per Person</label>
              <span>${fmt(pricing.finalPricePP)}</span>
            </div>
            ${children > 0 ? `<div class="price-line">
              <label>Child Above 5 Cost</label>
              <span>${fmt(pricing.childPricePP || pricing.finalPricePP)} x ${children}</span>
            </div>` : ""}
            ${childrenBelow5 > 0 ? `<div class="price-line">
              <label>Child Below 5</label>
              <span>Complimentary x ${childrenBelow5}</span>
            </div>` : ""}
            <div class="price-line">
              <label>Total Travellers</label>
              <span>${pricing.totalTravellers || totalTravellers} (${adults} Adult${adults > 1 ? "s" : ""}${children > 0 ? ` + ${children} Child${children > 1 ? "ren" : ""} above 5` : ""}${childrenBelow5 > 0 ? ` + ${childrenBelow5} below 5` : ""})</span>
            </div>
          </div>
        </div>
      </div>`;
  }

  const notesSection = form.extraNotes
    ? `<div class="section no-break">
        <div class="section-title">Special Notes</div>
        <div class="notes-box">${escHtml(form.extraNotes)}</div>
       </div>`
    : "";

  const termsHtml = DEFAULT_TERMS
    .map((t, i) => `<li><span class="terms-num">${i + 1}</span>${escHtml(t)}</li>`)
    .join("");

  const quoteRef = `${pkg.id}-${Date.now().toString(36).toUpperCase()}`;

  tpl = tpl
    .replace(/{{COVER_IMAGE_TAG}}/g, coverImgTag)
    .replace(/{{LOGO_MARK}}/g, logoMarkup("light"))
    .replace(/{{LOGO_MARK_DARK}}/g, logoMarkup("dark"))
    .replace(/{{PACKAGE_TITLE}}/g, escHtml(pkg.title))
    .replace(/{{PACKAGE_DESCRIPTION}}/g, escHtml(pkg.description || ""))
    .replace(/{{DESTINATION_LINE}}/g, escHtml(destLine))
    .replace(/{{DESTINATION_NAME}}/g, escHtml(pkg.destination_name || "-"))
    .replace(/{{DAYS}}/g, escHtml(String(pkg.days || "-")))
    .replace(/{{NIGHTS}}/g, escHtml(String(pkg.nights || "-")))
    .replace(/{{HOTEL_CATEGORY}}/g, escHtml(form.hotelCategory))
    .replace(/{{MEAL_PLAN}}/g, escHtml(form.mealPlan))
    .replace(/{{FLIGHT_LABEL}}/g, form.flightIncluded ? "Included" : "Not Included")
    .replace(/{{CUSTOMER_NAME}}/g, escHtml(form.customerName))
    .replace(/{{TRAVEL_DATE}}/g, escHtml(fmtDate(form.travelDate)))
    .replace(/{{ADULTS}}/g, escHtml(String(adults)))
    .replace(/{{CHILDREN_LINE}}/g, escHtml(childrenLine))
    .replace(/{{TOTAL_PAX}}/g, escHtml(totalPaxLabel))
    .replace(/{{QUOTE_DATE}}/g, escHtml(fmtDate(new Date().toISOString())))
    .replace(/{{ITINERARY_HTML}}/g, itineraryHtml)
    .replace(/{{INCLUSIONS_HTML}}/g, inclusionsHtml)
    .replace(/{{EXCLUSIONS_HTML}}/g, exclusionsHtml)
    .replace(/{{PRICING_SECTION}}/g, pricingSection)
    .replace(/{{HOTELS_SECTION}}/g, hotelsSection)
    .replace(/{{NOTES_SECTION}}/g, notesSection)
    .replace(/{{TERMS_HTML}}/g, termsHtml)
    .replace(/{{QUOTE_REF}}/g, quoteRef);

  return tpl;
}

export async function getQuotationData(req, res, next) {
  try {
    const { id } = req.params;
    const pkg = await getPackageForQuotation(parseInt(id));
    const slabs = await getAllSlabs(parseInt(id));
    res.json({ package: pkg, slabs });
  } catch (err) {
    next(err);
  }
}

export async function pricePreview(req, res, next) {
  try {
    const { packageId, adults, children, childrenBelow5, hotelCategory, markup, season, customPricePP, customAdultPricePP, childAbove5PricePP } = req.body;

    const parsedAdults = parseInt(adults) || 1;
    const parsedChildren = parseInt(children) || 0;
    const parsedChildrenBelow5 = parseInt(childrenBelow5) || 0;
    const totalPax = parsedAdults + parsedChildren;
    const slab = await getPricingSlab(
      parseInt(packageId),
      totalPax,
      hotelCategory || "3 Star",
      season || "standard"
    );

    const pricing = calculatePricing({
      slab,
      adults: parsedAdults,
      children: parsedChildren,
      childrenBelow5: parsedChildrenBelow5,
      markup: parseFloat(markup) || 0,
      customPricePP: parseFloat(customPricePP) || 0,
      customAdultPricePP: parseFloat(customAdultPricePP) || 0,
      childAbove5PricePP: parseFloat(childAbove5PricePP) || 0,
    });

    res.json({ slab, pricing });
  } catch (err) {
    next(err);
  }
}

export async function generateQuotationPdf(req, res, next) {
  let browser;
  try {
    const {
      packageId,
      customerName,
      travelDate,
      adults = 1,
      children = 0,
      childrenBelow5 = 0,
      hotelCategory = "3 Star",
      mealPlan = "Breakfast",
      flightIncluded = false,
      markup = 0,
      extraNotes = "",
      includePricing = true,
      season = "standard",
      customPricePP = 0,
      customAdultPricePP = 0,
      childAbove5PricePP = 0,
    } = req.body;

    if (!packageId || !customerName) {
      return res.status(400).json({ error: "packageId and customerName are required." });
    }

    const parsedAdults = parseInt(adults) || 1;
    const parsedChildren = parseInt(children) || 0;
    const parsedChildrenBelow5 = parseInt(childrenBelow5) || 0;
    const pkg = await getPackageForQuotation(parseInt(packageId));
    const totalPax = parsedAdults + parsedChildren;

    let pricing = null;
    if (includePricing) {
      const slab = await getPricingSlab(
        parseInt(packageId),
        totalPax,
        hotelCategory,
        season
      );
      pricing = calculatePricing({
        slab,
        adults: parsedAdults,
        children: parsedChildren,
        childrenBelow5: parsedChildrenBelow5,
        markup: parseFloat(markup) || 0,
        customPricePP: parseFloat(customPricePP) || 0,
        customAdultPricePP: parseFloat(customAdultPricePP) || 0,
        childAbove5PricePP: parseFloat(childAbove5PricePP) || 0,
      });
    }

    const html = buildHtml({
      pkg,
      form: {
        customerName,
        travelDate,
        adults: parsedAdults,
        children: parsedChildren,
        childrenBelow5: parsedChildrenBelow5,
        hotelCategory,
        mealPlan,
        flightIncluded: Boolean(flightIncluded),
        markup: parseFloat(markup) || 0,
        extraNotes,
        includePricing: Boolean(includePricing),
      },
      pricing,
    });

    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--font-render-hinting=none",
      ],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
    });

    await browser.close();
    browser = null;

    const safeCustomer = customerName.replace(/[^a-zA-Z0-9\s]/g, "").trim().replace(/\s+/g, "_");
    const filename = `CITraveller_Quotation_${safeCustomer}_${Date.now()}.pdf`;

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": pdfBuffer.length,
      "Cache-Control": "no-store",
    });

    return res.end(pdfBuffer);
  } catch (err) {
    if (browser) {
      try {
        await browser.close();
      } catch (_) {}
    }
    logger.error(`PDF generation failed: ${err.message}`, { stack: err.stack });
    next(err);
  }
}

export async function saveSlabs(req, res, next) {
  try {
    const { packageId, slabs } = req.body;
    if (!packageId || !Array.isArray(slabs)) {
      return res.status(400).json({ error: "packageId and slabs[] are required." });
    }
    const saved = await Promise.all(
      slabs.map((slab) => upsertSlab(parseInt(packageId), slab))
    );
    res.json({ saved });
  } catch (err) {
    next(err);
  }
}

export async function deletePricingSlab(req, res, next) {
  try {
    await deleteSlab(parseInt(req.params.slabId));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
