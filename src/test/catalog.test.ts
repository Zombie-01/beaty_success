import { expect, test } from "vitest";

import { BASE_PRODUCTS } from "@/content/products";

test("every product has its own packshot, unique slug and unique priced variants", () => {
  expect(new Set(BASE_PRODUCTS.map((p) => p.slug)).size).toBe(BASE_PRODUCTS.length);
  for (const p of BASE_PRODUCTS) {
    expect(p.image, p.slug).toContain(`/real/${p.slug}.`);
    expect(new Set(p.variants.map((v) => v.id)).size, p.slug).toBe(p.variants.length);
    expect(p.variants.length && p.variants.every((v) => v.priceMnt > 0), p.slug).toBeTruthy();
  }
});
