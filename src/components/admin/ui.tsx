import { AlertCircle, CheckCircle2 } from "lucide-react";

/*
  Small, plain building blocks shared by admin pages.
  (No "use client": these have no interactivity, so they work anywhere.)
*/

export const inputClass =
  "mt-1 block w-full rounded-xl border border-linen bg-surface px-4 py-3 text-base text-ink placeholder:text-muted/60 focus:border-rose-deep focus:outline-none aria-[invalid=true]:border-rose-deep";

export const labelClass = "text-sm font-semibold text-ink";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Success (green) or error (pink) message. role="status"/"alert" makes screen readers announce it. */
export function FormAlert({ ok, message }: { ok: boolean; message: string }) {
  if (!message) return null;
  return ok ? (
    <p role="status" className="flex items-start gap-2 rounded-xl bg-sage-light px-4 py-3 text-sm font-semibold text-sage-deep">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {message}
    </p>
  ) : (
    <p role="alert" className="flex items-start gap-2 rounded-xl bg-blush px-4 py-3 text-sm font-semibold text-rose-deep">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {message}
    </p>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm font-semibold text-rose-deep">
      {message}
    </p>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-surface p-5 shadow-soft sm:p-6 ${className}`}>{children}</div>;
}
