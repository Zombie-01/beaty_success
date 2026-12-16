import { motion, useReducedMotion } from "framer-motion";

import { Butterfly } from "./Butterfly";

type Props = {
  /** route as [x%, y%] points across the parent box */
  path: [number, number][];
  duration: number;
  delay?: number;
  size?: number;
  colors: [string, string];
  opacity?: number;
  repeatDelay?: number;
  className?: string;
};

function heading(a: [number, number], b: [number, number]) {
  return (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
}

/**
 * A butterfly drifting along a looping route. The full-size layer is translated in %
 * of the parent (GPU transform only); the inner element carries the heading.
 */
export function FlyingButterfly({
  path,
  duration,
  delay = 0,
  size = 36,
  colors,
  opacity = 1,
  repeatDelay = 0,
  className,
}: Props) {
  const reduce = useReducedMotion();
  const rot = path.map((_, i) => heading(path[Math.max(0, i - 1)]!, path[Math.min(path.length - 1, i + 1)]!));
  for (let i = 1; i < rot.length; i++) {
    while (rot[i]! - rot[i - 1]! > 180) rot[i]! -= 360;
    while (rot[i]! - rot[i - 1]! < -180) rot[i]! += 360;
  }
  const fades = path.map((_, i) => (i === 0 || i === path.length - 1 ? 0 : opacity));

  if (reduce) {
    const mid = path[Math.floor(path.length / 2)] ?? [50, 50];
    return (
      <div
        aria-hidden
        className={className}
        style={{ position: "absolute", left: `${mid[0]}%`, top: `${mid[1]}%`, opacity, pointerEvents: "none" }}
      >
        <Butterfly colors={colors} size={size} flap={false} />
      </div>
    );
  }

  const transition = { duration, delay, ease: "linear" as const, repeat: Infinity, repeatDelay };

  return (
    <motion.div
      aria-hidden
      className={className}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", willChange: "transform" }}
      initial={{ x: `${path[0]?.[0] ?? 0}%`, y: `${path[0]?.[1] ?? 0}%`, opacity: 0 }}
      animate={{ x: path.map((p) => `${p[0]}%`), y: path.map((p) => `${p[1]}%`), opacity: fades }}
      transition={transition}
    >
      <motion.div
        style={{ position: "absolute", left: -size / 2, top: -size / 2, width: size, height: size }}
        initial={{ rotate: rot[0] ?? 0 }}
        animate={{ rotate: rot }}
        transition={transition}
      >
        <Butterfly colors={colors} size={size} flapSpeed={0.22} />
      </motion.div>
    </motion.div>
  );
}
