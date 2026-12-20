import { useEffect } from "react";
import { DEFAULT_IMAGE, SITE_URL } from "./destinationClusters";
import { absoluteUrl, organizationSchema } from "./schema";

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

export default function SeoHead({
  title,
  description,
  path = "/",
  canonicalUrl = "",
  keywords = "",
  image = DEFAULT_IMAGE,
  type = "website",
  robots = "index, follow, max-image-preview:large",
  schema = [],
}) {
  useEffect(() => {
    const canonical = canonicalUrl || absoluteUrl(path);
    const pageTitle = title?.includes("CITraveller") ? title : `${title} | CITraveller`;
    const schemas = [organizationSchema(), ...schema].filter(Boolean);

    document.title = pageTitle;
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    if (keywords) upsertMeta('meta[name="keywords"]', { name: "keywords", content: keywords });
    upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: pageTitle });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonical });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: image || DEFAULT_IMAGE });
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: pageTitle });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image || DEFAULT_IMAGE });
    upsertLink("canonical", canonical);
    upsertLink("preconnect", "https://images.unsplash.com");
    upsertJsonLd("ci-jsonld", schemas.length === 1 ? schemas[0] : schemas);

    if (canonical.startsWith(SITE_URL)) {
      upsertMeta('meta[name="author"]', { name: "author", content: "CITraveller" });
    }
  }, [title, description, path, canonicalUrl, keywords, image, type, robots, schema]);

  return null;
}
