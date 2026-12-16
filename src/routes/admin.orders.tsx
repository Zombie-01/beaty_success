import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { Card, Empty, LoadError, Rows, when } from "@/components/admin/AdminUi";
import type { DictKey } from "@/content/dictionary";
import { listOrders, ORDER_STATUSES, setOrderStatus, type OrderStatus } from "@/lib/admin";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin/orders")({ component: Orders });

const statusKey = (s: OrderStatus) => `admin.status.${s}` as DictKey;

function Orders() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const q = useQuery({ queryKey: ["admin", "orders"], queryFn: () => listOrders() });
  if (q.isError) return <LoadError />;
  if (!q.data) return null;
  const rows = filter === "all" ? q.data : q.data.filter((o) => o.status === filter);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        {(["all", ...ORDER_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`label-caps rounded-full px-4 py-2 text-xs ${filter === s ? "bg-foreground text-background" : "border border-foreground/20"}`}
          >
            {s === "all" ? t("admin.all") : t(statusKey(s))} (
            {s === "all" ? q.data.length : q.data.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>
      {rows.length ? null : <Empty />}
      {rows.map((o) => (
        <Card
          key={o.id}
          head={`#${o.id} · ${when(o.createdAt)}`}
          aside={
            <select
              value={o.status}
              aria-label={t("admin.nav.orders")}
              onChange={async (e) => {
                await setOrderStatus({ data: { id: o.id, status: e.target.value as OrderStatus } });
                await qc.invalidateQueries({ queryKey: ["admin"] });
              }}
              className="rounded-full border border-foreground/20 bg-transparent px-3 py-1.5 text-sm"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(statusKey(s))}
                </option>
              ))}
            </select>
          }
        >
          <Rows
            rows={[
              [t("admin.f.name"), o.name],
              [t("admin.f.phone"), o.phone],
              [t("admin.f.email"), o.email],
              [t("admin.f.address"), o.address],
              [t("admin.f.notes"), o.notes],
              [t("admin.f.total"), formatMNT(o.subtotal)],
            ]}
          />
          <ul className="mt-4 grid gap-1 border-t border-foreground/10 pt-3 text-sm">
            {o.items.map((i, n) => (
              <li key={n}>
                {i.qty} × {i.name}
                {i.variant ? ` (${i.variant})` : ""} — {formatMNT(i.unit_price_mnt)}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
