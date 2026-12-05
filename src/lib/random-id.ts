/*
  Makes a random ID like "3f2b8c1e-9a4d-4e6f-b2a1-7c5d9e0f1a2b" (a UUID v4),
  used to name uploaded photo files so they never clash.

  Why not just crypto.randomUUID()? Browsers only offer it on "secure"
  pages (https:// or localhost). Testing on a phone over the local network
  (http://192.168.x.x) isn't secure, so it's missing there.
  crypto.getRandomValues() works everywhere, so we fall back to it.
*/
export function randomId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4 (random)
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // standard UUID variant
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
