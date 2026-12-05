"use client";
/*
  Renders a <script> that runs while the page is first loading, without
  React's development warning about script tags. (Pattern from the
  Next.js guide "How to prevent flash before hydration".)

  On the server it's a real script (type="text/javascript"), so the browser
  runs it before the first paint. In the browser React marks it
  "text/plain" — it has already run, and must not run again.
  suppressHydrationWarning tells React that difference is intended.
*/
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
