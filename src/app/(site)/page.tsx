import Image from "next/image";
import { ArrowRight, Hand, HeartHandshake, MessageSquareText } from "lucide-react";
import { getCategories, getFeaturedProducts, getVisibleProducts } from "@/lib/data/catalog";
import { Hero } from "@/components/home/Hero";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ContactOptions } from "@/components/contact/ContactOptions";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PlaceholderNote } from "@/components/ui/PlaceholderNote";
import { FloralCorner } from "@/components/ui/decor";

/*
  HOMEPAGE  ( / )
  The page itself is short: it just stacks the sections in order.
*/
export default function HomePage() {
  return (
    <>
      {/* The hero sits directly on the landscape… */}
      <Hero />
      {/* …everything after it sits on a soft "paper" layer for easy reading. */}
      <div className="page-veil">
        <Introduction />
        <CategoryShowcase />
        <FeaturedProducts />
        <CataloguePreview />
        <CreatorTeaser />
        <ContactSection />
      </div>
    </>
  );
}

function Introduction() {
  const points = [
    { icon: Hand, title: "Made by hand", text: "Every piece is crocheted stitch by stitch, so no two are exactly alike." },
    { icon: MessageSquareText, title: "Enquire first", text: "Send an enquiry about a piece you love. There is no online checkout." },
    { icon: HeartHandshake, title: "A personal reply", text: "Nitu reviews each request and gets in touch if she can make it for you." },
  ];
  return (
    <section className="border-y border-linen bg-ivory">
      <ul className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        {points.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush text-rose-deep">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-lg text-ink">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function FeaturedProducts() {
  const [products, categories] = await Promise.all([getFeaturedProducts(), getCategories()]);
  if (products.length === 0) return null;

  return (
    <section className="bg-blush/40 py-16 sm:py-20" aria-labelledby="featured-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading id="featured-heading" eyebrow="Featured" title="Favourites from the hook" />
        <ProductGrid products={products} categories={categories} />
      </div>
    </section>
  );
}

async function CataloguePreview() {
  const [products, categories] = await Promise.all([getVisibleProducts(), getCategories()]);
  // Show non-featured pieces here so the homepage doesn't repeat itself.
  const preview = products.filter((p) => !p.isFeatured).slice(0, 4);
  if (preview.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20" aria-labelledby="preview-heading">
      <SectionHeading id="preview-heading" eyebrow="From the catalogue" title="More little treasures" />
      <ProductGrid products={preview} categories={categories} />
      <div className="mt-10 text-center">
        <ButtonLink href="/catalogue" variant="secondary">
          See the full catalogue <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </section>
  );
}

function CreatorTeaser() {
  return (
    <section className="relative overflow-hidden bg-sage-light/60 py-16 sm:py-20" aria-labelledby="creator-heading">
      <FloralCorner className="pointer-events-none absolute -right-8 -top-6 h-44 w-44 rotate-180 opacity-40" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-[2fr_3fr]">
        <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-full border-8 border-ivory shadow-soft">
          <Image src="/placeholders/custom-rose.svg" alt="Placeholder illustration — Nitu's photo will go here" fill sizes="320px" className="object-cover" />
        </div>
        <div>
          <SectionHeading id="creator-heading" eyebrow="Meet the maker" title="Hello, I'm Nitu" align="left" />
          <p className="-mt-4 text-base leading-relaxed text-muted">
            [Placeholder] A short introduction from Nitu will go here — how she started crocheting, what she loves
            to make, and what makes her pieces special.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <ButtonLink href="/about" variant="sage">
              Read her story
            </ButtonLink>
            <PlaceholderNote>Waiting for Nitu&apos;s own words and photo.</PlaceholderNote>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20" aria-labelledby="contact-heading">
      <SectionHeading
        id="contact-heading"
        eyebrow="Say hello"
        title="Questions or custom ideas?"
        intro="Reach out any time. Nitu will reply personally."
      />
      <ContactOptions />
    </section>
  );
}
