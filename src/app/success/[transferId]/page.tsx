import { CheckoutSuccessRoute } from "@/lib/checkout-success-route";

export default async function CheckoutSuccessPage({
  params,
}: {
  params: Promise<{ transferId: string }>;
}) {
  const { transferId } = await params;
  return <CheckoutSuccessRoute transferId={transferId} environment="live" />;
}
