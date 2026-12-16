import { Link } from "@tanstack/react-router";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { ButterflyFormation, type FormationPhase } from "@/components/butterfly/ButterflyFormation";
import { RevealLine, Reveal } from "@/components/motion/Reveal";
import { useI18n } from "@/lib/i18n";

/** Chapter VIII — the butterflies gather once more into the house's circle, then one flies away. */
export function FinalSignature() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-25% 0px" });
  const [phase, setPhase] = useState<FormationPhase>("idle");
  const [size, setSize] = useState(360);

  useEffect(() => {
    setSize(Math.min(window.innerWidth * 0.8, 420));
  }, []);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("hold");
      return;
    }
    setPhase("assemble");
    const a = window.setTimeout(() => setPhase("hold"), 4200);
    const b = window.setTimeout(() => setPhase("depart"), 7600);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [inView]);

  return (
    <section className="relative overflow-hidden px-6 py-28 sm:px-10 sm:py-36" aria-labelledby="final-title">
      <div ref={ref} className="relative mx-auto h-[min(80vw,440px)] w-full max-w-[440px]">
        <ButterflyFormation phase={phase} size={size} duration={4.2} departIds={["c"]} />
      </div>
      <motion.div className="relative mx-auto -mt-4 max-w-3xl text-center">
        <h2 id="final-title" className="font-display text-[clamp(2.6rem,7vw,6rem)] font-light uppercase leading-[0.95]">
          <RevealLine>{t("final.title")}</RevealLine>
        </h2>
        <Reveal delay={0.15}>
          <p className="mt-6 font-display text-xl italic text-foreground/70 sm:text-2xl">{t("final.sub")}</p>
        </Reveal>
        <Reveal delay={0.3}>
          <Link
            to="/story"
            className="label-caps mt-10 inline-flex rounded-full bg-foreground px-8 py-4 text-background shadow-[var(--shadow-float)] transition-transform hover:-translate-y-0.5"
          >
            {t("final.cta")}
          </Link>
        </Reveal>
      </motion.div>
    </section>
  );
}
