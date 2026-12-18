"use client";

import { CheckoutStatusIcon } from "@/components/checkout/checkout-status-icon";
import { useTranslations } from "@/lib/translations";

export function ReceiptUnavailable() {
  const t = useTranslations("merchantCheckout");
  return (
    <div className="text-center">
      <CheckoutStatusIcon variant="pending" />
      <h1 className="mt-5 text-xl font-semibold tracking-tight">
        {t("receiptUnavailableTitle")}
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        {t("receiptUnavailableNote")}
      </p>
    </div>
  );
}
