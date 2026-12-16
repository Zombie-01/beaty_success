import { useId, type CSSProperties } from "react";

import { cn } from "@/lib/utils";
import { BUTTERFLY_PATH, BUTTERFLY_TRANSFORM } from "./butterfly-path";

export type ButterflyProps = {
  /** [primary, secondary] wing colours */
  colors?: [string, string];
  size?: number | string;
  flap?: boolean;
  /** seconds per half wing-beat */
  flapSpeed?: number;
  /** soft, bleeding watercolour rendering (static/decorative use) */
  watercolor?: boolean;
  /** crop the viewBox tightly around the wings */
  tight?: boolean;
  gradientAngle?: number;
  className?: string;
  style?: CSSProperties;
  title?: string;
};

/**
 * The brand butterfly — silhouette traced from the official logo.
 * Full (non-tight) box is 300x300 with the butterfly's centroid at the centre, matching logo slots.
 */
export function Butterfly({
  colors = ["#E64B91", "#F28A16"],
  size = 48,
  flap = true,
  flapSpeed = 0.26,
  watercolor = false,
  tight = false,
  gradientAngle = 35,
  className,
  style,
  title,
}: ButterflyProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `bfg-${uid}`;
  const filterId = `bfw-${uid}`;
  const rad = (gradientAngle * Math.PI) / 180;
  const x2 = 0.5 + Math.cos(rad) * 0.5;
  const y2 = 0.5 + Math.sin(rad) * 0.5;

  return (
    <svg
      viewBox={tight ? "55 82 190 140" : "0 0 300 300"}
      width={size}
      height={tight ? undefined : size}
      className={cn("overflow-visible", className)}
      style={style}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient id={gradId} x1={1 - x2} y1={1 - y2} x2={x2} y2={y2}>
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
        {watercolor ? (
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="9" />
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
        ) : null}
      </defs>
      <g
        className={flap ? "bf-flap" : undefined}
        style={flap ? ({ "--flap": `${flapSpeed}s` } as CSSProperties) : undefined}
      >
        <g filter={watercolor ? `url(#${filterId})` : undefined} opacity={watercolor ? 0.88 : 1}>
          <path d={BUTTERFLY_PATH} transform={BUTTERFLY_TRANSFORM} fill={`url(#${gradId})`} />
          {watercolor ? (
            // Scale on a wrapper: a CSS transform on the path itself would replace its
            // transform attribute and blow the wing up to the raw (huge) traced coordinates.
            <g style={{ transform: "scale(0.82)", transformOrigin: "150px 150px" }}>
              <path d={BUTTERFLY_PATH} transform={BUTTERFLY_TRANSFORM} fill={colors[0]} opacity={0.35} />
            </g>
          ) : null}
        </g>
      </g>
    </svg>
  );
}
