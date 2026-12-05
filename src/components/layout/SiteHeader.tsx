import { Suspense } from "react";
import { BrandMark } from "./BrandMark";
import { NavMenu, SiteNav } from "./SiteNav";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-linen/80 bg-ivory/90 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-6">
        <BrandMark />
        {/*
          Next.js pre-builds pages ahead of time. The current URL isn't known
          then, so the nav that reads it sits in <Suspense>. The fallback is the
          same menu, just without the active-link highlight.
        */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Suspense fallback={<NavMenu pathname={null} />}>
            <SiteNav />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
