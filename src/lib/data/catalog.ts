import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, Product } from "@/lib/types";
import { mapProduct, PRODUCT_COLUMNS } from "./mappers";

/*
  DATA ACCESS LAYER (storefront)
  ------------------------------
  Pages call these functions; only this file knows about Supabase.

  How it works:
   1. loadCatalog() fetches ALL categories and visible products in two queries.
   2. It's marked "use cache": Next.js keeps the result and reuses it instead
      of asking the database on every visit.
      - cacheTag("catalog") lets the admin dashboard (Phase 3) say
        "the catalogue changed, refresh now".
      - cacheLife("minutes") also refreshes it automatically about once a
        minute, so edits made directly in the Supabase dashboard show up too.
   3. The small helper functions below filter that cached result.

  For a shop with tens or hundreds of products this is simpler and faster
  than a separate query per page.

  Security: the public client can only see visible products (RLS), AND we
  filter by is_visible here too. Two locks are better than one.
*/

export const CATALOG_CACHE_TAG = "catalog";

async function loadCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
  "use cache";
  cacheTag(CATALOG_CACHE_TAG);
  cacheLife("minutes");

  const supabase = createPublicClient();

  const [categoriesResult, productsResult] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, description")
      .order("display_order")
      .order("name"),
    supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("is_visible", true)
      .order("created_at", { ascending: false }),
  ]);

  // If the database can't be reached, fail loudly rather than show an empty shop.
  if (categoriesResult.error) throw new Error(`Could not load categories: ${categoriesResult.error.message}`);
  if (productsResult.error) throw new Error(`Could not load products: ${productsResult.error.message}`);

  const products: Product[] = productsResult.data.map(mapProduct);

  return { categories: categoriesResult.data, products };
}

// ---- Public helpers (same names and results as in Phase 1) ----------

export async function getCategories(): Promise<Category[]> {
  return (await loadCatalog()).categories;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

/** Visible products, newest first, optionally filtered by category slug. */
export async function getVisibleProducts(categorySlug?: string): Promise<Product[]> {
  const { categories, products } = await loadCatalog();
  const visible = products.filter((p) => p.isVisible);
  if (!categorySlug) return visible;
  const category = categories.find((c) => c.slug === categorySlug);
  return category ? visible.filter((p) => p.categoryId === category.id) : [];
}

/** Featured AND visible. A hidden product never shows, even if featured. */
export async function getFeaturedProducts(): Promise<Product[]> {
  return (await getVisibleProducts()).filter((p) => p.isFeatured);
}

/** Returns null for unknown OR hidden products, so hidden pages 404. */
export async function getVisibleProductBySlug(slug: string): Promise<Product | null> {
  return (await getVisibleProducts()).find((p) => p.slug === slug) ?? null;
}

/** Number of visible products per category id (for the category cards). */
export async function getVisibleProductCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const p of await getVisibleProducts()) {
    if (p.categoryId) counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1;
  }
  return counts;
}
