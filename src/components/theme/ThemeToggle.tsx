"use client";
/*
  MORNING / NIGHT TOGGLE
  A switch: screen readers hear "Night mode, switch, on/off".
  Works with mouse, touch and keyboard (Tab, then Enter or Space).

  The theme itself lives on <html data-theme="…"> (see lib/theme.ts).
  useSyncExternalStore lets this button "watch" that attribute, so every
  toggle on the page (and other open tabs) always shows the right state.
*/
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { getCurrentTheme, setTheme, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

function subscribe(onChange: () => void) {
  // Re-render when <html data-theme> changes…
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // …and follow a choice made in another open tab.
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY && (e.newValue === "morning" || e.newValue === "night")) setTheme(e.newValue);
  };
  window.addEventListener("storage", onStorage);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  // On the server we can't know the visitor's theme, so we return null there
  // and draw a neutral button; the browser fills in the real state.
  const theme = useSyncExternalStore<Theme | null>(subscribe, getCurrentTheme, () => null);
  const isNight = theme === "night";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isNight}
      aria-label="Night mode"
      title={isNight ? "Switch to morning mode" : "Switch to night mode"}
      onClick={() => setTheme(isNight ? "morning" : "night")}
      className={`relative inline-flex h-9 w-[4.25rem] shrink-0 items-center justify-between rounded-full border border-linen bg-surface/80 px-2 text-muted shadow-soft transition-colors hover:border-rose ${className}`}
    >
      <Sun className={`relative z-10 h-4 w-4 transition-colors duration-500 ${theme === "morning" ? "text-[#b7791f]" : ""}`} aria-hidden="true" />
      <Moon className={`relative z-10 h-4 w-4 transition-colors duration-500 ${isNight ? "text-[#f6e7b0]" : ""}`} aria-hidden="true" />
      {/* Sliding knob behind the active icon */}
      <span
        aria-hidden="true"
        className={`absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full transition-all duration-500 ${
          theme === null ? "opacity-0" : isNight ? "left-[calc(100%-2.0rem)] bg-[#2c3460]" : "left-[0.2rem] bg-[#fde8b8]"
        }`}
      />
    </button>
  );
}
