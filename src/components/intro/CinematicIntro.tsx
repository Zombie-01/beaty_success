import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { ButterflyFormation, type FormationPhase } from "@/components/butterfly/ButterflyFormation";
import { useI18n } from "@/lib/i18n";
import {
  INTRO_STARTED_FLAG,
  hasIntroPlayed,
  markIntroPlayed,
  setSiteRevealed,
} from "@/lib/intro-store";

const ASSEMBLE = 2.8;
const HOLD = 1.1;

type State = "boot" | "playing" | "done";

/**
 * Signature opening: black screen -> butterflies fly in and orbit -> assemble the official
 * logo -> wordmark -> butterflies fly away while an iris opens onto the website.
 * Plays on every visit (full page load of `/`); skippable; never shown with reduced motion.
 */
export function CinematicIntro() {
  const { t } = useI18n();
  const [state, setState] = useState<State>("boot");
  const [phase, setPhase] = useState<FormationPhase>("idle");
  const [fast, setFast] = useState(false);
  const [progress, setProgress] = useState(0);
  const [size, setSize] = useState(420);
  const timers = useRef<number[]>([]);
  const hole = useMotionValue(-22);
  const mask = useMotionTemplate`radial-gradient(circle at 50% 50%, transparent ${hole}vmax, black calc(${hole}vmax + 22vmax))`;

  const finish = () => {
    markIntroPlayed();
    const root = document.documentElement;
    root.classList.remove("intro-pending");
    root.classList.add("intro-skip");
    document.body.style.overflow = "";
    setState("done");
  };

  const depart = (quick: boolean) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setFast(quick);
    setPhase("depart");
    setSiteRevealed();
    animate(hole, 160, {
      duration: quick ? 1.2 : 2.2,
      delay: quick ? 0.1 : 0.35,
      ease: [0.6, 0, 0.3, 1],
    });
    timers.current.push(window.setTimeout(finish, quick ? 1500 : 2700));
  };

  useEffect(() => {
    (window as unknown as Record<string, boolean>)[INTRO_STARTED_FLAG] = true;
    const seen = hasIntroPlayed();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
      document.documentElement.classList.remove("intro-pending");
      document.documentElement.classList.add("intro-skip");
      setSiteRevealed();
      setState("done");
      return;
    }
    document.documentElement.classList.add("intro-pending");
    document.body.style.overflow = "hidden";
    setSize(Math.min(window.innerWidth * 0.82, window.innerHeight * 0.62, 560));
    setState("playing");
    setPhase("assemble");
    timers.current.push(window.setTimeout(() => setPhase("hold"), ASSEMBLE * 1000));
    timers.current.push(window.setTimeout(() => depart(true), (ASSEMBLE + HOLD) * 1000));

    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const timeP = Math.min(1, (performance.now() - start) / (ASSEMBLE * 1000));
      const imgs = Array.from(document.images);
      const loadP = imgs.length ? imgs.filter((i) => i.complete).length / imgs.length : 1;
      setProgress(Math.round(Math.min(timeP, 0.35 + loadP * 0.65) * 100));
      if (timeP < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timers.current.forEach(clearTimeout);
      document.body.style.overflow = "";
      // Never leave the site hidden if we go away mid-intro (navigation). Don't mark the intro
      // as seen here: React also runs this when Suspense briefly hides the tree, and the effect
      // re-runs on reconnect — it then re-adds the class and the intro carries on.
      document.documentElement.classList.remove("intro-pending");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "done") return null;

  const departing = phase === "depart";

  return (
    <div className="intro-overlay fixed inset-0 z-[80]" role="presentation">
      {/* black stage with an opening iris */}
      <motion.div
        className="absolute inset-0 bg-ink"
        style={departing ? { maskImage: mask, WebkitMaskImage: mask } : {}}
      />

      {state === "playing" ? (
        <>
          <ButterflyFormation
            phase={phase}
            size={size}
            duration={ASSEMBLE}
            blend={false}
            fastDepart={fast}
            departIds={["c"]}
          />

          <AnimatePresence>
            {phase === "hold" ? (
              <motion.div
                key="wordmark"
                className="absolute inset-x-0 text-center text-ivory"
                style={{ top: `calc(50% + ${size / 2 - size * 0.06}px)` }}
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.4 } }}
                transition={{ duration: 1.1, delay: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <p className="font-display text-3xl tracking-[0.42em] sm:text-4xl">
                  BEAUTY SUCCESS
                </p>
                <p className="mt-2 font-display text-lg italic text-ivory/70 sm:text-xl">
                  {t("intro.tagline")}
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <AnimatePresence>
            {!departing ? (
              <motion.div
                key="loader"
                className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-3 text-ivory/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <div className="flex items-center gap-3">
                  <Butterfly colors={["#E64B91", "#F28A16"]} size={22} flapSpeed={0.2} />
                  <span className="label-caps text-[0.6rem] text-ivory/60">
                    {t("intro.loading")}
                  </span>
                  <span className="font-display text-sm tabular-nums text-ivory/80">
                    {String(progress).padStart(3, "0")}
                  </span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {!departing ? (
            <button
              type="button"
              onClick={() => depart(true)}
              className="label-caps absolute right-5 top-5 rounded-full px-4 py-2 text-ivory/70 transition-colors hover:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-ivory sm:right-8 sm:top-7"
            >
              {t("intro.skip")}
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
