import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, Loader2, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { siteConfig } from "@/lib/site-config";
import { AdminNav, AdminTabs } from "@/components/admin/AdminNav";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { signOut } from "../actions";

/*
  DASHBOARD LAYOUT — wraps every admin page except /admin/login.

  AdminGate checks "is this person an admin?" before showing any page.
  It is the FIRST lock, for a friendly experience. It is not the only one:
   - every admin data function and Server Action calls requireAdmin() again,
   - and the database's RLS rules refuse non-admins regardless.
*/
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-linen bg-surface">
        <div className="mx-auto max-w-5xl px-4 pt-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <Link href="/admin" className="font-serif text-lg text-ink">
              {siteConfig.name} <span className="text-sm text-muted">· admin</span>
            </Link>
            <div className="flex items-center gap-1">
              <ThemeToggle className="mr-1" />
              {/* aria-label gives these a name screen readers can always read,
                  even on phones where only the icon is shown. */}
              <Link
                href="/"
                target="_blank"
                aria-label="View shop (opens in a new tab)"
                className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-sage-deep hover:bg-sage-light"
              >
                <span className="hidden sm:inline">View shop</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-blush hover:text-rose-deep"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </div>
          </div>
          <div className="py-3">
            <Suspense fallback={<AdminTabs pathname={null} />}>
              <AdminNav />
            </Suspense>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Suspense fallback={<PageLoading />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </main>
    </>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // not an admin → redirected to /admin/login
  return <>{children}</>;
}

function PageLoading() {
  return (
    <p className="inline-flex items-center gap-2 text-muted" role="status">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
    </p>
  );
}
