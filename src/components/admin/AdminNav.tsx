"use client";
/*
  Admin navigation tabs. Client Component because it reads the current URL
  to highlight the active tab. On phones the tabs scroll sideways.
*/
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderTree, LayoutDashboard, MessageSquareText, ShoppingBag } from "lucide-react";

const tabs = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquareText },
];

export function AdminNav() {
  return <AdminTabs pathname={usePathname()} />;
}

export function AdminTabs({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname !== null && (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <nav aria-label="Dashboard" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-1">
        {tabs.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isActive(href) ? "bg-rose-deep text-on-accent" : "text-ink hover:bg-blush"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
