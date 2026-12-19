export const PAYER_IP_HEADER = "payer-ip";

/**
 * Payer's IP as seen by the hosting proxy, as a header for backend calls.
 * The pay routes run on our server, so without this the backend sees the
 * server's IP instead. Vercel overwrites these headers, so clients can't spoof them.
 */
export function payerIpHeaders(request: Request): Record<string, string> {
  const ip =
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return ip ? { [PAYER_IP_HEADER]: ip } : {};
}
