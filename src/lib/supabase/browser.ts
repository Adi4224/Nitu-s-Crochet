import { createBrowserClient } from "@supabase/ssr";

/*
  BROWSER CLIENT — used only for uploading photos straight to Storage.

  It reads the same login cookie as the server, so Supabase knows the
  upload comes from the signed-in admin, and Storage's security rules
  (admins only) apply. The publishable key here is safe to be public.

  Why not upload through the server? Photos are large, and sending them
  browser → Supabase directly is faster and avoids server size limits.
*/
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

export const PRODUCT_IMAGES_BUCKET = "product-images";
