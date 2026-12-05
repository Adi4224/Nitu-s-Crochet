import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Landscape } from "@/components/scene/Landscape";

/*
  STOREFRONT LAYOUT — wraps every public page in the (site) folder.
  "(site)" in brackets is a route group: it organises files without
  appearing in the URL (app/(site)/about/page.tsx is still /about).

  The countryside <Landscape> sits fixed behind everything. Page content
  is on a soft translucent "paper" layer (.site-main in globals.css) so
  text stays readable; the homepage hero opts out to show the scene.
*/
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Landscape />
      <SiteHeader />
      <main id="main" className="site-main flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
