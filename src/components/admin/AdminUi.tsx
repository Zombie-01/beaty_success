import { useState, type ReactNode } from "react";

import { useI18n } from "@/lib/i18n";

/** Small building blocks shared by the /admin pages. */
export const when = (iso: string) => new Date(iso).toLocaleString("mn-MN", { hour12: false });

export const btn =
  "label-caps rounded-full border border-foreground/20 px-4 py-2 text-xs transition-colors hover:bg-foreground hover:text-background disabled:opacity-50";

export function Card({
  head,
  aside,
  children,
}: {
  head: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="border border-foreground/15 bg-background/60 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="label-caps text-muted-foreground">{head}</p>
        {aside}
      </div>
      {children}
    </article>
  );
}

export function Rows({ rows }: { rows: [string, unknown][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[11rem_1fr]">
      {rows
        .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== "")
        .map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-sm text-foreground/60">{k}</dt>
            <dd className="text-sm break-words whitespace-pre-wrap">{String(v)}</dd>
          </div>
        ))}
    </dl>
  );
}

/** Two-step delete: first click arms it, second click within the same render deletes. */
export function DeleteButton({ onDelete }: { onDelete: () => Promise<unknown> }) {
  const { t } = useI18n();
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (!armed) return setArmed(true);
        setBusy(true);
        await onDelete().finally(() => setBusy(false));
      }}
      onBlur={() => setArmed(false)}
      className={`${btn} ${armed ? "border-destructive text-destructive" : ""}`}
    >
      {armed ? t("admin.confirmDelete") : t("admin.delete")}
    </button>
  );
}

export function Empty() {
  const { t } = useI18n();
  return <p className="text-sm text-foreground/60">{t("admin.empty")}</p>;
}

export function LoadError() {
  const { t } = useI18n();
  return (
    <p className="text-sm text-destructive" role="alert">
      {t("admin.error")}
    </p>
  );
}
