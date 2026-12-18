import type { Locale } from "@/lib/translations";

/**
 * The backend sends ISO dates for payment links, but locale strings for other
 * payments: "18/12/2026, 14:30:00" (day first) or "12/18/2026, 2:30:00 PM"
 * (month first). `new Date()` would silently read the first kind as month/day.
 */
export function parseReceiptDate(value: unknown): Date | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const text = value.trim();

  const match = text.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?)?$/i
  );
  if (!match) {
    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? undefined : date;
  }

  const [, first, second, year, h = "0", min = "0", sec = "0", meridiem] = match;
  const monthFirst = !!meridiem;
  const month = Number(monthFirst ? first : second);
  const day = Number(monthFirst ? second : first);
  const hour = meridiem
    ? (Number(h) % 12) + (meridiem.toUpperCase() === "PM" ? 12 : 0)
    : Number(h);
  if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
  return new Date(
    Date.UTC(Number(year), month - 1, day, hour, Number(min), Number(sec))
  );
}

export function formatReceiptPaidDate(
  value: string | undefined,
  locale: Locale
): string | undefined {
  return parseReceiptDate(value)?.toLocaleDateString(
    locale === "fr" ? "fr-FR" : "en-GB",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Africa/Douala",
    }
  );
}

/** Short display id similar to Stripe receipt numbers (e.g. ABCD-6054). */
export function formatReceiptNumber(transferId: string): string {
  const clean = transferId.replace(/\s/g, "");
  if (clean.length >= 8) {
    return `${clean.slice(0, 4)}-${clean.slice(-4)}`.toUpperCase();
  }
  return clean.toUpperCase();
}
