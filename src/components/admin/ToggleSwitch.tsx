"use client";
/*
  An on/off switch that saves immediately (used for Visible / Featured).
  useOptimistic flips the switch instantly; if saving fails, React puts it
  back and we show the error.
*/
import { useOptimistic, useState, useTransition } from "react";

type Props = {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => Promise<string | void>;
  hideLabel?: boolean;
  /** Fuller name for screen readers, e.g. "Visible: Rose Bouquet", when many switches share a label. */
  accessibleLabel?: string;
};

export function ToggleSwitch({ label, checked, onChange, hideLabel = false, accessibleLabel }: Props) {
  const [optimistic, setOptimistic] = useOptimistic(checked);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    const next = !optimistic;
    setError(null);
    startTransition(async () => {
      setOptimistic(next);
      const result = await onChange(next);
      if (result) setError(result);
    });
  }

  return (
    <div className="inline-flex flex-col items-start">
      <button
        type="button"
        role="switch"
        aria-checked={optimistic}
        aria-label={accessibleLabel ?? (hideLabel ? label : undefined)}
        onClick={toggle}
        disabled={pending}
        className="group inline-flex items-center gap-2 text-sm font-semibold text-ink disabled:opacity-70"
      >
        <span
          className={`relative inline-block h-6 w-11 shrink-0 rounded-full transition-colors ${
            optimistic ? "bg-sage-deep" : "bg-linen"
          }`}
        >
          <span
            className={`absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              optimistic ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </span>
        {!hideLabel && label}
      </button>
      {error && (
        <span role="alert" className="mt-1 text-xs font-semibold text-rose-deep">
          {error}
        </span>
      )}
    </div>
  );
}
