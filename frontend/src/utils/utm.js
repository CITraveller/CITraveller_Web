const FIRST_TOUCH_KEY = "ci_attribution_first_touch";
const LAST_TOUCH_KEY = "ci_attribution_last_touch";

export const TRACKED_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
];

/**
 * Pure parser for extracting UTM & ad click IDs from a query string.
 */
export function parseAttributionFromSearch(search = "", landingUrl = "") {
  const params = new URLSearchParams(search.startsWith("?") ? search : `?${search}`);
  const extracted = {};
  let hasAny = false;

  for (const key of TRACKED_PARAMS) {
    const val = params.get(key);
    if (val && val.trim()) {
      extracted[key] = val.trim();
      hasAny = true;
    }
  }

  if (!hasAny) return null;

  return {
    ...extracted,
    landing_url: landingUrl || undefined,
    captured_at: new Date().toISOString(),
  };
}

/**
 * Capture first-touch (preserved forever in localStorage) and last-touch
 * (updated whenever new UTM/click params appear) attribution.
 */
export function captureAttribution(
  search = typeof window !== "undefined" ? window.location.search : "",
  href = typeof window !== "undefined" ? window.location.href : "",
  storage = typeof window !== "undefined" ? window.localStorage : null
) {
  const parsed = parseAttributionFromSearch(search, href);
  if (!parsed || !storage) return getAttribution(storage);

  try {
    if (!storage.getItem(FIRST_TOUCH_KEY)) {
      storage.setItem(FIRST_TOUCH_KEY, JSON.stringify(parsed));
    }
    storage.setItem(LAST_TOUCH_KEY, JSON.stringify(parsed));
  } catch {
    // Storage quota or private browsing blocked — ignore gracefully.
  }
  return getAttribution(storage);
}

export function getAttribution(
  storage = typeof window !== "undefined" ? window.localStorage : null
) {
  if (!storage) return { firstTouch: null, lastTouch: null };
  try {
    const firstTouch = JSON.parse(storage.getItem(FIRST_TOUCH_KEY) || "null");
    const lastTouch = JSON.parse(storage.getItem(LAST_TOUCH_KEY) || "null");
    return { firstTouch, lastTouch };
  } catch {
    return { firstTouch: null, lastTouch: null };
  }
}

/**
 * Returns a compact flat payload + readable summary string for CRM/inquiry forms.
 */
export function getAttributionPayload(
  storage = typeof window !== "undefined" ? window.localStorage : null
) {
  const { firstTouch, lastTouch } = getAttribution(storage);
  const active = lastTouch || firstTouch || {};
  const parts = TRACKED_PARAMS.filter((k) => active[k]).map((k) => `${k}=${active[k]}`);
  const summary = parts.length ? `[Attribution] ${parts.join(" | ")}` : "";

  return {
    utm_source: active.utm_source || undefined,
    utm_medium: active.utm_medium || undefined,
    utm_campaign: active.utm_campaign || undefined,
    utm_content: active.utm_content || undefined,
    utm_term: active.utm_term || undefined,
    fbclid: active.fbclid || undefined,
    gclid: active.gclid || undefined,
    first_touch: firstTouch || undefined,
    last_touch: lastTouch || undefined,
    summary,
  };
}
