import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

import stillLife from "@/assets/philosophy-still-life.webp";
import silk from "@/assets/silk-drape.webp";
import florals from "@/assets/watercolor-florals.webp";
import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import { WatercolorWash } from "@/components/motion/WatercolorWash";
import { useI18n } from "@/lib/i18n";

/** Chapter I — reads like a spread from a perfume magazine. */
export function Philosophy() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  // a watercolour butterfly glides across the spread as you read
  const bfX = useTransform(scrollYProgress, [0.1, 0.9], ["-10vw", "92vw"]);
  const bfY = useTransform(scrollYProgress, [0.1, 0.35, 0.6, 0.9], ["8vh", "-6vh", "14vh", "-2vh"]);
  const bfR = useTransform(scrollYProgress, [0.1, 0.35, 0.6, 0.9], [70, 110, 60, 95]);
  // florals paint themselves in
  const bloom = useTransform(scrollYProgress, [0.15, 0.55], [0, 75]);
  const clip = useTransform(bloom, (v) => `circle(${v}% at 50% 55%)`);
  const imgY = useTransform(scrollYProgress, [0, 1], ["6%", "-8%"]);
  const silkY = useTransform(scrollYProgress, [0, 1], ["14%", "-14%"]);

  return (
    <section ref={ref} className="relative px-6 py-28 sm:px-10 sm:py-40" aria-labelledby="philo-title">
      <WatercolorWash colors={["#E64B91", "#F4B72B", "#9870A8"]} className="inset-x-0 -top-40 h-[130%]" intensity={0.12} />

      <motion.div aria-hidden className="pointer-events-none absolute left-0 top-1/3 z-20" style={{ x: bfX, y: bfY, rotate: bfR }}>
        <Butterfly colors={["#E64B91", "#F28A16"]} size={64} watercolor flapSpeed={0.3} />
      </motion.div>

      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="label-caps text-muted-foreground">{t("philo.kicker")}</p>
        </Reveal>
        <h2 id="philo-title" className="mt-6 max-w-5xl font-display text-[clamp(2.6rem,7vw,6.5rem)] font-light uppercase leading-[0.95]">
          <RevealLine>{t("philo.title1")}</RevealLine>
          <RevealLine delay={0.15} className="normal-case italic text-foreground/80">
            {t("philo.title2")}
          </RevealLine>
        </h2>

        <div className="mt-20 grid items-start gap-14 md:grid-cols-12 md:gap-10">
          {/* left: tall still life */}
          <div className="relative md:col-span-6 lg:col-span-5">
            <motion.figure style={{ y: imgY }} className="relative">
              <img
                src={stillLife}
                alt="A perfume bottle among peonies, ranunculus and lavender, painted in watercolour"
                width={880}
                height={1100}
                loading="lazy"
                className="feather aspect-[4/5] w-full object-cover"
              />
              <figcaption className="mt-4 font-display text-lg italic text-muted-foreground">{t("philo.caption")}</figcaption>
            </motion.figure>
          </div>

          {/* right: words, florals, silk */}
          <div className="relative md:col-span-6 md:pt-24 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="font-display text-[clamp(1.5rem,2.4vw,2.2rem)] leading-snug">
                <span className="float-left mr-3 mt-1 font-display text-7xl leading-[0.8] text-pink">
                  {t("philo.p1").charAt(0)}
                </span>
                {t("philo.p1").slice(1)}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-lg text-base leading-relaxed text-foreground/70">{t("philo.p2")}</p>
            </Reveal>

            <div className="relative mt-16 grid grid-cols-5 items-end gap-6">
              <motion.div
                aria-hidden
                className="col-span-3 mix-blend-multiply"
                style={{ clipPath: clip }}
              >
                <img src={florals} alt="" width={1100} height={1100} loading="lazy" className="feather w-full" />
              </motion.div>
              <motion.div style={{ y: silkY }} className="col-span-2">
                <img
                  src={silk}
                  alt="Folds of ivory silk catching a blush-pink light"
                  width={1600}
                  height={1008}
                  loading="lazy"
                  className="feather aspect-[3/4] w-full object-cover"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
