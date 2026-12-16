import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = HTMLMotionProps<"div"> & { delay?: number; y?: number; children: ReactNode };

/** Soft editorial reveal on scroll: rise, unblur, fade. */
export function Reveal({ delay = 0, y = 28, children, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1.1, delay, ease: [0.2, 0.7, 0.2, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Headline line that slides up from behind a mask. */
export function RevealLine({
  children,
  delay = 0,
  className,
  animateNow,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** when provided, plays on this flag instead of on scroll */
  animateNow?: boolean;
}) {
  // The wrapper is what gets observed: the inner line starts clipped by overflow-hidden, so an
  // IntersectionObserver on it would never fire and the headline would stay invisible.
  return (
    <motion.span
      className={`block overflow-hidden pb-[0.08em] ${className ?? ""}`}
      initial="hidden"
      {...(animateNow === undefined
        ? { whileInView: "shown", viewport: { once: true, margin: "-8% 0px" } }
        : { animate: animateNow ? "shown" : "hidden" })}
    >
      <motion.span
        className="block"
        variants={{ shown: { y: "0%", opacity: 1 }, hidden: { y: "105%", opacity: 0 } }}
        transition={{ duration: 1.2, delay, ease: [0.2, 0.75, 0.15, 1] }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}
