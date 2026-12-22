import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState } from "react";

import { ProductCard } from "@/components/product/ProductCard";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import { CATEGORIES, PRODUCTS } from "@/content/products";
import type { CategoryId } from "@/content/types";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Chapter III — a horizontal gallery of fragrances, filtered by category. */
export function SignatureCollection() {
  const { t, tr } = useI18n();
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const track = useRef<HTMLDivElement>(null);
  const items = (cat === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat)).slice(0, 24);

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <section className="relative py-28 sm:py-40" aria-labelledby="col-title" id="collection">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <Reveal>
              <p className="label-caps text-muted-foreground">{t("col.kicker")}</p>
            </Reveal>
            <h2 id="col-title" className="mt-6 font-display text-[clamp(2.8rem,7vw,6.5rem)] font-light uppercase leading-[0.92]">
              <RevealLine>{t("col.title")}</RevealLine>
            </h2>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-sm font-display text-xl italic text-foreground/70 md:ml-auto">{t("col.sub")}</p>
          </Reveal>
        </div>

        <div className="no-scrollbar -mx-6 mt-12 flex gap-2 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label={t("shop.category")}>
          {[{ id: "all" as const, label: { en: t("col.all"), mn: t("col.all") } }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={cn(
                "label-caps shrink-0 rounded-full px-4 py-2.5 transition-all duration-300",
                cat === c.id ? "bg-foreground text-background" : "text-foreground/60 hover:bg-foreground/5 hover:text-foreground",
              )}
            >
              {tr(c.label)}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-12">
        <motion.div
          ref={track}
          key={cat}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
          className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 sm:gap-10 sm:px-10 lg:px-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))]"
        >
          {items.map((p, i) => (
            <div
              key={p.slug}
              className={cn(
                "w-[74vw] shrink-0 snap-start sm:w-[42vw] lg:w-[25vw] lg:max-w-[360px]",
                i % 2 === 1 && "md:mt-16",
              )}
            >
              <ProductCard product={p} />
            </div>
          ))}
          <div className="flex w-[60vw] shrink-0 snap-start items-center sm:w-[30vw] lg:w-[18vw]">
            <Link to="/shop" className="group font-display text-3xl italic leading-tight hover:text-pink">
              {t("col.shopAll")}
              <ArrowRight className="mt-3 h-6 w-6 transition-transform group-hover:translate-x-2" strokeWidth={1.2} />
            </Link>
          </div>
        </motion.div>

        <div className="mx-auto mt-6 flex max-w-[1400px] items-center justify-between px-6 sm:px-10">
          <span className="label-caps text-muted-foreground md:invisible">{t("col.drag")}</span>
          <div className="hidden gap-2 md:flex">
            <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous" className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/70 hover:bg-secondary">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
            </button>
            <button type="button" onClick={() => scrollBy(1)} aria-label="Next" className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-background hover:opacity-85">
              <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
