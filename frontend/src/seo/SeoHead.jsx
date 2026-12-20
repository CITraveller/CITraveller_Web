import { useEffect } from "react";
import { BRAND_NAME, DEFAULT_IMAGE, SITE_URL } from "./destinationClusters";
import { normalizeCanonicalUrl, truncateMetaDescription } from "./canonical";
import { organizationSchema } from "./schema";

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    if (value !== undefined && value !== null) element.setAttribute(key, value);
  });
}

function upsertLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

function upsertJsonLd(id, data) {
  if (!data) return;
  let element = document.getElementById(id);
  if (!element) {
    element = document.createElement("script");
    element.type = "application/ld+json";
    element.id = id;
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(data);
}

function normalizeImageUrl(img) {
  if (!img || /^data:/i.test(img)) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(img)) {
    return img.replace(/^https?:\/\/citraveller\.com(?=\/|$)/i, SITE_URL);
  }
  return `${SITE_URL}${img.startsWith("/") ? img : `/${img}`}`;
}

export default function SeoHead({
  title,
  description,
  path = "/",
  canonicalUrl = "",
  keywords = "",
  image = DEFAULT_IMAGE,
  imageAlt = "",
  type = "website",
  robots = "index, follow, max-image-preview:large",
  schema = [],
}) {
  useEffect(() => {
    const canonical = normalizeCanonicalUrl(canonicalUrl, path);
    const cleanTitle = String(title || BRAND_NAME).replace(/\s+/g, " ").trim();
    const pageTitle = cleanTitle.includes(BRAND_NAME)
      ? cleanTitle
      : `${cleanTitle} | ${BRAND_NAME}`;
    const metaDesc = truncateMetaDescription(description, 155);
    const ogImage = normalizeImageUrl(image);
    const ogImageAlt = String(imageAlt || cleanTitle || BRAND_NAME).trim();
    const schemas = [organizationSchema(), ...(Array.isArray(schema) ? schema : [schema])].filter(Boolean);

    document.title = pageTitle;
    if (metaDesc) {
      upsertMeta('meta[name="description"]', { name: "description", content: metaDesc });
      upsertMeta('meta[property="og:description"]', { property: "og:description", content: metaDesc });
      upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: metaDesc });
    }
    if (keywords) upsertMeta('meta[name="keywords"]', { name: "keywords", content: keywords });
    upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: pageTitle });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonical });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: ogImage });
    upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt", content: ogImageAlt });
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: pageTitle });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: ogImage });
    upsertMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt", content: ogImageAlt });
    upsertLink("canonical", canonical);
    upsertJsonLd("ci-jsonld", schemas.length === 1 ? schemas[0] : schemas);

    if (canonical.startsWith(SITE_URL)) {
      upsertMeta('meta[name="author"]', { name: "author", content: BRAND_NAME });
    }
  }, [title, description, path, canonicalUrl, keywords, image, imageAlt, type, robots, schema]);

  return null;
}
