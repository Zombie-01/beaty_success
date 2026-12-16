import { createFileRoute } from "@tanstack/react-router";

import { PRODUCTS } from "@/content/products";
import { SITE } from "@/content/site";

const PAGES = [
  "/",
  "/shop",
  "/fragrances",
  "/gifts",
  "/black-friday",
  "/story",
  "/contact",
  "/partners",
  "/privacy",
  "/terms",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const urls = [...PAGES, ...PRODUCTS.map((p) => `/product/${p.slug}`)]
          .map((p) => `<url><loc>${SITE.url}${p}</loc></url>`)
          .join("");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
          {
            headers: {
              "content-type": "application/xml; charset=utf-8",
              "cache-control": "public, max-age=3600",
            },
          },
        );
      },
    },
  },
});
