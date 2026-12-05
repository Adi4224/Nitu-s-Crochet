import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

/*
  /admin/login — there is deliberately no "sign up" page.
  Admin accounts are created by the site owner in the Supabase dashboard.
*/
export default function LoginPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-sm px-4 py-16">
      <p className="mb-6 text-center font-serif text-xl text-ink">{siteConfig.name}</p>
      <div className="rounded-3xl bg-surface p-6 shadow-soft sm:p-8">
        <h1 className="font-serif text-2xl text-ink">Sign in</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Shop owner access only.</p>
        <LoginForm />
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/" className="font-semibold text-sage-deep hover:text-rose-deep">
          ← Back to the shop
        </Link>
      </p>
    </main>
  );
}
