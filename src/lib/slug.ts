/*
  Turns a name into a URL-friendly "slug":
    "Rose Bouquet (Large)"  ->  "rose-bouquet-large"

  Names written only in Bangla (or emoji) have no a–z letters, so they
  would produce an empty slug. In that case we fall back to "item-" plus
  a short random code, and Nitu can still type her own slug.
*/
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  const slug = input
    .normalize("NFKD") // splits "é" into "e" + accent...
    .replace(/[̀-ͯ]/g, "") // ...then drops the accent
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

  return slug || `item-${Math.random().toString(36).slice(2, 8)}`;
}
