import { Link, createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { PageIntro } from "@/components/sections/PageIntro";
import { fieldCls } from "@/components/sections/InquiryForm";
import { useCart } from "@/lib/cart";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { qpayProvider } from "@/lib/payments/qpay";
import { submitOrderRequest } from "@/lib/submissions";
import { Honeypot, honeypotValue } from "@/components/sections/InquiryForm";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Beauty Success" },
      {
        name: "description",
        content:
          "Send your Beauty Success order request. Our boutique will contact you to confirm.",
      },
      { property: "og:title", content: "Checkout — Beauty Success" },
      {
        property: "og:description",
        content: "Send your order request to the Beauty Success boutique.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(4).max(40),
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
});

function CheckoutPage() {
  const { t, tr } = useI18n();
  const { lines, subtotal, clear } = useCart();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      setError(t("co.error"));
      return;
    }
    setError(null);
    setStatus("sending");
    const v = parsed.data;
    const ok = await submitOrderRequest({
      data: {
        website: honeypotValue(e.currentTarget),
        customer_name: v.name,
        phone: v.phone,
        email: v.email || null,
        delivery_address: v.address || null,
        notes: v.notes || null,
        items: lines.map((l) => ({
          slug: l.slug,
          name: l.product.name,
          variant: l.variantLabel,
          qty: l.qty,
          unit_price_mnt: l.unitPrice,
        })),
        subtotal_mnt: subtotal,
      },
    }).then(
      () => true,
      () => false,
    );
    if (!ok) {
      setStatus("error");
      setError(t("co.error"));
      return;
    }
    clear();
    setStatus("done");
  };

  if (status === "done") {
    return (
      <>
        <PageIntro title={t("co.title")} colors={["#E64B91", "#F4B72B"]} />
        <section className="px-6 pb-20 sm:px-10">
          <div className="mx-auto flex max-w-2xl flex-col items-start gap-6" role="status">
            <Butterfly colors={["#E64B91", "#F4B72B"]} size={90} />
            <p className="font-display text-3xl italic">{t("co.done")}</p>
            <Link
              to="/shop"
              className="label-caps rounded-full bg-foreground px-7 py-4 text-background"
            >
              {t("cart.continue")}
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageIntro title={t("co.title")} sub={t("co.sub")} colors={["#E64B91", "#F4B72B"]} />
      <section className="px-6 pb-20 sm:px-10">
        {lines.length === 0 ? (
          <div className="mx-auto flex max-w-2xl flex-col items-start gap-6">
            <p className="font-display text-2xl italic text-muted-foreground">{t("co.empty")}</p>
            <Link
              to="/shop"
              className="label-caps rounded-full bg-foreground px-7 py-4 text-background"
            >
              {t("cart.continue")}
            </Link>
          </div>
        ) : (
          <div className="mx-auto grid max-w-[1200px] gap-16 lg:grid-cols-[1.3fr_1fr]">
            <form onSubmit={onSubmit} className="relative grid gap-8" noValidate>
              <Honeypot />
              <p className="font-display text-3xl">{t("co.details")}</p>
              <div className="grid gap-8 sm:grid-cols-2">
                <label className="block">
                  <span className="label-caps text-muted-foreground">{t("co.name")}</span>
                  <input
                    name="name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    className={fieldCls}
                  />
                </label>
                <label className="block">
                  <span className="label-caps text-muted-foreground">{t("co.phone")}</span>
                  <input
                    name="phone"
                    type="tel"
                    required
                    maxLength={40}
                    autoComplete="tel"
                    className={fieldCls}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="label-caps text-muted-foreground">{t("co.email")}</span>
                  <input
                    name="email"
                    type="email"
                    maxLength={255}
                    autoComplete="email"
                    className={fieldCls}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="label-caps text-muted-foreground">{t("co.address")}</span>
                  <input
                    name="address"
                    maxLength={500}
                    autoComplete="street-address"
                    className={fieldCls}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="label-caps text-muted-foreground">{t("co.notes")}</span>
                  <textarea
                    name="notes"
                    rows={3}
                    maxLength={1000}
                    className={`${fieldCls} resize-none`}
                  />
                </label>
              </div>

              <fieldset>
                <legend className="font-display text-3xl">{t("co.payment")}</legend>
                <div className="mt-5 grid gap-3">
                  <label className="flex cursor-pointer gap-4 rounded-sm bg-secondary/60 p-5">
                    <input
                      type="radio"
                      name="payment"
                      value="pending"
                      defaultChecked
                      className="mt-1 accent-[var(--ink)]"
                    />
                    <span>
                      <span className="block font-medium">{t("co.pay.pending")}</span>
                      <span className="text-sm text-muted-foreground">
                        {t("co.pay.pendingBody")}
                      </span>
                    </span>
                  </label>
                  <label className="flex gap-4 rounded-sm p-5 opacity-50">
                    <input
                      type="radio"
                      name="payment"
                      value="qpay"
                      disabled={!qpayProvider.enabled}
                      className="mt-1"
                    />
                    <span>
                      <span className="block font-medium">{t("co.pay.qpay")}</span>
                      <span className="text-sm text-muted-foreground">{t("co.pay.qpayBody")}</span>
                    </span>
                  </label>
                </div>
              </fieldset>

              {error ? (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={status === "sending"}
                className="label-caps justify-self-start rounded-full bg-foreground px-10 py-5 text-background transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                {status === "sending" ? t("co.sending") : t("co.submit")}
              </button>
            </form>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-display text-3xl">{t("co.summary")}</p>
              <ul className="mt-6 space-y-5">
                {lines.map((l) => (
                  <li key={`${l.slug}-${l.variantId}`} className="flex items-center gap-4">
                    <img
                      src={l.product.image}
                      alt=""
                      width={64}
                      height={80}
                      className="feather-sm h-20 w-16 object-cover"
                      loading="lazy"
                    />
                    <div className="flex-1">
                      <p className="font-display text-xl leading-none">{l.product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {tr(l.product.concentration)} · {l.variantLabel} × {l.qty}
                      </p>
                    </div>
                    <p className="tabular-nums">{formatMNT(l.lineTotal)}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex items-baseline justify-between">
                <span className="label-caps">{t("cart.subtotal")}</span>
                <span className="font-display text-3xl tabular-nums">{formatMNT(subtotal)}</span>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{t("cart.sampleNote")}</p>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
