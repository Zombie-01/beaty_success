import { createFileRoute } from "@tanstack/react-router";
import { upload } from "@vercel/blob/client";
import { useEffect, useState, type FormEvent } from "react";

import { fieldCls } from "@/components/sections/InquiryForm";
import { PageIntro } from "@/components/sections/PageIntro";
import { BRIEF, BRIEF_FIELDS } from "@/content/brief";
import { useI18n } from "@/lib/i18n";

/** Private client intake brief. Open as /brief?k=<BRIEF_KEY>. Not linked from the nav, not indexed. */
export const Route = createFileRoute("/brief")({
  validateSearch: (s: Record<string, unknown>) => ({ k: typeof s["k"] === "string" ? s["k"] : "" }),
  head: () => ({
    meta: [
      { title: "Brief — Beauty Success Mongolia" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BriefPage,
});

type FileRef = { url: string; name: string; group: string };
const DRAFT = "bs-brief-draft";

function BriefPage() {
  const { t, tr } = useI18n();
  const { k } = Route.useSearch();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<FileRef[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT) ?? "null");
      if (d) {
        setAnswers(d.answers ?? {});
        setFiles(d.files ?? []);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const persist = (a: Record<string, string>, f: FileRef[]) => {
    try {
      localStorage.setItem(DRAFT, JSON.stringify({ answers: a, files: f }));
    } catch {
      /* ignore */
    }
  };
  const setAnswer = (id: string, v: string) => {
    const next = { ...answers, [id]: v };
    setAnswers(next);
    persist(next, files);
  };

  const onFiles = async (group: string, list: FileList | null) => {
    if (!list?.length) return;
    setError(null);
    let next = files;
    for (const file of Array.from(list)) {
      setBusy(file.name);
      try {
        const b = await upload(`brief/files/${group}/${file.name}`, file, {
          access: "public",
          handleUploadUrl: "/api/brief-upload",
          clientPayload: k,
          multipart: file.size > 8 * 1024 * 1024,
        });
        next = [...next, { url: b.url, name: file.name, group }];
        setFiles(next);
        persist(answers, next);
      } catch {
        setError(`${file.name}: ${t("brief.uploadFailed")}`);
      }
    }
    setBusy(null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    const res = await fetch("/api/brief", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key: k, answers, files }),
    }).catch(() => null);
    if (!res?.ok) {
      setStatus("error");
      setError(t("brief.error"));
      return;
    }
    setStatus("done");
  };

  if (!k) {
    return (
      <>
        <PageIntro title={t("brief.title")} colors={["#E64B91", "#9870A8"]} />
        <p className="mx-auto max-w-2xl px-6 pb-16 text-foreground/70">{t("brief.noKey")}</p>
      </>
    );
  }

  const filled = BRIEF_FIELDS.filter((f) => answers[f.id]?.trim()).length;

  return (
    <>
      <PageIntro title={t("brief.title")} sub={t("brief.sub")} colors={["#E64B91", "#9870A8"]} />
      <form
        onSubmit={onSubmit}
        className="mx-auto grid max-w-3xl gap-16 px-6 pb-20 sm:px-10"
        noValidate
      >
        <p className="border-l-2 border-foreground/30 pl-4 text-sm text-foreground/70">
          {t("brief.secretNote")}
        </p>

        {BRIEF.map((s, i) => (
          <section key={s.title.en} className="grid gap-8">
            <div>
              <p className="label-caps text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="font-display text-3xl sm:text-4xl">{tr(s.title)}</h2>
              {s.sub ? <p className="mt-2 text-sm text-foreground/60">{tr(s.sub)}</p> : null}
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              {s.fields.map((f) => (
                <label
                  key={f.id}
                  className={`block ${f.type === "textarea" ? "sm:col-span-2" : ""}`}
                >
                  <span className="label-caps text-muted-foreground">{tr(f.label)}</span>
                  {f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      maxLength={5000}
                      value={answers[f.id] ?? ""}
                      onChange={(e) => setAnswer(f.id, e.target.value)}
                      className={`${fieldCls} resize-y`}
                    />
                  ) : f.type === "select" ? (
                    <select
                      value={answers[f.id] ?? ""}
                      onChange={(e) => setAnswer(f.id, e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">{t("brief.select")}</option>
                      {f.options!.map((o) => (
                        <option key={o.en} value={tr(o)}>
                          {tr(o)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={f.type}
                      maxLength={5000}
                      value={answers[f.id] ?? ""}
                      onChange={(e) => setAnswer(f.id, e.target.value)}
                      className={fieldCls}
                    />
                  )}
                  {f.hint ? (
                    <span className="mt-1 block text-xs text-foreground/50">{tr(f.hint)}</span>
                  ) : null}
                </label>
              ))}
            </div>
            {s.uploads?.map((u) => {
              const mine = files.filter((f) => f.group === u.id);
              return (
                <div
                  key={u.id}
                  className="grid gap-3 border border-dashed border-foreground/20 p-5"
                >
                  <label className="block">
                    <span className="label-caps text-muted-foreground">{tr(u.label)}</span>
                    <span className="mt-1 block text-xs text-foreground/50">{tr(u.hint)}</span>
                    <input
                      type="file"
                      multiple
                      disabled={!!busy}
                      accept="image/*,.svg,.pdf,.ai,.eps,.xls,.xlsx,.csv"
                      onChange={(e) => {
                        void onFiles(u.id, e.target.files);
                        e.target.value = "";
                      }}
                      className="mt-3 block w-full text-sm"
                    />
                  </label>
                  {mine.length ? (
                    <ul className="flex flex-wrap gap-3">
                      {mine.map((f) => (
                        <li key={f.url} className="w-20 text-[11px] break-all text-foreground/60">
                          {/\.(png|jpe?g|webp|gif|svg|avif)$/i.test(f.name) ? (
                            <img
                              src={f.url}
                              alt=""
                              className="mb-1 size-20 border border-foreground/10 object-cover"
                            />
                          ) : (
                            <span className="mb-1 grid size-20 place-items-center border border-foreground/10 uppercase">
                              {f.name.split(".").pop()}
                            </span>
                          )}
                          {f.name}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </section>
        ))}

        <div className="grid gap-4">
          <p className="text-sm text-foreground/60" role="status">
            {busy
              ? `${t("brief.uploading")} ${busy}`
              : `${filled} / ${BRIEF_FIELDS.length} · ${t("brief.draft")}`}
          </p>
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          {status === "done" ? (
            <p className="font-display text-3xl italic" role="status">
              {t("brief.done")}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={status === "sending" || !!busy}
            className="label-caps justify-self-start rounded-full bg-foreground px-8 py-4 text-background transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {status === "sending" ? t("brief.sending") : t("brief.submit")}
          </button>
        </div>
      </form>
    </>
  );
}
