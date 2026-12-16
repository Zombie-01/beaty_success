import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { Reveal } from "@/components/motion/Reveal";
import { WatercolorWash } from "@/components/motion/WatercolorWash";
import { PageIntro } from "@/components/sections/PageIntro";
import { Honeypot, fieldCls, honeypotValue } from "@/components/sections/InquiryForm";
import type { DictKey } from "@/content/dictionary";
import { submitInquiry } from "@/lib/submissions";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/partners")({
  validateSearch: (s: Record<string, unknown>): { track?: Track } =>
    s["track"] === "investment" || s["track"] === "partnership" ? { track: s["track"] } : {},
  head: () => ({
    meta: [
      { title: "Partnership & Investment — Beauty Success Mongolia" },
      {
        name: "description",
        content: "Propose a partnership or an investment to Beauty Success Mongolia.",
      },
      { property: "og:title", content: "Partnership & Investment — Beauty Success Mongolia" },
      { property: "og:description", content: "Grow the house of fragrance in Mongolia with us." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnersPage,
});

type Track = "partnership" | "investment";

const TRACKS: Record<
  Track,
  { colors: [string, string]; title: DictKey; body: DictKey; points: DictKey[]; kinds: DictKey[] }
> = {
  partnership: {
    colors: ["#E64B91", "#F28A16"],
    title: "pt.partner.title",
    body: "pt.partner.body",
    points: ["pt.partner.p1", "pt.partner.p2", "pt.partner.p3"],
    kinds: [
      "pt.kind.brand",
      "pt.kind.retail",
      "pt.kind.corporate",
      "pt.kind.events",
      "pt.kind.other",
    ],
  },
  investment: {
    colors: ["#9870A8", "#F4B72B"],
    title: "pt.invest.title",
    body: "pt.invest.body",
    points: ["pt.invest.p1", "pt.invest.p2", "pt.invest.p3"],
    kinds: ["pt.amount.1", "pt.amount.2", "pt.amount.3", "pt.amount.4"],
  },
};

const schema = z
  .object({
    track: z.enum(["partnership", "investment"]),
    name: z.string().trim().min(1).max(120),
    company: z.string().trim().max(160).optional().or(z.literal("")),
    kind: z.string().trim().max(120),
    email: z.string().trim().email().max(255).optional().or(z.literal("")),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    message: z.string().trim().min(1).max(2600),
  })
  .refine((v) => Boolean(v.email) || Boolean(v.phone), { path: ["email"], message: "contact" });

function PartnersPage() {
  const { t, lang } = useI18n();
  const [track, setTrack] = useState<Track>(Route.useSearch().track ?? "partnership");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const cfg = TRACKS[track];

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      const contactIssue = parsed.error.issues.some((i) => i.message === "contact");
      setError(contactIssue ? t("ct.needContact") : t("ct.error"));
      return;
    }
    setError(null);
    setStatus("sending");
    const v = parsed.data;
    // Proposals reuse the insert-only inquiries table; extra fields travel in the message body.
    const message = [
      v.company ? `${t("pt.company")}: ${v.company}` : null,
      `${t(track === "partnership" ? "pt.kind" : "pt.amount")}: ${v.kind}`,
      "",
      v.message,
    ]
      .filter((l) => l !== null)
      .join("\n");
    const ok = await submitInquiry({
      data: {
        website: honeypotValue(e.currentTarget),
        name: v.name,
        email: v.email || null,
        phone: v.phone || null,
        topic: v.track,
        message,
        language: lang,
      },
    }).then(
      () => true,
      () => false,
    );
    if (!ok) {
      setStatus("idle");
      setError(t("ct.error"));
      return;
    }
    setStatus("done");
  };

  return (
    <>
      <PageIntro
        kicker={t("pt.kicker")}
        title={t("pt.title")}
        sub={t("pt.sub")}
        colors={["#9870A8", "#F28A16"]}
      />

      {/* Two wings: the visitor chooses a path */}
      <section className="px-6 py-10 sm:px-10">
        <div
          className="mx-auto grid max-w-[1400px] gap-6 md:grid-cols-2"
          role="radiogroup"
          aria-label={t("pt.choose")}
        >
          {(Object.keys(TRACKS) as Track[]).map((key, i) => {
            const c = TRACKS[key];
            const active = key === track;
            return (
              <Reveal key={key} delay={i * 0.08}>
                <label
                  className="group relative block h-full cursor-pointer rounded-[2rem] p-[1.5px] transition-transform duration-500 hover:-translate-y-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                  style={{
                    background: active
                      ? `linear-gradient(120deg, ${c.colors[0]}, ${c.colors[1]})`
                      : "color-mix(in oklab, var(--ink) 12%, transparent)",
                  }}
                >
                  <input
                    type="radio"
                    name="track-choice"
                    value={key}
                    checked={active}
                    onChange={() => setTrack(key)}
                    className="sr-only"
                  />
                  <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[calc(2rem-1.5px)] bg-background p-8 sm:p-12">
                    <WatercolorWash
                      colors={c.colors}
                      className="-inset-10"
                      intensity={active ? 0.3 : 0.08}
                    />
                    {/* fixed-height header so both cards line up whichever is active */}
                    <div className="flex h-20 items-start justify-between gap-6">
                      <p className="label-caps text-muted-foreground">
                        0{i + 1} · {t(key === "partnership" ? "pt.tab.partner" : "pt.tab.invest")}
                      </p>
                      <Butterfly
                        colors={c.colors}
                        size={80}
                        flap={active}
                        watercolor
                        className={`transition-all duration-700 ${i ? "-rotate-12" : "rotate-12"} ${
                          active ? "scale-100 opacity-100" : "scale-75 opacity-60 grayscale-[40%]"
                        }`}
                      />
                    </div>
                    <h2 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-light leading-none">
                      {t(c.title)}
                    </h2>
                    <p className="mt-5 max-w-md text-foreground/70">{t(c.body)}</p>
                    <ul className="mt-8 space-y-3">
                      {c.points.map((p) => (
                        <li
                          key={p}
                          className="flex items-baseline gap-3 font-display text-lg italic"
                        >
                          <span
                            aria-hidden
                            className="inline-block size-2 shrink-0 rounded-full"
                            style={{
                              background: `linear-gradient(120deg, ${c.colors[0]}, ${c.colors[1]})`,
                            }}
                          />
                          {t(p)}
                        </li>
                      ))}
                    </ul>
                    <p
                      className="label-caps mt-auto pt-10 transition-opacity"
                      style={{ color: c.colors[0], opacity: active ? 1 : 0.55 }}
                    >
                      {active ? t("pt.selected") : t("pt.select")} →
                    </p>
                  </div>
                </label>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Proposal form */}
      <section className="relative px-6 pb-28 pt-16 sm:px-10">
        <WatercolorWash colors={cfg.colors} className="inset-x-0 top-0 h-full" intensity={0.12} />
        <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[5fr_7fr] lg:gap-24">
          {/* Left: what happens next */}
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <h2 className="font-display text-[clamp(2.5rem,4.5vw,4rem)] font-light leading-[0.95]">
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: `linear-gradient(100deg, ${cfg.colors[0]}, ${cfg.colors[1]})`,
                }}
              >
                {t(cfg.title)}
              </span>
              <br />
              <span className="italic">{t("pt.formTitle")}</span>
            </h2>
            <ol className="mt-12 space-y-8">
              {(["pt.step1", "pt.step2", "pt.step3"] as const).map((s, n) => (
                <li key={s} className="flex items-baseline gap-5">
                  <span
                    className="w-10 shrink-0 font-display text-3xl italic leading-none"
                    style={{ color: cfg.colors[n % 2] }}
                  >
                    0{n + 1}
                  </span>
                  <span className="text-foreground/75">{t(s)}</span>
                </li>
              ))}
            </ol>
          </aside>

          {status === "done" ? (
            <div className="flex flex-col items-start gap-6 py-10" role="status">
              <Butterfly colors={cfg.colors} size={72} />
              <p className="font-display text-3xl italic">{t("pt.done")}</p>
            </div>
          ) : (
            <div>
              <form key={track} onSubmit={onSubmit} className="relative grid gap-8" noValidate>
                <Honeypot />
                <input type="hidden" name="track" value={track} />
                <div className="grid gap-8 sm:grid-cols-2">
                  <label className="block">
                    <span className="label-caps text-muted-foreground">{t("ct.name")}</span>
                    <input
                      name="name"
                      required
                      maxLength={120}
                      autoComplete="name"
                      className={fieldCls}
                    />
                  </label>
                  <label className="block">
                    <span className="label-caps text-muted-foreground">{t("pt.company")}</span>
                    <input
                      name="company"
                      maxLength={160}
                      autoComplete="organization"
                      className={fieldCls}
                    />
                  </label>
                  <label className="block">
                    <span className="label-caps text-muted-foreground">{t("ct.email")}</span>
                    <input
                      name="email"
                      type="email"
                      maxLength={255}
                      autoComplete="email"
                      className={fieldCls}
                    />
                  </label>
                  <label className="block">
                    <span className="label-caps text-muted-foreground">{t("ct.phone")}</span>
                    <input
                      name="phone"
                      type="tel"
                      maxLength={40}
                      autoComplete="tel"
                      className={fieldCls}
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="label-caps text-muted-foreground">
                    {t(track === "partnership" ? "pt.kind" : "pt.amount")}
                  </span>
                  <select name="kind" defaultValue={t(cfg.kinds[0]!)} className={fieldCls}>
                    {cfg.kinds.map((k) => (
                      <option key={k} value={t(k)}>
                        {t(k)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="label-caps text-muted-foreground">
                    {t(track === "partnership" ? "pt.msg.partner" : "pt.msg.invest")}
                  </span>
                  <textarea
                    name="message"
                    required
                    maxLength={2600}
                    rows={6}
                    className={`${fieldCls} resize-none`}
                  />
                </label>
                {error ? (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className={`label-caps relative justify-self-start overflow-hidden rounded-full px-9 py-4 ${track === "investment" ? "text-ink" : "text-ivory"} shadow-[var(--shadow-float)] transition-opacity hover:opacity-90 disabled:opacity-50`}
                  style={{
                    background: `linear-gradient(110deg, ${cfg.colors[0]}, ${cfg.colors[1]})`,
                  }}
                >
                  <span
                    aria-hidden
                    className="animate-sheen absolute inset-y-0 left-0 w-1/3 bg-white/25"
                  />
                  <span className="relative">
                    {status === "sending" ? t("ct.sending") : t("pt.send")}
                  </span>
                </button>
                <p className="text-sm text-muted-foreground">{t("pt.note")}</p>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
