"use client";
import { Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteProduct } from "../actions";

export function DeleteProduct({ id, name, photoCount }: { id: string; name: string; photoCount: number }) {
  return (
    <ConfirmButton
      title={`Delete “${name}”?`}
      description={
        <>
          This removes the product and its {photoCount} {photoCount === 1 ? "photo" : "photos"} for good. Any enquiries
          about it are kept. If you only want to take it off the shop for now, switch off <strong>Visible</strong> instead.
        </>
      }
      confirmLabel="Delete product"
      onConfirm={() => deleteProduct(id)}
      className="inline-flex items-center gap-2 rounded-full border border-rose/60 px-5 py-2.5 text-sm font-semibold text-rose-deep hover:border-rose-deep hover:bg-blush"
    >
      <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete product
    </ConfirmButton>
  );
}
