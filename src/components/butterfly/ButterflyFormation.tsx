import { motion, type TargetAndTransition, type Transition } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import logoAsset from "@/assets/beauty-success-logo.png.asset.json";
import { Butterfly } from "./Butterfly";
import { LOGO_SLOTS, LOGO_SPAN, assembleKeyframes, departKeyframes } from "./formation";

export type FormationPhase = "idle" | "assemble" | "hold" | "depart";

type Props = {
  phase: FormationPhase;
  /** display size (px) of the full logo artwork */
  size: number;
  /** total assemble duration in seconds */
  duration?: number;
  /** crossfade into the official logo image while holding */
  revealLogo?: boolean;
  /** ids that fly away on depart; others gently fade in place (default: all) */
  departIds?: string[];
  fastDepart?: boolean;
  /** multiply overlaps like the printed logo (light backgrounds only) */
  blend?: boolean;
};

/**
 * Brand butterflies that fly in and assemble the exact circular arrangement of the
 * official logo, optionally swap to the real artwork, then fly away.
 * 17 GPU-transformed elements — no per-frame JS.
 */
export function ButterflyFormation({
  phase,
  size,
  duration = 4.6,
  revealLogo = false,
  departIds,
  fastDepart = false,
  blend = true,
}: Props) {
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const update = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const k = size / LOGO_SPAN;
  const box = 300 * k;

  const flights = useMemo(
    () =>
      LOGO_SLOTS.map((slot, i) => ({
        slot,
        assemble: assembleKeyframes(slot, i, { k, viewport, total: duration }),
        depart: departKeyframes(slot, i, { k, viewport }),
      })),
    [k, viewport, duration],
  );

  if (phase === "idle") return null;

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{ width: 0, height: 0, isolation: "isolate" }}
      aria-hidden
    >
      {flights.map(({ slot, assemble, depart }, i) => {
        const flies = !departIds || departIds.includes(slot.id);
        let animate: TargetAndTransition;
        let transition: Transition;
        const lastRot = assemble.rotate.at(-1) ?? slot.rot;

        if (phase === "assemble") {
          animate = {
            x: assemble.x,
            y: assemble.y,
            rotate: assemble.rotate,
            scale: assemble.scale,
            opacity: assemble.opacity,
          };
          transition = { duration, times: assemble.times, ease: "linear" };
        } else if (phase === "hold") {
          animate = {
            x: slot.x * k,
            y: slot.y * k,
            rotate: lastRot,
            scale: slot.s,
            opacity: revealLogo ? 0 : 1,
          };
          transition = { duration: 0.7, ease: "easeInOut", opacity: { duration: 0.9, delay: 0.25 } };
        } else if (flies) {
          const ringDelay = slot.ring === "outer" ? 0 : slot.ring === "inner" ? 0.12 : 0.3;
          animate = {
            x: [null, ...depart.x.slice(1)],
            y: [null, ...depart.y.slice(1)],
            rotate: [lastRot, ...depart.rotate.slice(1)],
            scale: [null, ...depart.scale.slice(1)],
            opacity: [1, 1, 0],
          } as TargetAndTransition;
          transition = {
            duration: fastDepart ? 1.1 : 2.1,
            delay: (fastDepart ? 0.4 : 1) * (ringDelay + (i % 4) * 0.04),
            ease: [0.45, 0, 0.2, 1],
            times: [0, 0.3, 1],
          };
        } else {
          animate = { opacity: 0.35 };
          transition = { duration: 1.2, delay: 0.2 };
        }

        const flapping = phase === "assemble" || (phase === "depart" && flies);

        return (
          <motion.div
            key={slot.id}
            className="absolute"
            style={{
              width: box,
              height: box,
              left: -box / 2,
              top: -box / 2,
              mixBlendMode: blend ? "multiply" : "normal",
              willChange: "transform, opacity",
            }}
            initial={{
              x: assemble.x[0] ?? 0,
              y: assemble.y[0] ?? 0,
              rotate: assemble.rotate[0] ?? 0,
              scale: assemble.scale[0] ?? 1,
              opacity: 0,
            }}
            animate={animate}
            transition={transition}
          >
            <Butterfly
              colors={[slot.color, slot.color]}
              size={box}
              flap={flapping}
              flapSpeed={0.18 + (i % 5) * 0.025}
            />
          </motion.div>
        );
      })}

      {revealLogo ? (
        <motion.img
          src={logoAsset.url}
          alt=""
          width={size}
          height={size}
          className="absolute max-w-none select-none"
          style={{ width: size, height: size, left: -size / 2, top: -size / 2 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "hold" ? 1 : 0 }}
          transition={{ duration: phase === "hold" ? 0.9 : 0.15, delay: phase === "hold" ? 0.2 : 0 }}
          draggable={false}
        />
      ) : null}
    </div>
  );
}
