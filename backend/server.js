import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

import logger from "./utils/logger.js";
import packagesRouter     from "./routes/packages.js";
import toursRouter        from "./routes/tours.js";
import reviewsRouter      from "./routes/reviews.js";
import categoriesRouter   from "./routes/categories.js";
import regionsRouter      from "./routes/regions.js";
import destinationsRouter from "./routes/destinations.js";
import newsletterRouter   from "./routes/newsletter.js";
import queriesRouter      from "./routes/queries.js";
import inquiriesRouter    from "./routes/inquiries.js";
import adminAuthRouter    from "./routes/adminAuth.js";
import blogsRouter        from "./routes/blogs.js";
import seoRouter          from "./routes/seo.js";
import slugRouter         from "./routes/slug.js";
import promosRouter       from "./routes/promos.js";
import homeSectionsRouter from "./routes/homeSections.js";
import couponsRouter       from "./routes/coupons.js";
import quotationRouter     from "./routes/quotationRoutes.js";
import ssrMetaRouter       from "./routes/ssrMeta.js";
import metaCapiRouter      from "./routes/metaCapi.js";
import guidesRouter        from "./routes/guides.js";

const app = express();
app.set("trust proxy", 1);
const isProd = process.env.NODE_ENV === "production";

// ── Allowed origins ──────────────────────────────────────────────────────────
const allowedOrigins = (
  process.env.CLIENT_ORIGIN ||
  "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

// ── Security headers (helmet) ────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: isProd
      ? {
          directives: {
            defaultSrc:  ["'self'"],
            scriptSrc:   ["'self'"],
            styleSrc:    ["'self'", "'unsafe-inline'"],
            imgSrc:      ["'self'", "data:", "https:"],
            connectSrc:  ["'self'"],
            fontSrc:     ["'self'", "https:", "data:"],
            objectSrc:   ["'none'"],
            upgradeInsecureRequests: [],
          },
        }
      : false,
    hsts: isProd ? { maxAge: 63072000, includeSubDomains: true, preload: true } : false,
  })
);

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      logger.warn(`CORS blocked origin: ${origin}`);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods:     ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ── General rate limit (all routes) ─────────────────────────────────────────
app.use(
  rateLimit({
    windowMs:       15 * 60 * 1000, // 15 min
    limit:          300,
    standardHeaders: true,
    legacyHeaders:  false,
    message: { error: "Too many requests. Please try again later." },
  })
);

// ── Strict rate limit for login endpoint ─────────────────────────────────────
const loginLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 min
  limit:           10,              // max 10 login attempts per IP per window
  standardHeaders: true,
  legacyHeaders:   false,
  skipSuccessfulRequests: true,     // don't count successful logins
  message: { error: "Too many login attempts. Please wait 15 minutes." },
});

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(cookieParser());

// ── Static uploads ────────────────────────────────────────────────────────────
// Served as-is; helmet's crossOriginResourcePolicy allows cross-origin reads.
app.use("/uploads", express.static("uploads", { etag: true, maxAge: "1d" }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/",              seoRouter);
app.use("/",              ssrMetaRouter);
app.use("/admin",          adminAuthRouter);
app.use("/api/admin",      adminAuthRouter);
app.use("/api/tours",      toursRouter);
app.use("/api/reviews",    reviewsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/packages",   packagesRouter);
app.use("/api/regions",    regionsRouter);
app.use("/api/destinations", destinationsRouter);
app.use("/api/newsletter", newsletterRouter);
app.use("/api/queries",    queriesRouter);
app.use("/api/inquiries",  inquiriesRouter);
app.use("/api/blogs",      blogsRouter);
app.use("/api/slug",       slugRouter);
app.use("/api/promos",                    promosRouter);
app.use("/api/home-sections",             homeSectionsRouter);
app.use("/api/coupons",                   couponsRouter);
app.use("/api/tracking",                  metaCapiRouter);
app.use("/api/guides",                    guidesRouter);
app.use("/admin/quotation",                quotationRouter);
// generate-quotation-pdf is handled by quotationRouter under /admin/quotation

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/test", (_req, res) => res.json({ ok: true }));
app.get("/",     (_req, res) => res.send("CITraveller API Running"));

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// ── Global error handler ──────────────────────────────────────────────────────
// NEVER expose stack traces in production.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  const status = err.statusCode || err.status || 500;
  logger.error(`${req.method} ${req.url} → ${status} ${err.message}`, { stack: err.stack });

  res.status(status).json({
    error: isProd && status === 500 ? "An internal server error occurred." : err.message,
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const port = parseInt(process.env.PORT || "5000");
app.listen(port, () => {
  logger.info(`Server running on port ${port} [${process.env.NODE_ENV || "development"}]`);
});
