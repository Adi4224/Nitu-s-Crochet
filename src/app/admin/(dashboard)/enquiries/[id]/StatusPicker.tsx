"use client";
/*
  Buttons to change an enquiry's status. Saves immediately when tapped.
  useOptimistic highlights the new status straight away; if saving fails,
  it goes back and shows the error.
*/
import { useOptimistic, useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/types";
import { ENQUIRY_STATUS_INFO } from "@/lib/enquiry-status";
import { updateEnquiryStatus } from "../actions";

export function StatusPicker({ enquiryId, status }: { enquiryId: string; status: EnquiryStatus }) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function choose(next: EnquiryStatus) {
    if (next === optimisticStatus) return;
    setError(null);
    startTransition(async () => {
      setOptimisticStatus(next);
      const result = await updateEnquiryStatus(enquiryId, next);
      if (result) setError(result);
    });
  }

  return (
    <div>
      <div role="radiogroup" aria-label="Enquiry status" className="grid gap-2 sm:grid-cols-5">
        {ENQUIRY_STATUSES.map((s) => {
          const info = ENQUIRY_STATUS_INFO[s];
          const selected = s === optimisticStatus;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(s)}
              disabled={pending}
              className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors disabled:cursor-wait sm:flex-col sm:items-start ${
                selected ? "border-rose-deep bg-blush text-rose-deep" : "border-linen bg-surface text-ink hover:border-rose"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {selected && (pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />)}
                {info.label}
              </span>
              <span className="text-xs font-normal text-muted">{info.description}</span>
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-blush px-4 py-3 text-sm font-semibold text-rose-deep">
          {error}
        </p>
      )}
    </div>
  );
}
