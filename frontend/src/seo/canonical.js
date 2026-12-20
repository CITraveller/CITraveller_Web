import { SITE_URL } from "./destinationClusters.js";

/**
 * Normalize any path or URL into a canonical absolute https://www.citraveller.com URL
 * with no query string, no hash fragment, no trailing slash (except root "/"),
 * and legacy /destination/:slug rewritten to /destinations/:slug.
 *
 * Invalid values (e.g. a bare string like "Kerala" stored in a CMS canonical field)
 * are rejected in favor of fallbackPath.
 */
export function normalizeCanonicalUrl(rawUrl, fallbackPath = "/") {
  const safeFallback = normalizePath(fallbackPath || "/");
  const candidate = typeof rawUrl === "string" ? rawUrl.trim() : "";

  if (!candidate) {
    return buildUrl(safeFallback);
  }

  // Case 1: Absolute http(s) URL
  if (/^https?:\/\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      const host = parsed.hostname.toLowerCase();
      if (host !== "citraveller.com" && host !== "www.citraveller.com") {
        return buildUrl(safeFallback);
      }
      return buildUrl(normalizePath(parsed.pathname));
    } catch {
      return buildUrl(safeFallback);
    }
  }

  // Case 2: Root-relative path starting with "/"
  if (candidate.startsWith("/")) {
    return buildUrl(normalizePath(candidate));
  }

  // Anything else (e.g., "Kerala", "Bali Tour") is invalid — fall back safely
  return buildUrl(safeFallback);
}

function normalizePath(input) {
  const withoutQuery = String(input || "/").split(/[?#]/)[0].trim();
  let path = withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`;
  // Collapse duplicate slashes
  path = path.replace(/\/{2,}/g, "/");
  // Rewrite legacy singular /destination/:slug -> /destinations/:slug
  path = path.replace(/^\/destination\/([^/]+)$/i, "/destinations/$1");
  // Remove trailing slash except root
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path || "/";
}

function buildUrl(path) {
  const origin = SITE_URL.replace(/\/$/, "");
  return path === "/" ? `${origin}/` : `${origin}${path}`;
}

/**
 * Strip HTML tags, collapse whitespace, and truncate cleanly to <= maxLen chars
 * for SERP meta descriptions (recommended 140-155 chars).
 */
export function truncateMetaDescription(raw, maxLen = 155) {
  if (!raw) return "";
  const cleaned = String(raw)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  const sliced = cleaned.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[.,;:\-–—]+$/, "").trim()}…`;
}
