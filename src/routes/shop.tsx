import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { ProductCard } from "@/components/product/ProductCard";
import { PageIntro } from "@/components/sections/PageIntro";
import { CATEGORIES, FAMILIES, PRODUCTS, lowestPrice, noteName } from "@/content/products";
import type { CategoryId, FamilyId } from "@/content/types";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Sort = "featured" | "price-asc" | "price-desc";
type ShopSearch = {
  q?: string | undefined;
  category?: CategoryId | undefined;
  family?: FamilyId | undefined;
  sort?: Sort | undefined;
};

const BEAUTY: CategoryId[] = ["makeup", "skincare", "bath"];
const CAT_IDS = CATEGORIES.map((c) => c.id) as string[];
const PAGE = 48;
const FAM_IDS = FAMILIES.map((f) => f.id) as string[];

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): ShopSearch => ({
    q: typeof s["q"] === "string" && s["q"] ? s["q"].slice(0, 80) : undefined,
    category:
      typeof s["category"] === "string" && CAT_IDS.includes(s["category"])
        ? (s["category"] as CategoryId)
        : undefined,
    family:
      typeof s["family"] === "string" && FAM_IDS.includes(s["family"])
        ? (s["family"] as FamilyId)
        : undefined,
    sort: s["sort"] === "price-asc" || s["sort"] === "price-desc" ? s["sort"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop the Collection — Beauty Success" },
      {
        name: "description",
        content:
          "Browse fragrances, makeup, skincare, body care and gift sets. Search by brand, note or scent family.",
      },
      { property: "og:title", content: "Shop the Collection — Beauty Success" },
      { property: "og:description", content: "Find the fragrance that tells your story." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { t, tr } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const set = (patch: Partial<ShopSearch>) =>
    navigate({
      search: (prev: ShopSearch) => ({ ...prev, ...patch }),
      replace: true,
      resetScroll: false,
    });

  const [more, setMore] = useState({ key: "", pages: 1 });
  const key = JSON.stringify(search);
  // a new search starts from the first page again
  const shown = PAGE * (more.key === key ? more.pages : 1);

  const results = useMemo(() => {
    const q = (search.q ?? "").trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (search.category && p.category !== search.category) return false;
      if (search.family && !p.families.includes(search.family)) return false;
      if (!q) return true;
      const hay = [
        p.name,
        p.brand,
        p.concentration.en,
        p.concentration.mn,
        p.short.en,
        p.short.mn,
        ...[...p.notes.top, ...p.notes.heart, ...p.notes.base].flatMap((n) => [
          n,
          noteName(n, "mn"),
        ]),
        ...p.families.map((f) => FAMILIES.find((x) => x.id === f)!.label.en),
        ...p.families.map((f) => FAMILIES.find((x) => x.id === f)!.label.mn),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
    if (search.sort === "price-asc")
      list = [...list].sort((a, b) => lowestPrice(a) - lowestPrice(b));
    if (search.sort === "price-desc")
      list = [...list].sort((a, b) => lowestPrice(b) - lowestPrice(a));
    return list;
  }, [search]);

  const hasFilters = Boolean(search.q || search.category || search.family || search.sort);
  const chip = (on: boolean) =>
    cn(
      "label-caps shrink-0 rounded-full px-4 py-2.5 transition-all",
      on
        ? "bg-foreground text-background"
        : "text-foreground/60 hover:bg-foreground/5 hover:text-foreground",
    );

  return (
    <>
      <PageIntro title={t("shop.title")} sub={t("shop.sub")} colors={["#F28A16", "#E64B91"]} />

      <section className="px-6 pb-10 sm:px-10">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <label className="relative block max-w-xl">
              <span className="sr-only">{t("shop.search")}</span>
              <Search
                className="pointer-events-none absolute left-0 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.3}
              />
              <input
                type="search"
                value={search.q ?? ""}
                onChange={(e) => set({ q: e.target.value || undefined })}
                placeholder={t("shop.search")}
                className="w-full border-0 border-b border-foreground/20 bg-transparent py-4 pl-9 pr-4 font-display text-2xl outline-none placeholder:italic placeholder:text-foreground/35 focus:border-foreground"
              />
            </label>
            <label className="flex items-center gap-3">
              <span className="label-caps text-muted-foreground">{t("shop.sort")}</span>
              <select
                value={search.sort ?? "featured"}
                onChange={(e) =>
                  set({
                    sort: e.target.value === "featured" ? undefined : (e.target.value as Sort),
                  })
                }
                className="rounded-full bg-secondary/70 px-4 py-2.5 text-sm outline-none"
              >
                <option value="featured">{t("shop.sort.featured")}</option>
                <option value="price-asc">{t("shop.sort.priceAsc")}</option>
                <option value="price-desc">{t("shop.sort.priceDesc")}</option>
              </select>
            </label>
          </div>

          <div className="mt-8 space-y-4">
            <div
              className="no-scrollbar flex gap-1 overflow-x-auto"
              aria-label={t("shop.category")}
            >
              <button
                type="button"
                className={chip(!search.category)}
                onClick={() => set({ category: undefined })}
              >
                {t("col.all")}
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={chip(search.category === c.id)}
                  onClick={() =>
                    set({
                      category: search.category === c.id ? undefined : c.id,
                      // makeup and care have no scent family
                      ...(BEAUTY.includes(c.id) ? { family: undefined } : {}),
                    })
                  }
                >
                  {tr(c.label)}
                </button>
              ))}
            </div>
            <div
              className={cn(
                "no-scrollbar flex gap-1 overflow-x-auto",
                search.category && BEAUTY.includes(search.category) && "hidden",
              )}
              aria-label={t("shop.family")}
            >
              {FAMILIES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={cn(chip(search.family === f.id), "flex items-center gap-2")}
                  onClick={() => set({ family: search.family === f.id ? undefined : f.id })}
                  aria-pressed={search.family === f.id}
                >
                  <Butterfly colors={f.colors} size={18} flap={false} />
                  {tr(f.label)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {results.length} {t("shop.results")}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => navigate({ search: {}, replace: true, resetScroll: false })}
                className="label-caps flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" /> {t("shop.reset")}
              </button>
            ) : null}
          </div>

          {results.length === 0 ? (
            <div className="flex flex-col items-center gap-6 py-24 text-center">
              <Butterfly colors={["#9870A8", "#E64B91"]} size={80} />
              <p className="font-display text-2xl italic text-muted-foreground">{t("shop.none")}</p>
            </div>
          ) : (
            <div className="mt-10 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
              {results.slice(0, shown).map((p, i) => (
                <ProductCard
                  key={p.slug}
                  product={p}
                  className={i % 4 === 1 || i % 4 === 3 ? "lg:mt-16" : ""}
                />
              ))}
            </div>
          )}
          {results.length > shown ? (
            <div className="mt-20 text-center">
              <button
                type="button"
                onClick={() => setMore({ key, pages: shown / PAGE + 1 })}
                className="label-caps rounded-full bg-foreground px-8 py-4 text-background"
              >
                {t("shop.more")}
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
