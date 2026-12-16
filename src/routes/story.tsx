import { createFileRoute } from "@tanstack/react-router";

import { FinalSignature } from "@/components/sections/FinalSignature";
import { Legacy } from "@/components/sections/Legacy";
import { PageIntro } from "@/components/sections/PageIntro";
import { Philosophy } from "@/components/sections/Philosophy";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Our Story — Beauty Success Mongolia" },
      {
        name: "description",
        content: "From a French house of beauty founded in 1995 to the first Beauty Success boutique in Asia, in Ulaanbaatar.",
      },
      { property: "og:title", content: "Our Story — Beauty Success Mongolia" },
      { property: "og:description", content: "A French house of beauty, now at home in Mongolia." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StoryPage,
});

function StoryPage() {
  const { t } = useI18n();
  return (
    <>
      <PageIntro title={t("story.title")} sub={t("story.sub")} colors={["#9870A8", "#E64B91"]} />
      <Legacy />
      <Philosophy />
      <FinalSignature />
    </>
  );
}
