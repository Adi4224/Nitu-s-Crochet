import { Loader2 } from "lucide-react";

/*
  Shown instantly when Nitu taps an admin tab, while the page's data loads.
  Used by the loading.tsx files: Next.js automatically wraps each page in
  <Suspense> with this as the fallback.
*/
export function AdminLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite">
      <div className="mb-6 h-9 w-48 animate-pulse rounded-full bg-linen" />
      <p className="inline-flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {label}
      </p>
      <div className="mt-4 space-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-3xl bg-surface/70" />
        ))}
      </div>
    </div>
  );
}
