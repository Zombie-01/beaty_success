import { createFileRoute } from "@tanstack/react-router";

import { PageIntro } from "@/components/sections/PageIntro";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Beauty Success Mongolia" },
      { name: "description", content: "Terms for using the Beauty Success Mongolia website and sending order requests." },
      { property: "og:title", content: "Terms & Conditions — Beauty Success Mongolia" },
      { property: "og:description", content: "Terms for using this website and sending order requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { t } = useI18n();
  return (
    <>
      <PageIntro title={t("nav.terms")} colors={["#F28A16", "#E64B91"]} />
      <article className="mx-auto max-w-2xl space-y-6 px-6 pb-10 text-base leading-relaxed text-foreground/80">
        <p className="font-display text-xl italic">Draft — to be reviewed and finalised by Beauty Success Mongolia.</p>
        <h2 className="pt-4 font-display text-3xl">Products and prices</h2>
        <p>
          Products and prices currently shown on this website are sample data for preview purposes and do not
          represent real stock or final prices.
        </p>
        <h2 className="pt-4 font-display text-3xl">Order requests</h2>
        <p>
          Sending an order request does not complete a purchase. Our boutique team contacts you to confirm
          availability, price and payment before any order is final.
        </p>
        <h2 className="pt-4 font-display text-3xl">Payment</h2>
        <p>Online payment (such as QPay) will be offered once it is available.</p>
      </article>
    </>
  );
}
