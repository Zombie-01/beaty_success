import type { Localized } from "./types";

/** Client intake brief shown on /brief. Answers + uploads go to Vercel Blob (see src/routes/api/brief*.ts). */
export type BriefField = {
  id: string;
  label: Localized;
  hint?: Localized;
  type: "text" | "textarea" | "date" | "select";
  options?: Localized[];
};
export type BriefSection = {
  title: Localized;
  sub?: Localized;
  fields: BriefField[];
  uploads?: BriefUpload[];
};
export type BriefUpload = { id: string; label: Localized; hint: Localized };

const l = (en: string, mn: string): Localized => ({ en, mn });
const yesNo = [l("Yes", "Тийм"), l("No", "Үгүй")];

export const BRIEF: BriefSection[] = [
  {
    title: l("Business details", "Бизнесийн мэдээлэл"),
    sub: l(
      "Shown in the footer, contact page and terms.",
      "Сайтын хөл, холбоо барих хуудас, Нөхцөлд гарна.",
    ),
    fields: [
      {
        id: "legal_name",
        type: "text",
        label: l("Registered company name", "Компанийн албан ёсны нэр"),
        hint: l("As on the certificate", "Гэрчилгээнд бичигдсэнээр"),
      },
      {
        id: "reg_no",
        type: "text",
        label: l("Company registration number", "Регистрийн дугаар"),
        hint: l(
          "Needed for the terms and the QPay contract",
          "Нөхцөл болон QPay гэрээнд шаардлагатай",
        ),
      },
      {
        id: "phone",
        type: "text",
        label: l("Main phone", "Үндсэн утас"),
        hint: l(
          "Site shows +976 7776 8899. Write “ok” if correct",
          "Одоо сайтад +976 7776 8899 байна. Зөв бол «зөв» гэж бичнэ үү",
        ),
      },
      {
        id: "phone_old",
        type: "select",
        label: l(
          "Is the old number +976 8811 1533 still in use?",
          "Хуучин +976 8811 1533 дугаар ажилласаар байгаа юу?",
        ),
        options: [l("Yes, keep it", "Тийм, үлдээнэ"), l("No, remove it", "Үгүй, хасна")],
      },
      {
        id: "address",
        type: "textarea",
        label: l("Address", "Хаяг"),
        hint: l(
          "Site shows: Opposite Khurd residential complex, BYD showroom, 1st floor",
          "Одоо сайтад: Хурд хорооллын эсрэг тал, BYD showroom, 1 давхарт",
        ),
      },
      {
        id: "maps",
        type: "text",
        label: l("Google Maps pin link", "Google Maps-ын pin линк"),
        hint: l(
          "Find the store on Google Maps → Share → copy link",
          "Google Maps дээр дэлгүүрээ олоод Share → линк хуулах",
        ),
      },
      {
        id: "email",
        type: "text",
        label: l("Email address", "Имэйл хаяг"),
        hint: l("The site has no email yet", "Одоогоор сайтад имэйл байхгүй"),
      },
      {
        id: "hours",
        type: "text",
        label: l("Opening hours", "Ажлын цаг"),
        hint: l("Site shows: Daily · 10:00 – 20:00", "Одоо сайтад: Өдөр бүр 10:00–20:00"),
      },
      {
        id: "holiday",
        type: "textarea",
        label: l("Holiday opening hours", "Баярын өдрүүдийн цагийн хуваарь"),
        hint: l("Tsagaan Sar, Naadam, New Year…", "Цагаан сар, Наадам, шинэ жил гэх мэт"),
      },
      {
        id: "social",
        type: "textarea",
        label: l("Social media links", "Сошиал линкүүд"),
        hint: l(
          "Now: Facebook, Instagram, YouTube (@BeautySuccessMongolia). Add TikTok etc. if any",
          "Одоо: Facebook, Instagram, YouTube (@BeautySuccessMongolia). TikTok гэх мэт байвал нэмнэ үү",
        ),
      },
    ],
  },
  {
    title: l("Brand & story", "Брэнд ба түүх"),
    sub: l(
      "Used on the Our Story page and for the visual style.",
      "«Бидний түүх» хуудас болон брэндийн хэв маягт ашиглана.",
    ),
    fields: [
      {
        id: "since",
        type: "text",
        label: l(
          "Since what year have you operated in Mongolia?",
          "Монголд хэдэн оноос үйл ажиллагаа явуулж эхэлсэн бэ?",
        ),
      },
      {
        id: "france",
        type: "textarea",
        label: l(
          "Relationship with Beauty Success France",
          "Beauty Success France-тай ямар холбоотой вэ?",
        ),
        hint: l(
          "Franchise, official partner… and how we may describe it",
          "Франчайз, албан ёсны төлөөлөгч гэх мэт. Сайтад яаж бичихийг зөвшөөрөх вэ",
        ),
      },
      {
        id: "story",
        type: "textarea",
        label: l("Your story and what sets you apart", "Танай түүх, онцлог"),
        hint: l(
          "Founder, mission, why customers should buy from you",
          "Үүсгэн байгуулагч, эрхэм зорилго, яагаад танаас худалдан авах ёстой вэ",
        ),
      },
      { id: "slogan", type: "text", label: l("Slogan", "Слоган, уриа") },
      {
        id: "colors",
        type: "text",
        label: l("Brand colours / font guidelines", "Брэндийн өнгө, фонтын заавар"),
        hint: l("Upload a brand book below if you have one", "Брэндбук байвал доор хавсаргана уу"),
      },
      {
        id: "rights",
        type: "select",
        label: l(
          "Do you have official rights to use Tom Ford / Lancôme names and images?",
          "Tom Ford, Lancôme-ийн нэр, зургийг ашиглах албан ёсны эрх байгаа юу?",
        ),
        options: [
          l("Yes, distributor approval", "Тийм, дистрибьюторын зөвшөөрөлтэй"),
          l("No", "Үгүй"),
          l("Not sure, will check", "Мэдэхгүй, лавлана"),
        ],
      },
    ],
  },
  {
    title: l("Products & prices", "Бүтээгдэхүүн ба үнэ"),
    sub: l(
      "The site currently lists 29 products at Black Friday prices.",
      "Сайтад одоо 29 бүтээгдэхүүн Black Friday үнээр байна.",
    ),
    fields: [
      {
        id: "products",
        type: "textarea",
        label: l("Products to add, remove or correct", "Нэмэх, хасах, засах бүтээгдэхүүн"),
        hint: l(
          "Name, ml, regular price, sale price. Or upload an Excel/PDF price list below",
          "Нэр, мл, үндсэн үнэ, хямдралтай үнэ. Эсвэл Excel/PDF үнийн жагсаалтаа доор хуулна уу",
        ),
      },
      {
        id: "sale_end",
        type: "date",
        label: l("When does the Black Friday sale end?", "Black Friday хямдрал хэзээ дуусах вэ?"),
      },
      {
        id: "after_sale",
        type: "select",
        label: l("After the sale", "Хямдрал дууссаны дараа"),
        options: [
          l("Back to regular prices", "Үндсэн үнэ рүү буцна"),
          l("A new promotion", "Шинэ хямдрал зарлана"),
          l("Let’s discuss", "Тохиролцъё"),
        ],
      },
      {
        id: "stock",
        type: "select",
        label: l("Show stock quantities on the site?", "Үлдэгдлийн тоог сайтад харуулах уу?"),
        options: [
          l("Yes", "Тийм"),
          l("Only mark “sold out”", "Зөвхөн «Дууссан» гэж тэмдэглэнэ"),
          l("No", "Үгүй"),
        ],
      },
      {
        id: "categories",
        type: "textarea",
        label: l("Categories or brands to add later", "Цаашид нэмэх ангилал, брэнд"),
        hint: l("Skincare, make-up, gift sets…", "Арьс арчилгаа, будаг, бэлгийн багц гэх мэт"),
      },
    ],
  },
  {
    title: l("Orders & delivery", "Захиалга ба хүргэлт"),
    fields: [
      {
        id: "zones",
        type: "textarea",
        label: l("Delivery areas", "Хүргэлт хийх бүс"),
        hint: l(
          "Which districts of UB, countryside?",
          "УБ-ын аль дүүрэг, хөдөө орон нутаг руу хүргэх үү",
        ),
      },
      {
        id: "fee",
        type: "text",
        label: l("Delivery fee", "Хүргэлтийн үнэ"),
        hint: l(
          "e.g. 5,000₮ in UB, free over 150,000₮",
          "Жишээ: УБ дотор 5,000₮, 150,000₮-с дээш үнэгүй",
        ),
      },
      {
        id: "eta",
        type: "text",
        label: l("Delivery time", "Хүргэлтийн хугацаа"),
        hint: l("e.g. within 24 hours", "Жишээ: 24 цагийн дотор"),
      },
      {
        id: "pickup",
        type: "select",
        label: l("Can customers pick up in store?", "Дэлгүүрээс очиж авах боломжтой юу?"),
        options: yesNo,
      },
      {
        id: "returns",
        type: "textarea",
        label: l("Return and exchange policy", "Буцаалт, солилтын нөхцөл"),
        hint: l(
          "Within how many days, under what conditions",
          "Хэдэн хоногийн дотор, ямар нөхцөлд",
        ),
      },
      {
        id: "notify",
        type: "text",
        label: l(
          "Who receives new orders, and how?",
          "Шинэ захиалгыг хэн, ямар сувгаар хүлээж авах вэ?",
        ),
        hint: l("Name, phone or email", "Нэр, утас эсвэл имэйл"),
      },
    ],
  },
  {
    title: l("Payment", "Төлбөр"),
    sub: l(
      "Never write passwords or QPay secret keys here.",
      "Нууц үг, QPay-н нууц түлхүүрийг энд хэзээ ч бүү бичээрэй.",
    ),
    fields: [
      {
        id: "qpay",
        type: "select",
        label: l("Do you have a QPay merchant account?", "QPay merchant эрх байгаа юу?"),
        options: [
          l("Yes", "Тийм, байгаа"),
          l("No, will open one", "Үгүй, нээлгэнэ"),
          l("Not needed", "Хэрэггүй"),
        ],
      },
      {
        id: "bank",
        type: "text",
        label: l("Bank transfer details", "Шилжүүлгээр төлөх данс"),
        hint: l("Bank, account number, account holder", "Банк, дансны дугаар, эзэмшигчийн нэр"),
      },
      {
        id: "other_pay",
        type: "text",
        label: l("Other payment methods", "Өөр төлбөрийн хэлбэр"),
        hint: l(
          "SocialPay, StorePay, LendPay, cash…",
          "SocialPay, StorePay, LendPay, бэлэн гэх мэт",
        ),
      },
      {
        id: "ebarimt",
        type: "select",
        label: l("Issue e-barimt receipts?", "И-баримт гаргах уу?"),
        options: yesNo,
      },
    ],
  },
  {
    title: l("Domain & legal", "Домэйн ба хуулийн мэдээлэл"),
    fields: [
      {
        id: "domain",
        type: "text",
        label: l("Domain name", "Домэйн нэр"),
        hint: l(
          "e.g. beautysuccess.mn — or the one you want",
          "Жишээ: beautysuccess.mn. Байхгүй бол хүссэн нэрээ бичнэ үү",
        ),
      },
      {
        id: "domain_owner",
        type: "text",
        label: l(
          "Who owns the domain / manages DNS?",
          "Домэйн хэний нэр дээр, DNS-ийг хэн удирддаг вэ?",
        ),
      },
      {
        id: "privacy",
        type: "text",
        label: l(
          "Who is responsible for customer data?",
          "Хэрэглэгчийн мэдээллийг хэн хариуцах вэ?",
        ),
        hint: l("Named in the privacy policy", "Нууцлалын бодлогод нэр нь гарна"),
      },
      {
        id: "legal_review",
        type: "select",
        label: l(
          "Will a lawyer review the terms and privacy policy?",
          "Нөхцөл, нууцлалын бодлогыг хуульчаар хянуулах уу?",
        ),
        options: [
          l("Yes", "Тийм"),
          l("No", "Үгүй"),
          l("We will provide our own text", "Өөрсдийн бичвэрээ өгнө"),
        ],
      },
    ],
  },
  {
    title: l("Photos & files", "Зураг ба файл"),
    sub: l(
      "Messenger and Facebook compress photos. Upload the original files here.",
      "Messenger, Facebook зургийг шахаж чанарыг нь муутгадаг. Эх файлаар нь энд хуулна уу.",
    ),
    fields: [
      {
        id: "drive",
        type: "text",
        label: l("Google Drive folder link (optional)", "Google Drive фолдерын линк (заавал биш)"),
        hint: l(
          "Set to “Anyone with the link can view”",
          "«Anyone with the link can view» тохиргоотой байх",
        ),
      },
    ],
    uploads: [
      {
        id: "logo",
        label: l("Logo", "Лого"),
        hint: l(
          "SVG, AI or PDF source file; PNG with transparent background",
          "SVG, AI эсвэл PDF эх файл. PNG бол ил тод дэвсгэртэй",
        ),
      },
      {
        id: "products",
        label: l("Product photos", "Бүтээгдэхүүний зураг"),
        hint: l(
          "White or clean background, at least 2000px; name files after the product",
          "Цагаан эсвэл цэвэр дэвсгэр, 2000px-ээс багагүй. Файлыг барааны нэрээр нэрлэнэ үү",
        ),
      },
      {
        id: "store",
        label: l("Store & team photos", "Дэлгүүр, хамт олны зураг"),
        hint: l("Inside, outside, the team", "Дотор, гадна тал, хамт олон"),
      },
      {
        id: "docs",
        label: l("Posters, brand book, price list", "Постер, брэндбук, үнийн жагсаалт"),
        hint: l("PDF, Excel, images", "PDF, Excel, зураг"),
      },
    ],
  },
  {
    title: l("Contact person & timing", "Хариуцах хүн ба хугацаа"),
    fields: [
      {
        id: "contact_name",
        type: "text",
        label: l("Who approves the website?", "Сайтыг хянаж шийдвэр гаргах хүн"),
      },
      { id: "contact_phone", type: "text", label: l("Their phone / email", "Түүний утас, имэйл") },
      { id: "launch", type: "date", label: l("Desired launch date", "Сайтыг нээх хүссэн огноо") },
      { id: "extra", type: "textarea", label: l("Anything else", "Нэмэлт хүсэлт, тайлбар") },
    ],
  },
];

export const BRIEF_FIELDS = BRIEF.flatMap((s) => s.fields);
