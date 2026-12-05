"use client";
import { Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteEnquiry } from "../actions";

export function DeleteEnquiry({ id, customerName }: { id: string; customerName: string }) {
  return (
    <ConfirmButton
      title="Delete this enquiry?"
      description={
        <>
          The enquiry from <strong>{customerName}</strong> will be removed for good. For real enquiries you&apos;ve
          finished with, choose <strong>Closed</strong> instead, so you keep a record.
        </>
      }
      confirmLabel="Delete enquiry"
      onConfirm={() => deleteEnquiry(id)}
      className="inline-flex items-center gap-2 rounded-full border border-rose/60 px-5 py-2.5 text-sm font-semibold text-rose-deep hover:border-rose-deep hover:bg-blush"
    >
      <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete enquiry
    </ConfirmButton>
  );
}
