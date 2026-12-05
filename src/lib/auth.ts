import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/*
  WHO IS THE ADMIN?
  -----------------
  Two checks, both required:
   1. Logged in — getClaims() cryptographically verifies the login token.
      (Never trust getSession() on the server: it doesn't verify anything.)
   2. Listed in the `admins` table — being logged in alone is not enough.

  Every admin page and every admin Server Action must call requireAdmin().
  Hiding links or the /admin URL is NOT security; this check is.
  (And even if this check were skipped, the database's RLS rules would
  still refuse non-admins. Two locks.)

  `cache()` makes repeated calls during one request reuse the first answer.
*/

export type AdminUser = { userId: string; email: string | null; role: string };

export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  // Checking a login token compares its expiry with the current time.
  // io() tells Next.js "this must happen per request" so it never tries to
  // pre-build (prerender) a page with someone's login baked in.
  await io();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;

  const userId = data.claims.sub;
  const { data: admin } = await supabase.from("admins").select("role").eq("user_id", userId).maybeSingle();
  if (!admin) return null;

  return {
    userId,
    email: typeof data.claims.email === "string" ? data.claims.email : null,
    role: admin.role,
  };
});

/** Use at the top of admin pages/actions. Sends non-admins to the login page. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return admin;
}
