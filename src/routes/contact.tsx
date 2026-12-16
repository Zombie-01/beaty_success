import { createFileRoute } from "@tanstack/react-router";

import { InquiryForm } from "@/components/sections/InquiryForm";
import { MongoliaExperience } from "@/components/sections/MongoliaExperience";
import { PageIntro } from "@/components/sections/PageIntro";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Beauty Success Mongolia" },
      { name: "description", content: "Write to Beauty Success Mongolia or visit our boutique in Ulaanbaatar." },
      { property: "og:title", content: "Contact — Beauty Success Mongolia" },
      { property: "og:description", content: "Fragrance advice, gifts and orders — we are happy to help." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useI18n();
  return (
    <>
      <PageIntro title={t("ct.title")} sub={t("ct.sub")} colors={["#E64B91", "#9870A8"]} />
      <section className="px-6 py-10 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <InquiryForm />
        </div>
      </section>
      <MongoliaExperience />
    </>
  );
}
