import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Card, Empty, LoadError, when } from "@/components/admin/AdminUi";
import { listChats } from "@/lib/admin";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin/chats")({ component: Chats });

function Chats() {
  const { t } = useI18n();
  const q = useQuery({ queryKey: ["admin", "chats"], queryFn: () => listChats() });
  if (q.isError) return <LoadError />;
  if (!q.data) return null;
  return (
    <div className="grid gap-4">
      <h2 className="font-display text-3xl">{t("admin.chats")}</h2>
      {q.data.length ? null : <Empty />}
      {q.data.map((c) => (
        <Card key={c.id} head={when(c.createdAt)}>
          <p className="text-sm font-medium whitespace-pre-wrap">{c.question}</p>
          <p className="mt-2 text-sm whitespace-pre-wrap text-foreground/70">
            {c.answer ?? t("admin.noAnswer")}
          </p>
        </Card>
      ))}
    </div>
  );
}
