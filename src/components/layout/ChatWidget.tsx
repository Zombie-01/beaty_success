import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Facebook, Instagram, Send, X, Youtube } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import type { DictKey } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { useI18n } from "@/lib/i18n";

type ChatLink = { label: string; to?: "/black-friday" | "/gifts" | "/fragrances" | "/shop"; href?: string };
type Msg = { role: "user" | "assistant"; text: string; link?: ChatLink | undefined };
type Faq = { q: DictKey; keys: string[]; answer: () => { text: string; link?: ChatLink } };

const SOCIALS = [
  { href: SITE.facebook, label: "Facebook", Icon: Facebook },
  { href: SITE.instagram, label: "Instagram", Icon: Instagram },
  { href: SITE.youtube, label: "YouTube", Icon: Youtube },
].filter((s) => s.href);

/** Hover label that slides out to the left of a floating button */
const tip =
  "label-caps pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-ivory opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100";

export function ChatWidget() {
  const { t, tr } = useI18n();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const phone = SITE.phone ?? "";
  const FAQ: Faq[] = [
    {
      q: "faq.where.q",
      keys: ["where", "address", "hours", "open", "location", "хаана", "хаяг", "цаг", "байршил", "нээлттэй"],
      answer: () => ({
        text: [SITE.address && tr(SITE.address), SITE.hours && tr(SITE.hours)].filter(Boolean).join(" · "),
        link: { label: t("faq.where.link"), href: SITE.mapsUrl },
      }),
    },
    {
      q: "faq.order.q",
      keys: ["order", "buy", "pay", "deliver", "qpay", "захиал", "авах", "төлбөр", "хүргэ"],
      answer: () => ({ text: `${t("faq.order.a")} ${phone}`, link: { label: t("nav.shop"), to: "/shop" } }),
    },
    {
      q: "faq.sale.q",
      keys: ["sale", "black friday", "discount", "price", "хямд", "урамшуулал", "үнэ"],
      answer: () => ({ text: t("faq.sale.a"), link: { label: "Black Friday", to: "/black-friday" } }),
    },
    {
      q: "faq.gift.q",
      keys: ["gift", "set", "present", "бэлэг", "багц"],
      answer: () => ({ text: t("faq.gift.a"), link: { label: t("nav.gifts"), to: "/gifts" } }),
    },
    {
      q: "faq.choose.q",
      keys: ["recommend", "suggest", "choose", "scent", "санал", "үнэр", "сонго", "тохир"],
      answer: () => ({ text: t("faq.choose.a"), link: { label: t("nav.fragrances"), to: "/fragrances" } }),
    },
    {
      q: "faq.contact.q",
      keys: ["phone", "call", "contact", "facebook", "утас", "холбо", "дугаар"],
      answer: () => ({ text: `${phone} · Facebook`, ...(SITE.facebook ? { link: { label: "Facebook", href: SITE.facebook } } : {}) }),
    },
  ];

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  function ask(faq: Faq) {
    setMsgs((m) => [...m, { role: "user", text: t(faq.q) }, { role: "assistant", ...faq.answer() }]);
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...msgs, { role: "user", text }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    let reply: Msg;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, text }) => ({ role, text })) }),
      });
      const data = (await res.json()) as { text?: string };
      if (!res.ok || !data.text) throw new Error();
      reply = { role: "assistant", text: data.text };
    } catch {
      // No AI available: answer from the FAQ by keyword, else point to a human.
      const lower = text.toLowerCase();
      const hit = FAQ.find((f) => f.keys.some((k) => lower.includes(k)));
      reply = hit
        ? { role: "assistant", ...hit.answer() }
        : { role: "assistant", text: `${t("chat.fallback")} ${phone}`, link: SITE.facebook ? { label: "Facebook", href: SITE.facebook } : undefined };
    }
    setMsgs([...next, reply]);
    setBusy(false);
  }

  const linkCls =
    "label-caps mt-2 inline-flex items-center gap-1 text-pink underline-offset-4 hover:underline";

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open ? (
        <div className="flex h-[min(560px,78vh)] w-[min(370px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-[1.75rem] bg-ivory shadow-[var(--shadow-soft)] ring-1 ring-ink/10">
          <div className="flex items-center gap-3 bg-ink px-5 py-4 text-ivory">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory/10">
              <Butterfly colors={["#E64B91", "#9870A8"]} size={28} tight />
            </span>
            <div className="flex-1">
              <p className="font-display text-xl leading-none">{SITE.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-ivory/60">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {t("chat.online")}
              </p>
            </div>
            <button onClick={() => setOpen(false)} aria-label={t("nav.close")} className="text-ivory/70 hover:text-ivory">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-5 text-sm" aria-live="polite">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-background px-4 py-3 ring-1 ring-ink/5">
              <p className="font-display text-lg italic leading-snug">{t("chat.hello")}</p>
            </div>
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-pink px-4 py-2.5 text-white">
                  {m.text}
                </p>
              ) : (
                <div key={i} className="max-w-[85%] rounded-2xl rounded-tl-sm bg-background px-4 py-3 ring-1 ring-ink/5">
                  <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  {m.link?.to ? (
                    <Link to={m.link.to} onClick={() => setOpen(false)} className={linkCls}>
                      {m.link.label} <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : m.link?.href ? (
                    <a href={m.link.href} target="_blank" rel="noreferrer" className={linkCls}>
                      {m.link.label} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              ),
            )}
            {busy ? (
              <p className="flex w-fit gap-1 rounded-2xl bg-background px-4 py-3 ring-1 ring-ink/5">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink/40" style={{ animationDelay: `${d}ms` }} />
                ))}
              </p>
            ) : null}
          </div>

          <div className="border-t border-ink/10 bg-background/60">
            <p className="label-caps px-4 pt-3 text-muted-foreground">{t("chat.faqTitle")}</p>
            <div className="flex gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none]">
              {FAQ.map((f) => (
                <button
                  key={f.q}
                  onClick={() => ask(f)}
                  className="shrink-0 rounded-full border border-pink/40 px-3.5 py-1.5 text-xs text-ink transition-colors hover:bg-pink hover:text-white"
                >
                  {t(f.q)}
                </button>
              ))}
            </div>
            <form onSubmit={send} className="flex gap-2 px-3 pb-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("chat.placeholder")}
                aria-label={t("chat.placeholder")}
                maxLength={2000}
                className="min-w-0 flex-1 rounded-full bg-ivory px-4 py-2.5 text-sm outline-none ring-1 ring-ink/10 focus:ring-pink/50"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label={t("chat.send")}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-ivory transition-opacity disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        SOCIALS.map(({ href, label, Icon }) => (
          <a
            key={label}
            href={href!}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className="group relative flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-ink shadow-[var(--shadow-float)] ring-1 ring-ink/10 transition-all hover:-translate-y-0.5 hover:bg-pink hover:text-white"
          >
            <Icon className="h-[18px] w-[18px]" />
            <span className={tip}>{label}</span>
          </a>
        ))
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t("chat.open")}
        aria-expanded={open}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-ink text-ivory shadow-[var(--shadow-float)] transition-transform hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <Butterfly colors={["#E64B91", "#9870A8"]} size={34} tight />}
        {open ? null : (
          <>
            <span className="absolute right-0 top-0 h-3 w-3 animate-ping rounded-full bg-pink/70" />
            <span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-pink ring-2 ring-ivory" />
            <span className={tip}>{t("chat.hover")}</span>
          </>
        )}
      </button>
    </div>
  );
}
