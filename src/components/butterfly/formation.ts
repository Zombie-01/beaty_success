/**
 * Geometry of the official Beauty Success logo, measured from the uploaded artwork
 * (1280px source, centre 638.5,638.5). Each slot is a butterfly centroid in source pixels
 * relative to the logo centre, with rotation (deg, 0 = head up) and scale vs. the centre butterfly.
 */
export type Slot = {
  id: string;
  x: number;
  y: number;
  rot: number;
  s: number;
  color: string;
  ring: "center" | "inner" | "outer";
  angle: number;
};

export const LOGO_COLORS = {
  purple: "#9C5594",
  yellow: "#EE9C16",
  red: "#DA251D",
  pink: "#E44C88",
  orange: "#EB7609",
};

/** Source pixels covered by the transparent logo image (crop 225..1055). */
export const LOGO_SPAN = 830;

const INNER_R = 159;
const INNER_S = 0.915;
const OUTER_R = 286;
const OUTER_S = 1.675;

function polar(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: r * Math.sin(a), y: -r * Math.cos(a) };
}

export const LOGO_SLOTS: Slot[] = [
  { id: "c", x: 0, y: 5.8, rot: 0, s: 1, color: LOGO_COLORS.purple, ring: "center", angle: 0 },
  ...[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a, i) => ({
    id: `i${i}`,
    ...polar(INNER_R, a),
    rot: a,
    s: INNER_S,
    color: i % 2 === 0 ? LOGO_COLORS.yellow : LOGO_COLORS.red,
    ring: "inner" as const,
    angle: a,
  })),
  ...[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => ({
    id: `o${i}`,
    ...polar(OUTER_R, a),
    rot: a + 180,
    s: OUTER_S,
    color: i % 2 === 0 ? LOGO_COLORS.pink : LOGO_COLORS.orange,
    ring: "outer" as const,
    angle: a,
  })),
];

export type Keyframes = {
  x: number[];
  y: number[];
  rotate: number[];
  scale: number[];
  opacity: number[];
  times: number[];
};

/** Deterministic pseudo-random in [0,1) so SSR and client agree. */
export function rand(seed: number) {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function unwrap(prev: number, next: number) {
  let n = next;
  while (n - prev > 180) n -= 360;
  while (n - prev < -180) n += 360;
  return n;
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

/**
 * Builds the flight of one butterfly from off-screen, through a shared circular orbit,
 * to its exact logo slot. Values are in display pixels relative to the formation centre.
 */
export function assembleKeyframes(
  slot: Slot,
  index: number,
  opts: { k: number; viewport: { w: number; h: number }; total: number },
): Keyframes {
  const { k, viewport, total } = opts;
  const far = Math.max(viewport.w, viewport.h) * 0.75;
  const target = { x: slot.x * k, y: slot.y * k };
  const isCenter = slot.ring === "center";

  // timing (seconds)
  const enter = isCenter ? 0.15 : 0.85 + index * 0.085;
  const land = isCenter ? total - 0.35 : 3.05 + index * 0.055 + (slot.ring === "outer" ? 0.12 : 0);

  const startAngle = isCenter ? 245 : slot.angle + 150 + rand(index) * 80;
  const start = polar(far, startAngle);
  const orbitR = (isCenter ? 70 : slot.ring === "inner" ? 260 : 340) * k + 40;
  const a0 = slot.angle - 220;
  const a1 = slot.angle - 28;

  const pos = (u: number) => {
    if (u < 0.3) {
      // curved entry towards the orbit
      const t = smooth(u / 0.3);
      const entry = polar(orbitR * 1.15, a0);
      const ctrl = polar(far * 0.55, startAngle - 60);
      const x = (1 - t) * (1 - t) * start.x + 2 * (1 - t) * t * ctrl.x + t * t * entry.x;
      const y = (1 - t) * (1 - t) * start.y + 2 * (1 - t) * t * ctrl.y + t * t * entry.y;
      return { x, y };
    }
    if (u < 0.84) {
      const t = (u - 0.3) / 0.54;
      const r = orbitR * (1.15 - 0.2 * t);
      const p = polar(r, a0 + (a1 - a0) * t);
      return { x: p.x, y: p.y + Math.sin(t * Math.PI * 2) * 10 * k };
    }
    const t = smooth((u - 0.84) / 0.16);
    const from = polar(orbitR * 0.95, a1);
    return { x: from.x + (target.x - from.x) * t, y: from.y + (target.y - from.y) * t };
  };

  const SAMPLES = 26;
  const pts: { x: number; y: number; t: number }[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    pts.push({ ...pos(u), t: enter + (land - enter) * u });
  }

  const xs = [start.x, ...pts.map((p) => p.x), target.x];
  const ys = [start.y, ...pts.map((p) => p.y), target.y];
  const ts = [0, ...pts.map((p) => p.t), total];

  const rot: number[] = [];
  for (let i = 0; i < xs.length; i++) {
    const j = Math.min(i + 1, xs.length - 1);
    const pi = Math.max(i - 1, 0);
    const dx = xs[j]! - xs[pi]!;
    const dy = ys[j]! - ys[pi]!;
    const heading = Math.hypot(dx, dy) < 0.5 ? (rot[i - 1] ?? 0) : (Math.atan2(dx, -dy) * 180) / Math.PI;
    rot.push(i === 0 ? heading : unwrap(rot[i - 1]!, heading));
  }
  // settle into the exact slot rotation over the last samples
  const finalRot = unwrap(rot[rot.length - 2]!, slot.rot);
  const settle = 5;
  for (let i = 0; i < settle; i++) {
    const idx = rot.length - settle + i;
    const w = smooth((i + 1) / settle);
    rot[idx] = rot[idx]! * (1 - w) + finalRot * w;
  }
  rot[rot.length - 1] = finalRot;

  const flightScale = slot.s * (slot.ring === "outer" ? 0.62 : 0.8);
  const scale = xs.map((_, i) => {
    if (i < xs.length - 6) return flightScale;
    const w = smooth((i - (xs.length - 6)) / 5);
    return flightScale + (slot.s - flightScale) * w;
  });
  const opacity = ts.map((t) => (t < enter ? 0 : 1));

  return {
    x: xs,
    y: ys,
    rotate: rot,
    scale,
    opacity,
    times: ts.map((t) => Math.min(1, Math.max(0, t / total))),
  };
}

/** Gentle departure: each butterfly lifts off its slot and flies outward, turning to face its path. */
export function departKeyframes(
  slot: Slot,
  index: number,
  opts: { k: number; viewport: { w: number; h: number } },
) {
  const { k, viewport } = opts;
  const far = Math.max(viewport.w, viewport.h) * 0.9;
  const dir = slot.ring === "center" ? 38 : slot.angle + (rand(index + 7) - 0.5) * 50;
  const curl = (rand(index + 3) - 0.5) * 70;
  const base = { x: slot.x * k, y: slot.y * k };
  const mid = polar(80 * k + 60, dir + curl);
  const end = polar(far, dir + curl * 0.4);
  const heading = dir + curl;
  const rotStart = slot.rot;
  return {
    x: [base.x, base.x + mid.x, end.x],
    y: [base.y, base.y + mid.y, end.y],
    rotate: [rotStart, unwrap(rotStart, heading), unwrap(rotStart, dir + curl * 0.4)],
    scale: [slot.s, slot.s * 1.05, slot.s * 1.25],
    opacity: [1, 1, 0],
  };
}
