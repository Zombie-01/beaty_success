import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";

import giftingImg from "@/assets/gifting.webp";
import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import type { DictKey } from "@/content/dictionary";
import { PRODUCTS, lowestPrice } from "@/content/products";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const OCCASIONS: { id: string; key: DictKey; picks: string[] }[] = [
  { id: "birthday", key: "gift.o.birthday", picks: ["tf-soleil-blanc-set", "lc-idole-edt", "lc-la-vie-est-belle"] },
  { id: "love", key: "gift.o.love", picks: ["tf-velvet-orchid", "tf-cafe-rose", "lc-la-vie-est-belle-iris-absolu"] },
  { id: "tsagaan", key: "gift.o.tsagaan", picks: ["tf-oud-wood-set", "tf-costa-azzurra-set", "tf-black-orchid-parfum"] },
  { id: "wedding", key: "gift.o.wedding", picks: ["lc-miracle", "tf-soleil-blanc-set", "lc-idole-power-intense"] },
  { id: "thanks", key: "gift.o.thanks", picks: ["tf-costa-azzurra-edp", "lc-la-vie-est-belle-en-rose", "tf-eau-dombre-leather"] },
];

/** Chapter VI — gifting, warm light and ribbons. */
export function Gifting({ showCta = true }: { showCta?: boolean }) {
  const { t, tr } = useI18n();
  const [occ, setOcc] = useState("birthday");
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "8%"]);
  const current = OCCASIONS.find((o) => o.id === occ) ?? OCCASIONS[0]!;
  const picks = current.picks.map((s) => PRODUCTS.find((p) => p.slug === s)).filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

  return (
    <section ref={ref} className="relative py-28 sm:py-40" aria-labelledby="gift-title">
      <div className="relative">
        <motion.div style={{ y: imgY }} className="feather-y absolute inset-x-0 -top-10 h-[78%] md:h-full">
          <img
            src={giftingImg}
            alt="Perfume gifts wrapped in watercolour butterfly paper with silk ribbons and peony petals"
            width={1600}
            height={1008}
            loading="lazy"
            className="h-full w-full object-cover object-[75%_50%]"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
        </motion.div>

        <div className="relative mx-auto grid max-w-[1400px] gap-12 px-6 pb-10 pt-16 sm:px-10 md:min-h-[80svh] md:grid-cols-2 md:items-center">
          <div>
            <Reveal>
              <p className="label-caps text-muted-foreground">{t("gift.kicker")}</p>
            </Reveal>
            <h2 id="gift-title" className="mt-6 font-display text-[clamp(3rem,8vw,7rem)] font-light uppercase leading-[0.9]">
              <RevealLine>{t("gift.title")}</RevealLine>
            </h2>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md font-display text-xl italic text-foreground/75">{t("gift.sub")}</p>
            </Reveal>

            <Reveal delay={0.2}>
              <p className="label-caps mt-12 text-muted-foreground">{t("gift.occasions")}</p>
              <div className="mt-4 flex flex-wrap gap-2" role="tablist">
                {OCCASIONS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="tab"
                    aria-selected={occ === o.id}
                    onClick={() => setOcc(o.id)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm transition-all",
                      occ === o.id ? "bg-foreground text-background" : "bg-background/70 text-foreground/70 backdrop-blur hover:text-foreground",
                    )}
                  >
                    {t(o.key)}
                  </button>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-10 max-w-[1400px] px-6 sm:px-10">
        <p className="label-caps text-muted-foreground">{t("gift.recommend")}</p>
        <AnimatePresence mode="wait">
          <motion.ul
            key={occ}
            className="mt-6 grid gap-8 sm:grid-cols-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5 }}
          >
            {picks.map((p, i) => (
              <li key={p.slug} className={i === 1 ? "sm:mt-10" : ""}>
                <Link to="/product/$slug" params={{ slug: p.slug }} className="group flex items-center gap-5">
                  <img src={p.image} alt={p.name} width={110} height={138} loading="lazy" className="feather-sm h-[138px] w-[110px] object-cover" />
                  <div>
                    <p className="font-display text-2xl leading-none group-hover:italic">{p.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{tr(p.concentration)}</p>
                    <p className="mt-2 font-display text-lg">{formatMNT(lowestPrice(p))}</p>
                  </div>
                </Link>
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>

        <div className="mt-20 grid gap-10 md:grid-cols-[auto_1fr_auto] md:items-center">
          <Butterfly colors={["#F4B72B", "#E64B91"]} size={70} watercolor flapSpeed={0.4} />
          <div>
            <p className="font-display text-2xl">{t("gift.packTitle")}</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/70">{t("gift.packBody")}</p>
          </div>
          {showCta ? (
            <Link
              to="/gifts"
              className="label-caps justify-self-start rounded-full bg-foreground px-7 py-4 text-background transition-transform hover:-translate-y-0.5 md:justify-self-end"
            >
              {t("gift.cta")}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
