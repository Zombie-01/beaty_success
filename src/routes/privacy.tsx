import { createFileRoute } from "@tanstack/react-router";

import { PageIntro } from "@/components/sections/PageIntro";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Beauty Success Mongolia" },
      { name: "description", content: "How Beauty Success Mongolia handles the information you share on this website." },
      { property: "og:title", content: "Privacy Policy — Beauty Success Mongolia" },
      { property: "og:description", content: "How we handle the information you share with us." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { t } = useI18n();
  return (
    <>
      <PageIntro title={t("nav.privacy")} colors={["#9870A8", "#F4B72B"]} />
      <article className="mx-auto max-w-2xl space-y-6 px-6 pb-10 text-base leading-relaxed text-foreground/80">
        <p className="font-display text-xl italic">Draft — to be reviewed and finalised by Beauty Success Mongolia.</p>
        <h2 className="pt-4 font-display text-3xl">What we collect</h2>
        <p>
          When you send a message or an order request, we receive the details you enter — such as your name, phone
          number, email, delivery address and message — so that we can reply and arrange your order.
        </p>
        <h2 className="pt-4 font-display text-3xl">How we use it</h2>
        <p>We use these details only to answer you and handle your request. We do not sell your information.</p>
        <h2 className="pt-4 font-display text-3xl">On your device</h2>
        <p>
          Your shopping bag, language choice and whether you have seen the opening animation are remembered in your
          own browser.
        </p>
        <h2 className="pt-4 font-display text-3xl">Contact</h2>
        <p>For any privacy question, please reach us through the contact page.</p>
      </article>
    </>
  );
}
