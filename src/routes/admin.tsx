import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { fieldCls } from "@/components/sections/InquiryForm";
import { PageIntro } from "@/components/sections/PageIntro";
import { BRIEF } from "@/content/brief";
import { adminLogin, adminLogout, getAdminData, type AdminData, type BriefFile } from "@/lib/admin";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

/** Boutique back office: read brief answers, brief uploads, inquiries and order requests. */
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — Beauty Success" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminPage,
});

const FIELDS = BRIEF.flatMap((s) => s.fields);
const UPLOADS = BRIEF.flatMap((s) => s.uploads ?? []);
const when = (iso: string) => new Date(iso).toLocaleString("mn-MN", { hour12: false });

function AdminPage() {
  const { t } = useI18n();
  const [data, setData] = useState<AdminData | null | undefined>(undefined);
  const [error, setError] = useState(false);

  const load = () => getAdminData().then(setData, () => setData(null));
  useEffect(() => {
    void load();
  }, []);

  const onLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const key = String(new FormData(e.currentTarget).get("key") ?? "");
    const r = await adminLogin({ data: { key } }).catch(() => ({ ok: false }));
    setError(!r.ok);
    if (r.ok) void load();
  };

  if (data === undefined) return <PageIntro title={t("admin.title")} />;

  if (data === null) {
    return (
      <>
        <PageIntro title={t("admin.title")} />
        <form onSubmit={onLogin} className="mx-auto grid max-w-sm gap-6 px-6 pb-20">
          <label className="block">
            <span className="label-caps text-muted-foreground">{t("admin.key")}</span>
            <input
              name="key"
              type="password"
              autoComplete="current-password"
              className={fieldCls}
            />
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
      </>
    );
  }

  return (
    <>
      <PageIntro title={t("admin.title")} />
      <div className="mx-auto grid max-w-5xl gap-16 px-6 pb-20 sm:px-10">
        <button
          onClick={() => void adminLogout().then(() => setData(null))}
          className="label-caps justify-self-end underline"
        >
          {t("admin.logout")}
        </button>

        <Section title={t("admin.briefs")} count={data.briefs.length}>
          {data.briefs.map((b) => (
            <Card key={b.id} head={`#${b.id} · ${when(b.createdAt)}`}>
              <BriefAnswers answers={b.answers} />
              <FileList files={b.files} />
            </Card>
          ))}
        </Section>

        <Section title={t("admin.files")} count={data.files.length}>
          <FileList files={data.files} withDate />
        </Section>

        <Section title={t("admin.inquiries")} count={data.inquiries.length}>
          {data.inquiries.map((r) => (
            <Card key={String(r["id"])} head={`#${r["id"]} · ${when(String(r["created_at"]))}`}>
              <Rows
                rows={[
                  ["Name", r["name"]],
                  ["Email", r["email"]],
                  ["Phone", r["phone"]],
                  ["Topic", r["topic"]],
                  ["Language", r["language"]],
                  ["Message", r["message"]],
                ]}
              />
            </Card>
          ))}
        </Section>

        <Section title={t("admin.orders")} count={data.orders.length}>
          {data.orders.map(({ row: r, items }) => (
            <Card key={String(r["id"])} head={`#${r["id"]} · ${when(String(r["created_at"]))}`}>
              <Rows
                rows={[
                  ["Name", r["customer_name"]],
                  ["Phone", r["phone"]],
                  ["Email", r["email"]],
                  ["Address", r["delivery_address"]],
                  ["Notes", r["notes"]],
                  ["Status", r["status"]],
                  ["Subtotal", formatMNT(Number(r["subtotal_mnt"]))],
                ]}
              />
              <ul className="mt-3 grid gap-1 text-sm">
                {items.map((i, n) => (
                  <li key={n}>
                    {i.qty} × {i.name}
                    {i.variant ? ` (${i.variant})` : ""} — {formatMNT(i.unit_price_mnt)}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </Section>
      </div>
    </>
  );
}

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <section className="grid gap-6">
      <h2 className="font-display text-3xl sm:text-4xl">
        {title} <span className="text-foreground/40">({count})</span>
      </h2>
      {count ? children : <p className="text-sm text-foreground/60">{t("admin.empty")}</p>}
    </section>
  );
}

function Card({ head, children }: { head: string; children: ReactNode }) {
  return (
    <article className="border border-foreground/15 p-5">
      <p className="label-caps mb-4 text-muted-foreground">{head}</p>
      {children}
    </article>
  );
}

function Rows({ rows }: { rows: [string, unknown][] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-[12rem_1fr]">
      {rows
        .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== "")
        .map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-sm text-foreground/60">{k}</dt>
            <dd className="text-sm whitespace-pre-wrap">{String(v)}</dd>
          </div>
        ))}
    </dl>
  );
}

function BriefAnswers({ answers }: { answers: Record<string, string> }) {
  const { tr } = useI18n();
  return (
    <Rows
      rows={Object.entries(answers).map(([id, v]) => {
        const f = FIELDS.find((x) => x.id === id);
        return [f ? tr(f.label) : id, v];
      })}
    />
  );
}

function FileList({
  files,
  withDate,
}: {
  files: (BriefFile & { size?: number; createdAt?: string })[];
  withDate?: boolean;
}) {
  const { tr } = useI18n();
  if (!files.length) return null;
  return (
    <ul className="mt-4 grid gap-2 text-sm">
      {files.map((f) => {
        const group = UPLOADS.find((u) => u.id === f.group);
        return (
          <li key={f.id}>
            <a href={`/api/admin-file?id=${f.id}`} className="underline">
              {f.name}
            </a>
            <span className="text-foreground/50">
              {" "}
              · {group ? tr(group.label) : f.group}
              {f.size ? ` · ${(f.size / 1024 / 1024).toFixed(1)} MB` : ""}
              {withDate && f.createdAt ? ` · ${when(f.createdAt)}` : ""}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
