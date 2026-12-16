import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import { WatercolorWash } from "@/components/motion/WatercolorWash";

export function PageIntro({
  kicker,
  title,
  sub,
  colors = ["#E64B91", "#F28A16"],
}: {
  kicker?: string;
  title: string;
  sub?: string;
  colors?: [string, string];
}) {
  return (
    <section className="relative px-6 pb-10 pt-36 sm:px-10 sm:pt-44">
      <WatercolorWash colors={[colors[0], colors[1]]} className="inset-x-0 -top-20 h-[140%]" intensity={0.14} />
      <div className="mx-auto max-w-[1400px]">
        {kicker ? (
          <Reveal>
            <p className="label-caps text-muted-foreground">{kicker}</p>
          </Reveal>
        ) : null}
        <div className="mt-5 flex items-end gap-6">
          <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-light uppercase leading-[0.9]">
            <RevealLine>{title}</RevealLine>
          </h1>
          <Butterfly colors={colors} size={56} watercolor className="mb-4 hidden rotate-12 sm:block" />
        </div>
        {sub ? (
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl font-display text-xl italic text-foreground/70 sm:text-2xl">{sub}</p>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
