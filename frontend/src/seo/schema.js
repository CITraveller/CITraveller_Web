import { BRAND_NAME, DEFAULT_IMAGE, SITE_URL } from "./destinationClusters";

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.png`,
    telephone: "+917030306620",
    email: "info@citraveller.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Chhatrapati Sambhajinagar",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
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

export function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs = []) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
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
      itemListElement: destination.highlights.map((highlight, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: highlight,
      })),
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: destination.startingPrice.replace(/[^0-9]/g, ""),
      availability: "https://schema.org/InStock",
      url: absoluteUrl(destination.pillarPath),
    },
    provider: { "@id": `${SITE_URL}/#organization` },
  };
}

export function reviewSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    ratingValue: "4.8",
    reviewCount: "250",
    bestRating: "5",
    itemReviewed: { "@id": `${SITE_URL}/#organization` },
  };
}

export function blogPostingSchema({ title, description, path, image, author = BRAND_NAME, datePublished }) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    image: image || DEFAULT_IMAGE,
    url: absoluteUrl(path),
    author: {
      "@type": "Organization",
      name: author,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
    datePublished: datePublished || new Date().toISOString(),
    dateModified: new Date().toISOString(),
    mainEntityOfPage: absoluteUrl(path),
  };
}

export function packageProductSchema(pkg, path) {
  const price = Number(pkg.price || 0);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pkg.title,
    description: pkg.description,
    image: pkg.images?.[0] || pkg.image || DEFAULT_IMAGE,
    brand: { "@type": "Brand", name: BRAND_NAME },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: price || undefined,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(path),
    },
    aggregateRating: pkg.calculated_rating
      ? {
          "@type": "AggregateRating",
          ratingValue: Number(pkg.calculated_rating).toFixed(1),
          reviewCount: Number(pkg.review_count || 1),
        }
      : undefined,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: BRAND_NAME,
    url: SITE_URL,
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

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "LocalBusiness"],
    "@id": `${SITE_URL}/#localbusiness`,
    name: BRAND_NAME,
    url: SITE_URL,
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
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
      opens: "09:00",
      closes: "20:00",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "250",
      bestRating: "5",
    },
    sameAs: [
      "https://www.facebook.com/CITraveller/",
      "https://www.instagram.com/citravellerglobe/",
      "https://www.linkedin.com/company/celebrate-india-traveller",
    ],
  };
}
