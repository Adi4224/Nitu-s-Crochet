"use server";
/*
  CATEGORY SERVER ACTIONS — run only on the server.
  Each one: 1) checks the user is an admin, 2) validates input,
  3) writes to the database (RLS checks admin again), 4) refreshes the shop.
*/
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CATALOG_CACHE_TAG } from "@/lib/data/catalog";
import { slugify, SLUG_PATTERN } from "@/lib/slug";
import { type ActionResult, UNIQUE_VIOLATION, UUID_PATTERN } from "@/lib/admin/action-result";

type CategoryInput = { name: string; slug: string; description: string };

function readCategoryForm(formData: FormData) {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    description: String(formData.get("description") ?? "").trim(),
  };
  const fieldErrors: Record<string, string> = {};

  if (!values.name) fieldErrors.name = "Please enter a name.";
  else if (values.name.length > 80) fieldErrors.name = "Keep the name under 80 characters.";

  const slug = values.slug || slugify(values.name);
  if (!SLUG_PATTERN.test(slug) || slug.length > 80) {
    fieldErrors.slug = "Use only lowercase letters, numbers and single dashes (e.g. crochet-flowers).";
  }
  if (values.description.length > 500) fieldErrors.description = "Keep the description under 500 characters.";

  const input: CategoryInput = { name: values.name, slug, description: values.description };
  return { values, input, fieldErrors };
}

function failure(message: string, values: Record<string, string>, fieldErrors?: Record<string, string>): ActionResult {
  return { ok: false, message, values, fieldErrors };
}

export async function createCategory(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const { values, input, fieldErrors } = readCategoryForm(formData);
  if (Object.keys(fieldErrors).length) return failure("Please fix the highlighted fields.", values, fieldErrors);

  const supabase = await createClient();
  // Put new categories at the end of the list.
  const { data: last } = await supabase
    .from("categories")
    .select("display_order")
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("categories").insert({ ...input, display_order: (last?.display_order ?? 0) + 1 });
  if (error) {
    if (error.code === UNIQUE_VIOLATION) return failure("That web address is already used by another category.", values, { slug: "Already in use." });
    return failure(`Could not create the category: ${error.message}`, values);
  }

  updateTag(CATALOG_CACHE_TAG);
  return { ok: true, message: `Category “${input.name}” created.` };
}

export async function updateCategory(id: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) return { ok: false, message: "Unknown category." };
  const { values, input, fieldErrors } = readCategoryForm(formData);
  if (Object.keys(fieldErrors).length) return failure("Please fix the highlighted fields.", values, fieldErrors);

  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").update(input).eq("id", id).select("id");
  if (error) {
    if (error.code === UNIQUE_VIOLATION) return failure("That web address is already used by another category.", values, { slug: "Already in use." });
    return failure(`Could not save: ${error.message}`, values);
  }
  if (!data.length) return failure("This category no longer exists.", values);

  updateTag(CATALOG_CACHE_TAG);
  return { ok: true, message: "Saved.", values };
}

/**
 * Deleting a category is safe: the database sets its products' category
 * to "none" (ON DELETE SET NULL), so no product is lost or broken.
 * Returns an error message, or nothing on success.
 */
export async function deleteCategory(id: string): Promise<string | void> {
  await requireAdmin();
  if (!UUID_PATTERN.test(id)) return "Unknown category.";

  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return `Could not delete: ${error.message}`;

  updateTag(CATALOG_CACHE_TAG);
}
