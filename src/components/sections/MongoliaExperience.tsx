import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";

import silk from "@/assets/silk-drape.webp";
import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal, RevealLine } from "@/components/motion/Reveal";
import { SITE } from "@/content/site";
import { useI18n } from "@/lib/i18n";

/** Chapter VII — the boutique in Ulaanbaatar. Only owner/press-published details are shown. */
export function MongoliaExperience({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const { t, tr } = useI18n();
  const Heading = headingLevel;
  const tel = SITE.phone ? `tel:${SITE.phone.replace(/\s/g, "")}` : null;

  return (
    <section className="relative px-6 py-28 sm:px-10 sm:py-40" aria-labelledby="mn-title">
      <div className="mx-auto grid max-w-[1400px] gap-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <Reveal>
            <p className="label-caps text-muted-foreground">{t("mn.kicker")}</p>
          </Reveal>
          <Heading id="mn-title" className="mt-6 font-display text-[clamp(2.8rem,7vw,6.5rem)] font-light uppercase leading-[0.92]">
            <RevealLine>{t("mn.title")}</RevealLine>
          </Heading>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-md text-base leading-relaxed text-foreground/75">{t("mn.body")}</p>
          </Reveal>

          <Reveal delay={0.2}>
            <dl className="mt-12 grid gap-8 sm:grid-cols-2">
              <div>
                <dt className="label-caps flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} /> {t("mn.boutique")}
                </dt>
                <dd className="mt-2 font-display text-2xl">Beauty Success Mongolia</dd>
                {SITE.address ? <dd className="mt-1 text-sm text-foreground/80">{tr(SITE.address)}</dd> : null}
                <dd className="text-sm text-foreground/70">{tr(SITE.city)}</dd>
              </div>
              {SITE.hours ? (
                <div>
                  <dt className="label-caps flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.5} /> {t("mn.hours")}
                  </dt>
                  <dd className="mt-2 font-display text-2xl">{tr(SITE.hours)}</dd>
                </div>
              ) : null}
              {SITE.phone && tel ? (
                <div>
                  <dt className="label-caps flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" strokeWidth={1.5} /> {t("mn.phone")}
                  </dt>
                  <dd className="mt-2 font-display text-2xl">
                    <a href={tel} className="hover:italic">{SITE.phone}</a>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="label-caps text-muted-foreground">{t("mn.social")}</dt>
                <dd className="mt-2 flex gap-5 font-display text-2xl">
                  {SITE.facebook ? (
                    <a href={SITE.facebook} target="_blank" rel="noreferrer" className="hover:italic">Facebook</a>
                  ) : null}
                  {SITE.instagram ? (
                    <a href={SITE.instagram} target="_blank" rel="noreferrer" className="hover:italic">Instagram</a>
                  ) : null}
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-12 flex flex-wrap gap-3">
              <a
                href={SITE.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="label-caps inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-4 text-background hover:opacity-85"
              >
                {t("mn.directions")} <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {tel ? (
                <a href={tel} className="label-caps inline-flex items-center rounded-full bg-secondary/80 px-6 py-4 hover:bg-secondary">
                  {t("mn.call")}
                </a>
              ) : null}
              <Link to="/contact" className="label-caps inline-flex items-center rounded-full px-6 py-4 hover:bg-foreground/5">
                {t("mn.write")}
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="relative md:col-span-5 md:col-start-8">
          <img
            src={silk}
            alt=""
            width={1600}
            height={1008}
            loading="lazy"
            className="feather aspect-[4/5] w-full object-cover"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center">
            <Butterfly colors={["#E64B91", "#9870A8"]} size={72} flapSpeed={0.34} />
            <p className="mt-6 font-display text-3xl italic">{t("mn.assist")}</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-foreground/75">{t("mn.assistBody")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
