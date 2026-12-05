import Link from "next/link";
import { navLinks, siteConfig } from "@/lib/site-config";
import { StitchLine } from "@/components/ui/decor";
import { BrandMark } from "./BrandMark";

export function SiteFooter() {
  // Only show social links that have actually been configured.
  const socials = [
    { label: "Facebook", href: siteConfig.social.facebookUrl },
    { label: "Instagram", href: siteConfig.social.instagramUrl },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="mt-auto bg-cream">
      <StitchLine className="h-2 w-full text-rose/60" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <BrandMark />
          <p className="mt-3 font-serif italic text-muted">{siteConfig.tagline}</p>
          <p className="mt-2 text-sm text-muted">Handmade in {siteConfig.location}.</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Explore</h2>
          {/* py-2 makes each link a comfortable thumb-sized target on phones */}
          <ul className="mt-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-block py-2 text-sm text-ink hover:text-rose-deep">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Follow along</h2>
          {socials.length > 0 ? (
            <ul className="mt-1">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-sm text-ink hover:text-rose-deep">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Social links coming soon.</p>
          )}
        </div>
      </div>
      <div className="border-t border-linen px-4 py-5 text-center text-xs text-muted">
        Prices in Bangladeshi Taka (BDT). Production times are estimates. Enquiries are not confirmed orders.
        <br />© {siteConfig.name}
      </div>
    </footer>
  );
}
