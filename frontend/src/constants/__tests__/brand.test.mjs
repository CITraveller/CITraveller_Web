import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BRAND_FACTS, normalizeDisplayCopy, getHotelCategoryLabel } from "../brand.js";

describe("brand constants & copy normalizer", () => {
  it("fixes known spelling typos and deduplicates consecutive stays", () => {
    assert.equal(normalizeDisplayCopy("1N Thekkaddy, 1N Thekkady, 1N Alleppy"), "1N Thekkady, 1N Alleppey");
    assert.equal(normalizeDisplayCopy("Kerala Nature escape"), "Kerala Nature Escape");
    assert.equal(
      normalizeDisplayCopy("Any meals not mentioned in includes"),
      "Any meals not mentioned in inclusions"
    );
  });

  it("derives single-source hotel category from itinerary stars before falling back to pkg.hotel_rating", () => {
    assert.equal(
      getHotelCategoryLabel({ hotel_rating: 4.5 }, [{ hotelCategory: "3" }, { hotelCategory: "4" }]),
      "3–4-Star Stays"
    );
    assert.equal(
      getHotelCategoryLabel({ hotel_rating: 4.5 }, [{ hotelCategory: "3" }, { hotelCategory: "3" }]),
      "3-Star Stays"
    );
    assert.equal(getHotelCategoryLabel({ hotel_rating: 4.5 }, []), "4.5★ Rated Stays");
  });

  it("exposes unified yearsExperience constant", () => {
    assert.ok(BRAND_FACTS.yearsExperience.length > 0);
  });
});
