import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Inbox } from "lucide-react";
import { getAdminEnquiries, getEnquiryCounts } from "@/lib/data/admin";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/types";
import { ENQUIRY_STATUS_INFO } from "@/lib/enquiry-status";
import { formatDateTime } from "@/lib/format";
import { FormAlert, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Enquiries" };

/* /admin/enquiries  or  /admin/enquiries?status=new */
export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const { status: rawStatus, deleted } = await searchParams;
  // Only accept a known status from the URL; anything else shows "All".
  const status = ENQUIRY_STATUSES.find((s) => s === rawStatus) as EnquiryStatus | undefined;

  const [enquiries, counts] = await Promise.all([getAdminEnquiries(status), getEnquiryCounts()]);

  const tabs = [
    { key: "all", label: "All", href: "/admin/enquiries", count: counts.all },
    ...ENQUIRY_STATUSES.map((s) => ({ key: s, label: ENQUIRY_STATUS_INFO[s].label, href: `/admin/enquiries?status=${s}`, count: counts[s] })),
  ];
  const activeKey = status ?? "all";

  return (
    <>
      <PageHeader title="Enquiries" description="Requests from customers. Nothing is accepted until you decide." />

      {deleted === "1" && (
        <div className="mb-6">
          <FormAlert ok message="Enquiry deleted." />
        </div>
      )}

      <nav aria-label="Filter by status" className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2">
          {tabs.map((tab) => (
            <li key={tab.key}>
              <Link
                href={tab.href}
                aria-current={tab.key === activeKey ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  tab.key === activeKey ? "border-rose-deep bg-rose-deep text-on-accent" : "border-linen bg-surface text-ink hover:border-rose"
                }`}
              >
                {tab.label}
                <span className={`rounded-full px-2 py-0.5 text-xs ${tab.key === activeKey ? "bg-white/20" : "bg-cream"}`}>{tab.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {enquiries.length === 0 ? (
        <div className="rounded-3xl bg-surface p-10 text-center shadow-soft">
          <Inbox className="mx-auto h-10 w-10 text-sage" aria-hidden="true" />
          <p className="mt-3 font-serif text-xl text-ink">{status ? `No ${ENQUIRY_STATUS_INFO[status].label.toLowerCase()} enquiries` : "No enquiries yet"}</p>
          <p className="mt-1 text-sm text-muted">New enquiries from the product pages will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {enquiries.map((enquiry) => {
            const info = ENQUIRY_STATUS_INFO[enquiry.status];
            return (
              <li key={enquiry.id}>
                <Link
                  href={`/admin/enquiries/${enquiry.id}`}
                  className={`flex items-center gap-4 rounded-3xl bg-surface p-4 shadow-soft transition-shadow hover:shadow-lift sm:p-5 ${
                    enquiry.status === "new" ? "ring-2 ring-rose/40" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${info.badgeClass}`}>{info.label}</span>
                      <span className="text-xs text-muted">{formatDateTime(enquiry.createdAt)}</span>
                    </div>
                    <p className="mt-1 truncate font-semibold text-ink">{enquiry.customerName}</p>
                    <p className="truncate text-sm text-muted">About: {enquiry.productNameSnapshot}</p>
                    {enquiry.message && <p className="mt-1 line-clamp-1 text-sm text-ink/80">“{enquiry.message}”</p>}
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
