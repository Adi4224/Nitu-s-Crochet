import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { FloralCorner, StitchLine } from "@/components/ui/decor";

export function Hero() {
  return (
    // No background: the countryside landscape shows through here. At least
    // one screen tall, so the farmhouse and garden are visible on arrival.
    // "scene-hero" tells the page layout not to cover this part (globals.css).
    <section className="scene-hero relative min-h-[calc(100svh-4rem)] overflow-hidden sm:min-h-[calc(100svh-5rem)]">
      <FloralCorner className="pointer-events-none absolute -left-10 bottom-0 h-48 w-48 opacity-50 sm:h-64 sm:w-64" />
      {/* pb-[38svh] on phones/tablets: below the stacked photos, leave open
          sky so the farmhouse and garden can be seen before the page continues. */}
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-[38svh] sm:px-6 sm:pt-20 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="mb-4 inline-block rounded-full bg-sage-light px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-sage-deep">
            Handmade in {siteConfig.location}
          </p>
          <h1 className="font-serif text-4xl leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
            {siteConfig.tagline.split(",")[0]},
            <span className="block italic text-rose-deep">{siteConfig.tagline.split(",")[1]?.trim()}</span>
          </h1>
          <StitchLine className="my-6 h-2 w-40 text-rose" />
          <p className="max-w-md text-lg leading-relaxed text-muted">
            Crochet flowers, plushies, bags and little gifts — each one stitched by hand and made to order.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/catalogue">
              Browse the catalogue <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Get in touch
            </ButtonLink>
          </div>
        </div>

        {/* A playful collage of sample illustrations */}
        <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4" aria-hidden="true">
          <div className="relative aspect-[3/4] -rotate-2 overflow-hidden rounded-[2rem] shadow-lift">
            <Image src="/placeholders/flower-rose.svg" alt="" fill priority sizes="220px" className="object-cover" />
          </div>
          <div className="mt-10 grid gap-4">
            <div className="relative aspect-square rotate-2 overflow-hidden rounded-[2rem] shadow-soft">
              <Image src="/placeholders/plush-cream.svg" alt="" fill priority sizes="220px" className="object-cover" />
            </div>
            <div className="relative aspect-square -rotate-1 overflow-hidden rounded-[2rem] shadow-soft">
              <Image src="/placeholders/bag-sage.svg" alt="" fill sizes="220px" className="object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
