import { createFileRoute } from "@tanstack/react-router";

import { CinematicIntro } from "@/components/intro/CinematicIntro";
import { FragranceDiscovery } from "@/components/sections/FragranceDiscovery";
import { Gifting } from "@/components/sections/Gifting";
import { Hero } from "@/components/sections/Hero";
import { Legacy } from "@/components/sections/Legacy";
import { MongoliaExperience } from "@/components/sections/MongoliaExperience";
import { PartnersTeaser } from "@/components/sections/PartnersTeaser";
import { Philosophy } from "@/components/sections/Philosophy";
import { SignatureCollection } from "@/components/sections/SignatureCollection";

// The home route ships no og:image, so hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beauty Success — Scent is a memory | French perfumery in Mongolia" },
      {
        name: "description",
        content:
          "Beauty Success Mongolia: a French house of fragrance and beauty in Ulaanbaatar. Discover signature perfumes, scent families and gifts.",
      },
      { property: "og:title", content: "Beauty Success — Scent is a memory" },
      {
        property: "og:description",
        content:
          "A French house of fragrance and beauty in Ulaanbaatar. Discover the art of fragrance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Products come right after the hero (the shop is what visitors came for); the story follows.
// Journey (lives on /fragrances) and FinalSignature (on /story) are left off: the intro already
// plays the butterfly formation, and both repeated the hero's "scent is memory" message.
function Index() {
  return (
    <>
      <CinematicIntro />
      <Hero />
      <SignatureCollection />
      <Philosophy />
      <FragranceDiscovery limit={6} />
      <Legacy />
      <Gifting />
      <MongoliaExperience />
      <PartnersTeaser />
    </>
  );
}
