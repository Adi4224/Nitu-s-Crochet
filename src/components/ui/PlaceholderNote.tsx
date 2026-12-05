import { Info } from "lucide-react";

/*
  A small, honest label shown next to sample content so nobody mistakes
  placeholder text or illustrations for Nitu's real work.
*/
export function PlaceholderNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-start gap-2 rounded-xl border border-dashed border-rose/60 bg-blush/50 px-3 py-2 text-xs leading-relaxed text-muted">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-deep" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
