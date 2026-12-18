"use client";

import { sandboxEnvironmentDocsUrl } from "@/lib/sandbox-docs";
import { useLocale, useTranslations } from "@/lib/translations";

export function CheckoutSandboxBanner() {
  const t = useTranslations("merchantCheckout");
  const { locale } = useLocale();
  const docsUrl = sandboxEnvironmentDocsUrl(locale);

  return (
    <div className="bg-amber-50 px-4 py-2 text-center text-xs leading-relaxed text-amber-950">
      <span className="font-semibold">{t("sandbox")}.</span> {t("sandboxNote")}{" "}
      <a
        href={docsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2"
      >
        {t("sandboxTestNumbersDocs")}
      </a>
    </div>
  );
}
