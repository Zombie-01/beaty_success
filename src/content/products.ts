import type { CatalogOverrides, CategoryId, FamilyId, Lang, Localized, Product } from "./types";

import { BEAUTY_DEFS } from "./products-beauty";
import { type Def, EDP, EDT, PARFUM, SET, STOCK_DEFS, v } from "./products-stock";
import fallbackImage from "@/assets/products/coffret-papillon.webp";

// Official packshots live in src/assets/products/real/<slug>.<ext>; any extension works.
const IMAGES = import.meta.glob<string>("@/assets/products/real/*.{png,jpg,jpeg,webp,avif}", {
  eager: true,
  import: "default",
});
function img(slug: string) {
  const hit = Object.entries(IMAGES).find(
    ([path]) =>
      path
        .split("/")
        .pop()!
        .replace(/\.\w+$/, "") === slug,
  );
  return hit ? hit[1] : fallbackImage;
}

// Note pyramids are condensed from the houses' published notes — verify before launch.
// The posters' Black Friday sale prices; everything else in stock is in products-stock.ts.
const DEFS: Def[] = [
  {
    slug: "tf-costa-azzurra-set",
    name: "Costa Azzurra Set",
    brand: "Tom Ford",
    concentration: SET,
    category: "gifts",
    families: ["fresh", "woody"],
    butterfly: ["#F4B72B", "#7FB3B5"],
    short: {
      en: "Costa Azzurra Eau de Parfum with a travel spray — the Mediterranean coast, boxed.",
      mn: "Costa Azzurra парфюм ус, аяллын жижиг савтай — Газрын дундад тэнгисийн эрэг хайрцагтаа.",
    },
    notes: {
      top: ["Lemon", "Fennel"],
      heart: ["Seaweed", "Myrtle"],
      base: ["Driftwood", "Oakmoss", "Vanilla"],
    },
    variants: [v("100 ml + 10 ml", 832000, 1040000)],
  },
  {
    slug: "tf-noir-extreme",
    name: "Noir Extreme",
    brand: "Tom Ford",
    concentration: EDP,
    category: "men",
    families: ["oriental", "sweet"],
    butterfly: ["#F28A16", "#8C3B2A"],
    short: {
      en: "Cardamom, kulfi and amber — a warm, edible oriental.",
      mn: "Кардамон, кулфи, хув — дулаан, амттай дорнын үнэр.",
    },
    notes: {
      top: ["Cardamom", "Nutmeg", "Mandarin"],
      heart: ["Kulfi", "Rose", "Orange blossom"],
      base: ["Sandalwood", "Vanilla", "Amber"],
    },
    variants: [v("100 ml", 718400, 898000), v("50 ml", 520000, 650000)],
  },
  {
    slug: "tf-noir",
    name: "Noir",
    brand: "Tom Ford",
    concentration: EDP,
    category: "men",
    families: ["oriental", "woody"],
    butterfly: ["#8C3B2A", "#9870A8"],
    short: {
      en: "Bergamot and black pepper over rose, iris and vanilla.",
      mn: "Бергамот, хар чинжүү, сарнай, цахилдаг, ванилль.",
    },
    notes: {
      top: ["Bergamot", "Verbena", "Pink pepper"],
      heart: ["Rose", "Iris", "Black pepper"],
      base: ["Vanilla", "Patchouli", "Amber"],
    },
    variants: [v("100 ml", 718400, 898000)],
  },
  {
    slug: "tf-oud-wood-set",
    name: "Oud Wood Set",
    brand: "Tom Ford",
    concentration: SET,
    category: "gifts",
    families: ["woody", "oriental"],
    butterfly: ["#8C3B2A", "#F28A16"],
    short: {
      en: "Oud Wood Eau de Parfum with a travel spray, in the signature black box.",
      mn: "Oud Wood парфюм ус, аяллын жижиг савтай, хар хайрцагт.",
    },
    notes: {
      top: ["Rosewood", "Cardamom", "Sichuan pepper"],
      heart: ["Oud", "Sandalwood", "Vetiver"],
      base: ["Tonka bean", "Vanilla", "Amber"],
    },
    variants: [v("50 ml + 10 ml", 1160000, 1450000)],
  },
  {
    slug: "tf-eau-dombre-leather",
    name: "Eau d'Ombré Leather",
    brand: "Tom Ford",
    concentration: EDT,
    category: "unisex",
    families: ["woody", "fresh"],
    butterfly: ["#7FB3B5", "#8C3B2A"],
    short: {
      en: "The airy side of Ombré Leather — cardamom, violet leaf and soft leather.",
      mn: "Ombré Leather-ийн хөнгөн хувилбар — кардамон, нил цэцгийн навч, зөөлөн арьс.",
    },
    notes: {
      top: ["Cardamom", "Pink pepper"],
      heart: ["Leather", "Violet leaf"],
      base: ["Cedarwood", "Moss"],
    },
    variants: [v("100 ml", 785000), v("50 ml", 455200, 569000)],
  },
  {
    slug: "tf-ombre-leather-edp",
    name: "Ombré Leather",
    brand: "Tom Ford",
    concentration: EDP,
    category: "unisex",
    families: ["woody"],
    butterfly: ["#8C3B2A", "#E8322B"],
    short: {
      en: "Black leather, jasmine and patchouli — desert wind at dusk.",
      mn: "Хар арьс, жасмин, пачули — үдшийн цөлийн салхи.",
    },
    notes: {
      top: ["Cardamom"],
      heart: ["Leather", "Jasmine sambac"],
      base: ["Patchouli", "Amber", "Moss"],
    },
    variants: [v("100 ml", 1055000), v("50 ml", 604000, 755000)],
  },
  {
    slug: "tf-ombre-leather-parfum",
    name: "Ombré Leather Parfum",
    brand: "Tom Ford",
    concentration: PARFUM,
    category: "luxury",
    families: ["woody", "oriental"],
    butterfly: ["#8C3B2A", "#F4B72B"],
    short: {
      en: "The deepest Ombré Leather — richer leather warmed with benzoin.",
      mn: "Хамгийн гүн Ombré Leather — бензойноор дулаацсан арьсны үнэр.",
    },
    notes: {
      top: ["Cardamom", "Pink pepper"],
      heart: ["Leather", "Jasmine"],
      base: ["Patchouli", "Benzoin", "Amber"],
    },
    variants: [v("100 ml", 1190000), v("50 ml", 680000, 850000)],
  },
  {
    slug: "tf-black-orchid-parfum",
    name: "Black Orchid Parfum",
    brand: "Tom Ford",
    concentration: PARFUM,
    category: "luxury",
    families: ["oriental", "sweet"],
    butterfly: ["#F4B72B", "#9870A8"],
    short: {
      en: "Black Orchid in its most opulent form — plum, orchid and incense.",
      mn: "Black Orchid-ийн хамгийн тансаг хэлбэр — чавга, цахирмаа, хүж.",
    },
    notes: {
      top: ["Bergamot", "Black truffle"],
      heart: ["Black orchid", "Plum", "Jasmine"],
      base: ["Patchouli", "Vanilla", "Incense"],
    },
    variants: [v("100 ml", 952000, 1190000), v("50 ml", 600000, 750000)],
  },
  {
    slug: "tf-black-orchid-edp",
    name: "Black Orchid",
    brand: "Tom Ford",
    concentration: EDP,
    category: "unisex",
    families: ["oriental", "floral"],
    butterfly: ["#9870A8", "#F4B72B"],
    short: {
      en: "The original — dark orchid, black truffle and patchouli.",
      mn: "Анхны хувилбар — бараан цахирмаа, хар мөөг, пачули.",
    },
    notes: {
      top: ["Black truffle", "Ylang-ylang", "Bergamot"],
      heart: ["Black orchid", "Lotus"],
      base: ["Patchouli", "Vanilla", "Sandalwood"],
    },
    variants: [v("30 ml", 352000, 440000)],
  },
  {
    slug: "tf-black-orchid-edt",
    name: "Black Orchid",
    brand: "Tom Ford",
    concentration: EDT,
    category: "unisex",
    families: ["floral", "oriental"],
    butterfly: ["#9870A8", "#7FB3B5"],
    short: {
      en: "A lighter, brighter Black Orchid for daytime.",
      mn: "Өдөрт зориулсан, илүү хөнгөн, гэгээлэг Black Orchid.",
    },
    notes: {
      top: ["Bergamot", "Mandarin"],
      heart: ["Black orchid", "Jasmine"],
      base: ["Patchouli", "Sandalwood"],
    },
    variants: [v("100 ml", 576000, 720000), v("50 ml", 416000, 520000)],
  },
  {
    slug: "tf-velvet-orchid",
    name: "Velvet Orchid",
    brand: "Tom Ford",
    concentration: EDP,
    category: "women",
    families: ["floral", "sweet"],
    butterfly: ["#9870A8", "#E64B91"],
    short: {
      en: "Honeyed orchid and rose softened with suede and vanilla.",
      mn: "Зөгийн балтай цахирмаа, сарнай — илгэ, ваниллиар зөөлөрсөн.",
    },
    notes: {
      top: ["Mandarin", "Honey", "Rum"],
      heart: ["Black orchid", "Rose", "Jasmine"],
      base: ["Vanilla", "Myrrh", "Suede"],
    },
    variants: [v("100 ml", 716000, 895000), v("50 ml", 650000)],
  },
  {
    slug: "tf-cafe-rose",
    name: "Café Rose",
    brand: "Tom Ford",
    concentration: EDP,
    category: "unisex",
    families: ["floral", "oriental"],
    butterfly: ["#E64B91", "#8C3B2A"],
    short: {
      en: "Turkish rose and dark coffee over smoky incense.",
      mn: "Туркийн сарнай, бараан кофе, утаат хүж.",
    },
    notes: {
      top: ["Saffron", "Pink pepper"],
      heart: ["Turkish rose", "Coffee"],
      base: ["Patchouli", "Incense", "Sandalwood"],
    },
    variants: [v("100 ml", 718400, 898000)],
  },
  {
    slug: "tf-soleil-blanc-set",
    name: "Soleil Blanc Set",
    brand: "Tom Ford",
    concentration: SET,
    category: "gifts",
    families: ["floral", "oriental"],
    butterfly: ["#F4B72B", "#F28A16"],
    short: {
      en: "Soleil Blanc Eau de Parfum with the shimmering body oil.",
      mn: "Soleil Blanc парфюм ус, гялалзсан биеийн тостой.",
    },
    notes: {
      top: ["Bergamot", "Cardamom", "Pistachio"],
      heart: ["Ylang-ylang", "Tuberose", "Jasmine"],
      base: ["Coconut", "Amber", "Benzoin"],
    },
    variants: [v("50 ml + 45 ml", 1024000, 1280000)],
  },
  {
    slug: "tf-grey-vetiver-parfum",
    name: "Grey Vetiver Parfum",
    brand: "Tom Ford",
    concentration: PARFUM,
    category: "men",
    families: ["woody", "fresh"],
    butterfly: ["#7FB3B5", "#9870A8"],
    short: {
      en: "Polished vetiver with grapefruit, sage and orris.",
      mn: "Грейпфрут, шалфей, цахилдагтай нарийн ветивер.",
    },
    notes: { top: ["Grapefruit", "Sage"], heart: ["Vetiver", "Orris"], base: ["Amber", "Oakmoss"] },
    variants: [v("100 ml", 952000, 1190000), v("50 ml", 680000, 850000)],
  },
  {
    slug: "tf-costa-azzurra-edp",
    name: "Costa Azzurra",
    brand: "Tom Ford",
    concentration: EDP,
    category: "unisex",
    families: ["fresh", "woody"],
    butterfly: ["#7FB3B5", "#F4B72B"],
    short: {
      en: "Driftwood, seaweed and citrus — a sunlit Italian coastline.",
      mn: "Далайн мод, замаг, цитрус — нарлаг Италийн эрэг.",
    },
    notes: {
      top: ["Lemon", "Fennel"],
      heart: ["Seaweed", "Myrtle", "Cypress"],
      base: ["Driftwood", "Oakmoss", "Vanilla"],
    },
    variants: [v("100 ml", 844000, 1055000), v("50 ml", 604000, 755000)],
  },
  {
    slug: "tf-costa-azzurra-parfum",
    name: "Costa Azzurra Parfum",
    brand: "Tom Ford",
    concentration: PARFUM,
    category: "luxury",
    families: ["fresh", "woody"],
    butterfly: ["#F4B72B", "#7FB3B5"],
    short: {
      en: "A deeper, ambery Costa Azzurra — the coast at golden hour.",
      mn: "Илүү гүн, хувлаг Costa Azzurra — орой бүрийн эрэг.",
    },
    notes: {
      top: ["Pink pepper", "Lemon"],
      heart: ["Seaweed", "Lavender"],
      base: ["Driftwood", "Amber", "Vetiver"],
    },
    variants: [v("100 ml", 952000, 1190000), v("50 ml", 572000, 715000)],
  },
  {
    slug: "tf-bois-pacifique",
    name: "Bois Pacifique",
    brand: "Tom Ford",
    concentration: EDP,
    category: "unisex",
    families: ["woody", "sweet"],
    butterfly: ["#F28A16", "#8C3B2A"],
    short: {
      en: "Creamy sandalwood and cedar with a warm tonka glow.",
      mn: "Зөөлөн зандан, хуш мод, дулаан тонка.",
    },
    notes: {
      top: ["Pink pepper", "Cardamom"],
      heart: ["Sandalwood", "Cedar"],
      base: ["Tonka bean", "Ambrette"],
    },
    variants: [v("100 ml", 840000, 1050000), v("50 ml", 600000, 750000)],
  },
  {
    slug: "tf-oud-minerale",
    name: "Oud Minérale",
    brand: "Tom Ford",
    concentration: EDP,
    category: "unisex",
    families: ["woody", "fresh"],
    butterfly: ["#7FB3B5", "#8C3B2A"],
    short: {
      en: "Oud washed by the sea — sea salt, seaweed and ambergris.",
      mn: "Далайд угаасан агар — далайн давс, замаг, амбра.",
    },
    notes: {
      top: ["Sea salt", "Pink pepper"],
      heart: ["Seaweed", "Oud"],
      base: ["Ambergris", "Guaiac wood"],
    },
    variants: [v("100 ml", 718400, 898000), v("50 ml", 520000, 650000)],
  },
  {
    slug: "lc-la-vie-est-belle",
    name: "La Vie est Belle",
    brand: "Lancôme",
    concentration: EDP,
    category: "women",
    families: ["sweet", "floral"],
    butterfly: ["#E64B91", "#9870A8"],
    short: {
      en: "Iris and praline — Lancôme's signature of happiness.",
      mn: "Цахилдаг, пралине — Lancôme-ийн аз жаргалын үнэр.",
    },
    notes: {
      top: ["Blackcurrant", "Pear"],
      heart: ["Iris", "Jasmine", "Orange blossom"],
      base: ["Praline", "Vanilla", "Patchouli"],
    },
    variants: [v("30 ml", 296000, 370000)],
  },
  {
    slug: "lc-la-vie-est-belle-en-rose",
    name: "La Vie est Belle en Rose",
    brand: "Lancôme",
    concentration: EDT,
    category: "women",
    families: ["floral", "fresh"],
    butterfly: ["#E64B91", "#7FB3B5"],
    short: {
      en: "A fresh, rosy take on La Vie est Belle.",
      mn: "La Vie est Belle-ийн сэрүүн, сарнайлаг хувилбар.",
    },
    notes: {
      top: ["Pink pepper", "Pear"],
      heart: ["Rose", "Iris"],
      base: ["Vanilla", "White musk"],
    },
    variants: [v("50 ml", 336000, 420000)],
  },
  {
    slug: "lc-miracle",
    name: "Miracle",
    brand: "Lancôme",
    concentration: EDP,
    category: "women",
    families: ["floral", "oriental"],
    butterfly: ["#E64B91", "#F28A16"],
    short: {
      en: "Lychee, magnolia and ginger — a spicy floral classic.",
      mn: "Личи, магнолия, цагаан гаа — амтлаг цэцгийн сонгодог үнэр.",
    },
    notes: {
      top: ["Lychee", "Freesia"],
      heart: ["Magnolia", "Ginger", "Pepper"],
      base: ["Jasmine", "Musk", "Amber"],
    },
    variants: [v("100 ml", 584000, 730000), v("50 ml", 320000, 400000)],
  },
  {
    slug: "lc-idole-power-intense",
    name: "Idôle Power Intense",
    brand: "Lancôme",
    concentration: { en: "Eau de Parfum Intense", mn: "Хүчтэй парфюм ус" },
    category: "women",
    families: ["floral", "sweet"],
    butterfly: ["#E8322B", "#E64B91"],
    short: {
      en: "A bold, glowing rose with warm vanilla.",
      mn: "Хүчтэй, гэрэлтсэн сарнай, дулаан ванилль.",
    },
    notes: {
      top: ["Pink pepper", "Bergamot"],
      heart: ["Rose", "Jasmine"],
      base: ["Vanilla", "Musk"],
    },
    variants: [v("100 ml", 559200, 699000), v("50 ml", 480000), v("25 ml", 288000, 360000)],
  },
  {
    slug: "lc-idole-nectar",
    name: "Idôle Nectar",
    brand: "Lancôme",
    concentration: { en: "Eau de Parfum Gourmande", mn: "Чихэрлэг парфюм ус" },
    category: "women",
    families: ["sweet", "floral"],
    butterfly: ["#F28A16", "#E64B91"],
    short: {
      en: "The gourmand Idôle — rose dipped in golden nectar.",
      mn: "Чихэрлэг Idôle — алтан нектарт дүрсэн сарнай.",
    },
    notes: {
      top: ["Pear", "Bergamot"],
      heart: ["Rose", "Jasmine"],
      base: ["Vanilla", "Caramel", "Musk"],
    },
    variants: [v("100 ml", 552000, 690000), v("50 ml", 360000, 450000)],
  },
  {
    slug: "lc-idole-edt",
    name: "Idôle",
    brand: "Lancôme",
    concentration: EDT,
    category: "women",
    families: ["floral", "fresh"],
    butterfly: ["#E64B91", "#F4B72B"],
    short: {
      en: "A clean, luminous rose — light enough for every day.",
      mn: "Цэвэр, гэрэлтсэн сарнай — өдөр бүр хэрэглэхэд хөнгөн.",
    },
    notes: { top: ["Bergamot", "Pear"], heart: ["Rose", "Jasmine"], base: ["White musk"] },
    variants: [v("100 ml", 504000, 630000), v("50 ml", 336000, 420000), v("25 ml", 228000, 285000)],
  },
  {
    slug: "lc-la-vie-est-belle-soleil-cristal",
    name: "La Vie est Belle Soleil Cristal",
    brand: "Lancôme",
    concentration: EDP,
    category: "women",
    families: ["floral", "sweet"],
    butterfly: ["#F4B72B", "#E64B91"],
    short: {
      en: "Sun-warmed florals and amber in an iridescent bottle.",
      mn: "Солонгорсон саванд нарлаг цэцэг, хув.",
    },
    notes: {
      top: ["Mandarin", "Bergamot"],
      heart: ["Orange blossom", "Jasmine"],
      base: ["Vanilla", "Amber"],
    },
    variants: [v("100 ml", 528000, 660000), v("50 ml", 400000)],
  },
  {
    slug: "lc-la-vie-est-belle-iris-absolu",
    name: "La Vie est Belle Iris Absolu",
    brand: "Lancôme",
    concentration: EDP,
    category: "women",
    families: ["powdery", "floral"],
    butterfly: ["#E8322B", "#9870A8"],
    short: {
      en: "An intensified iris over praline and vanilla.",
      mn: "Пралине, ваниллийн дээр гүнзгийрсэн цахилдаг.",
    },
    notes: {
      top: ["Pear", "Mandarin"],
      heart: ["Iris", "Orange blossom"],
      base: ["Praline", "Vanilla", "Patchouli"],
    },
    variants: [v("50 ml", 528000, 660000)],
  },
  ...STOCK_DEFS,
  ...BEAUTY_DEFS,
];

