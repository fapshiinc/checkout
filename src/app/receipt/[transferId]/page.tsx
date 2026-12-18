import { generateReceiptMetadata } from "@/lib/generate-receipt-metadata";
import { MerchantReceiptRoute } from "@/lib/merchant-receipt-route";
import type { Metadata } from "next";

type Props = { params: Promise<{ transferId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { transferId } = await params;
  return generateReceiptMetadata({ transferId, environment: "live" });
}

export default async function MerchantReceiptPage({ params }: Props) {
  const { transferId } = await params;
  return <MerchantReceiptRoute transferId={transferId} environment="live" />;
}
