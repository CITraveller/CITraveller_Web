function resolveApiBaseUrl() {
  const configured = String(import.meta.env.VITE_API_BASE_URL || "").trim().replace(/\/+$/, "");
  if (import.meta.env.DEV) {
    return configured || "http://localhost:5000";
  }
  // In production behind Nginx, prefer same-origin relative /api calls on both
  // www.citraveller.com and citraveller.com so cookies and forms stay same-origin.
  if (
    typeof window !== "undefined" &&
    /(^|\.)citraveller\.com$/i.test(window.location.hostname) &&
    (!configured || /^https?:\/\/(www\.)?citraveller\.com$/i.test(configured))
  ) {
    return "";
  }
  return configured;
}

export const API_BASE_URL = resolveApiBaseUrl();

export const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER || "917030306620";
