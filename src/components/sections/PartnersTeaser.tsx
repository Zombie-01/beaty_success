import { Link } from "@tanstack/react-router";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import { WatercolorWash } from "@/components/motion/WatercolorWash";
import { useI18n } from "@/lib/i18n";

const WINGS = [
  {
    track: "partnership",
    colors: ["#E64B91", "#F28A16"],
    title: "pt.partner.title",
    body: "pt.partner.body",
  },
  {
    track: "investment",
    colors: ["#9870A8", "#F4B72B"],
    title: "pt.invest.title",
    body: "pt.invest.body",
  },
] as const;

/** Home closing chapter: invite partners and investors, each wing opens /partners on its path. */
export function PartnersTeaser() {
  const { t } = useI18n();
  return (
    <section className="relative px-6 py-28 sm:px-10 sm:py-36" aria-labelledby="partners-title">
      <WatercolorWash
        colors={["#9870A8", "#F28A16", "#E64B91"]}
        className="inset-x-0 -inset-y-10"
        intensity={0.12}
      />
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-20">
        <div>
          <Reveal>
            <p className="label-caps text-muted-foreground">{t("pt.kicker")}</p>
          </Reveal>
          <h2
            id="partners-title"
            className="mt-6 font-display text-[clamp(2.8rem,6vw,5.5rem)] font-light uppercase leading-[0.92]"
          >
            <RevealLine>{t("pt.title")}</RevealLine>
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md font-display text-xl italic text-foreground/70">
              {t("pt.sub")}
            </p>
          </Reveal>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {WINGS.map((w, i) => (
            <Reveal key={w.track} delay={0.1 + i * 0.1}>
              <Link
                to="/partners"
                search={{ track: w.track }}
                className="group relative block h-full overflow-hidden rounded-[1.75rem] p-[1.5px] transition-transform duration-500 hover:-translate-y-1"
                style={{ background: `linear-gradient(120deg, ${w.colors[0]}, ${w.colors[1]})` }}
              >
                <div className="relative isolate flex h-full flex-col rounded-[calc(1.75rem-1.5px)] bg-background p-8">
                  <WatercolorWash colors={[...w.colors]} className="-inset-8" intensity={0.22} />
                  <Butterfly
                    colors={[...w.colors]}
                    size={56}
                    watercolor
                    className={`transition-transform duration-700 group-hover:scale-110 ${i ? "-rotate-12" : "rotate-12"}`}
                  />
                  <h3 className="mt-6 font-display text-4xl font-light leading-none">
                    {t(w.title)}
                  </h3>
                  <p className="mt-4 text-sm text-foreground/70">{t(w.body)}</p>
                  <p className="label-caps mt-auto pt-8" style={{ color: w.colors[0] }}>
                    {t("pt.send")}{" "}
                    <span className="inline-block transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
