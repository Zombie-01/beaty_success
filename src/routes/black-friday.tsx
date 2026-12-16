import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import esteeOffer from "@/assets/promo/estee-lauder-1plus1.jpg";
import lancomeOffer from "@/assets/promo/lancome-lipstick-gift.jpg";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Reveal } from "@/components/motion/Reveal";
import { ProductCard } from "@/components/product/ProductCard";
import { SaleRibbon } from "@/components/product/SaleRibbon";
import { PRODUCTS, saleOff } from "@/content/products";
import { SITE } from "@/content/site";
import { useI18n } from "@/lib/i18n";

// Campaign page: reachable only by its URL (shared on social media). Nothing in the nav links here.
export const Route = createFileRoute("/black-friday")({
  head: () => ({
    meta: [
      { title: "Black Friday — Beauty Success" },
      { name: "description", content: "Up to −20% on Tom Ford and Lancôme, plus gifts with purchase." },
      { property: "og:title", content: "Black Friday — Beauty Success" },
      { property: "og:description", content: "Up to −20% on Tom Ford and Lancôme, plus gifts with purchase." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BlackFridayPage,
});

const BRANDS = ["Sisley", "Estée Lauder", "Lancôme", "Jacadi", "Mugler", "Clinique", "Tom Ford", "YSL", "Lalique", "Giorgio Armani", "Payot"];

function BlackFridayPage() {
  const { t } = useI18n();
  const onSale = PRODUCTS.filter((p) => saleOff(p) > 0);
  const maxOff = Math.max(...onSale.map(saleOff));
  const tel = SITE.phone ? `tel:${SITE.phone.replace(/\s/g, "")}` : null;
  const promos = [
    { img: lancomeOffer, title: t("bf.promo1.title"), body: t("bf.promo1.body") },
    { img: esteeOffer, title: t("bf.promo2.title"), body: t("bf.promo2.body") },
  ];

  return (
    <>
      {/* 1 — banner */}
      <section className="px-4 pb-16 pt-28 sm:px-10 sm:pt-32">
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[6px] bg-[#0b0b0d] px-6 py-20 text-center text-white sm:py-28">
          <SaleRibbon off={maxOff} tone="light" className="opacity-90" />
          <motion.div
            className="relative z-20 mx-auto flex w-fit justify-center"
            initial={{ scale: 0.6, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <BrandLogo size={120} />
          </motion.div>
          <p className="label-caps relative z-20 mt-8 text-white/60">{t("bf.kicker")}</p>
          <div className="relative z-20 mt-4">
            <motion.h1
              className="font-sans text-[clamp(3.4rem,13vw,10rem)] font-black uppercase leading-[0.85] tracking-tight"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.3 }}
            >
              Black
              <br />
              Friday
            </motion.h1>
            <motion.span
              aria-hidden
              className="absolute left-1/2 top-[55%] font-display text-[clamp(3rem,10vw,7.5rem)] italic text-[#E64B91] [text-shadow:0_2px_20px_rgba(0,0,0,.5)]"
              initial={{ opacity: 0, x: "-10%", rotate: -14, scale: 0.6 }}
              animate={{ opacity: 1, x: "-20%", rotate: -14, scale: 1 }}
              transition={{ type: "spring", stiffness: 120, damping: 12, delay: 1 }}
            >
              gift
            </motion.span>
          </div>
          <p className="relative z-20 mt-10 font-display text-2xl italic text-white/85 sm:text-3xl">{t("bf.off")}</p>
          <p className="label-caps relative z-20 mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-x-5 gap-y-2 text-[0.6rem] text-white/55">
            {BRANDS.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </p>
          <a
            href="#sale"
            className="label-caps relative z-20 mt-10 inline-flex rounded-full bg-white px-8 py-4 text-[#0b0b0d] transition-transform hover:-translate-y-0.5"
          >
            {t("bf.shop")}
          </a>
        </div>
      </section>

      {/* 2 — gifts with purchase */}
      <section className="px-6 pb-24 sm:px-10">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-light uppercase">{t("bf.promos")}</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {promos.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.1}>
                <article className="grid gap-6 sm:grid-cols-2 sm:items-center">
                  <img src={p.img} alt={p.title} width={1080} height={1080} loading="lazy" className="aspect-square w-full rounded-[2px] object-cover" />
                  <div>
                    <h3 className="font-display text-3xl leading-tight">{p.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-foreground/75">{p.body}</p>
                    {tel ? (
                      <a href={tel} className="label-caps mt-6 inline-flex rounded-full bg-secondary/80 px-6 py-3 hover:bg-secondary">
                        {t("bf.promoCta")} · {SITE.phone}
                      </a>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* sale products */}
      <section id="sale" className="scroll-mt-24 px-6 pb-20 sm:px-10">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-light uppercase">{t("bf.sale")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("bf.note")}</p>
          <div className="mt-12 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
            {onSale.map((p, i) => (
              <ProductCard key={p.slug} product={p} ribbon="always" className={i % 2 ? "lg:mt-16" : ""} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
