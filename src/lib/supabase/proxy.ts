import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

/*
  Keeps the admin's login session fresh.

  Supabase logins use a short-lived access token plus a refresh token.
  On each admin request, this checks the token and, if it has expired,
  gets a new one and writes the updated cookie onto BOTH the request
  (so the page sees it) and the response (so the browser stores it).

  It does NOT decide who may see admin pages — every admin page and
  action re-checks that itself (see src/lib/auth.ts).
*/
export async function updateSession(request: NextRequest) {
  const { url, publishableKey } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // "Don't cache this" headers, so a CDN never serves one person's
        // session cookie to someone else.
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Must run before anything else: this is what triggers the refresh.
  await supabase.auth.getClaims();

  return response;
}
