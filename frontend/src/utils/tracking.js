/**
 * Unified analytics & Meta Pixel + Conversions API tracking utility.
 * All Meta events flow through this module with shared `event_id` for
 * browser Pixel <-> server CAPI deduplication, respecting cookie consent.
 */

const CONSENT_KEY = "ci_cookie_consent";
const DEFAULT_WA_NUMBER = "917030306620";

export function getConsentStatus() {
  if (typeof window === "undefined") return "unknown";
  try {
    return window.localStorage.getItem(CONSENT_KEY) || "unknown";
  } catch {
    return "unknown";
  }
}

export function setConsentStatus(status) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_KEY, status);
    if (status === "accepted" && typeof window.__ciLoadTracking === "function") {
      window.__ciLoadTracking();
    }
  } catch {
    // ignore storage errors
  }
}

export function canTrack() {
  return getConsentStatus() !== "declined";
}

export function generateEventId(prefix = "ci") {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

function getCookie(name) {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : "";
}

function firePixel(eventName, params = {}, eventId) {
  if (!canTrack() || typeof window === "undefined") return;
  if (typeof window.fbq === "function") {
    window.fbq("track", eventName, params, eventId ? { eventID: eventId } : undefined);
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: `ci_${eventName.toLowerCase()}`,
      event_id: eventId,
      ...params,
    });
  }
}

async function sendServerCapi(eventName, { eventId, customData = {}, userData = {} } = {}) {
  if (!canTrack() || typeof window === "undefined") return;
  try {
    const body = {
      event_name: eventName,
      event_id: eventId,
      event_source_url: window.location.href,
      fbp: getCookie("_fbp") || undefined,
      fbc: getCookie("_fbc") || undefined,
      user_data: userData,
      custom_data: customData,
    };
    const payload = JSON.stringify(body);
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/tracking/meta-capi", blob);
    } else {
      await fetch("/api/tracking/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }
  } catch {
    // Non-blocking telemetry
  }
}

export function trackPageView() {
  const eventId = generateEventId("pv");
  firePixel("PageView", {}, eventId);
  return eventId;
}

export function trackViewContent({ id, name, value, category = "Tour Package" }) {
  const eventId = generateEventId("vc");
  const params = {
    content_ids: id ? [String(id)] : undefined,
    content_name: name || "Tour Package",
    content_type: "product",
    content_category: category,
    value: Number(value) > 0 ? Number(value) : undefined,
    currency: "INR",
  };
  firePixel("ViewContent", params, eventId);
  return eventId;
}

export function trackSearch(searchString, category = "") {
  const eventId = generateEventId("srch");
  firePixel(
    "Search",
    {
      search_string: searchString || undefined,
      content_category: category || undefined,
    },
    eventId
  );
  return eventId;
}

export function trackLead({
  contentName = "General Inquiry",
  value,
  leadSource,
  email,
  phone,
  name,
} = {}) {
  const eventId = generateEventId("lead");
  const customData = {
    content_name: contentName,
    content_category: "Tour Package",
    lead_source: leadSource || undefined,
    value: Number(value) > 0 ? Number(value) : undefined,
    currency: "INR",
  };
  firePixel("Lead", customData, eventId);
  sendServerCapi("Lead", {
    eventId,
    customData,
    userData: { email, phone, name },
  });
  return eventId;
}

export function trackContact({ channel = "whatsapp", contentName = "", pageUrl = "" } = {}) {
  const eventId = generateEventId("cnt");
  const customData = {
    content_name: contentName || "WhatsApp / Call Click",
    contact_channel: channel,
    page_url: pageUrl || (typeof window !== "undefined" ? window.location.href : ""),
  };
  firePixel("Contact", customData, eventId);
  sendServerCapi("Contact", { eventId, customData });
  return eventId;
}

export function buildWhatsAppUrl({ packageName = "", pageUrl = "", customText = "" } = {}) {
  const phone = (import.meta?.env?.VITE_WHATSAPP_NUMBER || DEFAULT_WA_NUMBER).replace(/[^\d]/g, "");
  const resolvedUrl = pageUrl || (typeof window !== "undefined" ? window.location.href : "https://www.citraveller.com/");
  const message =
    customText ||
    (packageName
      ? `Hi CITraveller! I'm interested in the "${packageName}" package (${resolvedUrl}). Please share details and quote.`
      : `Hi CITraveller! I'd like help planning a customized trip (${resolvedUrl}).`);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
