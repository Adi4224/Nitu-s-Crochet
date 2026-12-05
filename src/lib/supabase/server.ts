import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

/*
  SIGNED-IN USER CLIENT — for admin pages and Server Actions.

  It reads the login session from the request cookies, so database queries
  run AS that user and RLS applies their permissions (e.g. admins can see
  hidden products and enquiries).

  Create a new one for every request; never share it between requests.
*/
export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseEnv();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components are not allowed to set cookies. That's OK:
          // src/proxy.ts refreshes the session cookie before the page renders.
          // (Server Actions CAN set cookies, so sign-in/out still work.)
        }
      },
    },
  });
}
