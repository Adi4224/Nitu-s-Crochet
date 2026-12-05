"use client";
/*
  A form's submit button that disables itself and shows a spinner while
  the form is being saved, so Nitu can see something is happening and
  can't accidentally submit twice. useFormStatus reads the parent <form>.
*/
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

type Props = { children: React.ReactNode; pendingText?: string; variant?: "primary" | "secondary"; className?: string };

export function SubmitButton({ children, pendingText = "Saving…", variant = "primary", className = "" }: Props) {
  const { pending } = useFormStatus();
  const styles =
    variant === "primary"
      ? "bg-rose-deep text-on-accent hover:bg-rose-deeper"
      : "border border-linen bg-surface text-ink hover:border-rose-deep hover:text-rose-deep";

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors disabled:opacity-70 ${styles} ${className}`}
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {pending ? pendingText : children}
    </button>
  );
}
