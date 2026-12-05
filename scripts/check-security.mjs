/*
  SECURITY CHECK — acts as an anonymous stranger who has the public key
  (anyone can find it in the website's code) and tries things they must
  NOT be allowed to do. Every check should say PASS.

  Run with:  node scripts/check-security.mjs

  It reads .env.local and never prints your key. It doesn't change any data:
  every write it attempts is expected to be refused.
*/
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((line) => line.includes("=") && !line.trim().startsWith("#"))
    .map((line) => [line.slice(0, line.indexOf("=")).trim(), line.slice(line.indexOf("=") + 1).trim()]),
);

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false },
});

let failures = 0;
function report(name, passed, detail) {
  if (!passed) failures++;
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}

// --- Things a visitor SHOULD be able to do ---------------------------
{
  const { data, error } = await supabase.from("products").select("slug, is_visible");
  report("Visitor can read products", !error && data.length > 0, error?.message ?? `${data.length} rows`);
  report("...and every product they see is visible", !error && data.every((p) => p.is_visible));
}
{
  const { data, error } = await supabase.from("categories").select("id");
  report("Visitor can read categories", !error && data.length > 0, error?.message ?? `${data.length} rows`);
}

// --- Hidden data must be invisible -----------------------------------
{
  const { data, error } = await supabase.from("products").select("slug").eq("is_visible", false);
  report("Visitor cannot see hidden products, even when asking for them", !error && data.length === 0, error?.message ?? `${data.length} rows`);
}
{
  const { data, error } = await supabase
    .from("product_images")
    .select("id, products!inner(is_visible)")
    .eq("products.is_visible", false);
  report("Visitor cannot see photos of hidden products", !!error || data.length === 0, error ? "refused" : `${data?.length} rows`);
}

// --- Private tables must be completely closed ------------------------
for (const table of ["enquiries", "admins"]) {
  const { data, error } = await supabase.from(table).select("*").limit(1);
  report(`Visitor cannot read ${table}`, !!error || data.length === 0, error ? "refused" : `${data.length} rows`);
}

// --- Writes must all be refused --------------------------------------
{
  const { error } = await supabase.from("categories").insert({ name: "Hacked", slug: "hacked-test" });
  report("Visitor cannot create categories", !!error, error ? "refused" : "INSERTED!");
}
{
  const { data, error } = await supabase.from("products").update({ price_bdt: 1 }).neq("slug", "").select("id");
  report("Visitor cannot change prices", !!error || data.length === 0, error ? "refused" : `${data.length} rows changed`);
}
{
  const { data, error } = await supabase.from("products").delete().neq("slug", "").select("id");
  report("Visitor cannot delete products", !!error || data.length === 0, error ? "refused" : `${data.length} rows deleted`);
}
{
  const { error } = await supabase.from("enquiries").insert({
    product_name_snapshot: "x", product_price_snapshot: 1, customer_name: "x", phone: "+8801000000000",
  });
  report("Visitor cannot write enquiries directly (Phase 4 adds a checked route)", !!error, error ? "refused" : "INSERTED!");
}
{
  const { error } = await supabase.from("admins").insert({ user_id: "00000000-0000-0000-0000-000000000000" });
  report("Visitor cannot make themselves an admin", !!error, error ? "refused" : "INSERTED!");
}

// --- The enquiry "door" (submit_enquiry, from migration 0003) ---------
{
  // A product that doesn't exist (or is hidden) must be refused — nothing is saved.
  const { error } = await supabase.rpc("submit_enquiry", {
    p_product_id: "00000000-0000-0000-0000-000000000000",
    p_customer_name: "Security test",
    p_phone: "+8801000000000",
    p_email: null,
    p_message: null,
  });
  const missingFunction = error?.message?.includes("Could not find the function");
  report(
    "Enquiries for unknown/hidden products are refused",
    !!error && error.message.includes("product_unavailable"),
    missingFunction ? "run migration 0003 first" : (error?.message ?? "ACCEPTED!"),
  );
}
{
  // Even with a real visible product, bad data is refused by the database itself.
  const { data: product } = await supabase.from("products").select("id").limit(1).maybeSingle();
  if (product) {
    const { error } = await supabase.rpc("submit_enquiry", {
      p_product_id: product.id,
      p_customer_name: "Security test",
      p_phone: "not-a-phone-number",
      p_email: null,
      p_message: null,
    });
    report("Enquiries with an invalid phone are refused by the database", !!error, error ? "refused" : "ACCEPTED!");
  }
}

// --- Storage ---------------------------------------------------------
{
  const file = new Blob([new Uint8Array([137, 80, 78, 71])], { type: "image/png" });
  const { error } = await supabase.storage.from("product-images").upload(`security-test-${Date.now()}.png`, file);
  report("Visitor cannot upload photos", !!error, error ? "refused" : "UPLOADED!");
}
{
  const { data, error } = await supabase.storage.from("product-images").list();
  report("Visitor cannot list the photo bucket", !!error || data.length === 0, error ? "refused" : `${data.length} files`);
}

// --- The admin-check function must not be callable from outside ------
{
  const { error } = await supabase.schema("private").rpc("is_admin");
  report("Private functions are not exposed to the internet", !!error, error ? "not reachable" : "REACHABLE!");
}

console.log(failures === 0 ? "\nAll security checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
