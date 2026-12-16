/**
 * Business details. Only facts published by Beauty Success Mongolia or the press are listed here.
 * Every field marked `confirm` was taken from a public listing and must be confirmed by the owner.
 * Leave a field null to hide it — never invent addresses or contact details.
 */
export const SITE = {
  name: "Beauty Success",
  /** canonical origin (cPanel); the old Vercel URL 308-redirects here */
  url: "https://beautysuccessparis.com",
  city: { en: "Ulaanbaatar, Mongolia", mn: "Улаанбаатар, Монгол Улс" },
  /** from the boutique's own poster (Nov 2026); the old public listing said +976 8811 1533 */
  phone: "+976 7776 8899" as string | null,
  /** from the boutique's own poster (Nov 2026) */
  address: {
    en: "Opposite Khurd residential complex, BYD showroom, 1st floor",
    mn: "Хурд хорооллын эсрэг тал, BYD showroom, 1 давхарт",
  } as { en: string; mn: string } | null,
  /** confirm: public business listing (daily) */
  hours: { en: "Daily · 10:00 – 20:00", mn: "Өдөр бүр · 10:00 – 20:00" } as {
    en: string;
    mn: string;
  } | null,
  /** Beauty Success Mongolia public Facebook page */
  facebook: "https://www.facebook.com/BeautySuccessMongolia" as string | null,
  instagram: "https://www.instagram.com/beautysuccessmongolia/" as string | null,
  youtube: "https://www.youtube.com/@BeautySuccessMongolia" as string | null,
  /** not provided yet */
  email: null as string | null,
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=BYD+showroom+Khurd+Ulaanbaatar",
};

/**
 * Brand story facts with their public sources (press coverage).
 * Sources: Buro 24/7 Mongolia (Feb 2023), Toute-la-franchise (Oct 2020),
 * Beauty Success Mongolia Facebook page.
 */
export const STORY_SOURCES = [
  "https://www.buro247.mn/beauty/our-choice/beauty-success-1.html",
  "https://www.toute-la-franchise.com/news-beauty-success-mongolie",
];
