import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizeCanonicalUrl, truncateMetaDescription } from "../canonical.js";
import {
  packageProductSchema,
  localBusinessSchema,
  reviewSchema,
  breadcrumbSchema,
  faqSchema,
  websiteSchema,
} from "../schema.js";

describe("normalizeCanonicalUrl", () => {
  it("rejects bare non-URL strings like 'Kerala' and uses fallbackPath", () => {
    assert.equal(
      normalizeCanonicalUrl("Kerala", "/destinations/kerala"),
      "https://www.citraveller.com/destinations/kerala"
    );
  });

  it("rewrites non-www citraveller.com to https://www.citraveller.com", () => {
    assert.equal(
      normalizeCanonicalUrl("http://citraveller.com/package/bali-getaway/"),
      "https://www.citraveller.com/package/bali-getaway"
    );
  });

  it("strips query params, hashes, and trailing slashes", () => {
    assert.equal(
      normalizeCanonicalUrl("https://www.citraveller.com/tours/?q=kerala#top"),
      "https://www.citraveller.com/tours"
    );
  });

  it("rewrites legacy singular /destination/:slug to /destinations/:slug", () => {
    assert.equal(
      normalizeCanonicalUrl("/destination/kerala"),
      "https://www.citraveller.com/destinations/kerala"
    );
  });

  it("preserves root trailing slash", () => {
    assert.equal(normalizeCanonicalUrl("/"), "https://www.citraveller.com/");
  });
});

describe("truncateMetaDescription", () => {
  it("strips HTML tags and clamps cleanly to <= 155 chars", () => {
    const html = "<p>" + "Explore Kerala backwaters and hills. ".repeat(10) + "</p>";
    const out = truncateMetaDescription(html, 155);
    assert.ok(!out.includes("<p>"));
    assert.ok(out.length <= 155);
    assert.ok(out.endsWith("…"));
  });
});

describe("schema generators", () => {
  it("uses selling price (discounted) instead of MRP in packageProductSchema and omits fake ratings", () => {
    const schema = packageProductSchema(
      {
        title: "Whispers of Kerala ",
        description: "A 7-day Kerala escape.",
        price: 32500,
        discount: 10,
        review_count: 0,
        calculated_rating: 4.5,
      },
      "/package/whispers-of-kerala"
    );
    assert.deepEqual(schema["@type"], ["Product", "TouristTrip"]);
    assert.equal(schema.name, "Whispers of Kerala");
    assert.equal(schema.offers.price, 29250);
    assert.equal(schema.offers.priceCurrency, "INR");
    assert.equal(schema.offers.availability, "https://schema.org/InStock");
    assert.match(schema.offers.priceValidUntil, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(schema.aggregateRating, undefined);
  });

  it("includes aggregateRating only when real review_count > 0", () => {
    const schema = packageProductSchema(
      { title: "Bali", price: 40000, discount: 0, review_count: 12, calculated_rating: 4.7 },
      "/package/bali"
    );
    assert.equal(schema.aggregateRating.ratingValue, "4.7");
    assert.equal(schema.aggregateRating.reviewCount, 12);
  });

  it("does not emit fabricated ratings in localBusinessSchema or reviewSchema", () => {
    assert.equal(reviewSchema(), null);
    assert.equal(localBusinessSchema().aggregateRating, undefined);
  });

  it("generates valid BreadcrumbList, FAQPage, and WebSite SearchAction schemas", () => {
    const bc = breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Kerala", path: "/destination/kerala" },
    ]);
    assert.equal(bc.itemListElement[1].item, "https://www.citraveller.com/destinations/kerala");

    const faq = faqSchema([["Best time?", "October to March."]]);
    assert.equal(faq["@type"], "FAQPage");
    assert.equal(faq.mainEntity.length, 1);

    const ws = websiteSchema();
    assert.equal(ws.potentialAction.target.urlTemplate, "https://www.citraveller.com/tours?q={search_term_string}");
  });
});
