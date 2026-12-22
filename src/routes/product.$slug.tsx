import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { QtyStepper } from "@/components/layout/CartDrawer";
import { ProductCard } from "@/components/product/ProductCard";
import { SaleRibbon } from "@/components/product/SaleRibbon";
import { WatercolorWash } from "@/components/motion/WatercolorWash";
import { CATEGORIES, PRODUCTS, getFamily, getProduct, noteName, saleOff } from "@/content/products";
import { SITE } from "@/content/site";
import { useCart } from "@/lib/cart";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { slug: product.slug };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? getProduct(loaderData.slug) : undefined;
    if (!p) {
      return {
        meta: [
          { title: "Fragrance unavailable — Beauty Success" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    return {
      meta: [
        { title: `${p.name} — ${p.concentration.en} | Beauty Success` },
        { name: "description", content: p.description.en },
        { property: "og:title", content: `${p.name} — Beauty Success` },
        { property: "og:description", content: p.short.en },
        { property: "og:type", content: "product" },
        { property: "og:url", content: `${SITE.url}/product/${p.slug}` },
        { property: "og:image", content: new URL(p.image, SITE.url).href },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${SITE.url}/product/${p.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            brand: { "@type": "Brand", name: p.brand },
            image: new URL(p.image, SITE.url).href,
            description: p.short.en,
            offers: p.variants.map((v) => ({
              "@type": "Offer",
              name: v.label,
              price: v.priceMnt,
              priceCurrency: "MNT",
              availability: p.soldOut
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
              url: `${SITE.url}/product/${p.slug}`,
            })),
          }).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useLoaderData();
  const product = getProduct(slug)!;
  const { t, tr, lang } = useI18n();
  const { add } = useCart();
  const [variantId, setVariantId] = useState(product.variants[0]!.id);
  const [qty, setQty] = useState(1);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0]!;
  const category = CATEGORIES.find((c) => c.id === product.category)!;
  const isScent = product.families.length > 0;
  const sameType = (p: typeof product) => p.concentration.en === product.concentration.en;
  const related = PRODUCTS.filter(
    (p) =>
      p.slug !== product.slug &&
      (isScent
        ? p.families.some((f) => product.families.includes(f))
        : p.category === product.category),
  )
    .sort((a, b) => (isScent ? 0 : Number(sameType(b)) - Number(sameType(a))))
    .slice(0, 4);

  return (
    <>
      <section className="relative px-6 pb-20 pt-28 sm:px-10 sm:pt-32" key={product.slug}>
        <WatercolorWash
          colors={[product.butterfly[0], product.butterfly[1]]}
          className="inset-x-0 top-0 h-[90%]"
          intensity={0.14}
        />
        <div className="mx-auto max-w-[1400px]">
          <Link
            to="/shop"
            className="label-caps inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {t("p.back")}
          </Link>

          <div className="mt-8 grid gap-12 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-7">
              <div
                className={cn(
                  "relative md:sticky md:top-24",
                  !product.sample &&
                    "bg-[radial-gradient(ellipse_at_50%_60%,#fff_0%,#f6ece6_70%,#efe0d6_100%)]",
                )}
              >
                {saleOff(product) > 0 ? <SaleRibbon off={saleOff(product)} /> : null}
                <motion.img
                  src={product.image}
                  alt={`${product.name} — ${tr(product.concentration)}`}
                  width={880}
                  height={1100}
                  className={cn(
                    "aspect-[4/5] w-full",
                    product.sample
                      ? "feather object-cover"
                      : "object-contain p-[12%] mix-blend-multiply",
                  )}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.2, ease: [0.2, 0.7, 0.2, 1] }}
                />
                <motion.div
                  aria-hidden
                  className="absolute right-[6%] top-[10%]"
                  initial={{ opacity: 0, x: 60, y: -40, rotate: 40 }}
                  animate={{ opacity: 1, x: 0, y: 0, rotate: product.butterflyPose.rotate }}
                  transition={{ duration: 2, delay: 0.4, ease: "easeOut" }}
                >
                  <Butterfly
                    colors={product.butterfly}
                    size={110}
                    watercolor
                    flapSpeed={product.butterflyPose.flap}
                  />
                </motion.div>
              </div>
            </div>

            <div className="md:col-span-5 md:pt-10">
              {product.sample ? (
                <p className="label-caps rounded-full bg-secondary/80 px-3 py-1.5 text-[0.6rem] text-muted-foreground inline-block">
                  {t("p.sampleBanner")}
                </p>
              ) : null}
              <p className="label-caps mt-6 text-muted-foreground">
                {product.brand} · {tr(category.label)}
              </p>
              <h1 className="mt-3 font-display text-[clamp(3rem,6vw,5.5rem)] font-light leading-[0.9]">
                {product.name}
              </h1>
              <p className="mt-2 font-display text-xl italic text-muted-foreground">
                {tr(product.concentration)}
              </p>
              <p className="mt-8 text-base leading-relaxed text-foreground/80">
                {tr(product.description)}
              </p>

              {isScent ? (
                <div className="mt-10">
                  <p className="label-caps text-muted-foreground">{t("p.notes")}</p>
                  <dl className="mt-4 grid grid-cols-3 gap-4">
                    {(["top", "heart", "base"] as const).map((k) => (
                      <div key={k}>
                        <dt
                          className="font-display text-lg italic"
                          style={{ color: product.butterfly[0] }}
                        >
                          {t(k === "top" ? "p.top" : k === "heart" ? "p.heart" : "p.base")}
                        </dt>
                        <dd className="mt-1 text-sm text-foreground/75">
                          {product.notes[k].map((n) => noteName(n, lang)).join(", ")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              <dl className="mt-10 grid grid-cols-2 gap-6 text-sm">
                <div>
                  <dt className="label-caps text-muted-foreground">{t("p.brand")}</dt>
                  <dd className="mt-1">{product.brand}</dd>
                </div>
                {isScent ? (
                  <div>
                    <dt className="label-caps text-muted-foreground">{t("p.family")}</dt>
                    <dd className="mt-1">
                      {product.families.map((f) => tr(getFamily(f).label)).join(" · ")}
                    </dd>
                  </div>
                ) : null}
                <div className="col-span-2">
                  <dt className="label-caps text-muted-foreground">{t("p.availability")}</dt>
                  <dd className="mt-1 text-foreground/75">{t("p.availabilityValue")}</dd>
                </div>
              </dl>

              <div className="mt-10">
                <p className="label-caps text-muted-foreground">
                  {t(isScent ? "p.size" : "p.option")}
                </p>
                <div
                  className="mt-3 flex flex-wrap gap-2"
                  role="radiogroup"
                  aria-label={t(isScent ? "p.size" : "p.option")}
                >
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={v.id === variantId}
                      onClick={() => setVariantId(v.id)}
                      className={cn(
                        "rounded-full px-5 py-2.5 text-sm transition-all",
                        v.id === variantId
                          ? "bg-foreground text-background"
                          : "bg-secondary/70 hover:bg-secondary",
                      )}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <p className="font-display text-4xl tabular-nums">
                  <span className={cn(variant.compareAtMnt && "text-[#c2410c]")}>
                    {formatMNT(variant.priceMnt * qty)}
                  </span>
                  {variant.compareAtMnt ? (
                    <s className="ml-3 text-lg text-muted-foreground">
                      {formatMNT(variant.compareAtMnt * qty)}
                    </s>
                  ) : null}
                </p>
                <QtyStepper
                  value={qty}
                  onChange={(v) => setQty(Math.max(1, Math.min(10, v)))}
                  label={t("cart.qty")}
                />
              </div>
              <button
                type="button"
                disabled={product.soldOut}
                onClick={() => {
                  add(product.slug, variant.id, qty);
                  setQty(1);
                }}
                className="label-caps mt-6 w-full rounded-full bg-foreground py-5 text-background shadow-[var(--shadow-float)] transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-40 sm:w-auto sm:px-14"
              >
                {product.soldOut ? t("product.soldOut") : t("col.add")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="px-6 py-20 sm:px-10">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-light uppercase">
              {t("p.related")}
            </h2>
            <div className="mt-12 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p, i) => (
                <ProductCard key={p.slug} product={p} className={i % 2 ? "lg:mt-16" : ""} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
