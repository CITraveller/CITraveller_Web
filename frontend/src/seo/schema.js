import { BRAND_NAME, DEFAULT_IMAGE, SITE_URL } from "./destinationClusters.js";
import { normalizeCanonicalUrl, truncateMetaDescription } from "./canonical.js";

export function absoluteUrl(path = "/") {
  return normalizeCanonicalUrl(path, "/");
}

function defaultPriceValidUntil(daysAhead = 90) {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/og-hero.jpg`,
    logo: `${SITE_URL}/favicon.png`,
    telephone: "+917030306620",
    email: "info@citraveller.com",
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, Credit Card, Bank Transfer, UPI",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Chhatrapati Sambhajinagar",
      addressLocality: "Chhatrapati Sambhajinagar",
      addressRegion: "Maharashtra",
      postalCode: "431001",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "19.8762",
      longitude: "75.3433",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "20:00",
    },
    sameAs: [
      "https://www.facebook.com/CITraveller/",
      "https://www.instagram.com/citravellerglobe/",
      "https://www.linkedin.com/company/celebrate-india-traveller",
    ],
  };
}

export function breadcrumbSchema(items = []) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: String(item.name || "").trim(),
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs = []) {
  const validFaqs = (Array.isArray(faqs) ? faqs : []).filter(
    (entry) => Array.isArray(entry) && entry[0] && entry[1]
  );
  if (!validFaqs.length) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: validFaqs.map(([question, answer]) => ({
      "@type": "Question",
      name: String(question).trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: String(answer).trim(),
      },
    })),
  };
}

export function imageSchema({ url = DEFAULT_IMAGE, caption = BRAND_NAME }) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    contentUrl: url,
    caption,
  };
}

export function destinationTourPackageSchema(destination) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: destination.primaryKeyword,
    description: destination.promise,
    image: destination.image,
    touristType: ["Couples", "Families", "Groups", "Honeymoon Travellers"],
    itinerary: {
      "@type": "ItemList",
      itemListElement: (destination.highlights || []).map((highlight, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: highlight,
      })),
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: String(destination.startingPrice || "").replace(/[^0-9]/g, "") || undefined,
      availability: "https://schema.org/InStock",
      priceValidUntil: defaultPriceValidUntil(),
      url: absoluteUrl(destination.pillarPath),
    },
    provider: { "@id": `${SITE_URL}/#organization` },
  };
}

/**
 * Only emit AggregateRating when real verified review data is passed in.
 * Never emit hardcoded/fabricated ratings or review counts.
 */
export function reviewSchema(realRating = null) {
  if (!realRating || !Number(realRating.ratingValue) || !Number(realRating.reviewCount)) {
    return null;
  }
  return {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    ratingValue: Number(realRating.ratingValue).toFixed(1),
    reviewCount: Number(realRating.reviewCount),
    bestRating: "5",
    itemReviewed: { "@id": `${SITE_URL}/#organization` },
  };
}

export function blogPostingSchema({ title, description, path, image, author = BRAND_NAME, datePublished, dateModified }) {
  const validImage = image && !/^data:/i.test(image) ? image : DEFAULT_IMAGE;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: String(title || "").trim(),
    description: truncateMetaDescription(description, 155),
    image: validImage,
    url: absoluteUrl(path),
    author: {
      "@type": "Organization",
      name: author,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
    datePublished: datePublished || new Date().toISOString(),
    dateModified: dateModified || datePublished || new Date().toISOString(),
    mainEntityOfPage: absoluteUrl(path),
  };
}

export function packageProductSchema(pkg, path) {
  const mrp = Number(pkg.price || 0);
  const discount = Number(pkg.discount || 0);
  const sellingPrice = discount > 0 && mrp > 0 ? Math.round(mrp * (1 - discount / 100)) : mrp;
  const reviewCount = Number(pkg.review_count || 0);
  const ratingValue = Number(pkg.calculated_rating || 0);
  const rawImage = pkg.images?.[0] || pkg.image || DEFAULT_IMAGE;
  const validImage = rawImage && !/^data:/i.test(rawImage) ? rawImage : DEFAULT_IMAGE;

  const schema = {
    "@context": "https://schema.org",
    "@type": ["Product", "TouristTrip"],
    name: String(pkg.title || "").trim(),
    description: truncateMetaDescription(pkg.description, 260),
    image: validImage,
    brand: { "@type": "Brand", name: BRAND_NAME },
    provider: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: sellingPrice > 0 ? sellingPrice : undefined,
      availability: "https://schema.org/InStock",
      priceValidUntil: pkg.valid_until || defaultPriceValidUntil(),
      url: absoluteUrl(path),
    },
  };

  if (reviewCount > 0 && ratingValue > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: ratingValue.toFixed(1),
      reviewCount,
      bestRating: "5",
    };
  }

  return schema;
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: BRAND_NAME,
    url: `${SITE_URL}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/tours?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function localBusinessSchema(realRating = null) {
  const schema = {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "LocalBusiness"],
    "@id": `${SITE_URL}/#localbusiness`,
    name: BRAND_NAME,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/og-hero.jpg`,
    logo: `${SITE_URL}/favicon.png`,
    telephone: "+917030306620",
    email: "info@citraveller.com",
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, Credit Card, Bank Transfer, UPI",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Chhatrapati Sambhajinagar",
      addressLocality: "Chhatrapati Sambhajinagar",
      addressRegion: "Maharashtra",
      postalCode: "431001",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "19.8762",
      longitude: "75.3433",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "20:00",
    },
    sameAs: [
      "https://www.facebook.com/CITraveller/",
      "https://www.instagram.com/citravellerglobe/",
      "https://www.linkedin.com/company/celebrate-india-traveller",
    ],
  };

  if (realRating && Number(realRating.ratingValue) > 0 && Number(realRating.reviewCount) > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(realRating.ratingValue).toFixed(1),
      reviewCount: Number(realRating.reviewCount),
      bestRating: "5",
    };
  }

  return schema;
}
