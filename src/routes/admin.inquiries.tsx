import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { Card, DeleteButton, Empty, LoadError, Rows, when } from "@/components/admin/AdminUi";
import { deleteInquiry, listInquiries, setInquiryHandled } from "@/lib/admin";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin/inquiries")({ component: Inquiries });

function Inquiries() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [showHandled, setShowHandled] = useState(false);
  const q = useQuery({ queryKey: ["admin", "inquiries"], queryFn: () => listInquiries() });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  if (q.isError) return <LoadError />;
  if (!q.data) return null;
  const rows = showHandled ? q.data : q.data.filter((i) => !i.handled);

  return (
    <div className="grid gap-6">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={showHandled}
          onChange={(e) => setShowHandled(e.target.checked)}
        />
        {t("admin.showHandled")} ({q.data.filter((i) => i.handled).length})
      </label>
      {rows.length ? null : <Empty />}
      {rows.map((i) => (
        <Card
          key={i.id}
          head={`#${i.id} · ${when(i.createdAt)}`}
          aside={
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={i.handled}
                  onChange={async (e) => {
                    await setInquiryHandled({ data: { id: i.id, handled: e.target.checked } });
                    await refresh();
                  }}
                />
                {t("admin.handled")}
              </label>
              <DeleteButton
                onDelete={async () => {
                  await deleteInquiry({ data: { id: i.id } });
                  await refresh();
                }}
              />
            </div>
          }
        >
          <Rows
            rows={[
              [t("admin.f.name"), i.name],
              [t("admin.f.email"), i.email],
              [t("admin.f.phone"), i.phone],
              [t("admin.f.topic"), i.topic],
              [t("admin.f.message"), i.message],
            ]}
          />
        </Card>
      ))}
    </div>
  );
}
