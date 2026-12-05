import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ENQUIRY_STATUSES, type Category, type Enquiry, type EnquiryStatus, type Product } from "@/lib/types";
import { mapProduct, PRODUCT_COLUMNS } from "./mappers";

/*
  ADMIN DATA ACCESS
  -----------------
  Reads for the dashboard. Unlike the storefront (catalog.ts), these:
   - run AS the signed-in user (cookie-based client), so RLS lets an admin
     see hidden products too,
   - are NOT cached: Nitu should always see the latest data,
   - each start with requireAdmin(), so even if a page forgot to check,
     a non-admin gets sent to the login page.
*/

export type AdminCategory = Category & { productCount: number };

export type AdminStats = {
  totalProducts: number;
  visibleProducts: number;
  hiddenProducts: number;
  totalCategories: number;
  newEnquiries: number;
  pendingEnquiries: number;
};

/** Counts for the overview page. `head: true` asks for the count only, not the rows. */
export async function getAdminStats(): Promise<AdminStats> {
  await requireAdmin();
  const supabase = await createClient();
  const count = { count: "exact" as const, head: true };

  const [total, visible, categories, newEnq, pendingEnq] = await Promise.all([
    supabase.from("products").select("id", count),
    supabase.from("products").select("id", count).eq("is_visible", true),
    supabase.from("categories").select("id", count),
    supabase.from("enquiries").select("id", count).eq("status", "new"),
    supabase.from("enquiries").select("id", count).eq("status", "contacted"),
  ]);

  const firstError = [total, visible, categories, newEnq, pendingEnq].find((r) => r.error)?.error;
  if (firstError) throw new Error(`Could not load dashboard counts: ${firstError.message}`);

  return {
    totalProducts: total.count ?? 0,
    visibleProducts: visible.count ?? 0,
    hiddenProducts: (total.count ?? 0) - (visible.count ?? 0),
    totalCategories: categories.count ?? 0,
    newEnquiries: newEnq.count ?? 0,
    pendingEnquiries: pendingEnq.count ?? 0,
  };
}

/** All products, visible AND hidden, newest first. */
export async function getAdminProducts(): Promise<Product[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data.map(mapProduct);
}

/** One product by id (visible or hidden), or null if it doesn't exist. */
export async function getAdminProduct(id: string): Promise<Product | null> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select(PRODUCT_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load product: ${error.message}`);
  return data ? mapProduct(data) : null;
}

/** Categories with how many products (visible or hidden) use each one. */
export async function getAdminCategories(): Promise<AdminCategory[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, products(count)")
    .order("display_order")
    .order("name");
  if (error) throw new Error(`Could not load categories: ${error.message}`);

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    // Supabase returns the related count as [{ count: n }].
    productCount: (row.products as unknown as { count: number }[])?.[0]?.count ?? 0,
  }));
}

// ---------------------------------------------------------------------
// Enquiries
// ---------------------------------------------------------------------

const ENQUIRY_COLUMNS =
  "id, product_id, product_name_snapshot, product_price_snapshot, customer_name, phone, email, message, status, created_at, updated_at";

type EnquiryRow = {
  id: string;
  product_id: string | null;
  product_name_snapshot: string;
  product_price_snapshot: number | string;
  customer_name: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
};

function mapEnquiry(row: EnquiryRow): Enquiry {
  return {
    id: row.id,
    productId: row.product_id,
    productNameSnapshot: row.product_name_snapshot,
    productPriceSnapshot: Number(row.product_price_snapshot),
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Enquiries, newest first, optionally filtered by status. */
export async function getAdminEnquiries(status?: EnquiryStatus): Promise<Enquiry[]> {
  await requireAdmin();
  const supabase = await createClient();
  let query = supabase.from("enquiries").select(ENQUIRY_COLUMNS).order("created_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load enquiries: ${error.message}`);
  return data.map(mapEnquiry);
}

/** How many enquiries have each status (for the filter tabs). */
export async function getEnquiryCounts(): Promise<Record<EnquiryStatus | "all", number>> {
  await requireAdmin();
  const supabase = await createClient();
  const results = await Promise.all(
    ENQUIRY_STATUSES.map((status) => supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", status)),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(`Could not count enquiries: ${failed.error.message}`);

  const counts = Object.fromEntries(ENQUIRY_STATUSES.map((s, i) => [s, results[i].count ?? 0])) as Record<EnquiryStatus, number>;
  return { ...counts, all: Object.values(counts).reduce((a, b) => a + b, 0) };
}

/** One enquiry, plus whether its product still exists (and its current slug). */
export async function getAdminEnquiry(id: string): Promise<{ enquiry: Enquiry; product: { slug: string; isVisible: boolean } | null } | null> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("enquiries").select(ENQUIRY_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load enquiry: ${error.message}`);
  if (!data) return null;

  const enquiry = mapEnquiry(data);
  let product: { slug: string; isVisible: boolean } | null = null;
  if (enquiry.productId) {
    const { data: p } = await supabase.from("products").select("slug, is_visible").eq("id", enquiry.productId).maybeSingle();
    if (p) product = { slug: p.slug, isVisible: p.is_visible };
  }
  return { enquiry, product };
}
