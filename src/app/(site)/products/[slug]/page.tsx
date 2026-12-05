import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock, MessageSquareText, Tag } from "lucide-react";
import { getCategories, getVisibleProductBySlug, getVisibleProducts } from "@/lib/data/catalog";
import { formatBdt, formatEstimatedDays } from "@/lib/format";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PlaceholderNote } from "@/components/ui/PlaceholderNote";
import { FloralSprig } from "@/components/ui/decor";
import { EnquiryForm } from "./EnquiryForm";

/*
  PRODUCT DETAILS  ( /products/[slug] )
  [slug] is a "dynamic segment": /products/heart-keychain gives slug = "heart-keychain".

  generateStaticParams tells Next.js which slugs exist, so these pages are
  pre-built as static HTML (very fast). Only VISIBLE products are listed.
*/
export async function generateStaticParams() {
  const products = await getVisibleProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getVisibleProductBySlug(slug);
  return product ? { title: product.name, description: product.description.slice(0, 155) } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getVisibleProductBySlug(slug);
  // Unknown OR hidden product -> show the 404 page.
  if (!product) notFound();

  const categories = await getCategories();
  const category = categories.find((c) => c.id === product.categoryId) ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/catalogue" className="mb-3 inline-flex items-center gap-1 py-3 text-sm font-semibold text-muted hover:text-rose-deep">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back to catalogue
      </Link>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          {category && (
            <Link
              href={`/catalogue?category=${category.slug}`}
              className="inline-flex items-center gap-1.5 py-2 text-xs font-bold uppercase tracking-[0.15em] text-sage-deep hover:text-rose-deep"
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              {category.name}
            </Link>
          )}
          <h1 className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl">{product.name}</h1>
          <FloralSprig className="mt-3 h-6 w-24" />

          <p className="mt-5 text-3xl font-bold text-rose-deep">{formatBdt(product.priceBdt)}</p>

          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-sage-light/70 p-4">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-sage-deep" aria-hidden="true" />
            <div>
              <p className="font-semibold text-ink">Estimated production time: {formatEstimatedDays(product.estimatedDays).toLowerCase()}</p>
              <p className="text-sm text-muted">This is an estimate for making the piece, not a guaranteed delivery date.</p>
            </div>
          </div>

          <div className="mt-6 whitespace-pre-line leading-relaxed text-ink/90">{product.description}</div>

          {product.isPlaceholder && (
            <div className="mt-5">
              <PlaceholderNote>
                This is a sample listing with an illustration, not a photo of a real product. It will be replaced with
                Nitu&apos;s own work.
              </PlaceholderNote>
            </div>
          )}

          <ButtonLink href="#enquire" className="mt-8 w-full sm:w-auto">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" /> Enquire about this piece
          </ButtonLink>
        </div>
      </div>

      {/* Enquiry form — saves to Nitu's admin inbox */}
      <section id="enquire" className="relative mt-16 scroll-mt-24 rounded-3xl border border-linen bg-cream/60 p-6 sm:p-10" aria-labelledby="enquire-heading">
        <h2 id="enquire-heading" className="mb-5 font-serif text-2xl text-ink">
          Enquire about this piece
        </h2>
        <EnquiryForm productId={product.id} productName={product.name} priceBdt={product.priceBdt} />
      </section>
    </div>
  );
}
