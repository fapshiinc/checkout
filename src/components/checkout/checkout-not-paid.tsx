"use client";

import { CheckoutStatusIcon } from "@/components/checkout/checkout-status-icon";
import { useTranslations } from "@/lib/translations";

export function CheckoutNotPaid() {
  const t = useTranslations("merchantCheckout");
  return (
    <>
      <CheckoutStatusIcon variant="error" />
      <h1 className="mt-5 text-xl font-semibold tracking-tight">
        {t("failedHeading")}
      </h1>
      <p className="mt-2 text-[15px] text-ink-soft">{t("failNote")}</p>
    </>
  );
}
