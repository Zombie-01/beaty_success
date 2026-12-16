import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useEffect } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import { useCart } from "@/lib/cart";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

export function QtyStepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
}) {
  return (
    <div className="inline-flex items-center rounded-full bg-secondary/80" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background"
        aria-label="−"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background"
        aria-label="+"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/** Shopping bag panel, sliding in from the right where the bag icon sits. */
export function CartDrawer() {
  const { isOpen, close, lines, subtotal, setQty, remove } = useCart();
  const { t, tr } = useI18n();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.button
            key="scrim"
            type="button"
            aria-label={t("nav.close")}
            onClick={close}
            className="fixed inset-0 z-[65] bg-ink/30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t("cart.title")}
            className="fixed inset-y-0 right-0 z-[66] flex w-full max-w-md flex-col bg-background shadow-[var(--shadow-soft)]"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}
          >
            <div className="flex items-center justify-between px-6 pb-4 pt-6">
              <h2 className="font-display text-3xl">{t("cart.title")}</h2>
              <button
                type="button"
                onClick={close}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
                aria-label={t("nav.close")}
              >
                <X className="h-5 w-5" strokeWidth={1.3} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
                <Butterfly colors={["#E64B91", "#F4B72B"]} size={80} flapSpeed={0.35} />
                <p className="font-display text-2xl italic text-muted-foreground">{t("cart.empty")}</p>
                <Link
                  to="/shop"
                  onClick={close}
                  className="label-caps rounded-full bg-foreground px-6 py-3.5 text-background transition-opacity hover:opacity-85"
                >
                  {t("cart.continue")}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-5 overflow-y-auto px-6 py-2">
                  {lines.map((l) => (
                    <li key={`${l.slug}-${l.variantId}`} className="flex gap-4">
                      <Link to="/product/$slug" params={{ slug: l.slug }} onClick={close} className="shrink-0">
                        <img
                          src={l.product.image}
                          alt={l.product.name}
                          width={88}
                          height={110}
                          loading="lazy"
                          className="feather-sm h-[110px] w-[88px] object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col">
                        <p className="label-caps text-muted-foreground">{l.product.brand}</p>
                        <p className="font-display text-xl leading-tight">{l.product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {tr(l.product.concentration)} · {l.variantLabel}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <QtyStepper
                            value={l.qty}
                            onChange={(v) => setQty(l.slug, l.variantId, v)}
                            label={t("cart.qty")}
                          />
                          <div className="text-right">
                            <p className="text-sm tabular-nums">{formatMNT(l.lineTotal)}</p>
                            <button
                              type="button"
                              onClick={() => remove(l.slug, l.variantId)}
                              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                              {t("cart.remove")}
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="space-y-4 bg-secondary/50 px-6 pb-8 pt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="label-caps">{t("cart.subtotal")}</span>
                    <span className="font-display text-2xl tabular-nums">{formatMNT(subtotal)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("cart.sampleNote")}</p>
                  <Link
                    to="/checkout"
                    onClick={close}
                    className="label-caps flex w-full items-center justify-center rounded-full bg-foreground py-4 text-background transition-opacity hover:opacity-85"
                  >
                    {t("cart.checkout")}
                  </Link>
                  <button
                    type="button"
                    onClick={close}
                    className="label-caps w-full py-2 text-muted-foreground hover:text-foreground"
                  >
                    {t("cart.continue")}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
