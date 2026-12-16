import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";

import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";
import { LanguageToggle } from "./LanguageToggle";

/** Floating header: menu on the left, official mark in the centre, bag on the right. */
export function Header({ onMenu }: { onMenu: () => void }) {
  const { count, open } = useCart();
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-intro-hide
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-opacity duration-700 sm:px-6 sm:pt-4"
    >
      <div
        className={cn(
          "pointer-events-auto mx-auto grid max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center rounded-full px-3 py-2 transition-all duration-500 sm:px-5",
          scrolled ? "bg-background/70 shadow-[var(--shadow-float)] backdrop-blur-xl" : "bg-transparent",
        )}
      >
        {/* LEFT — menu */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={onMenu}
            aria-label={t("nav.menu")}
            className="group flex h-11 items-center gap-3 rounded-full pl-2 pr-3 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="flex w-7 flex-col gap-[6px]">
              <span className="h-px w-7 bg-current transition-all duration-500 group-hover:w-5" />
              <span className="h-px w-5 bg-current transition-all duration-500 group-hover:w-7" />
            </span>
            <span className="label-caps hidden sm:inline">{t("nav.menu")}</span>
          </button>
        </div>

        {/* CENTRE — official logo */}
        <Link to="/" aria-label="Beauty Success — home" className="flex items-center justify-center">
          <motion.span whileHover={{ rotate: 12 }} transition={{ type: "spring", stiffness: 120, damping: 12 }}>
            <BrandLogo size={scrolled ? 40 : 48} className="transition-all duration-500" />
          </motion.span>
        </Link>

        {/* RIGHT — language + bag */}
        <div className="flex items-center justify-end gap-1 sm:gap-3">
          <LanguageToggle className="hidden sm:flex" />
          <button
            type="button"
            onClick={open}
            aria-label={`${t("nav.bag")} (${count})`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.2} />
            {count > 0 ? (
              <motion.span
                key={count}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-pink px-1 text-[10px] font-semibold text-ivory"
              >
                {count}
              </motion.span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
