const RECEIPT_LOGO_KEY_PREFIX = "checkout-receipt-logo:";

/**
 * Remember the merchant logo for the receipt, which opens in a new tab. The
 * backend's receipt data has no logo, and taking one from the URL would let
 * anyone put their own image on a genuine receipt.
 */
export function stashReceiptLogo(transferId: string, logo: string | null) {
  if (!logo) return;
  try {
    localStorage.setItem(`${RECEIPT_LOGO_KEY_PREFIX}${transferId}`, logo);
  } catch {
    /* ignore quota / private mode */
  }
}

export function readStashedReceiptLogo(transferId: string): string | null {
  try {
    return localStorage.getItem(`${RECEIPT_LOGO_KEY_PREFIX}${transferId}`);
  } catch {
    return null;
  }
}
