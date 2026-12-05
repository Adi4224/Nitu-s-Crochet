import type { Metadata } from "next";
import { Fraunces, Noto_Sans_Bengali, Nunito } from "next/font/google";
import { siteConfig } from "@/lib/site-config";
import { themeInitScript } from "@/lib/theme";
import { InlineScript } from "@/components/theme/InlineScript";
import "./globals.css";

/*
  ROOT LAYOUT — shared by EVERY page (storefront and admin).
  Only the essentials live here: <html>, <body>, fonts, global CSS, and the
  tiny script that applies the saved morning/night theme before the page
  is drawn. The storefront header/footer (and the landscape) live in
  app/(site)/layout.tsx and the admin chrome in app/admin/layout.tsx.

  next/font downloads the Google fonts at build time and serves them from
  our own domain (faster, and no visitor data sent to Google).
*/
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], display: "swap" });
// Fallback font for the Taka sign ৳ (Nunito/Fraunces don't include it).
// Its file only covers Bengali-script characters, so the browser downloads
// it only on pages that actually show ৳ — not preloaded on every page.
const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  weight: "variable",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme="morning" is the server's default; the script below may
    // switch it to "night" before the first paint. suppressHydrationWarning
    // tells React that this attribute is allowed to differ.
    <html
      lang="en"
      data-theme="morning"
      suppressHydrationWarning
      className={`${fraunces.variable} ${nunito.variable} ${notoBengali.variable} h-full antialiased`}
    >
      <head>
        <InlineScript html={themeInitScript} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-on-accent"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
