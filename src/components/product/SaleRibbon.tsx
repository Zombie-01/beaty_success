import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";

import { cn } from "@/lib/utils";

// Satin ribbons that sweep in and wrap the product image, with "SALE" running along them —
// the same device as the boutique's Black Friday posters. Coordinates are in a 400×500 box (4:5).
const RIBBONS = [
  { d: "M -40 120 C 40 10, 150 -10, 190 90 S 330 250, 440 60", delay: 0.1, speed: 9 },
  { d: "M -40 430 C 60 540, 170 360, 250 430 S 380 560, 440 380", delay: 0.45, speed: 11 },
];
const TEXT = Array.from({ length: 14 }, () => "SALE").join("   ✦   ");
const EASE = [0.6, 0, 0.2, 1] as const;

/**
 * `active` undefined: ribbons draw once when scrolled into view.
 * `active` boolean: ribbons wrap in while true and unwind when false (e.g. card hover);
 * the discount badge always shows.
 */
export function SaleRibbon({
  off,
  active,
  tone = "dark",
  className,
}: {
  off: number;
  active?: boolean | undefined;
  tone?: "dark" | "light";
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const still = useReducedMotion();
  const controlled = active !== undefined;

  const draw = (delay: number) =>
    controlled
      ? {
          initial: { pathLength: 0 },
          animate: { pathLength: active ? 1 : 0 },
          transition: { duration: active ? 1 : 0.5, delay: active ? delay * 0.5 : 0, ease: EASE },
        }
      : {
          initial: { pathLength: still ? 1 : 0 },
          whileInView: { pathLength: 1 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 1.4, delay, ease: EASE },
        };
  const fadeText = (delay: number) =>
    controlled
      ? { initial: { opacity: 0 }, animate: { opacity: active ? 1 : 0 }, transition: { duration: 0.4, delay: active ? delay * 0.5 + 0.7 : 0 } }
      : {
          initial: { opacity: still ? 1 : 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.6, delay: delay + 1.1 },
        };

  return (
    <div className={cn("pointer-events-none absolute inset-0 z-10", className)} aria-hidden>
      <svg viewBox="0 0 400 500" preserveAspectRatio="none" className="h-full w-full overflow-hidden">
        <defs>
          <linearGradient id={`satin-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#14202e" />
            <stop offset="0.35" stopColor="#3b4c63" />
            <stop offset="0.5" stopColor="#1b2838" />
            <stop offset="0.7" stopColor="#4a5d78" />
            <stop offset="1" stopColor="#14202e" />
          </linearGradient>
        </defs>
        {RIBBONS.map((r, i) => {
          const pid = `ribbon-${uid}-${i}`;
          return (
            <g key={pid}>
              <path id={pid} d={r.d} fill="none" stroke="none" />
              {/* soft shadow under the ribbon */}
              <motion.path d={r.d} fill="none" stroke="rgba(20,20,30,0.18)" strokeWidth={30} strokeLinecap="round" transform="translate(4 7)" {...draw(r.delay)} />
              <motion.path d={r.d} fill="none" stroke={`url(#satin-${uid})`} strokeWidth={26} {...draw(r.delay)} />
              {/* thin champagne edges give the satin its sheen */}
              {[-11.5, 11.5].map((o) => (
                <motion.path key={o} d={r.d} fill="none" stroke="rgba(232,206,180,0.45)" strokeWidth={1} transform={`translate(0 ${o})`} {...draw(r.delay)} />
              ))}
              <motion.text
                fontSize={11}
                letterSpacing={3}
                fill="#ecd3bd"
                dominantBaseline="middle"
                style={{ fontFamily: "var(--font-display, serif)" }}
                {...fadeText(r.delay)}
              >
                <textPath href={`#${pid}`} startOffset="0">
                  {TEXT}
                  {still ? null : (
                    <animate attributeName="startOffset" from="0" to="-320" dur={`${r.speed}s`} repeatCount="indefinite" />
                  )}
                </textPath>
              </motion.text>
            </g>
          );
        })}
      </svg>

      <motion.div
        className={cn(
          "absolute right-3 top-3 flex h-14 w-14 flex-col items-center justify-center rounded-full shadow-lg",
          tone === "light" ? "bg-[#f4e4d6] text-[#14202e]" : "bg-[#14202e] text-[#ecd3bd]",
        )}
        initial={{ scale: still ? 1 : 0, rotate: still ? 0 : -40 }}
        whileInView={{ scale: 1, rotate: -8 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 180, damping: 12, delay: controlled ? 0.2 : 1.2 }}
      >
        <span className="text-[0.5rem] tracking-[0.2em]">SALE</span>
        <span className="font-display text-lg leading-none">-{off}%</span>
      </motion.div>
    </div>
  );
}
