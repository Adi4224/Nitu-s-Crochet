import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { getAdminCategories, getAdminProduct } from "@/lib/data/admin";
import { UUID_PATTERN } from "@/lib/admin/action-result";
import { Card, FormAlert, PageHeader } from "@/components/admin/ui";
import { ProductForm } from "../ProductForm";
import { updateProduct } from "../actions";
import { ImageManager } from "./ImageManager";
import { DeleteProduct } from "./DeleteProduct";

export const metadata: Metadata = { title: "Edit product" };

/* /admin/products/[id] — edit details, manage photos, delete. */
export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  if (!UUID_PATTERN.test(id)) notFound();

  const [product, categories] = await Promise.all([getAdminProduct(id), getAdminCategories()]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="mb-2 inline-flex items-center gap-1 py-3 text-sm font-semibold text-muted hover:text-rose-deep">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> All products
      </Link>

      <PageHeader
        title={product.name}
        description={product.isVisible ? "Visible on the shop" : "Hidden — customers can't see this product"}
        action={
          product.isVisible ? (
            <Link
              href={`/products/${product.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-linen bg-surface px-4 py-2 text-sm font-semibold text-sage-deep hover:border-sage-deep"
            >
              View on shop <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : undefined
        }
      />

      {created === "1" && (
        <div className="mb-6">
          <FormAlert ok message="Product created. Now add some photos below, then switch on “Visible” when it's ready." />
        </div>
      )}

      <div className="space-y-6">
        <Card>
          <h2 className="mb-1 font-serif text-xl text-ink">Photos</h2>
          <p className="mb-4 text-sm text-muted">The first photo is the cover. Use the arrows to change the order.</p>
          <ImageManager productId={product.id} images={product.images} />
        </Card>

        <Card>
          <h2 className="mb-4 font-serif text-xl text-ink">Details</h2>
          <ProductForm action={updateProduct.bind(null, product.id)} categories={categories} product={product} submitLabel="Save changes" />
        </Card>

        <Card className="border border-rose/30">
          <h2 className="font-serif text-xl text-ink">Delete this product</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Permanently removes it from the shop and the dashboard.</p>
          <DeleteProduct id={product.id} name={product.name} photoCount={product.images.length} />
        </Card>
      </div>
    </>
  );
}
