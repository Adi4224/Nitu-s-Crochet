import type { Metadata } from "next";
import { getAdminCategories } from "@/lib/data/admin";
import { Card, PageHeader } from "@/components/admin/ui";
import { CategoryForm } from "./CategoryForm";
import { CategoryRow } from "./CategoryRow";
import { createCategory } from "./actions";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <>
      <PageHeader title="Categories" description="Group your products so customers can browse by type." />

      <Card className="mb-8">
        <h2 className="mb-4 font-serif text-xl text-ink">Add a category</h2>
        <CategoryForm action={createCategory} submitLabel="Add category" />
      </Card>

      {categories.length === 0 ? (
        <p className="text-muted">No categories yet.</p>
      ) : (
        <ul className="space-y-4">
          {categories.map((category) => (
            <CategoryRow key={category.id} category={category} />
          ))}
        </ul>
      )}
    </>
  );
}
