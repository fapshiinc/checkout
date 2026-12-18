"use client";

import type { CSSProperties } from "react";
import { CheckoutStatusIcon } from "@/components/checkout/checkout-status-icon";
import { formatCheckoutAmountValue } from "@/components/checkout/checkout-summary";
import { useLocale, useTranslations } from "@/lib/translations";

/** Shown only once the backend reports the payment as SUCCESSFUL. */
export function CheckoutThankYou({
  amount,
  merchantName,
  email,
  receiptHref,
  returnUrl,
  countdown = 0,
  buttonStyle,
}: {
  amount?: number;
  merchantName?: string;
  email?: string;
  receiptHref?: string | null;
  returnUrl?: string | null;
  countdown?: number;
  buttonStyle?: CSSProperties;
}) {
  const t = useTranslations("merchantCheckout");
  const { locale } = useLocale();

  return (
    <>
      <CheckoutStatusIcon variant="success" />
      <h1 className="mt-5 text-lg font-medium">{t("successful")}</h1>
      {amount != null ? (
        <p className="mt-2 text-[2.75rem] font-semibold leading-tight tracking-tight tabular-nums">
          {formatCheckoutAmountValue(amount, locale)}
          <span className="ml-2 text-lg font-medium tracking-normal text-ink-soft">
            FCFA
          </span>
        </p>
      ) : null}
      {merchantName ? (
        <p className="mt-1 break-words text-[15px] text-ink-soft">
          {t("paidTo", { name: merchantName })}
        </p>
      ) : null}

      <div className="mt-9 space-y-4">
        {returnUrl ? (
          <a
            href={returnUrl}
            className="checkout-pay-minimal no-underline"
            style={buttonStyle}
          >
            {countdown > 0
              ? t("returnMerchantCountdown", { seconds: countdown })
              : t("returnMerchant")}
          </a>
        ) : null}
        {receiptHref ? (
          <a
            href={receiptHref}
            target="_blank"
            rel="noopener noreferrer"
            className={
              returnUrl
                ? "checkout-receipt-link inline-block"
                : "checkout-outline-btn no-underline"
            }
          >
            {t("downloadReceipt")}
          </a>
        ) : null}
        {email ? (
          <p className="break-words text-sm text-ink-soft">
            {t("receiptEmailed", { email })}
          </p>
        ) : null}
        {!returnUrl ? (
          <p className="text-sm text-ink-soft">{t("closePage")}</p>
        ) : null}
      </div>
    </>
  );
}
