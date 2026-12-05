"use server";
/*
  PRODUCT + PHOTO SERVER ACTIONS — run only on the server.
  Every action: requireAdmin() → validate → write (RLS re-checks admin)
  → updateTag() so the shop shows the change straight away.
*/
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CATALOG_CACHE_TAG } from "@/lib/data/catalog";
import { slugify, SLUG_PATTERN } from "@/lib/slug";
import { type ActionResult, UNIQUE_VIOLATION, UUID_PATTERN } from "@/lib/admin/action-result";

const BUCKET = "product-images";

// ---------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------

function readProductForm(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const values = {
    name: text("name"),
    slug: text("slug").toLowerCase(),
    description: text("description"),
    price_bdt: text("price_bdt").replace(/,/g, ""), // allow "1,200"
    category_id: text("category_id"),
    estimated_days: text("estimated_days"),
    is_visible: formData.get("is_visible") === "on" ? "on" : "",
    is_featured: formData.get("is_featured") === "on" ? "on" : "",
    is_placeholder: formData.get("is_placeholder") === "on" ? "on" : "",
  };
  const fieldErrors: Record<string, string> = {};

  if (!values.name) fieldErrors.name = "Please enter a name.";
  else if (values.name.length > 120) fieldErrors.name = "Keep the name under 120 characters.";

  const slug = values.slug || slugify(values.name);
  if (!SLUG_PATTERN.test(slug) || slug.length > 80) {
    fieldErrors.slug = "Use only lowercase letters, numbers and single dashes (e.g. rose-bouquet).";
  }

  if (values.description.length > 5000) fieldErrors.description = "Keep the description under 5000 characters.";

  // Price: whole Taka or up to 2 decimals. Kept as TEXT and sent to the
  // database's exact numeric column, so it never passes through a float.
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(values.price_bdt)) {
    fieldErrors.price_bdt = "Enter a price in Taka, e.g. 1200 or 1200.50.";
  }

  if (values.category_id && !UUID_PATTERN.test(values.category_id)) fieldErrors.category_id = "Choose a category from the list.";

  const days = Number(values.estimated_days);
  if (!Number.isInteger(days) || days < 1 || days > 365) {
    fieldErrors.estimated_days = "Enter a whole number of days between 1 and 365.";
  }

  const row = {
    name: values.name,
    slug,
    description: values.description,
    price_bdt: values.price_bdt,
    category_id: values.category_id || null,
    estimated_days: days,
    is_visible: values.is_visible === "on",
    is_featured: values.is_featured === "on",
    is_placeholder: values.is_placeholder === "on",
  };
  return { values, row, fieldErrors };
}

function failure(message: string, values: Record<string, string>, fieldErrors?: Record<string, string>): ActionResult {
  return { ok: false, message, values, fieldErrors };
}

function databaseFailure(error: { code?: string; message: string }, values: Record<string, string>): ActionResult {
  if (error.code === UNIQUE_VIOLATION) {
    return failure("Another product already uses that web address.", values, { slug: "Already in use — try another." });
  }
  return failure(`Could not save: ${error.message}`, values);
}

// ---------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------

export async function createProduct(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const { values, row, fieldErrors } = readProductForm(formData);
  if (Object.keys(fieldErrors).length) return failure("Please fix the highlighted fields.", values, fieldErrors);

  const supabase = await createClient();
  const { data, error } = await supabase.from("products").insert(row).select("id").single();
  if (error) return databaseFailure(error, values);

  updateTag(CATALOG_CACHE_TAG);
  // Go straight to the edit page so Nitu can add photos next.
  redirect(`/admin/products/${data.id}?created=1`);
}

export async function updateProduct(id: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) return { ok: false, message: "Unknown product." };
  const { values, row, fieldErrors } = readProductForm(formData);
  if (Object.keys(fieldErrors).length) return failure("Please fix the highlighted fields.", values, fieldErrors);

  const supabase = await createClient();
  const { data, error } = await supabase.from("products").update(row).eq("id", id).select("id");
  if (error) return databaseFailure(error, values);
  if (!data.length) return failure("This product no longer exists.", values);

  updateTag(CATALOG_CACHE_TAG);
  return { ok: true, message: "Changes saved.", values };
}

