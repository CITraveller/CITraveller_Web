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
  { path: "/guides", priority: "0.85", changefreq: "weekly" },
  { path: "/guides/kerala-trip-cost-from-pune-mumbai", priority: "0.8", changefreq: "monthly" },
  { path: "/guides/best-time-to-visit-bali-from-india", priority: "0.8", changefreq: "monthly" },
  { path: "/guides/kerala-5-day-itinerary-munnar-thekkady-alleppey", priority: "0.8", changefreq: "monthly" },
  { path: "/guides/bali-6-day-honeymoon-itinerary-from-india", priority: "0.8", changefreq: "monthly" },
  { path: "/guides/manali-kasol-trip-cost-and-itinerary-guide", priority: "0.8", changefreq: "monthly" },
  { path: "/about", priority: "0.6", changefreq: "monthly" },
  { path: "/contact", priority: "0.6", changefreq: "monthly" },
];

export const staticBlogRoutes = [];
