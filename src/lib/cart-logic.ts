import type { Product } from "@/content/types";

export type CartLine = { slug: string; variantId: string; qty: number };

export const MAX_QTY = 10;

function clampQty(qty: number) {
  return Math.max(0, Math.min(MAX_QTY, Math.floor(qty)));
}

export function addLine(lines: CartLine[], slug: string, variantId: string, qty = 1): CartLine[] {
  const existing = lines.find((l) => l.slug === slug && l.variantId === variantId);
  if (existing) {
    return lines.map((l) =>
      l === existing ? { ...l, qty: clampQty(l.qty + qty) } : l,
    );
  }
  const q = clampQty(qty);
  return q > 0 ? [...lines, { slug, variantId, qty: q }] : lines;
}

export function setLineQty(
  lines: CartLine[],
  slug: string,
  variantId: string,
  qty: number,
): CartLine[] {
  const q = clampQty(qty);
  if (q === 0) return removeLine(lines, slug, variantId);
  return lines.map((l) => (l.slug === slug && l.variantId === variantId ? { ...l, qty: q } : l));
}

export function removeLine(lines: CartLine[], slug: string, variantId: string): CartLine[] {
  return lines.filter((l) => !(l.slug === slug && l.variantId === variantId));
}

export type ResolvedLine = CartLine & {
  product: Product;
  variantLabel: string;
  unitPrice: number;
  lineTotal: number;
};

export function resolveLines(lines: CartLine[], products: Product[]): ResolvedLine[] {
  const out: ResolvedLine[] = [];
  for (const l of lines) {
    const product = products.find((p) => p.slug === l.slug);
    const variant = product?.variants.find((v) => v.id === l.variantId);
    if (!product || !variant) continue;
    out.push({
      ...l,
      product,
      variantLabel: variant.label,
      unitPrice: variant.priceMnt,
      lineTotal: variant.priceMnt * l.qty,
    });
  }
  return out;
}

export function subtotal(lines: CartLine[], products: Product[]): number {
  return resolveLines(lines, products).reduce((sum, l) => sum + l.lineTotal, 0);
}

export function itemCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}
