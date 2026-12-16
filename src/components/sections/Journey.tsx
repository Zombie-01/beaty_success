import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import discoverImg from "@/assets/journey-discover.webp";
import experienceImg from "@/assets/journey-experience.webp";
import rememberImg from "@/assets/journey-remember.webp";
import { Butterfly } from "@/components/butterfly/Butterfly";
import { WatercolorWash } from "@/components/motion/WatercolorWash";
import type { DictKey } from "@/content/dictionary";
import { useI18n } from "@/lib/i18n";

const STAGES: {
  n: string;
  title: DictKey;
  line: DictKey;
  body: DictKey;
  img: string;
  alt: string;
  wash: string[];
  colors: [string, string];
}[] = [
  {
    n: "01",
    title: "journey.s1.title",
    line: "journey.s1.line",
    body: "journey.s1.body",
    img: discoverImg,
    alt: "Pink blossoms in soft morning light with an orange butterfly",
    wash: ["#F4B72B", "#E64B91"],
    colors: ["#F28A16", "#F4B72B"],
  },
  {
    n: "02",
    title: "journey.s2.title",
    line: "journey.s2.line",
    body: "journey.s2.body",
    img: experienceImg,
    alt: "A fine perfume mist among floating rose petals and lavender",
    wash: ["#E64B91", "#9870A8"],
    colors: ["#E64B91", "#9870A8"],
  },
  {
    n: "03",
    title: "journey.s3.title",
    line: "journey.s3.line",
    body: "journey.s3.body",
    img: rememberImg,
    alt: "A vintage perfume bottle, an envelope and lavender in golden dusk light",
    wash: ["#9870A8", "#F28A16"],
    colors: ["#9870A8", "#E8322B"],
  },
];

// graceful S-curve the guide butterfly follows (viewBox 1000 x 1000)
const PATH = "M -40 820 C 180 760, 220 460, 420 520 S 700 840, 760 560 S 900 160, 1060 120";

/** Chapter II — a pinned scene; the butterfly guides you through three moments. */
export function Journey() {
  const { t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [stage, setStage] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useMotionValue(-40);
  const y = useMotionValue(820);
  const r = useMotionValue(40);
  const left = useTransform(x, (v) => `${v / 10}%`);
  const top = useTransform(y, (v) => `${v / 10}%`);

  const place = (p: number) => {
    const el = pathRef.current;
    if (!el) return;
    const len = el.getTotalLength();
    const at = el.getPointAtLength(Math.min(1, Math.max(0, p)) * len);
    const ahead = el.getPointAtLength(Math.min(1, Math.max(0, p + 0.01)) * len);
    x.set(at.x);
    y.set(at.y);
    r.set((Math.atan2(ahead.x - at.x, -(ahead.y - at.y)) * 180) / Math.PI);
  };

  useEffect(() => place(0), []); // eslint-disable-line react-hooks/exhaustive-deps
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    place(p);
    setStage(Math.min(2, Math.floor(p * 3)));
  });

  const s = STAGES[stage] ?? STAGES[0]!;

  return (
    <section ref={ref} className="relative h-[320vh]" aria-labelledby="journey-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <WatercolorWash colors={s.wash} className="inset-0" intensity={0.2} />

        <div className="relative mx-auto grid h-full max-w-[1400px] grid-rows-[auto_1fr] px-6 pb-10 pt-28 sm:px-10">
          <p id="journey-title" className="label-caps text-muted-foreground">
            {t("journey.kicker")}
          </p>

          <div className="relative grid items-center gap-8 md:grid-cols-12">
            {/* image — alternates side per stage */}
            <div className={`relative md:col-span-5 ${stage === 1 ? "md:order-2 md:col-start-8" : "md:col-start-1"}`}>
              <AnimatePresence mode="popLayout">
                <motion.img
                  key={s.img}
                  src={s.img}
                  alt={s.alt}
                  width={880}
                  height={1100}
                  loading="lazy"
                  className="feather mx-auto aspect-[4/5] max-h-[46svh] w-auto object-cover md:max-h-[64svh]"
                  initial={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.98, filter: "blur(8px)" }}
                  transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1] }}
                />
              </AnimatePresence>
            </div>

            {/* words */}
            <div className={`relative md:col-span-6 ${stage === 1 ? "md:order-1 md:col-start-1" : "md:col-start-7"}`}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={s.n}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -24 }}
                  transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <p className="font-display text-7xl font-light text-foreground/15 sm:text-8xl">{s.n}</p>
                  <h3 className="-mt-6 font-display text-[clamp(3rem,7vw,6rem)] font-light uppercase leading-none tracking-[0.06em] sm:-mt-10">
                    {t(s.title)}
                  </h3>
                  <p className="mt-5 font-display text-[clamp(1.4rem,2.6vw,2.2rem)] italic leading-snug">“{t(s.line)}”</p>
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-foreground/70 sm:text-base">{t(s.body)}</p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 flex gap-3" aria-hidden>
                {STAGES.map((st, i) => (
                  <span
                    key={st.n}
                    className="h-2 rounded-full transition-all duration-700"
                    style={{ width: i === stage ? 32 : 8, background: i === stage ? st.colors[0] : "var(--color-border)" }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* invisible flight path + the guide */}
        <svg aria-hidden viewBox="0 0 1000 1000" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full opacity-0">
          <path ref={pathRef} d={PATH} fill="none" />
        </svg>
        <motion.div aria-hidden className="pointer-events-none absolute z-20" style={{ left, top, rotate: r, marginLeft: -50, marginTop: -50 }}>
          <Butterfly colors={s.colors} size={100} flapSpeed={0.24} />
        </motion.div>
      </div>
    </section>
  );
}
