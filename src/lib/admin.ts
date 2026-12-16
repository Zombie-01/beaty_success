import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { ProductOverride } from "@/content/types";

// /admin back office. Log in with ADMIN_KEY (env var); the key is then kept in an httpOnly
// cookie for 12 hours. Every function below except login re-checks that cookie.
export const ADMIN_COOKIE = "bs_admin";
export const ORDER_STATUSES = ["requested", "confirmed", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type BriefFile = { id: string; name: string; group: string };
export type OrderItem = {
  slug: string;
  name: string;
  variant?: string | null;
  qty: number;
  unit_price_mnt: number;
};
export type Order = {
  id: number;
  createdAt: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  notes: string | null;
  items: OrderItem[];
  subtotal: number;
  status: OrderStatus;
};
export type Inquiry = {
  id: number;
  createdAt: string;
  name: string;
  email: string | null;
  phone: string | null;
  topic: string;
  message: string;
  language: string;
  handled: boolean;
};
export type Brief = {
  id: number;
  createdAt: string;
  answers: Record<string, string>;
  files: BriefFile[];
};
export type UploadedFile = BriefFile & { size: number; createdAt: string };
export type ChatLog = { id: number; createdAt: string; question: string; answer: string | null };

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
const str = (v: unknown) => (v === null || v === undefined ? null : String(v));

async function requireAdmin() {
  const { getCookie } = await import("@tanstack/react-start/server");
  const { adminKeyMatches } = await import("./admin.server");
  if (!adminKeyMatches(getCookie(ADMIN_COOKIE))) throw new Error("Unauthorized");
  const { db, json } = await import("./db.server");
  return { db: db(), json };
}

type Rows = Record<string, unknown>[];

// ---- session ----------------------------------------------------------------

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ key: z.string().max(200) }))
  .handler(async ({ data }) => {
    const { adminKeyMatches } = await import("./admin.server");
    if (!adminKeyMatches(data.key)) return { ok: false };
    const { setCookie } = await import("@tanstack/react-start/server");
    setCookie(ADMIN_COOKIE, data.key, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return { ok: true };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { deleteCookie } = await import("@tanstack/react-start/server");
  deleteCookie(ADMIN_COOKIE, { path: "/" });
  return { ok: true };
});

export const adminSession = createServerFn({ method: "GET" }).handler(async () => {
  const { getCookie } = await import("@tanstack/react-start/server");
  const { adminKeyMatches } = await import("./admin.server");
  return { ok: adminKeyMatches(getCookie(ADMIN_COOKIE)) };
});

// ---- dashboard --------------------------------------------------------------

export const getDashboard = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await requireAdmin();
  const one = async (sql: string) => Number(((await db.query(sql))[0] as Rows)[0]?.["n"] ?? 0);
  const [orders, inquiries, briefs, files, chats] = await Promise.all([
    db.query("SELECT status, COUNT(*) n FROM order_requests GROUP BY status"),
    one("SELECT COUNT(*) n FROM inquiries WHERE handled = 0"),
    one("SELECT COUNT(*) n FROM brief_submissions"),
    one("SELECT COUNT(*) n FROM brief_files"),
    one("SELECT COUNT(*) n FROM chat_messages WHERE created_at > NOW() - INTERVAL 7 DAY"),
  ]);
  const byStatus = Object.fromEntries(
    (orders[0] as Rows).map((r) => [String(r["status"]), Number(r["n"])]),
  ) as Partial<Record<OrderStatus, number>>;
  return { byStatus, openInquiries: inquiries, briefs, files, chats7d: chats };
});

// ---- orders -----------------------------------------------------------------

export const listOrders = createServerFn({ method: "GET" }).handler(async (): Promise<Order[]> => {
  const { db, json } = await requireAdmin();
  const [rows] = await db.query("SELECT * FROM order_requests ORDER BY id DESC LIMIT 500");
  return (rows as Rows).map((r) => ({
    id: Number(r["id"]),
    createdAt: iso(r["created_at"]),
    name: String(r["customer_name"]),
    phone: String(r["phone"]),
    email: str(r["email"]),
    address: str(r["delivery_address"]),
    notes: str(r["notes"]),
    items: json<OrderItem[]>(r["items"], []),
    subtotal: Number(r["subtotal_mnt"]),
    status: String(r["status"]) as OrderStatus,
  }));
});

export const setOrderStatus = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number().int(), status: z.enum(ORDER_STATUSES) }))
  .handler(async ({ data }) => {
    const { db } = await requireAdmin();
    await db.execute("UPDATE order_requests SET status = ? WHERE id = ?", [data.status, data.id]);
    return { ok: true };
  });

// ---- inquiries --------------------------------------------------------------

