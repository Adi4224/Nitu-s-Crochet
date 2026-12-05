"use client";
/*
  One category in the list: shows its details, with Edit (opens the form
  in place) and Delete (asks for confirmation first).
*/
import { useState } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import type { AdminCategory } from "@/lib/data/admin";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { CategoryForm } from "./CategoryForm";
import { deleteCategory, updateCategory } from "./actions";

export function CategoryRow({ category }: { category: AdminCategory }) {
  const [editing, setEditing] = useState(false);
  const count = category.productCount;

  return (
    <li className="rounded-3xl bg-surface p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-lg text-ink">{category.name}</h2>
          <p className="text-xs text-muted">
            /{category.slug} · {count} {count === 1 ? "product" : "products"}
          </p>
          {category.description && <p className="mt-1 text-sm text-muted">{category.description}</p>}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-expanded={editing}
            className="inline-flex items-center gap-1.5 rounded-full border border-linen px-4 py-2 text-sm font-semibold text-ink hover:border-rose-deep hover:text-rose-deep"
          >
            {editing ? <X className="h-4 w-4" aria-hidden="true" /> : <Pencil className="h-4 w-4" aria-hidden="true" />}
            {editing ? "Close" : "Edit"}
          </button>
          <ConfirmButton
            title={`Delete “${category.name}”?`}
            description={
              count > 0 ? (
                <>
                  <strong>{count}</strong> {count === 1 ? "product is" : "products are"} in this category.{" "}
                  {count === 1 ? "It" : "They"} will <strong>not</strong> be deleted —{" "}
                  {count === 1 ? "it'll" : "they'll"} become “uncategorised” and you can move{" "}
                  {count === 1 ? "it" : "them"} to another category later.
                </>
              ) : (
                "No products use this category. This can't be undone."
              )
            }
            onConfirm={() => deleteCategory(category.id)}
            ariaLabel={`Delete ${category.name}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-linen px-4 py-2 text-sm font-semibold text-rose-deep hover:border-rose-deep"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </ConfirmButton>
        </div>
      </div>

      {editing && (
        <div className="mt-5 border-t border-linen pt-5">
          <CategoryForm
            action={updateCategory.bind(null, category.id)}
            defaults={{ name: category.name, slug: category.slug, description: category.description }}
            submitLabel="Save changes"
          />
        </div>
      )}
    </li>
  );
}
