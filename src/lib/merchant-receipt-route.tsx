import { CheckoutResultPage } from "@/components/checkout/checkout-result-page";
import { MerchantPaymentReceiptView } from "@/components/checkout/merchant-payment-receipt-view";
import { ReceiptUnavailable } from "@/components/checkout/receipt-unavailable";
import type { CheckoutApiEnvironment } from "@/lib/checkout-api-environment";
import { fetchMerchantPaymentReceipt } from "@/lib/merchant-receipt";

export async function MerchantReceiptRoute({
  transferId,
  environment,
}: {
  transferId: string;
  environment: CheckoutApiEnvironment;
}) {
  const receipt = await fetchMerchantPaymentReceipt(
    transferId,
    environment
  ).catch(() => null);

  return (
    <CheckoutResultPage sandbox={environment === "sandbox"} align="left">
      {receipt?.status === "SUCCESSFUL" ? (
        <MerchantPaymentReceiptView receipt={receipt} />
      ) : (
        <ReceiptUnavailable />
      )}
    </CheckoutResultPage>
  );
}
