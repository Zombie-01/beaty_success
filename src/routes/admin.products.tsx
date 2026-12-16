import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Card, LoadError, btn } from "@/components/admin/AdminUi";
import { BASE_PRODUCTS } from "@/content/products";
import type { Product, ProductOverride } from "@/content/types";
import { getProductOverrides, saveProductOverride } from "@/lib/admin";
import { formatMNT } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin/products")({ component: Products });

const inputCls = "w-full border border-foreground/20 bg-transparent px-3 py-2 text-sm";

function Products() {
  const q = useQuery({ queryKey: ["admin", "products"], queryFn: () => getProductOverrides() });
  if (q.isError) return <LoadError />;
  if (!q.data) return null;
  return (
    <div className="grid gap-6">
      {BASE_PRODUCTS.map((p) => (
        <Editor key={p.slug} product={p} override={q.data[p.slug]} />
      ))}
    </div>
  );
}

/** Edits one product; the code value is the default, only differences are saved. */
function Editor({
  product: p,
  override: o,
}: {
  product: Product;
  override: ProductOverride | undefined;
}) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [status, setStatus] = useState<"" | "saving" | "saved" | "error">("");

  const save = async (override: ProductOverride | null) => {
    setStatus("saving");
    try {
      await saveProductOverride({ data: { slug: p.slug, override } });
      await qc.invalidateQueries({ queryKey: ["admin", "products"] });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const num = (k: string) => {
      const v = String(f.get(k) ?? "").replace(/\D/g, "");
      return v ? Number(v) : null;
    };
    const variants: NonNullable<ProductOverride["variants"]> = {};
    for (const v of p.variants) {
      const price = num(`price-${v.id}`) ?? v.priceMnt;
      const was = num(`was-${v.id}`);
      if (price !== v.priceMnt || was !== (v.compareAtMnt ?? null)) {
        variants[v.id] = { priceMnt: price, compareAtMnt: was };
      }
    }
    const short = {
      en: String(f.get("short-en") ?? "").trim(),
      mn: String(f.get("short-mn") ?? "").trim(),
    };
    const next: ProductOverride = {
      hidden: f.get("hidden") === "on" || undefined,
      soldOut: f.get("soldOut") === "on" || undefined,
      short: short.en !== p.short.en || short.mn !== p.short.mn ? short : undefined,
      variants: Object.keys(variants).length ? variants : undefined,
    };
    const empty = Object.values(next).every((v) => v === undefined);
    void save(empty ? null : next);
  };

  return (
    <Card
      head={
        <>
          {p.brand} · <span className="text-foreground">{p.name}</span>
          {o ? <span className="ml-2 text-pink">● {t("admin.edited")}</span> : null}
        </>
      }
    >
      <form onSubmit={onSubmit} className="grid gap-4" key={JSON.stringify(o ?? {})}>
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="hidden" defaultChecked={!!o?.hidden} />
            {t("admin.hidden")}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="soldOut" defaultChecked={!!o?.soldOut} />
            {t("admin.soldOut")}
          </label>
        </div>
        {p.variants.map((v) => {
          const ov = o?.variants?.[v.id];
          return (
            <div key={v.id} className="grid gap-3 sm:grid-cols-[8rem_1fr_1fr] sm:items-end">
              <p className="text-sm font-medium">{v.label}</p>
              <label className="grid gap-1 text-xs text-foreground/60">
                {t("admin.price")}
                <input
                  name={`price-${v.id}`}
                  inputMode="numeric"
                  defaultValue={ov?.priceMnt ?? v.priceMnt}
                  placeholder={formatMNT(v.priceMnt)}
                  className={inputCls}
                />
              </label>
              <label className="grid gap-1 text-xs text-foreground/60">
                {t("admin.compareAt")}
                <input
                  name={`was-${v.id}`}
                  inputMode="numeric"
                  defaultValue={ov ? (ov.compareAtMnt ?? "") : (v.compareAtMnt ?? "")}
                  className={inputCls}
                />
              </label>
            </div>
          );
        })}
        <div className="grid gap-3 sm:grid-cols-2">
          {(["en", "mn"] as const).map((l) => (
            <label key={l} className="grid gap-1 text-xs text-foreground/60">
              {t("admin.short")} ({l.toUpperCase()})
              <textarea
                name={`short-${l}`}
                rows={2}
                defaultValue={o?.short?.[l] || p.short[l]}
                className={inputCls}
              />
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className={btn} disabled={status === "saving"}>
            {t("admin.save")}
          </button>
          {o ? (
            <button type="button" className={btn} onClick={() => void save(null)}>
              {t("admin.reset")}
            </button>
          ) : null}
          {status === "saved" ? (
            <span className="text-sm text-foreground/60">{t("admin.saved")}</span>
          ) : null}
          {status === "error" ? (
            <span className="text-sm text-destructive">{t("admin.error")}</span>
          ) : null}
        </div>
      </form>
    </Card>
  );
}
