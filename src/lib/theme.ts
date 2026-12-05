/*
  MORNING / NIGHT THEME
  ---------------------
  The current theme is stored as an attribute on the <html> element:
      <html data-theme="morning">   or   <html data-theme="night">
  globals.css switches every colour (and the landscape) based on it.

  How a theme is chosen:
   1. If the visitor picked one before, use that (saved in localStorage).
   2. Otherwise follow their device setting (dark mode → night).
*/

export type Theme = "morning" | "night";

export const THEME_STORAGE_KEY = "nitus-crochet-theme";

/*
  Runs in <head> BEFORE the page is drawn (see app/layout.tsx), so a
  returning night-mode visitor never sees a flash of the morning theme.
  Kept tiny and wrapped in try/catch: localStorage can be blocked in
  private browsing, and then we simply fall back to the device setting.
*/
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="morning"&&t!=="night"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"night":"morning"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

/** Reads the theme currently on the page (browser only). */
export function getCurrentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "night" ? "night" : "morning";
}

/**
 * Switches theme, remembers the choice, and plays the morning ↔ night
 * transition. While "theme-transition" is on <html>, globals.css lets
 * colours fade gently instead of jumping.
 */
export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-transition");
  root.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked (e.g. private mode): the theme still changes for this visit.
  }
  window.clearTimeout(Number(root.dataset.themeTimer));
  root.dataset.themeTimer = String(window.setTimeout(() => root.classList.remove("theme-transition"), 2600));
}
