"use client";

import { useLocale, useTranslations } from "@/lib/translations";
import { cn } from "@/lib/utils";

export function CheckoutLocaleToggle() {
  const t = useTranslations("merchantCheckout");
  const { locale, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="flex shrink-0 gap-1 text-xs"
    >
      {(["en", "fr"] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className={cn(
            "cursor-pointer rounded px-2 py-1.5 uppercase",
            locale === code
              ? "font-semibold text-ink"
              : "text-ink-soft hover:text-ink"
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
