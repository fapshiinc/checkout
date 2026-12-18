import type { Metadata } from "next";
import type { CheckoutApiEnvironment } from "@/lib/checkout-api-environment";
import {
  buildReceiptPageMetadata,
  receiptMetaFromTransferId,
} from "@/lib/receipt-metadata";
import { fetchMerchantPaymentReceipt } from "@/lib/merchant-receipt";
import { formatCheckoutAmountValue } from "@/components/checkout/checkout-summary";
import { formatReceiptPaidDate } from "@/lib/receipt-format";

export async function generateReceiptMetadata({
  transferId,
  environment,
}: {
  transferId: string;
  environment: CheckoutApiEnvironment;
}): Promise<Metadata> {
  const { receiptNumber } = receiptMetaFromTransferId(transferId);
  const receipt = await fetchMerchantPaymentReceipt(
    transferId,
    environment
  ).catch(() => null);
  const merchantName =
    receipt?.serviceName?.trim() ||
    "Merchant";

  if (!receipt || receipt.status !== "SUCCESSFUL") {
    return buildReceiptPageMetadata({
      merchantName,
      receiptNumber,
      available: false,
    });
  }

  const paidOn = formatReceiptPaidDate(receipt.paidAt, "en");
  const amountLabel =
    receipt.amount != null
      ? `${formatCheckoutAmountValue(receipt.amount, "en")} FCFA`
      : undefined;

  return buildReceiptPageMetadata({
    merchantName,
    receiptNumber,
    amountLabel,
    paidOn,
    available: true,
  });
}
