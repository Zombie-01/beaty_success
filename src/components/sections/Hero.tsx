import { Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

import heroImg from "@/assets/hero-bottle.webp";
import { FlyingButterfly } from "@/components/butterfly/FlyingButterfly";
import { RevealLine } from "@/components/motion/Reveal";
import { useI18n } from "@/lib/i18n";
import { useSiteRevealed } from "@/lib/intro-store";

export function Hero() {
  const { t } = useI18n();
  const revealed = useSiteRevealed();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden" aria-labelledby="hero-title">
      {/* photography — silk, bottle, light. Feathered so it melts into the canvas. */}
      <motion.div className="feather-bottom absolute inset-0" style={{ y: imgY }}>
        <img
          src={heroImg}
          alt="A faceted crystal perfume bottle with a gold cap resting on ivory silk in morning light"
          width={1920}
          height={1088}
          fetchPriority="high"
          className="animate-slow-zoom h-full w-full object-cover object-[70%_50%]"
        />
        {/* light sweeping across the glass */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[8%] w-[38%] overflow-hidden mix-blend-soft-light">
          <div className="animate-sheen absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-ivory to-transparent opacity-80" />
        </div>
        {/* soften the left side for typography */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-background/85 via-background/30 to-transparent" />
      </motion.div>

      {/* a few butterflies — two visit the bottle */}
      {revealed ? (
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <FlyingButterfly
          path={[[-8, 62], [18, 48], [42, 30], [63, 26], [70, 34], [66, 22], [88, 8], [110, -6]]}
          duration={19}
          delay={1.5}
          size={38}
          colors={["#E64B91", "#F28A16"]}
        />
        <FlyingButterfly
          path={[[108, 74], [86, 60], [74, 48], [71, 40], [77, 36], [60, 18], [34, 10], [-10, 16]]}
          duration={24}
          delay={6}
          size={30}
          colors={["#9870A8", "#E64B91"]}
          opacity={0.85}
        />
        <FlyingButterfly
          path={[[-6, 20], [24, 12], [50, 18], [80, 10], [108, 22]]}
          duration={30}
          delay={11}
          size={22}
          colors={["#F4B72B", "#F28A16"]}
          opacity={0.7}
        />
      </div>
      ) : null}

      <motion.div
        style={{ y: textY, opacity: fade }}
        className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-center px-6 pt-20 sm:px-10"
      >
        <motion.p
          className="label-caps text-muted-foreground"
          initial={{ opacity: 0, y: 10 }}
          animate={revealed ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.6 }}
        >
          {t("hero.kicker")}
        </motion.p>
        <h1 id="hero-title" className="mt-6 font-display text-[clamp(3.4rem,10vw,9.5rem)] font-light uppercase leading-[0.88] tracking-[-0.02em]">
          <RevealLine animateNow={revealed} delay={0.8}>
            {t("hero.title1")}
          </RevealLine>
          <RevealLine animateNow={revealed} delay={1} className="italic normal-case">
            <span className="text-gradient-butterfly pr-4">{t("hero.title2")}</span>
          </RevealLine>
        </h1>
        <motion.p
          className="mt-8 max-w-md text-base leading-relaxed text-foreground/75 sm:text-lg"
          initial={{ opacity: 0, y: 16 }}
          animate={revealed ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.1, delay: 1.35 }}
        >
          {t("hero.sub")}
        </motion.p>
        <motion.div
          className="mt-10 flex flex-wrap items-center gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={revealed ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.1, delay: 1.55 }}
        >
          <Link
            to="/shop"
            className="label-caps rounded-full bg-foreground px-7 py-4 text-background shadow-[var(--shadow-float)] transition-transform hover:-translate-y-0.5"
          >
            {t("hero.cta1")}
          </Link>
          <Link
            to="/story"
            className="label-caps rounded-full px-7 py-4 text-foreground transition-colors hover:bg-foreground/5"
          >
            {t("hero.cta2")}
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={revealed ? { opacity: 1 } : {}}
        transition={{ delay: 2.2 }}
      >
        <span className="label-caps text-[0.58rem] text-muted-foreground">{t("hero.scroll")}</span>
        <motion.span
          className="mx-auto mt-2 block h-2 w-2 rounded-full bg-pink"
          animate={{ y: [0, 10, 0], opacity: [1, 0.3, 1] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        />
      </motion.div>
    </section>
  );
}
