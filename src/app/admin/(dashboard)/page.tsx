import Link from "next/link";
import { Eye, EyeOff, FolderTree, Inbox, MessageSquareMore, Plus, ShoppingBag } from "lucide-react";
import { getAdminStats } from "@/lib/data/admin";
import { getAdminUser } from "@/lib/auth";
import { Card, PageHeader } from "@/components/admin/ui";

/*
  /admin — overview. The layout has already checked that this is an admin.
*/
export default async function AdminOverviewPage() {
  const [stats, admin] = await Promise.all([getAdminStats(), getAdminUser()]);

  const tiles = [
    { label: "Total products", value: stats.totalProducts, icon: ShoppingBag, href: "/admin/products" },
    { label: "Visible", value: stats.visibleProducts, icon: Eye, href: "/admin/products", hint: "Shown on the shop" },
    { label: "Hidden", value: stats.hiddenProducts, icon: EyeOff, href: "/admin/products", hint: "Not shown publicly" },
    { label: "Categories", value: stats.totalCategories, icon: FolderTree, href: "/admin/categories" },
    { label: "New enquiries", value: stats.newEnquiries, icon: Inbox, href: "/admin/enquiries", hint: "Not yet answered" },
    { label: "Pending enquiries", value: stats.pendingEnquiries, icon: MessageSquareMore, href: "/admin/enquiries", hint: "Contacted, awaiting a decision" },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        description={admin?.email ? `Signed in as ${admin.email}` : undefined}
        action={
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-3 text-sm font-semibold text-on-accent hover:bg-rose-deeper"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add a product
          </Link>
        }
      />

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {tiles.map(({ label, value, icon: Icon, href, hint }) => (
          <li key={label}>
            <Link href={href} className="block h-full rounded-3xl bg-surface p-5 shadow-soft transition-shadow hover:shadow-lift">
              <Icon className="h-5 w-5 text-sage-deep" aria-hidden="true" />
              <p className="mt-3 font-serif text-3xl text-ink">{value}</p>
              <p className="text-sm font-semibold text-ink">{label}</p>
              {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
            </Link>
          </li>
        ))}
      </ul>

      <Card className="mt-8">
        <h2 className="font-serif text-xl text-ink">Quick tips</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li>New products start <strong>hidden</strong>. Add photos, then switch on <em>Visible</em> when ready.</li>
          <li><em>Featured</em> products appear on the homepage — but only if they are also visible.</li>
          <li>Products marked <em>Sample</em> are placeholders. Replace their photos and text, then untick <em>Sample</em>.</li>
          <li>Changes appear on the shop straight away. Use <em>View shop</em> (top right) to check.</li>
        </ul>
      </Card>
    </>
  );
}
