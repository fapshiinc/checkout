import { CheckoutConfirming } from "@/components/checkout/checkout-confirming";
import { CheckoutNotPaid } from "@/components/checkout/checkout-not-paid";
import { CheckoutResultPage } from "@/components/checkout/checkout-result-page";
import { CheckoutThankYou } from "@/components/checkout/checkout-thank-you";
import type { CheckoutApiEnvironment } from "@/lib/checkout-api-environment";
import {
  fetchMerchantPaymentReceipt,
  merchantReceiptPagePath,
} from "@/lib/merchant-receipt";

/** Never trusts the URL: "successful" is shown only if the backend confirms it. */
export async function CheckoutSuccessRoute({
  transferId,
  environment,
}: {
  transferId: string;
  environment: CheckoutApiEnvironment;
}) {
  const payment = await fetchMerchantPaymentReceipt(
    transferId,
    environment
  ).catch(() => null);

  let content = <CheckoutConfirming />;
  if (payment?.status === "SUCCESSFUL") {
    content = (
      <CheckoutThankYou
        amount={payment.amount}
        merchantName={payment.serviceName?.trim()}
        receiptHref={merchantReceiptPagePath(transferId, environment)}
      />
    );
  } else if (payment?.status === "FAILED" || payment?.status === "EXPIRED") {
    content = <CheckoutNotPaid />;
  }

  return (
    <CheckoutResultPage sandbox={environment === "sandbox"}>
      {content}
    </CheckoutResultPage>
  );
}
