import { createFileRoute } from "@tanstack/react-router";

import { FragranceDiscovery } from "@/components/sections/FragranceDiscovery";
import { Journey } from "@/components/sections/Journey";
import { PageIntro } from "@/components/sections/PageIntro";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/fragrances")({
  head: () => ({
    meta: [
      { title: "Fragrance Discovery — Beauty Success" },
      {
        name: "description",
        content: "Floral, woody, fresh, oriental, citrus, sweet or powdery — explore the scent families and find your fragrance.",
      },
      { property: "og:title", content: "Fragrance Discovery — Beauty Success" },
      { property: "og:description", content: "Seven scent families, seven butterflies. Which one is yours?" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FragrancesPage,
});

function FragrancesPage() {
  const { t } = useI18n();
  return (
    <>
      <PageIntro title={t("frag.title")} sub={t("frag.sub")} colors={["#F28A16", "#9870A8"]} />
      <FragranceDiscovery />
      <Journey />
    </>
  );
}
