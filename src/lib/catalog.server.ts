import type { CatalogOverrides } from "@/content/types";

import { db, json } from "./db.server";

// /admin product edits, cached briefly so every page view doesn't hit MySQL.
let cache: { at: number; data: CatalogOverrides } | undefined;

export async function loadOverrides(): Promise<CatalogOverrides> {
  if (cache && Date.now() - cache.at < 30_000) return cache.data;
  let data: CatalogOverrides = cache?.data ?? {};
  if (process.env["DB_NAME"]) {
    try {
      const [rows] = await db().query("SELECT slug, data FROM product_overrides");
      data = Object.fromEntries(
        (rows as { slug: string; data: unknown }[]).map((r) => [r.slug, json(r.data, {})]),
      );
    } catch (e) {
      // Never take the shop down over this: fall back to the last good copy / code prices.
      console.error("[catalog]", e);
    }
  }
  cache = { at: Date.now(), data };
  return data;
}

export function clearOverridesCache() {
  cache = undefined;
}