export const listInquiries = createServerFn({ method: "GET" }).handler(
  async (): Promise<Inquiry[]> => {
    const { db } = await requireAdmin();
    const [rows] = await db.query("SELECT * FROM inquiries ORDER BY id DESC LIMIT 500");
    return (rows as Rows).map((r) => ({
      id: Number(r["id"]),
      createdAt: iso(r["created_at"]),
      name: String(r["name"]),
      email: str(r["email"]),
      phone: str(r["phone"]),
      topic: String(r["topic"]),
      message: String(r["message"]),
      language: String(r["language"]),
      handled: Number(r["handled"]) === 1,
    }));
  },
);

export const setInquiryHandled = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number().int(), handled: z.boolean() }))
  .handler(async ({ data }) => {
    const { db } = await requireAdmin();
    await db.execute("UPDATE inquiries SET handled = ? WHERE id = ?", [
      data.handled ? 1 : 0,
      data.id,
    ]);
    return { ok: true };
  });

export const deleteInquiry = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number().int() }))
  .handler(async ({ data }) => {
    const { db } = await requireAdmin();
    await db.execute("DELETE FROM inquiries WHERE id = ?", [data.id]);
    return { ok: true };
  });

// ---- briefs -----------------------------------------------------------------

export const listBriefs = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ briefs: Brief[]; files: UploadedFile[] }> => {
    const { db, json } = await requireAdmin();
    const [[briefs], [files]] = await Promise.all([
      db.query("SELECT * FROM brief_submissions ORDER BY id DESC LIMIT 200"),
      db.query("SELECT * FROM brief_files ORDER BY created_at DESC LIMIT 1000"),
    ]);
    return {
      briefs: (briefs as Rows).map((r) => ({
        id: Number(r["id"]),
        createdAt: iso(r["created_at"]),
        answers: json<Record<string, string>>(r["answers"], {}),
        files: json<BriefFile[]>(r["files"], []),
      })),
      files: (files as Rows).map((r) => ({
        id: String(r["id"]),
        name: String(r["name"]),
        group: String(r["grp"]),
        size: Number(r["size"]),
        createdAt: iso(r["created_at"]),
      })),
    };
  },
);

export const deleteBrief = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number().int() }))
  .handler(async ({ data }) => {
    const { db } = await requireAdmin();
    await db.execute("DELETE FROM brief_submissions WHERE id = ?", [data.id]);
    return { ok: true };
  });

export const deleteBriefFile = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().regex(/^[0-9a-f-]{36}$/) }))
  .handler(async ({ data }) => {
    const { db } = await requireAdmin();
    const { uploadDir } = await import("./db.server");
    const fs = await import("node:fs");
    await db.execute("DELETE FROM brief_files WHERE id = ?", [data.id]);
    await fs.promises.rm(`${uploadDir()}/${data.id}`, { force: true });
    return { ok: true };
  });

// ---- products ---------------------------------------------------------------

const overrideSchema = z.object({
  hidden: z.boolean().optional(),
  soldOut: z.boolean().optional(),
  short: z.object({ en: z.string().max(500), mn: z.string().max(500) }).optional(),
  variants: z
    .record(
      z.string().max(40),
      z.object({
        priceMnt: z.number().int().min(0).max(100_000_000),
        compareAtMnt: z.number().int().min(0).max(100_000_000).nullable(),
      }),
    )
    .optional(),
});

export const getProductOverrides = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { clearOverridesCache, loadOverrides } = await import("./catalog.server");
  clearOverridesCache();
  return loadOverrides();
});

export const saveProductOverride = createServerFn({ method: "POST" })
  .inputValidator(z.object({ slug: z.string().max(120), override: overrideSchema.nullable() }))
  .handler(async ({ data }) => {
    const { db } = await requireAdmin();
    const { BASE_PRODUCTS } = await import("@/content/products");
    if (!BASE_PRODUCTS.some((p) => p.slug === data.slug)) throw new Error("Unknown product");
    if (data.override) {
      const override: ProductOverride = data.override;
      await db.execute(
        "INSERT INTO product_overrides (slug, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)",
        [data.slug, JSON.stringify(override)],
      );
    } else {
      await db.execute("DELETE FROM product_overrides WHERE slug = ?", [data.slug]);
    }
    const { clearOverridesCache } = await import("./catalog.server");
    clearOverridesCache();
    return { ok: true };
  });

// ---- chat -------------------------------------------------------------------

export const listChats = createServerFn({ method: "GET" }).handler(async (): Promise<ChatLog[]> => {
  const { db } = await requireAdmin();
  const [rows] = await db.query("SELECT * FROM chat_messages ORDER BY id DESC LIMIT 300");
  return (rows as Rows).map((r) => ({
    id: Number(r["id"]),
    createdAt: iso(r["created_at"]),
    question: String(r["question"]),
    answer: str(r["answer"]),
  }));
});
