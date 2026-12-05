/*
  Small formatting helpers used across the site.
*/

// Prices show the Bangladeshi Taka symbol: ৳1,200 (whole Taka) or ৳1,750.50
// (with paisa). We format only the number and put ৳ in front ourselves, so
// it looks the same everywhere. We never round a price the customer sees.
// (Display only — the stored prices are unchanged.)
export const TAKA_SYMBOL = "৳";

const wholeNumber = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 });
const paisaNumber = new Intl.NumberFormat("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatBdt(amount: number): string {
  const number = Number.isInteger(amount) ? wholeNumber.format(amount) : paisaNumber.format(amount);
  return `${TAKA_SYMBOL}${number}`;
}

// Always show dates in Bangladesh time, whatever time zone the server uses.
const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** e.g. "5 Dec 2026, 3:42 pm" (Bangladesh time) */
export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

export function formatEstimatedDays(days: number): string {
  return days === 1 ? "About 1 day" : `About ${days} days`;
}

/** Builds a wa.me link. Returns null if no number is configured. */
export function whatsappLink(number: string | null, message?: string): string | null {
  if (!number) return null;
  const digits = number.replace(/\D/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}
