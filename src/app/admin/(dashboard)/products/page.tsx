import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminCategories, getAdminProducts } from "@/lib/data/admin";
import { FormAlert, PageHeader } from "@/components/admin/ui";
import { ProductListItem } from "./ProductListItem";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const [{ deleted }, products, categories] = await Promise.all([searchParams, getAdminProducts(), getAdminCategories()]);
  const nameById = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <>
      <PageHeader
        title="Products"
        description={`${products.length} in total, including hidden ones.`}
        action={
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-3 text-sm font-semibold text-on-accent hover:bg-rose-deeper"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add a product
          </Link>
        }
      />

      {deleted === "1" && (
        <div className="mb-6">
          <FormAlert ok message="Product deleted." />
        </div>
      )}

      {products.length === 0 ? (
        <p className="text-muted">No products yet. Add your first one!</p>
      ) : (
        <ul className="space-y-4">
          {products.map((product) => (
            <ProductListItem
              key={product.id}
              product={product}
              categoryName={product.categoryId ? (nameById.get(product.categoryId) ?? null) : null}
            />
          ))}
        </ul>
      )}
    </>
  );
}
