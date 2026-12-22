import { createFileRoute } from "@tanstack/react-router";

import { ProductCard } from "@/components/product/ProductCard";
import { Gifting } from "@/components/sections/Gifting";
import { PageIntro } from "@/components/sections/PageIntro";
import { PRODUCTS } from "@/content/products";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/gifts")({
  head: () => ({
    meta: [
      { title: "Gift Collection — Beauty Success" },
      {
        name: "description",
        content:
          "Fragrance gifts for birthdays, Tsagaan Sar, weddings and every moment worth remembering.",
      },
      { property: "og:title", content: "Gift Collection — Beauty Success" },
      { property: "og:description", content: "Give a memory: fragrances chosen for giving." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GiftsPage,
});

function GiftsPage() {
  const { t } = useI18n();
  const gifts = [
    ...PRODUCTS.filter((p) => p.category === "gifts" || p.category === "luxury"),
    ...PRODUCTS.filter((p) => p.category !== "gifts" && p.category !== "luxury"),
  ].slice(0, 24);
  return (
    <>
      <PageIntro title={t("gifts.title")} sub={t("gifts.sub")} colors={["#F4B72B", "#E64B91"]} />
      <Gifting showCta={false} />
      <section className="px-6 pb-10 sm:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
          {gifts.map((p, i) => (
            <ProductCard key={p.slug} product={p} className={i % 2 ? "lg:mt-16" : ""} />
          ))}
        </div>
      </section>
    </>
  );
}
