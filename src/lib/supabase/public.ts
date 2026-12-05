import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/*
  PUBLIC (visitor) CLIENT — for the storefront.

  It never reads cookies, so it always acts as an anonymous visitor.
  That's deliberate:
   - Database security (RLS) then guarantees it can only see visible
     products, no matter what the code asks for.
   - Because it doesn't depend on who is visiting, its results can be
     cached and the storefront pages can be pre-built (fast).
*/
export function createPublicClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
