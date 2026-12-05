import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink, Mail, MessageCircle, Pencil, Phone } from "lucide-react";
import { getAdminEnquiry } from "@/lib/data/admin";
import { UUID_PATTERN } from "@/lib/admin/action-result";
import { formatBdt, formatDateTime, whatsappLink } from "@/lib/format";
import { toWhatsAppNumber } from "@/lib/phone";
import { siteConfig } from "@/lib/site-config";
import { Card } from "@/components/admin/ui";
import { StatusPicker } from "./StatusPicker";
import { DeleteEnquiry } from "./DeleteEnquiry";

export const metadata: Metadata = { title: "Enquiry" };

/* /admin/enquiries/[id] — one enquiry: customer details, message, status, contact buttons. */
export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  const result = await getAdminEnquiry(id);
  if (!result) notFound();
  const { enquiry, product } = result;

  // A friendly, editable starting message — Nitu can change it in WhatsApp before sending.
  const greeting = `Hello ${enquiry.customerName}, thank you for your enquiry about "${enquiry.productNameSnapshot}" at ${siteConfig.name}.`;
  const whatsapp = whatsappLink(toWhatsAppNumber(enquiry.phone), greeting);

  return (
    <>
      <Link href="/admin/enquiries" className="mb-2 inline-flex items-center gap-1 py-3 text-sm font-semibold text-muted hover:text-rose-deep">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> All enquiries
      </Link>

      <div className="mb-6">
        <h1 className="font-serif text-3xl text-ink">{enquiry.customerName}</h1>
        <p className="mt-1 text-sm text-muted">Received {formatDateTime(enquiry.createdAt)}</p>
      </div>

      <div className="space-y-6">
        <Card>
          <h2 className="mb-3 font-serif text-xl text-ink">Status</h2>
          <StatusPicker enquiryId={enquiry.id} status={enquiry.status} />
          <p className="mt-3 text-xs text-muted">Changing the status doesn&apos;t notify the customer — it&apos;s just for your own tracking.</p>
        </Card>

        <Card>
          <h2 className="mb-4 font-serif text-xl text-ink">Contact the customer</h2>
          <div className="flex flex-wrap gap-3">
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-sage-deep px-5 py-3 text-sm font-semibold text-on-accent hover:bg-sage-deeper"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> Message on WhatsApp
              </a>
            )}
            <a
              href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full border border-linen bg-surface px-5 py-3 text-sm font-semibold text-ink hover:border-rose-deep"
            >
              <Phone className="h-4 w-4" aria-hidden="true" /> Call {enquiry.phone}
            </a>
            {enquiry.email && (
              <a
                href={`mailto:${enquiry.email}`}
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-linen bg-surface px-5 py-3 text-sm font-semibold text-ink hover:border-rose-deep"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {/* break-all lets a very long email wrap instead of pushing the page sideways */}
                <span className="min-w-0 break-all">{enquiry.email}</span>
              </a>
            )}
          </div>
          <p className="mt-3 text-xs text-muted">WhatsApp opens with a greeting you can edit before sending.</p>
        </Card>

        <Card>
          <h2 className="mb-3 font-serif text-xl text-ink">Their message</h2>
          {enquiry.message ? (
            <p className="whitespace-pre-line leading-relaxed text-ink">{enquiry.message}</p>
          ) : (
            <p className="text-sm text-muted">No message — just the enquiry about the product.</p>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-serif text-xl text-ink">Product</h2>
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="font-semibold text-muted">Name</dt>
            <dd className="text-ink">{enquiry.productNameSnapshot}</dd>
            <dt className="font-semibold text-muted">Price when asked</dt>
            <dd className="text-ink">{formatBdt(enquiry.productPriceSnapshot)}</dd>
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            {enquiry.productId && product ? (
              <>
                <Link
                  href={`/admin/products/${enquiry.productId}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-linen px-4 py-2 text-sm font-semibold text-ink hover:border-rose-deep"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Edit product
                </Link>
                {product.isVisible && (
                  <Link
                    href={`/products/${product.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-full border border-linen px-4 py-2 text-sm font-semibold text-sage-deep hover:border-sage-deep"
                  >
                    View on shop <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </>
            ) : (
              <p className="text-sm text-muted">This product has since been deleted. The name and price above are what the customer saw.</p>
            )}
          </div>
        </Card>

        <Card className="border border-rose/30">
          <h2 className="font-serif text-xl text-ink">Spam or a mistake?</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Delete it permanently. For finished enquiries, use “Closed” instead.</p>
          <DeleteEnquiry id={enquiry.id} customerName={enquiry.customerName} />
        </Card>
      </div>
    </>
  );
}
