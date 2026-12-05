/*
  Phone number helpers.

  We store numbers exactly as the customer typed them (keeps "+880" and
  their formatting), but we also need to:
   - check they look like a real phone number, and
   - turn them into the international digits WhatsApp needs.

  Bangladeshi mobile numbers are usually written as 01XXXXXXXXX (11 digits).
  Internationally that's 880 + the number without its leading 0.
*/

/** Same rule as the database: optional +, then digits, spaces, dashes, brackets. */
const ALLOWED_CHARACTERS = /^\+?[0-9 ()-]{6,30}$/;

export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function isValidPhone(phone: string): boolean {
  const digits = phoneDigits(phone);
  return ALLOWED_CHARACTERS.test(phone.trim()) && digits.length >= 7 && digits.length <= 15;
}

/**
 * International number for wa.me links, e.g.
 *   "01712-345678"      -> "8801712345678"
 *   "+880 1712 345678"  -> "8801712345678"
 *   "00447700900123"    -> "447700900123"
 */
export function toWhatsAppNumber(phone: string): string {
  const trimmed = phone.trim();
  let digits = phoneDigits(trimmed);

  if (trimmed.startsWith("+")) return digits; // already international
  if (digits.startsWith("00")) return digits.slice(2); // "00" international prefix
  if (digits.startsWith("880")) return digits; // already has Bangladesh code
  if (digits.startsWith("0") && digits.length === 11) digits = `88${digits}`; // local BD mobile: 01XXXXXXXXX
  return digits;
}
