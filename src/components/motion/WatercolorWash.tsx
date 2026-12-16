import { cn } from "@/lib/utils";

/**
 * Soft watercolour pigment blooms. They bleed past section bounds on purpose, so the page reads
 * as one continuous painted sheet instead of separated blocks.
 */
export function WatercolorWash({
  colors,
  className,
  intensity = 0.22,
}: {
  colors: string[];
  className?: string;
  intensity?: number;
}) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute -z-10", className)}>
      {colors.map((c, i) => (
        <div
          key={i}
          className="animate-drift absolute rounded-full"
          style={{
            width: `${46 + (i % 3) * 14}%`,
            height: `${46 + ((i + 1) % 3) * 12}%`,
            left: `${(i * 37) % 60}%`,
            top: `${(i * 29) % 55}%`,
            background: `radial-gradient(closest-side, ${c}, transparent)`,
            opacity: intensity,
            filter: "blur(40px)",
            animationDelay: `${-i * 5}s`,
            transition: "background 1.2s ease",
          }}
        />
      ))}
    </div>
  );
}
