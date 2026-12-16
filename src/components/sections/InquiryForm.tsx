import { useState, type FormEvent } from "react";
import { z } from "zod";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { useI18n } from "@/lib/i18n";
import { submitInquiry } from "@/lib/submissions";

const schema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(255).optional().or(z.literal("")),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    topic: z.enum(["general", "fragrance", "gift", "order"]),
    message: z.string().trim().min(1).max(3000),
  })
  .refine((v) => Boolean(v.email) || Boolean(v.phone), { path: ["email"], message: "contact" });

export const fieldCls =
  "w-full rounded-none border-0 border-b border-foreground/20 bg-transparent px-0 py-3 text-base outline-none transition-colors placeholder:text-foreground/35 focus:border-foreground";

/** Client inquiry form — stored in the cPanel MySQL database (insert-only). */
/** Spam trap: invisible to people and screen readers; bots that fill it are dropped server-side. */
export function Honeypot() {
  return (
    <input
      name="website"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="absolute -left-[9999px] h-px w-px opacity-0"
    />
  );
}

export const honeypotValue = (form: HTMLFormElement) =>
  String(new FormData(form).get("website") ?? "") || undefined;

export function InquiryForm() {
  const { t, lang } = useI18n();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const contactIssue = parsed.error.issues.some((i) => i.message === "contact");
      setError(contactIssue ? t("ct.needContact") : t("ct.error"));
      return;
    }
    setError(null);
    setStatus("sending");
    const v = parsed.data;
    const ok = await submitInquiry({
      data: {
        website: honeypotValue(e.currentTarget),
        name: v.name,
        email: v.email || null,
        phone: v.phone || null,
        topic: v.topic,
        message: v.message,
        language: lang,
      },
    }).then(
      () => true,
      () => false,
    );
    if (!ok) {
      setStatus("error");
      setError(t("ct.error"));
      return;
    }
    setStatus("done");
  };

  if (status === "done") {
    return (
      <div className="flex flex-col items-start gap-6 py-10" role="status">
        <Butterfly colors={["#E64B91", "#F4B72B"]} size={72} />
        <p className="font-display text-3xl italic">{t("ct.done")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative grid gap-8" noValidate>
      <Honeypot />
      <div className="grid gap-8 sm:grid-cols-2">
        <label className="block">
          <span className="label-caps text-muted-foreground">{t("ct.name")}</span>
          <input name="name" required maxLength={120} autoComplete="name" className={fieldCls} />
        </label>
        <label className="block">
          <span className="label-caps text-muted-foreground">{t("ct.topic")}</span>
          <select name="topic" defaultValue="general" className={fieldCls}>
            <option value="general">{t("ct.topic.general")}</option>
            <option value="fragrance">{t("ct.topic.fragrance")}</option>
            <option value="gift">{t("ct.topic.gift")}</option>
            <option value="order">{t("ct.topic.order")}</option>
          </select>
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
          <input name="phone" type="tel" maxLength={40} autoComplete="tel" className={fieldCls} />
        </label>
      </div>
      <label className="block">
        <span className="label-caps text-muted-foreground">{t("ct.message")}</span>
        <textarea
          name="message"
          required
          maxLength={3000}
          rows={5}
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
        className="label-caps justify-self-start rounded-full bg-foreground px-8 py-4 text-background transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {status === "sending" ? t("ct.sending") : t("ct.send")}
      </button>
    </form>
  );
}
