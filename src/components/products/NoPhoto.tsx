/*
  Shown when a product has no photos yet, instead of an empty box.
  The parent decides the size; this just fills it.
*/
export function NoPhoto({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-cream text-muted" role="img" aria-label="Photo coming soon">
      <svg viewBox="0 0 40 40" className={compact ? "h-10 w-10" : "h-16 w-16"} aria-hidden="true">
        <circle cx="20" cy="20" r="14" fill="var(--color-blush)" stroke="var(--color-rose)" strokeWidth="1.5" />
        <path d="M10 14 Q 22 18, 25 33 M14 8 Q 29 14, 31 28 M7 22 Q 18 22, 20 34" stroke="var(--color-rose)" strokeWidth="1.3" fill="none" />
      </svg>
      <span className={compact ? "text-xs" : "text-sm"}>Photo coming soon</span>
    </div>
  );
}