/** The catalogue as written in code, before /admin edits. */
export const BASE_PRODUCTS: Product[] = DEFS.map((d, i) => ({
  ...d,
  image: img(d.slug),
  // Each product gets its own butterfly pose, spread deterministically across the catalogue.
  butterflyPose: { rotate: ((i * 23) % 60) - 30, flap: 0.22 + ((i * 7) % 30) / 100 },
  description: d.short,
  sample: false,
}));

/**
 * The live catalogue: BASE_PRODUCTS with the /admin edits applied. Mutated in place by
 * applyOverrides so every importer sees the same array (root beforeLoad on the server,
 * the inline window.__BS_CATALOG__ on the client before hydration).
 */
export const PRODUCTS: Product[] = [];

export function applyOverrides(o: CatalogOverrides) {
  const next = BASE_PRODUCTS.filter((p) => !o[p.slug]?.hidden).map((p) => {
    const e = o[p.slug];
    if (!e) return p;
    const short =
      e.short?.en || e.short?.mn
        ? { en: e.short.en || p.short.en, mn: e.short.mn || p.short.mn }
        : p.short;
    return {
      ...p,
      soldOut: !!e.soldOut,
      short,
      description: short,
      variants: p.variants.map((v) => {
        const ev = e.variants?.[v.id];
        if (!ev) return v;
        const { compareAtMnt: _drop, ...rest } = v;
        return ev.compareAtMnt && ev.compareAtMnt > ev.priceMnt
          ? { ...rest, priceMnt: ev.priceMnt, compareAtMnt: ev.compareAtMnt }
          : { ...rest, priceMnt: ev.priceMnt };
      }),
    };
  });
  PRODUCTS.splice(0, PRODUCTS.length, ...next);
}

