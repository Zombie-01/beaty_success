import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

import stillLife from "@/assets/philosophy-still-life.webp";
import silk from "@/assets/silk-drape.webp";
import remember from "@/assets/journey-remember.webp";
import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import type { DictKey } from "@/content/dictionary";
import { STORY_SOURCES } from "@/content/site";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/lib/i18n";

const CHAPTERS: { y: DictKey; title: DictKey; body: DictKey; colors: [string, string]; img?: string }[] = [
  { y: "legacy.c1.year", title: "legacy.c1.title", body: "legacy.c1.body", colors: ["#9870A8", "#E64B91"], img: silk },
  { y: "legacy.c2.year", title: "legacy.c2.title", body: "legacy.c2.body", colors: ["#F28A16", "#F4B72B"] },
  { y: "legacy.c3.year", title: "legacy.c3.title", body: "legacy.c3.body", colors: ["#E8322B", "#F28A16"], img: stillLife },
  { y: "legacy.c4.year", title: "legacy.c4.title", body: "legacy.c4.body", colors: ["#E64B91", "#F4B72B"] },
  { y: "legacy.c5.year", title: "legacy.c5.title", body: "legacy.c5.body", colors: ["#9870A8", "#F28A16"], img: remember },
  { y: "legacy.c6.year", title: "legacy.c6.title", body: "legacy.c6.body", colors: ["#F4B72B", "#E64B91"] },
];

/** Chapter V — a horizontal editorial timeline, pinned and scrubbed by scroll on larger screens. */
export function Legacy() {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], ["0%", "-62%"]);
  const bfX = useTransform(scrollYProgress, [0, 1], ["4vw", "86vw"]);
  const bfY = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], ["0vh", "-5vh", "3vh", "-6vh", "0vh"]);

  const track = (
    <div className="flex gap-10 sm:gap-16">
      {CHAPTERS.map((c, i) => (
        <article key={c.y} className={`w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[30vw] ${i % 2 ? "lg:pt-28" : ""}`}>
          {c.img ? (
            <img src={c.img} alt="" width={880} height={1100} loading="lazy" className="feather mb-8 aspect-[5/4] w-full object-cover" />
          ) : null}
          <div className="flex items-end gap-4">
            <span className="font-display text-[clamp(3.5rem,6vw,5.5rem)] font-light leading-none" style={{ color: c.colors[0] }}>
              {t(c.y)}
            </span>
            <Butterfly colors={c.colors} size={34} flap={false} watercolor className="mb-3" style={{ transform: `rotate(${i * 23 - 30}deg)` }} />
          </div>
          <h3 className="mt-4 font-display text-3xl leading-tight">{t(c.title)}</h3>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-foreground/70 sm:text-base">{t(c.body)}</p>
        </article>
      ))}
    </div>
  );

  const header = (
    <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
      <Reveal>
        <p className="label-caps text-muted-foreground">{t("legacy.kicker")}</p>
      </Reveal>
      <h2 id="legacy-title" className="mt-6 font-display text-[clamp(2.8rem,7vw,6.5rem)] font-light uppercase leading-[0.92]">
        <RevealLine>{t("legacy.title")}</RevealLine>
      </h2>
    </div>
  );

  const footnote = (
    <p className="mx-auto mt-10 max-w-[1400px] px-6 text-xs text-muted-foreground sm:px-10">
      {t("legacy.source")}{" "}
      {STORY_SOURCES.map((s, i) => (
        <a key={s} href={s} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-foreground">
          [{i + 1}]
        </a>
      ))}
    </p>
  );

  if (isMobile) {
    return (
      <section className="relative py-28" aria-labelledby="legacy-title">
        {header}
        <div className="no-scrollbar mt-14 snap-x snap-mandatory overflow-x-auto px-6">{track}</div>
        {footnote}
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[300vh]" aria-labelledby="legacy-title">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16">
        {header}
        <motion.div aria-hidden className="pointer-events-none absolute top-[22%] z-10" style={{ x: bfX, y: bfY }}>
          <Butterfly colors={["#E64B91", "#F28A16"]} size={44} flapSpeed={0.24} style={{ transform: "rotate(90deg)" }} />
        </motion.div>
        <motion.div style={{ x }} className="mt-14 pl-10 lg:pl-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))]">
          {track}
        </motion.div>
        {footnote}
      </div>
    </section>
  );
}
