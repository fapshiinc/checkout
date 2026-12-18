"use client";

import { useEffect, useState } from "react";
import { CheckoutInlineAlert } from "@/components/checkout/checkout-inline-alert";
import { CheckoutPayButton } from "@/components/checkout/checkout-pay-button";
import { formatCheckoutAmountValue } from "@/components/checkout/checkout-summary";
import { ReceiptDocumentTitle } from "@/components/checkout/receipt-document-title";
import type { MerchantPaymentReceipt } from "@/lib/merchant-receipt";
import {
  formatReceiptNumber,
  formatReceiptPaidDate,
} from "@/lib/receipt-format";
import { readStashedReceiptLogo } from "@/lib/receipt-logo-storage";
import { useLocale, useTranslations } from "@/lib/translations";

export function MerchantPaymentReceiptView({
  receipt,
}: {
  receipt: MerchantPaymentReceipt;
}) {
  const t = useTranslations("merchantCheckout");
  const { locale } = useLocale();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  useEffect(() => {
    setLogoUrl(readStashedReceiptLogo(receipt.transferId));
  }, [receipt.transferId]);

  const merchantName = receipt.serviceName || t("receiptMerchantFallback");
  const amount =
    receipt.amount != null
      ? `${formatCheckoutAmountValue(receipt.amount, locale)} FCFA`
      : "—";
  const date = formatReceiptPaidDate(receipt.paidAt, locale);
  const paidOn = date ? t("receiptPaidOnDate", { date }) : undefined;

  const medium = receipt.medium?.toLowerCase();
  const method =
    medium === "mobile money"
      ? t("walletMtn")
      : medium === "orange money"
        ? t("walletOrange")
        : receipt.medium;

  const rows = [
    { label: t("receiptPaidBy"), value: receipt.payerName },
    { label: t("receiptEmail"), value: receipt.email },
    { label: t("receiptMedium"), value: method },
    { label: t("receiptTransferId"), value: receipt.transferId },
  ].filter((row): row is { label: string; value: string } => !!row.value);

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadFailed(false);
    try {
      const { downloadReceiptPdf } = await import("@/lib/receipt-pdf");
      await downloadReceiptPdf({
        fileName: `${t("receiptFileName")}-${receipt.transferId}.pdf`,
        title: `${t("receiptPageTitle")} · ${merchantName}`,
        merchantName,
        logoUrl,
        amount,
        paidOn,
        rows,
        footer: `${t("footerPoweredBy")} Fapshi`,
      });
    } catch {
      setDownloadFailed(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article>
      <ReceiptDocumentTitle
        merchantName={merchantName}
        receiptNumber={formatReceiptNumber(receipt.transferId)}
      />
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt=""
          className="mb-3 h-10 max-w-[160px] object-contain object-left"
          onError={() => setLogoUrl(null)}
        />
      ) : null}
      <h1 className="break-words text-[15px] font-semibold">
        <span className="sr-only">{t("receiptPageTitle")}: </span>
        {merchantName}
      </h1>
      <p className="mt-6 text-[2.75rem] font-semibold leading-tight tracking-tight tabular-nums">
        {amount}
      </p>
      {paidOn ? (
        <p className="mt-1 text-[15px] text-ink-soft">{paidOn}</p>
      ) : null}

      <dl className="mt-8 border-b border-line text-[15px]">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex justify-between gap-6 border-t border-line py-3"
          >
            <dt className="shrink-0 text-ink-soft">{row.label}</dt>
            <dd className="min-w-0 break-words text-right">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="no-print mt-8 space-y-3">
        {downloadFailed ? (
          <CheckoutInlineAlert message={t("receiptDownloadFailed")} />
        ) : null}
        <CheckoutPayButton
          onClick={handleDownload}
          loading={downloading}
          loadingLabel={t("receiptPreparing")}
        >
          {t("receiptDownloadPdf")}
        </CheckoutPayButton>
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full cursor-pointer py-2.5 text-sm text-ink-soft hover:text-ink"
        >
          {t("receiptPrint")}
        </button>
      </div>
    </article>
  );
}