declare global {
  interface Window {
    __BS_CATALOG__?: CatalogOverrides;
  }
}
applyOverrides((typeof window !== "undefined" && window.__BS_CATALOG__) || {});

// Notes are stored in English (as the houses publish them); this is the Mongolian display name.
const NOTE_MN: Record<string, string> = {
  Amber: "Хув",
  Ambergris: "Амбра",
  Ambrette: "Амбретт",
  Benzoin: "Бензойн",
  Bergamot: "Бергамот",
  "Black orchid": "Хар цахирмаа",
  "Black pepper": "Хар чинжүү",
  "Black truffle": "Хар трюфель",
  Blackcurrant: "Хар үхрийн нүд",
  Caramel: "Карамель",
  Cardamom: "Кардамон",
  Cedar: "Хуш мод",
  Cedarwood: "Хуш мод",
  Coconut: "Кокос",
  Coffee: "Кофе",
  Cypress: "Кипарис",
  Driftwood: "Далайн мод",
  Fennel: "Гоньд",
  Freesia: "Фрезия",
  Ginger: "Цагаан гаа",
  Grapefruit: "Грейпфрут",
  "Guaiac wood": "Гваяк мод",
  Honey: "Зөгийн бал",
  Incense: "Хүж",
  Iris: "Цахилдаг",
  "Jasmine sambac": "Самбак жасмин",
  Jasmine: "Жасмин",
  Kulfi: "Кулфи",
  Lavender: "Лаванда",
  Leather: "Арьс",
  Lemon: "Нимбэг",
  Lotus: "Бадамлянхуа",
  Lychee: "Личи",
  Magnolia: "Магнолия",
  Mandarin: "Мандарин",
  Moss: "Хөвд",
  Musk: "Хүдэр",
  Myrrh: "Мирра",
  Myrtle: "Мирт",
  Nutmeg: "Задь",
  Oakmoss: "Царсны хөвд",
  "Orange blossom": "Жүржийн цэцэг",
  Orris: "Цахилдагийн үндэс",
  Oud: "Агар мод",
  Patchouli: "Пачули",
  Pear: "Лийр",
  Pepper: "Чинжүү",
  "Pink pepper": "Ягаан чинжүү",
  Pistachio: "Пистакио",
  Plum: "Чавга",
  Praline: "Пралине",
  Rose: "Сарнай",
  Rosewood: "Сарнай мод",
  Rum: "Ром",
  Saffron: "Гүргэм",
  Sage: "Шалфей",
  Sandalwood: "Зандан мод",
  "Sea salt": "Далайн давс",
  Seaweed: "Далайн замаг",
  "Sichuan pepper": "Сычуань чинжүү",
  Suede: "Илгэ",
  "Tonka bean": "Тонка шош",
  Tuberose: "Туберроз",
  "Turkish rose": "Туркийн сарнай",
  Vanilla: "Ванилль",
  Verbena: "Вербена",
  Vetiver: "Ветивер",
  "Violet leaf": "Нил цэцгийн навч",
  "White musk": "Цагаан хүдэр",
  "Ylang-ylang": "Иланг-иланг",
  Neroli: "Нероли",
  "Bitter orange": "Гашуун жүрж",
  "Clary sage": "Мускат шалфей",
  Mint: "Гаа",
  Ambroxan: "Амброксан",
  Toffee: "Тоффи",
  "Amber wood": "Хувлаг мод",
  Orchid: "Цахирмаа",
  Aldehydes: "Альдегид",
  Lily: "Сараана",
  "Green mandarin": "Ногоон мандарин",
  Cherry: "Интоор",
  Geranium: "Герань",
  Juniper: "Арц",
  "Fir balsam": "Гацуурын бальзам",
  "Woody notes": "Модлог нот",
  Rosemary: "Розмарин",
  "Marine notes": "Далайн нот",
  Peony: "Цээнэ",
  "Brown sugar": "Бор элсэн чихэр",
  Labdanum: "Лабданум",
  Citrus: "Цитрус",
  Raspberry: "Бөөрөлзгөнө",
  Gardenia: "Гардени",
  "Black tea": "Хар цай",
  "Green tea": "Ногоон цай",
  Osmanthus: "Османтус",
  Basil: "Базилик",
  Mastic: "Мастик",
  Seringa: "Серинга",
  Galbanum: "Гальбанум",
  "Tiger liana": "Барс лиана",
  Cinnamon: "Шанц",
  Rhubarb: "Гишүүнэ",
  Orange: "Жүрж",
  "Green apple": "Ногоон алим",
  Mimosa: "Мимоза",
  "Maple wood": "Агч мод",
  Clove: "Лиш",
  Cucumber: "Өргөст хэмх",
  "Water hyacinth": "Усны гиацинт",
  Primrose: "Примула",
  Coriander: "Кориандр",
  Petitgrain: "Петигрейн",
  Tobacco: "Тамхины навч",
  "Lily of the valley": "Хонхон цэцэг",
  Heliotrope: "Гелиотроп",
  Chestnut: "Туулайн бөөр",
  "Peru balsam": "Перугийн бальзам",
  Cashmeran: "Кашмеран",
  "Soap bubbles": "Савангийн хөөс",
  "Carrot seed": "Луувангийн үр",
  Cypriol: "Циприол",
  "Pine needle": "Нарсны шилмүүс",
  Davana: "Давана",
  "Tomato leaf": "Улаан лоолийн навч",
  "Bitter almond": "Гашуун бүйлс",
  Angelica: "Ангелика",
  Madeleine: "Мадлен бялуу",
  "Red apple": "Улаан алим",
  Moonflower: "Сарны цэцэг",
  Frangipani: "Франжипани",
  Pimento: "Пимент",
  "Almond blossom": "Бүйлсний цэцэг",
};

