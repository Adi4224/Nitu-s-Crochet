"use client";
/*
  A button that asks "Are you sure?" before doing something that can't be
  undone (like deleting). Uses the browser's built-in <dialog> element,
  which handles keyboard focus and the Escape key for us.
*/
import { useId, useRef, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

type Props = {
  /** What happens after "Yes". Returns an error message, or nothing on success. */
  onConfirm: () => Promise<string | void>;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  children: React.ReactNode; // the trigger button's content
  className?: string;
  ariaLabel?: string;
};

export function ConfirmButton({ onConfirm, title, description, confirmLabel = "Delete", children, className = "", ariaLabel }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const titleId = useId(); // unique per button, so several dialogs on one page don't clash

  function confirm() {
    setError(null);
    startTransition(async () => {
      const result = await onConfirm();
      if (result) setError(result);
      else dialogRef.current?.close();
    });
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className={className} aria-label={ariaLabel}>
        {children}
      </button>

      <dialog
        ref={dialogRef}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-surface p-6 text-ink shadow-lift backdrop:bg-black/50"
        aria-labelledby={titleId}
      >
        <h2 id={titleId} className="font-serif text-xl">
          {title}
        </h2>
        <div className="mt-2 text-sm leading-relaxed text-muted">{description}</div>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-blush px-4 py-3 text-sm font-semibold text-rose-deep">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={pending}
            className="rounded-full border border-linen px-5 py-2.5 text-sm font-semibold hover:border-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-rose-deeper disabled:opacity-70"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
