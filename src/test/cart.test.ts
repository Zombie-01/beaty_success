import { describe, expect, it } from "vitest";

import { PRODUCTS } from "@/content/products";
import { MAX_QTY, addLine, itemCount, removeLine, setLineQty, subtotal } from "@/lib/cart-logic";
import { formatMNT } from "@/lib/format";

describe("cart", () => {
  it("adds the same fragrance and size twice as one line with qty 2", () => {
    const lines = addLine(addLine([], "tf-noir-extreme", "50"), "tf-noir-extreme", "50");
    expect(lines).toEqual([{ slug: "tf-noir-extreme", variantId: "50", qty: 2 }]);
  });

  it("keeps different sizes as separate lines", () => {
    const lines = addLine(addLine([], "tf-noir-extreme", "50"), "tf-noir-extreme", "100");
    expect(lines).toHaveLength(2);
  });

  it("totals the subtotal from variant prices in MNT", () => {
    // Noir Extreme 50ml sale price (520,000) x2 + Noir 100ml sale price (718,400)
    const lines = addLine(addLine([], "tf-noir-extreme", "50", 2), "tf-noir", "100");
    expect(subtotal(lines, PRODUCTS)).toBe(1758400);
    expect(itemCount(lines)).toBe(3);
  });

  it("caps quantity per line at the maximum", () => {
    const lines = addLine([], "tf-noir-extreme", "50", 50);
    expect(lines[0]?.qty).toBe(MAX_QTY);
  });

  it("removes a line when its quantity is set to zero", () => {
    const lines = setLineQty(addLine([], "tf-noir-extreme", "50"), "tf-noir-extreme", "50", 0);
    expect(lines).toEqual([]);
    expect(removeLine([{ slug: "a", variantId: "1", qty: 1 }], "a", "1")).toEqual([]);
  });

  it("ignores unknown products when totalling", () => {
    expect(subtotal([{ slug: "nope", variantId: "x", qty: 3 }], PRODUCTS)).toBe(0);
  });
});

describe("formatMNT", () => {
  it("formats tögrög with thousands separators and the ₮ sign", () => {
    expect(formatMNT(249000)).toBe("249,000 ₮");
    expect(formatMNT(1234567)).toBe("1,234,567 ₮");
  });
});
