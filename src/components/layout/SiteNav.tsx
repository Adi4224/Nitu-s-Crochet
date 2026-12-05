"use client";
/*
  "use client" makes this a Client Component: it runs in the browser too,
  because it needs interactivity (opening/closing the mobile menu) and needs
  to know the current URL (to highlight the active link).
  Everything else in the header stays a Server Component.
*/
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/lib/site-config";

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`) || (href === "/catalogue" && pathname.startsWith("/products/"));
}

/** Reads the current URL. Must be inside <Suspense> (see SiteHeader). */
export function SiteNav() {
  return <NavMenu pathname={usePathname()} />;
}

/** The actual menu. Also used as the Suspense fallback (with pathname = null). */
export function NavMenu({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);

  // Let keyboard users close the open menu with the Escape key.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = (href: string) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      isActive(pathname, href) ? "bg-blush text-rose-deep" : "text-ink hover:text-rose-deep"
    }`;

  return (
    <>
      {/* Desktop / tablet links */}
      <nav aria-label="Main" className="hidden md:block">
        <ul className="flex items-center gap-1">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={linkClass(link.href)} aria-current={isActive(pathname, link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile menu button */}
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-blush md:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
      </button>

      {/* Mobile menu panel */}
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full border-b border-linen bg-ivory shadow-soft md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`block ${linkClass(link.href)} py-3 text-base`}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
