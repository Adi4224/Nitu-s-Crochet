import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

/*
  Shared by ALL /admin pages, including the login page.
  The dashboard chrome and the sign-in check live one level down, in
  app/admin/(dashboard)/layout.tsx, so the login page stays reachable.
*/
export const metadata: Metadata = {
  title: { default: "Dashboard", template: `%s · ${siteConfig.name} admin` },
  // Ask search engines not to list admin pages. (Not a security measure!)
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-full flex-1 flex-col bg-cream/40">{children}</div>;
}
