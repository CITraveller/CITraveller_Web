import test from "node:test";
import assert from "node:assert/strict";
import {
  parseAttributionFromSearch,
  captureAttribution,
  getAttributionPayload,
} from "../utm.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test("parseAttributionFromSearch returns null when no UTM or click IDs exist", () => {
  assert.equal(parseAttributionFromSearch("?q=kerala&sort=price"), null);
});

test("parseAttributionFromSearch extracts UTM params and fbclid/gclid", () => {
  const res = parseAttributionFromSearch(
    "?utm_source=instagram&utm_medium=paid_social&utm_campaign=kerala_dec&fbclid=IwAR123",
    "https://www.citraveller.com/lp/whispers-of-kerala"
  );
  assert.equal(res.utm_source, "instagram");
  assert.equal(res.utm_medium, "paid_social");
  assert.equal(res.utm_campaign, "kerala_dec");
  assert.equal(res.fbclid, "IwAR123");
  assert.equal(res.landing_url, "https://www.citraveller.com/lp/whispers-of-kerala");
});

test("captureAttribution preserves first-touch while updating last-touch", () => {
  const storage = createMemoryStorage();
  captureAttribution("?utm_source=instagram&utm_campaign=first_ad&fbclid=fb1", "https://www.citraveller.com/", storage);
  captureAttribution("?utm_source=google&utm_campaign=retarget&gclid=g2", "https://www.citraveller.com/tours", storage);

  const payload = getAttributionPayload(storage);
  assert.equal(payload.first_touch.utm_source, "instagram");
  assert.equal(payload.first_touch.utm_campaign, "first_ad");
  assert.equal(payload.last_touch.utm_source, "google");
  assert.equal(payload.last_touch.gclid, "g2");
  assert.equal(payload.utm_source, "google");
  assert.match(payload.summary, /utm_source=google/);
  assert.match(payload.summary, /gclid=g2/);
});
