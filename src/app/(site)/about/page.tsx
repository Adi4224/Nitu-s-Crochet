import type { Metadata } from "next";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PlaceholderNote } from "@/components/ui/PlaceholderNote";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `About ${siteConfig.name} and the maker behind the stitches.`,
};

/*
  ABOUT  ( /about )
  All text here is placeholder. We do not invent Nitu's story —
  the [square-bracket] notes describe what she might write.
*/
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading as="h1" eyebrow="About" title="The hands behind the hook" />

      <div className="grid items-start gap-10 md:grid-cols-[2fr_3fr]">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[2rem] shadow-soft">
          <Image
            src="/placeholders/custom-sage.svg"
            alt="Placeholder illustration — Nitu's photo will go here"
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="space-y-5 leading-relaxed text-ink/90">
          <PlaceholderNote>Everything on this page is placeholder text until Nitu shares her own story.</PlaceholderNote>
          <h2 className="font-serif text-2xl text-ink">[How it started]</h2>
          <p>[Placeholder] When and how Nitu learned to crochet, and what first drew her to it.</p>
          <h2 className="font-serif text-2xl text-ink">[What she makes]</h2>
          <p>[Placeholder] The kinds of pieces she enjoys making most, her favourite yarns and colours.</p>
          <h2 className="font-serif text-2xl text-ink">[How ordering works]</h2>
          <p>
            Every piece is made by hand. Browse the catalogue, send an enquiry about anything you like, and Nitu will
            get in touch personally if she can make it for you. Production times are estimates, because handmade work
            takes the time it needs.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink href="/catalogue">Browse the catalogue</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Contact Nitu
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
