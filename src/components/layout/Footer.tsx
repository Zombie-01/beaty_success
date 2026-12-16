import { Link } from "@tanstack/react-router";

import { FlyingButterfly } from "@/components/butterfly/FlyingButterfly";
import { SITE } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import { BrandLogo } from "./BrandLogo";

/** Quiet footer on the same continuous canvas — no rule line, no colour band. */
export function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const linkCls = "text-sm text-foreground/75 transition-colors hover:text-foreground";

  return (
    <footer className="relative overflow-hidden px-6 pb-10 pt-28 sm:px-10">
      <FlyingButterfly
        path={[[-5, 70], [20, 40], [45, 55], [70, 25], [105, 35]]}
        duration={26}
        size={26}
        colors={["#9870A8", "#E64B91"]}
        opacity={0.7}
      />
      <div className="relative mx-auto grid max-w-[1400px] gap-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <BrandLogo size={72} />
          <p className="mt-6 font-display text-3xl tracking-[0.3em]">BEAUTY SUCCESS</p>
          <p className="mt-1 font-display text-lg italic text-muted-foreground">{t("footer.tagline")}</p>
        </div>

        <div>
          <p className="label-caps mb-5 text-muted-foreground">{t("footer.explore")}</p>
          <ul className="space-y-3">
            <li><Link to="/shop" className={linkCls}>{t("nav.shop")}</Link></li>
            <li><Link to="/story" className={linkCls}>{t("nav.story")}</Link></li>
            <li><Link to="/fragrances" className={linkCls}>{t("nav.discovery")}</Link></li>
            <li><Link to="/gifts" className={linkCls}>{t("nav.gifts")}</Link></li>
          </ul>
        </div>

        <div>
          <p className="label-caps mb-5 text-muted-foreground">{t("footer.care")}</p>
          <ul className="space-y-3">
            <li><Link to="/contact" className={linkCls}>{t("nav.contact")}</Link></li>
            <li><Link to="/partners" className={linkCls}>{t("nav.partners")}</Link></li>
            <li><Link to="/privacy" className={linkCls}>{t("nav.privacy")}</Link></li>
            <li><Link to="/terms" className={linkCls}>{t("nav.terms")}</Link></li>
          </ul>
        </div>

        <div>
          <p className="label-caps mb-5 text-muted-foreground">{t("footer.follow")}</p>
          <ul className="space-y-3">
            <li>
              {SITE.instagram ? (
                <a href={SITE.instagram} target="_blank" rel="noreferrer" className={linkCls}>Instagram</a>
              ) : (
                <span className="text-sm text-foreground/45">
                  Instagram <span className="italic">· {t("footer.soon")}</span>
                </span>
              )}
            </li>
            <li>
              {SITE.facebook ? (
                <a href={SITE.facebook} target="_blank" rel="noreferrer" className={linkCls}>Facebook</a>
              ) : null}
            </li>
            <li>
              {SITE.youtube ? (
                <a href={SITE.youtube} target="_blank" rel="noreferrer" className={linkCls}>YouTube</a>
              ) : null}
            </li>
          </ul>
        </div>
      </div>

      <div className="relative mx-auto mt-20 flex max-w-[1400px] flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <p>© {year} {t("footer.rights")}</p>
        <p>{t("footer.sampleNote")}</p>
      </div>
    </footer>
  );
}
