import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";

import { LoadError } from "@/components/admin/AdminUi";
import type { DictKey } from "@/content/dictionary";
import { getDashboard, ORDER_STATUSES } from "@/lib/admin";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const { t } = useI18n();
  const q = useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => getDashboard() });
  if (q.isError) return <LoadError />;
  if (!q.data) return null;
  const d = q.data;
  const tiles: { n: number; label: string; to: string }[] = [
    ...ORDER_STATUSES.map((s) => ({
      n: d.byStatus[s] ?? 0,
      label: `${t("admin.nav.orders")} · ${t(`admin.status.${s}` as DictKey)}`,
      to: "/admin/orders",
    })),
    { n: d.openInquiries, label: t("admin.openInquiries"), to: "/admin/inquiries" },
    { n: d.briefs, label: t("admin.briefs"), to: "/admin/briefs" },
    { n: d.files, label: t("admin.files"), to: "/admin/briefs" },
    { n: d.chats7d, label: t("admin.chats7d"), to: "/admin/chats" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map((x) => (
        <Link
          key={x.label}
          to={x.to}
          className="border border-foreground/15 p-6 transition-colors hover:border-foreground/40"
        >
          <p className="font-display text-5xl">{x.n}</p>
          <p className="label-caps mt-2 text-xs text-muted-foreground">{x.label}</p>
        </Link>
      ))}
    </div>
  );
}
