import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import { WatercolorWash } from "@/components/motion/WatercolorWash";
import { FAMILIES, PRODUCTS, lowestPrice } from "@/content/products";
import type { FamilyId } from "@/content/types";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Chapter IV — pick a scent family; its butterfly and palette take over the page. */
export function FragranceDiscovery({
  headingLevel = "h2",
  limit,
}: {
  headingLevel?: "h1" | "h2";
  /** cap the matches shown (home page teaser); the rest are one link away on /fragrances */
  limit?: number;
}) {
  const { t, tr } = useI18n();
  const [active, setActive] = useState<FamilyId>("floral");
  const fam = FAMILIES.find((f) => f.id === active)!;
  const allMatches = PRODUCTS.filter((p) => p.families.includes(active));
  const matches = limit ? allMatches.slice(0, limit) : allMatches;
  const Heading = headingLevel;

  return (
    <section className="relative px-6 py-28 sm:px-10 sm:py-40" aria-labelledby="disc-title">
      <WatercolorWash
        colors={[fam.colors[0], fam.colors[1], fam.colors[0]]}
        className="inset-x-0 -inset-y-20"
        intensity={0.16}
      />

      <div className="mx-auto max-w-[1400px]">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="label-caps text-muted-foreground">{t("disc.kicker")}</p>
          </Reveal>
          <Heading
            id="disc-title"
            className="mt-6 font-display text-[clamp(2.4rem,6vw,5.5rem)] font-light leading-[0.98]"
          >
            <RevealLine className="uppercase">{t("disc.title")}</RevealLine>
          </Heading>
          <Reveal delay={0.1}>
            <p className="mt-6 font-display text-xl italic text-foreground/70">{t("disc.sub")}</p>
          </Reveal>
        </div>

        {/* families */}
        <div
          className="mt-16 flex flex-wrap justify-center gap-x-3 gap-y-6 sm:gap-x-6"
          role="tablist"
          aria-label={t("shop.family")}
        >
          {FAMILIES.map((f, i) => {
            const on = f.id === active;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="disc-panel"
                onClick={() => setActive(f.id)}
                className="group flex w-[88px] flex-col items-center gap-2 focus-visible:outline-none sm:w-[110px]"
              >
                <motion.span
                  animate={{
                    scale: on ? 1.15 : 1,
                    y: on ? -6 : 0,
                    rotate: on ? 0 : i % 2 ? 8 : -8,
                  }}
                  transition={{ type: "spring", stiffness: 120, damping: 12 }}
                  className="relative flex h-20 w-20 items-center justify-center rounded-full sm:h-24 sm:w-24"
                  style={{
                    background: on
                      ? `radial-gradient(closest-side, ${f.colors[0]}33, transparent)`
                      : undefined,
                  }}
                >
                  <Butterfly
                    colors={f.colors}
                    size={on ? 64 : 52}
                    flap={on}
                    watercolor
                    flapSpeed={0.3}
                    gradientAngle={i * 50}
                  />
                </motion.span>
                <span
                  className={cn(
                    "font-display text-xl transition-all sm:text-2xl",
                    on
                      ? "italic text-foreground"
                      : "text-foreground/55 group-hover:text-foreground group-focus-visible:text-foreground",
                  )}
                >
                  {tr(f.label)}
                </span>
              </button>
            );
          })}
        </div>

        <div id="disc-panel" role="tabpanel" className="mx-auto mt-16 max-w-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.6 }}
            >
              <p
                className="text-center font-display text-3xl italic"
                style={{ color: fam.colors[0] }}
              >
                {tr(fam.mood)}
              </p>
              <p className="label-caps mt-10 text-center text-muted-foreground">
                {t("disc.matches")}
              </p>
              {matches.length === 0 ? (
                <p className="mt-6 text-center text-muted-foreground">{t("disc.none")}</p>
              ) : (
                <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {matches.map((p, i) => (
                    <motion.li
                      key={p.slug}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <Link
                        to="/product/$slug"
                        params={{ slug: p.slug }}
                        className="group flex items-center gap-5 rounded-sm p-2 transition-colors hover:bg-background/60"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          width={96}
                          height={120}
                          loading="lazy"
                          className="feather-sm h-[120px] w-[96px] object-cover"
                        />
                        <div>
                          <p className="font-display text-2xl leading-none group-hover:italic">
                            {p.name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">{tr(p.short)}</p>
                          <p className="mt-2 font-display text-lg">{formatMNT(lowestPrice(p))}</p>
                        </div>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              )}
              {matches.length < allMatches.length ? (
                <p className="mt-10 text-center">
                  <Link
                    to="/fragrances"
                    className="label-caps inline-flex rounded-full border border-foreground/25 px-7 py-3 transition-colors hover:bg-foreground hover:text-background"
                  >
                    {t("disc.all")} ({allMatches.length}) →
                  </Link>
                </p>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
