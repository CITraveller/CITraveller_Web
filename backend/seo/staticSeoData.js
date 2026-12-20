export const SITE_URL = (process.env.SITE_URL || "https://citraveller.com").replace(/\/$/, "");

export const staticSeoRoutes = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/tours", priority: "0.8", changefreq: "weekly" },
  { path: "/blogs", priority: "0.75", changefreq: "weekly" },
  { path: "/domestic-destinations", priority: "0.75", changefreq: "weekly" },
  { path: "/international-destinations", priority: "0.75", changefreq: "weekly" },
];

export const staticBlogRoutes = [];
