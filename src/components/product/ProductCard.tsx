import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { SaleRibbon } from "@/components/product/SaleRibbon";
import { CATEGORIES, getFamily, lowestPrice, saleOff } from "@/content/products";
import type { Product } from "@/content/types";
import { useCart } from "@/lib/cart";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Editorial product card: photography first, a butterfly that belongs to this fragrance alone. */
export function ProductCard({
  product,
  className,
  size = "md",
  ribbon = "hover",
}: {
  product: Product;
  className?: string;
  size?: "md" | "lg";
  /** sale ribbons: wrap on hover (default, keeps grids calm) or always (campaign pages) */
  ribbon?: "hover" | "always";
}) {
  const { t, tr } = useI18n();
  const { add } = useCart();
  const [hover, setHover] = useState(false);
  const category = CATEGORIES.find((c) => c.id === product.category)!;
  const family = product.families[0] ? getFamily(product.families[0]) : null;
  const firstVariant = product.variants[0]!;
  const multi = product.variants.length > 1;
  const cheapest = product.variants.reduce((a, b) => (b.priceMnt < a.priceMnt ? b : a));
  const off = saleOff(product);

  return (
    <article
      className={cn("group relative flex flex-col", className)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="relative block overflow-hidden rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        aria-label={`${t("col.view")}: ${product.name}`}
      >
        <div
          className={cn(
            "relative aspect-[4/5]",
            !product.sample &&
              "bg-[radial-gradient(ellipse_at_50%_60%,#fff_0%,#f6ece6_70%,#efe0d6_100%)]",
          )}
        >
          <img
            src={product.image}
            alt={`${product.name} — ${tr(product.concentration)}`}
            width={880}
            height={1100}
            loading="lazy"
            className={cn(
              "h-full w-full transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]",
              // packshots sit on white: contain them and let the white melt into the card
              product.sample ? "feather object-cover" : "object-contain p-[12%] mix-blend-multiply",
            )}
          />
          {product.sample ? (
            <span className="label-caps absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-[0.58rem] text-muted-foreground backdrop-blur">
              {t("col.sample")}
            </span>
          ) : null}
          {off > 0 ? (
            <SaleRibbon off={off} active={ribbon === "always" ? undefined : hover} />
          ) : null}
        </div>
      </Link>

      {/* product butterfly identity */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-3 top-[58%] z-10 sm:-right-5"
        animate={
          hover
            ? { x: -18, y: -46, rotate: product.butterflyPose.rotate + 20, scale: 1.08 }
            : { x: 0, y: 0, rotate: product.butterflyPose.rotate, scale: 1 }
        }
        transition={{ type: "spring", stiffness: 60, damping: 12 }}
      >
        <Butterfly
          colors={product.butterfly}
          size={size === "lg" ? 76 : 62}
          flap={hover}
          flapSpeed={product.butterflyPose.flap * 0.6}
          watercolor
          gradientAngle={product.butterflyPose.rotate + 60}
        />
      </motion.div>

      <div className="mt-5 flex flex-1 flex-col">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="label-caps">{product.brand}</span>
          <span aria-hidden>·</span>
          <span className="label-caps" style={{ color: family?.colors[0] ?? product.butterfly[0] }}>
            {tr(family?.label ?? category.label)}
          </span>
        </div>
        <h3 className="mt-2 font-display text-[1.9rem] leading-none">
          <Link to="/product/$slug" params={{ slug: product.slug }} className="hover:italic">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {tr(product.concentration)}
          {family ? ` · ${tr(category.label)}` : null}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-foreground/75">
          {tr(product.short)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="tabular-nums">
            {multi ? (
              <span className="mr-1 text-xs text-muted-foreground">{t("col.from")}</span>
            ) : null}
            <span
              className={cn(
                "whitespace-nowrap font-display text-xl",
                cheapest.compareAtMnt && "text-[#c2410c]",
              )}
            >
              {formatMNT(lowestPrice(product))}
            </span>
            {cheapest.compareAtMnt ? (
              <s className="block whitespace-nowrap text-xs text-muted-foreground">
                {formatMNT(cheapest.compareAtMnt)}
              </s>
            ) : null}
          </p>
          <div className="flex items-center gap-1">
            <Link
              to="/product/$slug"
              params={{ slug: product.slug }}
              className="label-caps rounded-full px-3 py-2.5 text-foreground/70 transition-colors hover:text-foreground"
            >
              {t("col.view")}
            </Link>
            {product.soldOut ? (
              <span className="label-caps px-3 text-xs text-foreground/50">
                {t("product.soldOut")}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => add(product.slug, firstVariant.id)}
                aria-label={`${t("col.add")}: ${product.name} ${firstVariant.label}`}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background transition-transform hover:scale-105"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