export function noteName(note: string, lang: Lang) {
  return lang === "mn" ? (NOTE_MN[note] ?? note) : note;
}

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function lowestPrice(p: Product) {
  return Math.min(...p.variants.map((v) => v.priceMnt));
}

/** Discount percent of the cheapest variant, or 0 when nothing is on sale */
export function saleOff(p: Product) {
  const best = Math.max(
    0,
    ...p.variants.map((v) =>
      v.compareAtMnt ? Math.round((1 - v.priceMnt / v.compareAtMnt) * 100) : 0,
    ),
  );
  return best;
}

export const CATEGORIES: { id: CategoryId; label: Localized }[] = [
  { id: "women", label: { en: "Women's Fragrances", mn: "Эмэгтэй үнэртэн" } },
  { id: "men", label: { en: "Men's Fragrances", mn: "Эрэгтэй үнэртэн" } },
  { id: "unisex", label: { en: "Unisex Fragrances", mn: "Юнисекс үнэртэн" } },
  { id: "luxury", label: { en: "Luxury Collections", mn: "Тансаг цуглуулга" } },
  { id: "makeup", label: { en: "Makeup", mn: "Нүүр будаг" } },
  { id: "skincare", label: { en: "Skincare", mn: "Арьс арчилгаа" } },
  { id: "bath", label: { en: "Body & Hair", mn: "Бие, үс арчилгаа" } },
  { id: "gifts", label: { en: "Gift Sets", mn: "Бэлгийн багц" } },
];

