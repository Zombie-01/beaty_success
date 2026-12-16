import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { fieldCls } from "@/components/sections/InquiryForm";
import type { DictKey } from "@/content/dictionary";
import { adminLogin, adminLogout, adminSession } from "@/lib/admin";
import { useI18n } from "@/lib/i18n";

/** Back office shell: ADMIN_KEY login gate + section nav. Pages live in admin.*.tsx. */
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — Beauty Success" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "admin.nav.dashboard" },
  { to: "/admin/orders", label: "admin.nav.orders" },
  { to: "/admin/inquiries", label: "admin.nav.inquiries" },
  { to: "/admin/briefs", label: "admin.nav.briefs" },
  { to: "/admin/products", label: "admin.nav.products" },
  { to: "/admin/chats", label: "admin.nav.chats" },
] as const satisfies readonly { to: string; label: DictKey }[];

function AdminLayout() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const session = useQuery({ queryKey: ["admin", "session"], queryFn: () => adminSession() });

  return (
    <div className="mx-auto max-w-6xl px-6 pt-32 pb-20 sm:px-10">
      <h1 className="font-display text-5xl sm:text-6xl">{t("admin.title")}</h1>
      {session.isPending ? null : session.data?.ok ? (
        <>
          <nav className="mt-8 mb-12 flex flex-wrap items-center gap-2 border-b border-foreground/15 pb-4">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: true }}
                className="label-caps rounded-full px-4 py-2 text-xs hover:bg-foreground/5"
                activeProps={{ className: "bg-foreground text-background hover:bg-foreground" }}
              >
                {t(n.label)}
              </Link>
            ))}
            <button
              onClick={() =>
                void adminLogout().then(() => qc.invalidateQueries({ queryKey: ["admin"] }))
              }
              className="label-caps ml-auto text-xs underline"
            >
              {t("admin.logout")}
            </button>
          </nav>
          <Outlet />
        </>
      ) : (
        <Login onDone={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />
      )}
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const [error, setError] = useState(false);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const key = String(new FormData(e.currentTarget).get("key") ?? "");
    const r = await adminLogin({ data: { key } }).catch(() => ({ ok: false }));
    setError(!r.ok);
    if (r.ok) onDone();
  };
  return (
    <form onSubmit={onSubmit} className="mt-10 grid max-w-sm gap-6">
      <label className="block">
        <span className="label-caps text-muted-foreground">{t("admin.key")}</span>
        <input name="key" type="password" autoComplete="current-password" className={fieldCls} />
      </label>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {t("admin.wrong")}
        </p>
      ) : null}
      <button className="label-caps justify-self-start rounded-full bg-foreground px-8 py-4 text-background">
        {t("admin.login")}
      </button>
    </form>
  );
}
