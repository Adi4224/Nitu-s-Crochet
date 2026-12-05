import { ButtonLink } from "@/components/ui/ButtonLink";
import { FloralSprig } from "@/components/ui/decor";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Landscape } from "@/components/scene/Landscape";

/*
  Shown for unknown URLs and for hidden or missing products.
  It sits outside the (site) layout, so it adds the landscape, header and
  footer itself.
*/
export default function NotFound() {
  return (
    <>
      <Landscape />
      <SiteHeader />
      <main id="main" className="site-main flex-1">
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-deep">Page not found</p>
          <h1 className="mt-2 font-serif text-4xl text-ink">We dropped a stitch</h1>
          <FloralSprig className="mx-auto mt-3 h-6 w-24" />
          <p className="mt-4 text-muted">The page you&apos;re looking for doesn&apos;t exist or is no longer available.</p>
          <ButtonLink href="/catalogue" className="mt-8">
            Browse the catalogue
          </ButtonLink>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
