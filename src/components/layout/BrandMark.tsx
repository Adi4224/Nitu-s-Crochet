import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

/** Logo: a little yarn ball + the business name. Placeholder until Nitu chooses a logo. */
export function BrandMark() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label={`${siteConfig.name} — home`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="16" fill="var(--color-rose)" />
        <path d="M9 13 Q 22 18, 26 35 M14 7 Q 30 14, 32 30 M6 22 Q 18 22, 20 36" stroke="var(--color-rose-deep)" strokeWidth="1.6" fill="none" opacity="0.6" />
        <path d="M34 26 C 38 30, 38 36, 33 38" stroke="var(--color-sage-deep)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
      <span className="font-serif text-xl leading-none text-ink transition-colors group-hover:text-rose-deep sm:text-2xl">
        {siteConfig.name}
      </span>
    </Link>
  );
}