/** Quick switches on the product list. Returns an error message, or nothing on success. */
export async function setProductFlag(id: string, flag: "is_visible" | "is_featured", value: boolean): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) return "Unknown product.";
  if (flag !== "is_visible" && flag !== "is_featured") return "Unknown setting.";

  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ [flag]: value }).eq("id", id);
  if (error) return `Could not save: ${error.message}`;
  updateTag(CATALOG_CACHE_TAG);
}

/**
 * Deletes the product. The database removes its photo rows automatically
 * (ON DELETE CASCADE); here we also delete the photo FILES from Storage.
 * Enquiries about it are kept (their product link becomes empty, and they
 * still have the saved name and price).
 */
export async function deleteProduct(id: string): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) return "Unknown product.";

  const supabase = await createClient();
  const { data: images } = await supabase.from("product_images").select("storage_path").eq("product_id", id);

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return `Could not delete: ${error.message}`;

  const paths = (images ?? []).map((i) => i.storage_path).filter((p): p is string => Boolean(p));
  if (paths.length) {
    const { error: storageError } = await supabase.storage.from(BUCKET).remove(paths);
    // The product is already gone; leftover files are harmless, so just log it.
    if (storageError) console.error("Product deleted but some photo files were not removed:", storageError.message);
  }

  updateTag(CATALOG_CACHE_TAG);
  redirect("/admin/products?deleted=1");
}

// ---------------------------------------------------------------------
// Photos
// ---------------------------------------------------------------------

/**
 * Called AFTER the browser has uploaded a photo to Storage. Records it in
 * the database. We build the public URL here on the server rather than
 * trusting a URL sent by the browser.
 */
export async function addProductImage(productId: string, storagePath: string): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(productId)) return "Unknown product.";

  // Only accept paths in this product's own folder, named the way our uploader names them.
  const expected = new RegExp(`^products/${productId}/[0-9a-f-]{36}\\.(webp|jpg)$`);
  if (!expected.test(storagePath)) return "Unexpected photo location.";

  const supabase = await createClient();
  const { data: product } = await supabase.from("products").select("name").eq("id", productId).maybeSingle();
  if (!product) return "This product no longer exists.";

  const { data: last } = await supabase
    .from("product_images")
    .select("display_order")
    .eq("product_id", productId)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const publicUrl = supabase.storage.from(BUCKET).getPublicUrl(storagePath).data.publicUrl;

  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    image_url: publicUrl,
    storage_path: storagePath,
    alt_text: `Photo of ${product.name}`,
    display_order: (last?.display_order ?? -1) + 1,
  });
  if (error) {
    // Don't leave an unused file behind.
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return `Could not save the photo: ${error.message}`;
  }

  updateTag(CATALOG_CACHE_TAG);
}

export async function deleteProductImage(imageId: string): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(imageId)) return "Unknown photo.";

  const supabase = await createClient();
  const { data: image, error } = await supabase.from("product_images").delete().eq("id", imageId).select("storage_path").maybeSingle();
  if (error) return `Could not remove the photo: ${error.message}`;
  if (!image) return "This photo was already removed.";

  // Placeholder illustrations live in the website's /public folder (no storage_path) — nothing to delete there.
  if (image.storage_path) {
    const { error: storageError } = await supabase.storage.from(BUCKET).remove([image.storage_path]);
    if (storageError) console.error("Photo row deleted but file not removed:", storageError.message);
  }

  updateTag(CATALOG_CACHE_TAG);
}

/** Saves a new photo order. The first photo is the cover shown on product cards. */
export async function reorderProductImages(productId: string, orderedImageIds: string[]): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(productId) || !orderedImageIds.every((id) => UUID_PATTERN.test(id))) return "Unknown photo.";

  const supabase = await createClient();
  const { data: current, error } = await supabase.from("product_images").select("id").eq("product_id", productId);
  if (error) return `Could not reorder: ${error.message}`;

  // The list must be exactly this product's photos — no more, no fewer.
  const currentIds = new Set(current.map((r) => r.id));
  if (currentIds.size !== orderedImageIds.length || !orderedImageIds.every((id) => currentIds.has(id))) {
    return "The photos changed in the meantime. Please refresh the page and try again.";
  }

  const results = await Promise.all(
    orderedImageIds.map((id, index) => supabase.from("product_images").update({ display_order: index }).eq("id", id)),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) return `Could not reorder: ${failed.error.message}`;

  updateTag(CATALOG_CACHE_TAG);
}
