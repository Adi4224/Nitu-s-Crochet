import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getAdminCategories } from "@/lib/data/admin";
import { Card, PageHeader } from "@/components/admin/ui";
import { ProductForm } from "../ProductForm";
import { createProduct } from "../actions";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const categories = await getAdminCategories();

  return (
    <>
      <Link href="/admin/products" className="mb-2 inline-flex items-center gap-1 py-3 text-sm font-semibold text-muted hover:text-rose-deep">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> All products
      </Link>
      <PageHeader title="Add a product" description="Fill in the details first. You'll add photos on the next screen." />
      <Card>
        <ProductForm action={createProduct} categories={categories} submitLabel="Create product" />
      </Card>
    </>
  );
}
