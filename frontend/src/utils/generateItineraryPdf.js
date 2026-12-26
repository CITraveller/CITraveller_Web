import logoDarkUrl from "../assets/cit-logo-dark.png";
import { WHATSAPP_NUMBER } from "../app/config";
import { normalizeDisplayCopy } from "../constants/brand";
import { packageStaySummary } from "./staySummary";

const TEAL = [20, 102, 92]; // #14665C
const TEAL_SOFT = [203, 230, 226]; // #CBE6E2
const AMBER = [217, 119, 6]; // #D97706
const NAVY = [17, 24, 39]; // #111827
const BODY = [55, 65, 81]; // #374151
const MUTED = [100, 116, 139]; // #64748B
const BORDER = [226, 232, 240]; // #E2E8F0
const CARD_BG = [250, 251, 249]; // #FAFBF9
const WA_GREEN = [34, 168, 81]; // #22A851
const WHITE = [255, 255, 255];

const PHONE_DISPLAY = "+91 70303 06620";
const PHONE_TEL = "tel:+917030306620";
const SITE_DISPLAY = "www.citraveller.com";
const SITE_URL = "https://www.citraveller.com/";

function stripHtml(text = "") {
  return String(text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&ndash;/gi, "-")
    .replace(/&mdash;/gi, "-")
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function pdfSafeText(text = "") {
  return normalizeDisplayCopy(stripHtml(text))
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u20B9/g, "INR ");
}

