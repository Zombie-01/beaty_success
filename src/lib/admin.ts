import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// /admin: the boutique reads visitor submissions here. Log in with ADMIN_KEY (env var);
// the key is then kept in an httpOnly cookie for 12 hours.
export const ADMIN_COOKIE = "bs_admin";

export type AdminData = {
  briefs: { id: number; createdAt: string; answers: Record<string, string>; files: BriefFile[] }[];
  files: (BriefFile & { size: number; createdAt: string })[];
  inquiries: Row[];
  orders: { row: Row; items: OrderItem[] }[];
};
export type Row = Record<string, string | number | null>;
export type OrderItem = {
  name: string;
  variant?: string | null;
  qty: number;
  unit_price_mnt: number;
};
export type BriefFile = { id: string; name: string; group: string };

async function isAdmin() {
  const { getCookie } = await import("@tanstack/react-start/server");
  const { adminKeyMatches } = await import("./admin.server");
  return adminKeyMatches(getCookie(ADMIN_COOKIE));
}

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

export const getAdminData = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminData | null> => {
    if (!(await isAdmin())) return null;
    const { db, json } = await import("./db.server");
    const q = async (sql: string) => (await db().query(sql))[0] as Record<string, unknown>[];
    const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
    const row = (r: Record<string, unknown>): Row =>
      Object.fromEntries(
        Object.entries(r).map(([k, v]) => [
          k,
          v === null || typeof v === "number" ? v : v instanceof Date ? v.toISOString() : String(v),
        ]),
      );
    const [briefs, files, inquiries, orders] = await Promise.all([
      q("SELECT * FROM brief_submissions ORDER BY id DESC LIMIT 200"),
      q("SELECT * FROM brief_files ORDER BY created_at DESC LIMIT 500"),
      q("SELECT * FROM inquiries ORDER BY id DESC LIMIT 200"),
      q("SELECT * FROM order_requests ORDER BY id DESC LIMIT 200"),
    ]);
    return {
      briefs: briefs.map((r) => ({
        id: Number(r["id"]),
        createdAt: iso(r["created_at"]),
        answers: json(r["answers"], {}),
        files: json(r["files"], []),
      })),
      files: files.map((r) => ({
        id: String(r["id"]),
        name: String(r["name"]),
        group: String(r["grp"]),
        size: Number(r["size"]),
        createdAt: iso(r["created_at"]),
      })),
      inquiries: inquiries.map(row),
      orders: orders.map((r) => ({ row: row(r), items: json<OrderItem[]>(r["items"], []) })),
    };
  },
);
