import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className, inverted }: { className?: string; inverted?: boolean }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t("nav.language")} className={cn("items-center gap-1", className ?? "flex")}>
      {(["en", "mn"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            "label-caps rounded-full px-2.5 py-1.5 transition-colors",
            lang === l
              ? inverted
                ? "bg-ivory text-ink"
                : "bg-foreground text-background"
              : inverted
                ? "text-ivory/60 hover:text-ivory"
                : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l === "en" ? "EN" : "МН"}
        </button>
      ))}
    </div>
  );
}
