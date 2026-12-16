import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Card, DeleteButton, Empty, LoadError, Rows, when } from "@/components/admin/AdminUi";
import { BRIEF } from "@/content/brief";
import { deleteBrief, deleteBriefFile, listBriefs, type BriefFile } from "@/lib/admin";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin/briefs")({ component: Briefs });

const FIELDS = BRIEF.flatMap((s) => s.fields);
const UPLOADS = BRIEF.flatMap((s) => s.uploads ?? []);

function Briefs() {
  const { t, tr } = useI18n();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin", "briefs"], queryFn: () => listBriefs() });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  if (q.isError) return <LoadError />;
  if (!q.data) return null;
  const { briefs, files } = q.data;
  const groupLabel = (g: string) => {
    const u = UPLOADS.find((x) => x.id === g);
    return u ? tr(u.label) : g;
  };
  const fileLink = (f: BriefFile) => (
    <a href={`/api/admin-file?id=${f.id}`} className="underline">
      {f.name}
    </a>
  );

  return (
    <div className="grid gap-12">
      <section className="grid gap-6">
        <h2 className="font-display text-3xl">
          {t("admin.briefs")} <span className="text-foreground/40">({briefs.length})</span>
        </h2>
        {briefs.length ? null : <Empty />}
        {briefs.map((b) => (
          <Card
            key={b.id}
            head={`#${b.id} · ${when(b.createdAt)}`}
            aside={
              <DeleteButton
                onDelete={async () => {
                  await deleteBrief({ data: { id: b.id } });
                  await refresh();
                }}
              />
            }
          >
            <Rows
              rows={Object.entries(b.answers).map(([id, v]) => {
                const f = FIELDS.find((x) => x.id === id);
                return [f ? tr(f.label) : id, v];
              })}
            />
            {b.files.length ? (
              <ul className="mt-4 grid gap-1 border-t border-foreground/10 pt-3 text-sm">
                {b.files.map((f) => (
                  <li key={f.id}>
                    {fileLink(f)}{" "}
                    <span className="text-foreground/50">· {groupLabel(f.group)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
        ))}
      </section>

      <section className="grid gap-4">
        <h2 className="font-display text-3xl">
          {t("admin.files")} <span className="text-foreground/40">({files.length})</span>
        </h2>
        {files.length ? null : <Empty />}
        <ul className="grid gap-2 text-sm">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-3">
              {fileLink(f)}
              <span className="text-foreground/50">
                {groupLabel(f.group)} · {(f.size / 1024 / 1024).toFixed(1)} MB · {when(f.createdAt)}
              </span>
              <DeleteButton
                onDelete={async () => {
                  await deleteBriefFile({ data: { id: f.id } });
                  await refresh();
                }}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