function loadImageAsDataUrl(url) {
  return new Promise((resolve) => {
    if (!url || typeof Image === "undefined") {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL("image/png"),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawPhoneIcon(doc, cx, cy, color = WHITE) {
  doc.setDrawColor(...color);
  doc.setFillColor(...color);
  doc.setLineWidth(1.2);
  // Crisp minimalist handset curve
  doc.circle(cx - 2.6, cy - 2.6, 1.35, "F");
  doc.circle(cx + 2.6, cy + 2.6, 1.35, "F");
  doc.line(cx - 2.6, cy - 1.6, cx - 1.4, cy + 1.2);
  doc.line(cx - 1.4, cy + 1.2, cx + 1.6, cy + 2.6);
}

function drawWhatsAppIcon(doc, cx, cy, color = WHITE) {
  doc.setDrawColor(...color);
  doc.setLineWidth(1.1);
  doc.circle(cx, cy, 4.6, "S");
  doc.line(cx - 3.6, cy + 3.2, cx - 4.8, cy + 4.8);
  doc.line(cx - 4.8, cy + 4.8, cx - 2.2, cy + 4.1);
  doc.setFillColor(...color);
  doc.circle(cx - 1.3, cy - 1.2, 0.9, "F");
  doc.circle(cx + 1.4, cy + 1.3, 0.9, "F");
  doc.line(cx - 1.2, cy - 0.6, cx + 0.8, cy + 1.2);
}

function drawCheckCircle(doc, cx, cy, r = 6.2) {
  doc.setFillColor(...TEAL);
  doc.circle(cx, cy, r, "F");
  doc.setDrawColor(...WHITE);
  doc.setLineWidth(1.4);
  doc.line(cx - 2.6, cy + 0.2, cx - 0.6, cy + 2.2);
  doc.line(cx - 0.6, cy + 2.2, cx + 2.8, cy - 2.0);
}

function drawCrossMark(doc, cx, cy) {
  doc.setDrawColor(...AMBER);
  doc.setLineWidth(1.4);
  doc.line(cx - 2.8, cy - 2.8, cx + 2.8, cy + 2.8);
  doc.line(cx + 2.8, cy - 2.8, cx - 2.8, cy + 2.8);
}

function drawPillButton(doc, { x, y, w, h, bg, label, icon, href }) {
  doc.setFillColor(...bg);
  doc.roundedRect(x, y, w, h, h / 2, h / 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(...WHITE);

  const textW = doc.getTextWidth(label);
  const iconGap = 14;
  const totalW = iconGap + textW;
  const startX = x + (w - totalW) / 2;
  const centerY = y + h / 2;

  if (icon === "phone") {
    drawPhoneIcon(doc, startX + 4, centerY, WHITE);
  } else if (icon === "whatsapp") {
    drawWhatsAppIcon(doc, startX + 4.5, centerY, WHITE);
  }

  doc.text(label, startX + iconGap, centerY + 3.1);

  if (href) {
    doc.link(x, y, w, h, { url: href });
  }
}

function drawHeader(doc, { margin, pageWidth, logoAsset, waHref }) {
  const topY = 26;

  // Brand logo (left)
  if (logoAsset?.dataUrl && logoAsset.width > 0) {
    const targetH = 44;
    const targetW = Math.min(168, (logoAsset.width / logoAsset.height) * targetH);
    doc.addImage(logoAsset.dataUrl, "PNG", margin, topY - 3, targetW, targetH);
  } else {
    // Clean vector fallback matching bracket logo
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(2);
    doc.line(margin, topY + 2, margin + 16, topY + 2);
    doc.line(margin, topY + 2, margin, topY + 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...NAVY);
    doc.text("Celebrate India", margin + 8, topY + 14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.text("Traveller", margin + 8, topY + 30);
  }

  // Clickable header pills (right)
  const pillH = 26;
  const pillY = topY + 6;
  const waW = 132;
  const phoneW = 130;
  const gap = 8;

  const waX = pageWidth - margin - waW;
  const phoneX = waX - gap - phoneW;

  drawPillButton(doc, {
    x: phoneX,
    y: pillY,
    w: phoneW,
    h: pillH,
    bg: NAVY,
    label: PHONE_DISPLAY,
    icon: "phone",
    href: PHONE_TEL,
  });

  drawPillButton(doc, {
    x: waX,
    y: pillY,
    w: waW,
    h: pillH,
    bg: WA_GREEN,
    label: "Chat on WhatsApp",
    icon: "whatsapp",
    href: waHref,
  });

  return topY + 56;
}

function drawSectionHeading(doc, title, margin, y) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...NAVY);
  doc.text(title, margin, y);
  doc.setFillColor(...AMBER);
  doc.roundedRect(margin, y + 6, 36, 2.6, 1.3, 1.3, "F");
  return y + 22;
}

function extractRouteStops(pkg, itinerary, totalDays) {
  const stops = [];
  const staySummary = packageStaySummary({ ...pkg, itinerary });

  if (staySummary) {
    // Parse "2N Munnar, 1N Thekkady, 1N Alleppey"
    const parts = staySummary.split(",").map((p) => p.trim()).filter(Boolean);
    let currentDay = 1;
    parts.forEach((part) => {
      const m = part.match(/^(\d+)\s*N\s+(.+)$/i);
      if (m) {
        const nights = Number(m[1]) || 1;
        const place = pdfSafeText(m[2]);
        const endDay = currentDay + nights;
        const sub = nights === 1 ? `Day ${currentDay} - ${endDay}` : `Days ${currentDay} - ${endDay}`;
        stops.push({ name: place, sub });
        currentDay = endDay;
      } else {
        stops.push({ name: pdfSafeText(part), sub: "" });
      }
    });
  }

  // Fallback: extract transfer hubs from day titles (e.g., "Kochi to Munnar")
  if (stops.length < 2 && Array.isArray(itinerary) && itinerary.length >= 2) {
    const seen = [];
    itinerary.forEach((day, idx) => {
      const title = pdfSafeText(day?.title || "");
      const m = title.match(/\b(?:arrive\s+(?:at|in)\s+)?([A-Z][a-zA-Z\s]{2,22}?)\s+(?:to|->|-)\s+([A-Z][a-zA-Z\s]{2,22})/i);
      if (m) {
        const from = m[1].replace(/^(arrive|transfer|departure|depart|drive)\s+(at|in|from|to)?\s*/i, "").trim();
        const to = m[2].replace(/\s+(sightseeing|tour|transfer|departure|arrival|drop).*$/i, "").trim();
        if (from && (!seen.length || seen[seen.length - 1].name.toLowerCase() !== from.toLowerCase())) {
          seen.push({ name: from, sub: idx === 0 ? "Arrive, Day 1" : `Day ${idx + 1}` });
        }
        if (to && (!seen.length || seen[seen.length - 1].name.toLowerCase() !== to.toLowerCase())) {
          seen.push({ name: to, sub: idx === itinerary.length - 1 ? `Depart, Day ${totalDays}` : `Day ${idx + 1}` });
        }
      }
    });
    if (seen.length >= 2) return seen.slice(0, 6);
  }

  if (stops.length >= 2) {
    // Check if first/last day mention an arrival/departure hub (e.g., Kochi / Dehradun)
    const firstTitle = pdfSafeText(itinerary?.[0]?.title || "");
    const arrMatch = firstTitle.match(/arrive\s+(?:at|in)\s+([A-Z][a-zA-Z\s]{2,20}?)(?:,|\s+to|\s+-|$)/i);
    if (arrMatch) {
      const hub = arrMatch[1].trim();
      if (hub && hub.toLowerCase() !== stops[0].name.toLowerCase()) {
        stops.unshift({ name: hub, sub: "Arrive, Day 1" });
      }
    }
    const lastTitle = pdfSafeText(itinerary?.[itinerary.length - 1]?.title || "");
    const depMatch = lastTitle.match(/(?:to|back to|drop at|departure from)\s+([A-Z][a-zA-Z\s]{2,20}?)(?:,|\s+airport|\s+station|$)/i);
    if (depMatch) {
      const hub = depMatch[1].trim();
      if (hub && hub.toLowerCase() !== stops[stops.length - 1].name.toLowerCase()) {
        stops.push({ name: hub, sub: `Depart, Day ${totalDays}` });
      }
    }
    return stops.slice(0, 6);
  }

  return [];
}

function splitInclusionItem(raw) {
  const clean = pdfSafeText(raw);
  const sepMatch = clean.match(/^([^:]{3,36})\s*:\s*(.+)$/) || clean.match(/^(.{3,36}?)\s+[-–—]\s+(.+)$/);
  if (sepMatch) {
    return { title: sepMatch[1].trim(), subtitle: sepMatch[2].trim() };
  }
  return { title: clean, subtitle: "" };
}

function buildDaySubMeta(day) {
  const parts = [];
  if (day?.distance) parts.push(pdfSafeText(day.distance));
  if (day?.travel_time || day?.driveTime || day?.duration) {
    parts.push(pdfSafeText(day.travel_time || day.driveTime || day.duration));
  }
  if (day?.meals) {
    const m = pdfSafeText(day.meals);
    parts.push(/^meals/i.test(m) ? m : `Meals: ${m}`);
  }
  return parts.filter(Boolean).join("  •  ");
}

export async function generateItineraryPdf({
  pkg,
  itinerary = [],
  inclusions = [],
  exclusions = [],
  finalPrice = 0,
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 62;

  const pkgTitle = pdfSafeText(pkg?.title || "Custom Tour Package");
  const destinationName = pdfSafeText(pkg?.destination || pkg?.destination_name || "India");
  const totalDays = Number(pkg?.days) || (Array.isArray(itinerary) && itinerary.length > 0 ? itinerary.length : 0);
  const totalNights = Number(pkg?.nights) || (totalDays > 0 ? Math.max(0, totalDays - 1) : 0);
  const rawTripStyle = pdfSafeText(
    String(pkg?.package_type || "").split(",")[0] || "Customised"
  );
  const tripStyle = rawTripStyle || "Customised";
  const eyebrowSuffix = /honeymoon/i.test(tripStyle)
    ? "HONEYMOON SPECIAL"
    : `${tripStyle.toUpperCase()} PACKAGE`;

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi CITraveller! I downloaded the "${pkgTitle}" itinerary PDF and would like a customised quote.`
  )}`;

  const logoAsset = await loadImageAsDataUrl(logoDarkUrl);

  let y = drawHeader(doc, { margin, pageWidth, logoAsset, waHref });

  const startNewPage = () => {
    doc.addPage();
    y = drawHeader(doc, { margin, pageWidth, logoAsset, waHref }) + 6;
  };

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > bottomLimit) {
      startNewPage();
      return true;
    }
    return false;
  };

  // ── PAGE 1: EYEBROW & TITLE ────────────────────────────────────────────────
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...AMBER);
  doc.text(`CUSTOM TRIP ITINERARY  •  ${eyebrowSuffix}`, margin, y);
  y += 24;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(...NAVY);
  const titleLines = doc.splitTextToSize(pkgTitle, contentWidth);
  titleLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 28;
  });
  y += 4;

  // ── 4-COLUMN SUMMARY CARDS ─────────────────────────────────────────────────
  const cardGap = 10;
  const cardH = 50;
  const priceCardW = 152;
  const stdCardW = (contentWidth - priceCardW - cardGap * 3) / 3;

  const summaryCards = [
    { label: "DESTINATION", value: destinationName, w: stdCardW, highlight: false },
    {
      label: "DURATION",
      value: totalDays > 0 ? `${totalDays} Days / ${totalNights} Nights` : "Flexible",
      w: stdCardW,
      highlight: false,
    },
    { label: "TRIP STYLE", value: tripStyle, w: stdCardW, highlight: false },
    {
      label: "STARTING FROM",
      value: finalPrice > 0 ? `INR ${Math.round(finalPrice).toLocaleString("en-IN")}` : "On Request",
      sub: finalPrice > 0 ? "per person" : "",
      w: priceCardW,
      highlight: true,
    },
  ];

  let cx = margin;
  summaryCards.forEach((card) => {
    if (card.highlight) {
      doc.setFillColor(...TEAL);
      doc.roundedRect(cx, y, card.w, cardH, 8, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...TEAL_SOFT);
      doc.text(card.label, cx + 12, y + 17);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12.5);
      doc.setTextColor(...WHITE);
      doc.text(card.value, cx + 12, y + 36);

      if (card.sub) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.8);
        doc.setTextColor(...TEAL_SOFT);
        const subW = doc.getTextWidth(card.sub);
        doc.text(card.sub, cx + card.w - 11 - subW, y + 36);
      }
    } else {
      doc.setFillColor(...CARD_BG);
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.9);
      doc.roundedRect(cx, y, card.w, cardH, 8, 8, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED);
      doc.text(card.label, cx + 12, y + 17);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(...NAVY);
      const valText = doc.splitTextToSize(card.value, card.w - 22)[0] || card.value;
      doc.text(valText, cx + 12, y + 36);
    }
    cx += card.w + cardGap;
  });

  y += cardH + 20;

  // ── OVERVIEW PARAGRAPH ─────────────────────────────────────────────────────
  const cleanDesc = pdfSafeText(pkg?.description || "");
  if (cleanDesc) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.2);
    doc.setTextColor(...BODY);
    const descLines = doc.splitTextToSize(cleanDesc, contentWidth);
    descLines.forEach((line) => {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 15.5;
    });
    y += 14;
  }

  // ── DAY-BY-DAY ITINERARY ───────────────────────────────────────────────────
  if (Array.isArray(itinerary) && itinerary.length > 0) {
    ensureSpace(80);
    y = drawSectionHeading(doc, "Day-by-Day Itinerary", margin, y);
    y += 6;

    const circleX = margin + 17;
    const textX = margin + 48;
    const textW = contentWidth - 48;
    const circleR = 16;

    const pageCircleCenters = new Map();

    itinerary.forEach((day, idx) => {
      const dayNum = day?.day || idx + 1;
      const dayTitle = pdfSafeText(day?.title || `Day ${dayNum}`);
      const subMeta = buildDaySubMeta(day);
      const dayDesc = pdfSafeText(day?.description || "");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11.5);
      const titleWrap = doc.splitTextToSize(dayTitle, textW);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.6);
      const descWrap = dayDesc ? doc.splitTextToSize(dayDesc, textW) : [];

      const estimatedH =
        titleWrap.length * 15 +
        (subMeta ? 14 : 0) +
        Math.min(descWrap.length, 4) * 14.2 +
        18;

      ensureSpace(Math.max(54, estimatedH));

      const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
      const circleCenterY = y + 10;

      // Connect vertical dotted line from previous day on the SAME page
      const prevCenterY = pageCircleCenters.get(currentPage);
      if (prevCenterY != null) {
        doc.setDrawColor(148, 163, 184);
        doc.setLineWidth(1);
        const startDotY = prevCenterY + circleR + 3;
        const endDotY = circleCenterY - circleR - 3;
        for (let dy = startDotY; dy < endDotY; dy += 5) {
          doc.line(circleX, dy, circleX, Math.min(dy + 1.5, endDotY));
        }
      }
      pageCircleCenters.set(currentPage, circleCenterY);

      // Draw Deep Teal DAY circle
      doc.setFillColor(...TEAL);
      doc.circle(circleX, circleCenterY, circleR, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(...TEAL_SOFT);
      doc.text("DAY", circleX, circleCenterY - 3, { align: "center" });
      doc.setFontSize(11);
      doc.setTextColor(...WHITE);
      doc.text(String(dayNum), circleX, circleCenterY + 8, { align: "center" });

      // Day Title
      let textY = y + 6;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11.5);
      doc.setTextColor(...NAVY);
      titleWrap.forEach((line) => {
        doc.text(line, textX, textY);
        textY += 15;
      });

      // Optional amber sub-meta
      if (subMeta) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.8);
        doc.setTextColor(...AMBER);
        doc.text(subMeta, textX, textY);
        textY += 14;
      }

      // Day Description
      if (descWrap.length > 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.6);
        doc.setTextColor(...BODY);
        descWrap.forEach((line) => {
          if (textY + 14 > bottomLimit) {
            startNewPage();
            textY = y;
          }
          doc.text(line, textX, textY);
          textY += 14.2;
        });
      }

      y = Math.max(textY + 12, circleCenterY + circleR + 14);
    });
  }

  // ── YOUR ROUTE VISUALISER ──────────────────────────────────────────────────
  const routeStops = extractRouteStops(pkg, itinerary, totalDays);
  if (routeStops.length >= 2) {
    ensureSpace(92);
    y += 6;
    y = drawSectionHeading(doc, "Your Route", margin, y);
    y += 14;

    const padX = 28;
    const lineStartX = margin + padX;
    const lineEndX = pageWidth - margin - padX;
    const stepX = (lineEndX - lineStartX) / (routeStops.length - 1);

    // Dotted horizontal teal connector
    doc.setDrawColor(...TEAL);
    doc.setLineWidth(1.5);
    for (let dx = lineStartX + 8; dx < lineEndX - 8; dx += 7) {
      doc.line(dx, y, Math.min(dx + 2.6, lineEndX - 8), y);
    }

    // Route nodes + labels
    routeStops.forEach((stop, i) => {
      const nx = lineStartX + stepX * i;
      const isEdge = i === 0 || i === routeStops.length - 1;
      doc.setFillColor(...(isEdge ? TEAL : AMBER));
      doc.circle(nx, y, 6, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.8);
      doc.setTextColor(...NAVY);
      doc.text(stop.name, nx, y + 20, { align: "center", maxWidth: stepX - 6 });

      if (stop.sub) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.2);
        doc.setTextColor(...MUTED);
        doc.text(stop.sub, nx, y + 32, { align: "center", maxWidth: stepX - 6 });
      }
    });

    y += 46;
  }

  // ── WHAT'S INCLUDED ────────────────────────────────────────────────────────
  const cleanInclusions = (Array.isArray(inclusions) ? inclusions : [])
    .map(splitInclusionItem)
    .filter((item) => item.title);

  if (cleanInclusions.length > 0) {
    ensureSpace(80);
    y = drawSectionHeading(doc, "What's Included", margin, y);
    y += 1;

    const detailed = cleanInclusions.filter((i) => i.subtitle || i.title.length > 36);
    const compact = cleanInclusions.filter((i) => !i.subtitle && i.title.length <= 36);

    // Avoid an orphan single card in the 2-column detailed grid
    if (detailed.length % 2 === 1 && compact.length > 0 && compact.length % 3 !== 0) {
      detailed.push(compact.shift());
    } else if (detailed.length === 1 && compact.length >= 2) {
      compact.unshift(detailed.pop());
    }

    // 2-column detailed inclusion cards
    if (detailed.length > 0) {
      const colGap = 12;
      const colW = (contentWidth - colGap) / 2;

      for (let i = 0; i < detailed.length; i += 2) {
        const pair = detailed.slice(i, i + 2);
        const cardHeights = pair.map((item) => {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          const tLines = doc.splitTextToSize(item.title, colW - 42);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8.6);
          const sLines = item.subtitle ? doc.splitTextToSize(item.subtitle, colW - 42) : [];
          return Math.max(38, 16 + tLines.length * 12.5 + sLines.length * 11.5 + 6);
        });
        const rowH = Math.max(...cardHeights);
        ensureSpace(rowH + 8);

        pair.forEach((item, colIdx) => {
          const spanFull = pair.length === 1;
          const drawW = spanFull ? contentWidth : colW;
          const x = margin + colIdx * (colW + colGap);
          doc.setFillColor(...WHITE);
          doc.setDrawColor(...BORDER);
          doc.setLineWidth(0.9);
          doc.roundedRect(x, y, drawW, rowH, 8, 8, "FD");

          drawCheckCircle(doc, x + 18, y + (item.subtitle ? 19 : rowH / 2), 6);

          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.setTextColor(...NAVY);
          const tLines = doc.splitTextToSize(item.title, drawW - 42);
          let ty = item.subtitle
            ? y + 21
            : tLines.length > 1
              ? y + 16
              : y + rowH / 2 + 3.2;
          tLines.forEach((line) => {
            doc.text(line, x + 32, ty);
            ty += 12.5;
          });

          if (item.subtitle) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8.6);
            doc.setTextColor(...MUTED);
            const sLines = doc.splitTextToSize(item.subtitle, drawW - 42);
            sLines.forEach((line) => {
              doc.text(line, x + 32, ty + 1);
              ty += 11.5;
            });
          }
        });

        y += rowH + 8;
      }
    }

    // 3-column compact inclusion pills
    if (compact.length > 0) {
      const colGap = 10;
      const colW = (contentWidth - colGap * 2) / 3;
      const pillH = 36;

      for (let i = 0; i < compact.length; i += 3) {
        const row = compact.slice(i, i + 3);
        ensureSpace(pillH + 8);

        row.forEach((item, colIdx) => {
          const x = margin + colIdx * (colW + colGap);
          doc.setFillColor(...WHITE);
          doc.setDrawColor(...BORDER);
          doc.setLineWidth(0.9);
          doc.roundedRect(x, y, colW, pillH, 8, 8, "FD");

          drawCheckCircle(doc, x + 17, y + pillH / 2, 5.8);

          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(...NAVY);
          const lines = doc.splitTextToSize(item.title, colW - 38);
          const startTextY = lines.length > 1 ? y + 15 : y + pillH / 2 + 3;
          lines.slice(0, 2).forEach((line, li) => {
            doc.text(line, x + 30, startTextY + li * 11);
          });
        });

        y += pillH + 8;
      }
    }

    y += 8;
  }

  // ── NOT INCLUDED ───────────────────────────────────────────────────────────
  const cleanExclusions = (Array.isArray(exclusions) ? exclusions : [])
    .map(pdfSafeText)
    .filter(Boolean);

  if (cleanExclusions.length > 0) {
    ensureSpace(56);
    y = drawSectionHeading(doc, "Not Included", margin, y);
    y += 1;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...BODY);

    cleanExclusions.forEach((item) => {
      const lines = doc.splitTextToSize(item, contentWidth - 22);
      ensureSpace(lines.length * 13.5 + 4);
      drawCrossMark(doc, margin + 5, y - 3);
      lines.forEach((line) => {
        doc.text(line, margin + 18, y);
        y += 13.5;
      });
      y += 2;
    });

    y += 10;
  }

  // ── BOTTOM CTA CARD ────────────────────────────────────────────────────────
  const ctaBoxH = 116;
  ensureSpace(ctaBoxH + 8);

  doc.setFillColor(...CARD_BG);
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(1.2);
  doc.roundedRect(margin, y, contentWidth, ctaBoxH, 12, 12, "FD");

  const ctaHeading = /honeymoon/i.test(tripStyle)
    ? `Ready for your ${destinationName} honeymoon?`
    : `Ready for your ${destinationName} trip?`;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15.5);
  doc.setTextColor(...NAVY);
  doc.text(ctaHeading, pageWidth / 2, y + 28, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.4);
  doc.setTextColor(...MUTED);
  doc.text("Questions or customisation? Tap a button to reach us.", pageWidth / 2, y + 44, {
    align: "center",
  });

  const btnW = 166;
  const btnH = 28;
  const btnGap = 14;
  const btnsStartX = (pageWidth - (btnW * 2 + btnGap)) / 2;
  const btnsY = y + 56;

  drawPillButton(doc, {
    x: btnsStartX,
    y: btnsY,
    w: btnW,
    h: btnH,
    bg: NAVY,
    label: `Call ${PHONE_DISPLAY}`,
    icon: "phone",
    href: PHONE_TEL,
  });

  drawPillButton(doc, {
    x: btnsStartX + btnW + btnGap,
    y: btnsY,
    w: btnW,
    h: btnH,
    bg: WA_GREEN,
    label: "Chat on WhatsApp",
    icon: "whatsapp",
    href: waHref,
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...TEAL);
  const siteW = doc.getTextWidth(SITE_DISPLAY);
  doc.text(SITE_DISPLAY, pageWidth / 2, y + 101, { align: "center" });
  doc.link((pageWidth - siteW) / 2, y + 91, siteW, 14, { url: SITE_URL });

  // ── FOOTER ON EVERY PAGE (Page X of Y) ─────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    const footerLineY = pageHeight - 40;
    const footerTextY = pageHeight - 24;

    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.8);
    doc.line(margin, footerLineY, pageWidth - margin, footerLineY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...TEAL);
    doc.text(SITE_DISPLAY, margin, footerTextY);
    doc.link(margin, footerTextY - 9, doc.getTextWidth(SITE_DISPLAY), 12, { url: SITE_URL });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(`${pkgTitle}  |  Page ${p} of ${totalPages}`, pageWidth - margin, footerTextY, {
      align: "right",
    });
  }

  const safeName = String(pkg?.slug || pkg?.title || "itinerary")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "");

  doc.save(`CITraveller-${safeName}.pdf`);
}
