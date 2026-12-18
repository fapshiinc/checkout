import type { CheckoutApiEnvironment } from "@/lib/checkout-api-environment";
import { getMerchantApiBase } from "@/lib/checkout-api-environment";
import { merchantApiRequestHeaders } from "@/lib/checkout-origin";
import { parseReceiptDate } from "@/lib/receipt-format";

export type MerchantPaymentReceipt = {
  transferId: string;
  status: string;
  serviceName?: string;
  amount?: number;
  payerName?: string;
  email?: string;
  medium?: string;
  /** ISO date. */
  paidAt?: string;
};

export function merchantReceiptPagePath(
  transferId: string,
  environment: CheckoutApiEnvironment = "live"
): string {
  const id = encodeURIComponent(transferId);
  return environment === "sandbox" ? `/test/receipt/${id}` : `/receipt/${id}`;
}

function firstText(...values: unknown[]): string | undefined {
  return values
    .find((v): v is string => typeof v === "string" && !!v.trim())
    ?.trim();
}

export async function fetchMerchantPaymentReceipt(
  transferId: string,
  environment: CheckoutApiEnvironment = "live"
): Promise<MerchantPaymentReceipt | null> {
  const apiBase = getMerchantApiBase(environment);
  const response = await fetch(
    `${apiBase}/transPayDetails/${encodeURIComponent(transferId)}`,
    {
      cache: "no-store",
      headers: merchantApiRequestHeaders(environment),
    }
  );

  if (!response.ok) return null;

  const data = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;

  // Payment links, products, invoices and donations use different field names.
  return {
    transferId: firstText(data.transferId, data.transId) ?? transferId,
    status: String(data.status ?? ""),
    serviceName: firstText(data.serviceName, data.vendorName, data.organisation),
    amount: [data.amount, data.total].find(
      (v): v is number => typeof v === "number"
    ),
    payerName: firstText(data.payerName, data.clientName),
    email: firstText(data.email, data.payerEmail, data.clientEmail),
    medium: firstText(data.medium),
    paidAt: (
      parseReceiptDate(data.dateConfirmed) ??
      parseReceiptDate(data.dateInitiated)
    )?.toISOString(),
  };
}