export type Family = {
  id: FamilyId;
  label: Localized;
  mood: Localized;
  colors: [string, string];
};

export const FAMILIES: Family[] = [
  {
    id: "floral",
    label: { en: "Floral", mn: "Цэцгийн" },
    mood: { en: "Petals, gardens, tenderness.", mn: "Дэлбээ, цэцэрлэг, эелдэг зөөлөн." },
    colors: ["#E64B91", "#F4B72B"],
  },
  {
    id: "woody",
    label: { en: "Woody", mn: "Модлог" },
    mood: { en: "Cedar, smoke, quiet strength.", mn: "Хуш мод, утаа, нам гүм хүч." },
    colors: ["#8C3B2A", "#E8322B"],
  },
  {
    id: "fresh",
    label: { en: "Fresh", mn: "Сэрүүн" },
    mood: { en: "Sea air, herbs, clarity.", mn: "Далайн салхи, ургамал, тунгалаг." },
    colors: ["#7FB3B5", "#9870A8"],
  },
  {
    id: "oriental",
    label: { en: "Oriental", mn: "Дорнын" },
    mood: { en: "Amber, spice, warmth.", mn: "Хув, амтлагч, дулаан." },
    colors: ["#E8322B", "#F28A16"],
  },
  {
    id: "citrus",
    label: { en: "Citrus", mn: "Цитрус" },
    mood: { en: "Lemon, bergamot, sunlight.", mn: "Нимбэг, бергамот, нарны гэрэл." },
    colors: ["#F4B72B", "#F28A16"],
  },
  {
    id: "sweet",
    label: { en: "Sweet", mn: "Чихэрлэг" },
    mood: { en: "Honey, vanilla, gourmand comfort.", mn: "Зөгийн бал, ванилль, тав тух." },
    colors: ["#F28A16", "#E64B91"],
  },
  {
    id: "powdery",
    label: { en: "Powdery", mn: "Нунтаг" },
    mood: { en: "Iris, violet, soft nostalgia.", mn: "Цахилдаг, нил цэцэг, зөөлөн дурсамж." },
    colors: ["#9870A8", "#E64B91"],
  },
];

export function getFamily(id: FamilyId) {
  return FAMILIES.find((f) => f.id === id)!;
}
