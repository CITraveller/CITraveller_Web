export const SITE_URL = (process.env.SITE_URL || "https://www.citraveller.com")
  .replace(/^https?:\/\/citraveller\.com/i, "https://www.citraveller.com")
  .replace(/\/$/, "");

export const staticSeoRoutes = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/tours", priority: "0.9", changefreq: "weekly" },
  { path: "/domestic-destinations", priority: "0.8", changefreq: "weekly" },
  { path: "/international-destinations", priority: "0.8", changefreq: "weekly" },
  { path: "/group-tours", priority: "0.8", changefreq: "weekly" },
  { path: "/corporate-travel", priority: "0.75", changefreq: "monthly" },
  { path: "/blogs", priority: "0.75", changefreq: "weekly" },
  { path: "/about", priority: "0.6", changefreq: "monthly" },
  { path: "/contact", priority: "0.6", changefreq: "monthly" },
];

export const staticBlogRoutes = [];
