#!/usr/bin/env node
/**
 * Build-time Prerender / SSG script for CITraveller (Option A).
 *
 * Starts a local HTTP server for `dist/` (with optional API proxy to the live
 * or local backend), renders every public route in headless Chrome, and writes
 * full pre-rendered HTML (with `<title>`, `<meta description>`,
 * `<link rel="canonical">`, `<h1>`, and JSON-LD) to `dist/<route>/index.html`.
 *
 * Usage:
 *   node scripts/prerender.mjs
 *
 * Optional environment variables:
 *   PRERENDER_API_ORIGIN     - Backend/site origin for `/api` proxy (default: https://www.citraveller.com)
 *   PRERENDER_SITEMAP_ORIGIN - Origin to discover dynamic CMS routes from sitemaps (default: https://www.citraveller.com)
 *   PRERENDER_SKIP_REMOTE    - Set "1" to prerender only static routes (offline CI builds)
 *   PRERENDER_MAX_DYNAMIC    - Cap dynamic routes per run (default: 80)
 *   CHROME_BIN               - Path to Chrome/Chromium binary (auto-detected)
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const DIST_DIR = path.resolve(process.cwd(), "dist");
const API_ORIGIN = (process.env.PRERENDER_API_ORIGIN || "https://www.citraveller.com").replace(/\/+$/, "");
const SITEMAP_ORIGIN = (process.env.PRERENDER_SITEMAP_ORIGIN || "https://www.citraveller.com").replace(/\/+$/, "");
const SKIP_REMOTE = process.env.PRERENDER_SKIP_REMOTE === "1";
const MAX_DYNAMIC = Number(process.env.PRERENDER_MAX_DYNAMIC || 80);

export const STATIC_PUBLIC_ROUTES = [
  "/",
  "/tours",
  "/domestic-destinations",
  "/international-destinations",
  "/group-tours",
  "/corporate-travel",
  "/blogs",
  "/guides",
  "/guides/kerala-trip-cost-from-pune-mumbai",
  "/guides/best-time-to-visit-bali-from-india",
  "/guides/kerala-5-day-itinerary-munnar-thekkady-alleppey",
  "/guides/bali-6-day-honeymoon-itinerary-from-india",
  "/guides/manali-kasol-trip-cost-and-itinerary-guide",
  "/about",
  "/contact",
  "/terms-and-conditions",
  "/privacy-policy",
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

export function extractRoutesFromSitemapXml(xml) {
  const routes = [];
  const regex = /<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/gi;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const rawPath = (match[1] || "/").split("?")[0].replace(/\/+$/, "") || "/";
    if (
      rawPath.startsWith("/admin") ||
      rawPath.startsWith("/api") ||
      rawPath.endsWith(".xml")
    ) {
      continue;
    }
    routes.push(rawPath);
  }
  return routes;
}

async function discoverDynamicRoutes() {
  if (SKIP_REMOTE) return [];
  const sitemaps = [
    `${SITEMAP_ORIGIN}/sitemap-destinations.xml`,
    `${SITEMAP_ORIGIN}/sitemap-packages.xml`,
    `${SITEMAP_ORIGIN}/sitemap-blogs.xml`,
  ];
  const discovered = new Set();
  for (const url of sitemaps) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) continue;
      const xml = await res.text();
      for (const route of extractRoutesFromSitemapXml(xml)) {
        discovered.add(route);
      }
    } catch {
      // Offline or unreachable sitemap: continue gracefully.
    }
  }
  // Fallback / supplement: fetch live destinations and package slugs directly from API
  for (const [endpoint, prefix] of [
    ["/api/destinations?limit=100", "/destinations/"],
    ["/api/packages?limit=200", "/package/"],
  ]) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${API_ORIGIN}${endpoint}`, { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
        for (const item of list) {
          if (item?.slug) discovered.add(`${prefix}${item.slug}`);
        }
      }
    } catch {
      // Offline build: continue with static routes.
    }
  }
  const staticSet = new Set(STATIC_PUBLIC_ROUTES);
  return [...discovered].filter((r) => !staticSet.has(r)).slice(0, MAX_DYNAMIC);
}

function startDistServer() {
  const indexHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");
  // Inject prerender flag so deferred third-party analytics don't fire during build-time SSG.
  const prerenderShell = indexHtml.replace(
    "<head>",
    "<head><script>window.__ciPrerender = true;</script>"
  );

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = decodeURIComponent(urlObj.pathname);

    // Proxy API requests to live/local backend (with 1 automatic retry) so dynamic pages hydrate with real CMS data.
    if (pathname.startsWith("/api/") && !SKIP_REMOTE) {
      let lastErr = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const upstream = await fetch(`${API_ORIGIN}${urlObj.pathname}${urlObj.search}`, {
            headers: { Accept: "application/json", "User-Agent": "CITraveller-Prerender/1.0" },
          });
          const body = await upstream.text();
          if (upstream.ok || attempt === 1) {
            res.writeHead(upstream.status, {
              "Content-Type": upstream.headers.get("content-type") || "application/json",
            });
            res.end(body);
            return;
          }
        } catch (err) {
          lastErr = err;
        }
        await new Promise((r) => setTimeout(r, 400));
      }
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: lastErr?.message || "Prerender API proxy failed" }));
      return;
    }

    const candidate = path.join(DIST_DIR, pathname);
    if (pathname !== "/" && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      const ext = path.extname(candidate).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(candidate).pipe(res);
      return;
    }

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(prerenderShell);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

function cleanPrerenderedHtml(html) {
  return html
    .replace(/<script>window\.__ciPrerender = true;<\/script>/g, "")
    .replace(/\sdata-prerender="true"/g, "");
}

function hasErrorStateHtml(html) {
  return (
    html.includes("Unable to load this destination.") ||
    html.includes("dest-page-state error") ||
    html.includes("Package not found")
  );
}

async function renderRoute(chromeBin, baseUrl, routePath) {
  const targetUrl = `${baseUrl}${routePath}`;
  const { stdout } = await execFileAsync(
    chromeBin,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--virtual-time-budget=9000",
      "--dump-dom",
      targetUrl,
    ],
    { maxBuffer: 15 * 1024 * 1024, timeout: 35000 }
  );
  return cleanPrerenderedHtml(stdout);
}

function writeRouteHtml(routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const outFile = clean ? path.join(DIST_DIR, clean, "index.html") : path.join(DIST_DIR, "index.html");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, "utf8");
  return outFile;
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, "index.html"))) {
    console.error("dist/index.html not found. Run `npm run build` first.");
    process.exit(1);
  }

  const chromeBin = findChromeBinary();
  if (!chromeBin) {
    console.warn("[prerender] No Chrome/Chromium binary found; skipping build-time prerender.");
    return;
  }

  const dynamicRoutes = await discoverDynamicRoutes();
  const routes = [...new Set([...STATIC_PUBLIC_ROUTES, ...dynamicRoutes])];
  console.log(`[prerender] Rendering ${routes.length} routes (${STATIC_PUBLIC_ROUTES.length} static, ${routes.length - STATIC_PUBLIC_ROUTES.length} dynamic)...`);

  const { server, port } = await startDistServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  let ok = 0;
  let failed = 0;

  try {
    for (const routePath of routes) {
      try {
        const html = await renderRoute(chromeBin, baseUrl, routePath);
        if (html && html.includes("<div id=\"root\">") && !hasErrorStateHtml(html)) {
          writeRouteHtml(routePath, html);
          ok++;
        } else {
          failed++;
          console.warn(`[prerender] Skipped empty or error-state render for ${routePath}`);
        }
      } catch (err) {
        failed++;
        console.warn(`[prerender] Failed ${routePath}: ${err.message}`);
      }
    }
  } finally {
    server.close();
  }

  console.log(`[prerender] Done: ${ok} succeeded, ${failed} failed.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
