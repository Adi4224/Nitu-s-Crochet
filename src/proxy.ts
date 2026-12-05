import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/*
  PROXY (called "middleware" before Next.js 16)
  Runs before matching requests reach a page.

  We only run it on /admin. The public storefront never uses login
  sessions, so it stays fully cacheable and never sends cookies.
*/
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
