import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Butterfly } from "@/components/butterfly/Butterfly";
import type { DictKey } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";

const ITEMS: { to: "/" | "/shop" | "/fragrances" | "/story" | "/gifts" | "/partners" | "/contact"; key: DictKey; colors: [string, string] }[] = [
  { to: "/", key: "nav.home", colors: ["#E64B91", "#F28A16"] },
  { to: "/shop", key: "nav.shop", colors: ["#F28A16", "#F4B72B"] },
  { to: "/fragrances", key: "nav.fragrances", colors: ["#9870A8", "#E64B91"] },
  { to: "/story", key: "nav.story", colors: ["#E8322B", "#F28A16"] },
  { to: "/gifts", key: "nav.gifts", colors: ["#F4B72B", "#E64B91"] },
  { to: "/partners", key: "nav.partners", colors: ["#9870A8", "#F4B72B"] },
  { to: "/contact", key: "nav.contact", colors: ["#E64B91", "#9870A8"] },
];

/** Fullscreen black navigation, opening from the left where the menu button lives. */
export function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const [hovered, setHovered] = useState<number | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="menu"
          role="dialog"
          aria-modal="true"
          aria-label={t("nav.menu")}
          className="fixed inset-0 z-[70] overflow-y-auto bg-ink text-ivory"
          initial={{ clipPath: "circle(0% at 3rem 2.6rem)" }}
          animate={{ clipPath: "circle(150% at 3rem 2.6rem)" }}
          exit={{ clipPath: "circle(0% at 3rem 2.6rem)" }}
          transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}
        >
          {/* watercolour butterflies resting in the dark */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <Butterfly colors={["#E64B91", "#9870A8"]} size={340} flap={false} watercolor className="absolute -right-20 top-[12%] rotate-[18deg] opacity-25" />
            <Butterfly colors={["#F28A16", "#F4B72B"]} size={180} flap={false} watercolor className="absolute bottom-[8%] right-[22%] -rotate-12 opacity-20" />
            <Butterfly colors={["#E8322B", "#E64B91"]} size={120} flap={false} watercolor className="absolute left-[46%] top-[6%] rotate-6 opacity-20" />
          </div>

          <div className="relative mx-auto flex min-h-full max-w-[1400px] flex-col px-6 pb-10 pt-5 sm:px-10">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="flex h-11 items-center gap-3 rounded-full pl-2 pr-3 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-ivory"
                aria-label={t("nav.close")}
              >
                <X className="h-6 w-6" strokeWidth={1.2} />
                <span className="label-caps">{t("nav.close")}</span>
              </button>
              <LanguageToggle inverted />
            </div>

            <nav className="flex flex-1 flex-col justify-center py-10" onMouseLeave={() => setHovered(null)}>
              <ul className="space-y-1 sm:space-y-2">
                {ITEMS.map((item, i) => {
                  const active = pathname === item.to;
                  return (
                    <motion.li
                      key={item.to}
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.8, delay: 0.25 + i * 0.07, ease: [0.2, 0.7, 0.2, 1] }}
                      onMouseEnter={() => setHovered(i)}
                      className="relative"
                    >
                      <Link
                        to={item.to}
                        onClick={onClose}
                        className="group flex items-baseline gap-5 py-1 focus-visible:outline-none sm:gap-8"
                      >
                        <span className="label-caps w-8 text-ivory/40">{String(i + 1).padStart(2, "0")}</span>
                        <span
                          className={`font-display text-5xl leading-[1.05] transition-all duration-500 sm:text-7xl lg:text-8xl ${
                            active ? "italic text-ivory" : "text-ivory/80 group-hover:italic group-hover:text-ivory group-focus-visible:italic"
                          }`}
                        >
                          {t(item.key)}
                        </span>
                        <AnimatePresence>
                          {hovered === i ? (
                            <motion.span
                              key="bf"
                              className="self-center"
                              initial={{ opacity: 0, x: -30, rotate: -30, scale: 0.6 }}
                              animate={{ opacity: 1, x: 0, rotate: 18, scale: 1 }}
                              exit={{ opacity: 0, x: 40, y: -30, rotate: 40 }}
                              transition={{ duration: 0.5, ease: "easeOut" }}
                            >
                              <Butterfly colors={item.colors} size={46} flapSpeed={0.2} />
                            </motion.span>
                          ) : null}
                        </AnimatePresence>
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex flex-wrap items-end justify-between gap-6 text-ivory/60"
            >
              <p className="font-display text-xl italic">{t("intro.tagline")}</p>
              <div className="flex flex-wrap gap-6">
                {SITE.facebook ? (
                  <a href={SITE.facebook} target="_blank" rel="noreferrer" className="label-caps hover:text-ivory">
                    Facebook
                  </a>
                ) : null}
                {SITE.phone ? (
                  <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="label-caps hover:text-ivory">
                    {SITE.phone}
                  </a>
                ) : null}
              </div>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
