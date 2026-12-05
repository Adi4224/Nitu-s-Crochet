import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategories, getCategoryBySlug, getVisibleProducts } from "@/lib/data/catalog";
import { CategoryFilter } from "@/components/products/CategoryFilter";
import { ProductGrid } from "@/components/products/ProductGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Catalogue",
  description: "Browse handmade crochet flowers, plushies, bags, keychains and more.",
};

/*
  CATALOGUE  ( /catalogue  or  /catalogue?category=plushies )

  The heading is static, so Next.js can pre-build it.
  The product list depends on "?category=" in the URL, which is only known
  when a visitor arrives — so it sits inside <Suspense> with a skeleton
  fallback. (Required by this Next.js version's "Cache Components" mode.)
*/
export default function CataloguePage({ searchParams }: PageProps<"/catalogue">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Catalogue"
        title="Handmade pieces"
        intro="Every piece is made to order. Prices are in Bangladeshi Taka, and production times are estimates."
      />
      <Suspense fallback={<CatalogueSkeleton />}>
        <CatalogueResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CatalogueResults({ searchParams }: { searchParams: PageProps<"/catalogue">["searchParams"] }) {
  const { category } = await searchParams;
  // ?category could be missing, a string, or (if repeated) an array. Accept only a single string.
  const categorySlug = typeof category === "string" ? category : null;

  const [categories, activeCategory, products] = await Promise.all([
    getCategories(),
    categorySlug ? getCategoryBySlug(categorySlug) : Promise.resolve(null),
    getVisibleProducts(categorySlug ?? undefined),
  ]);

  return (
    <>
      <CategoryFilter categories={categories} activeSlug={activeCategory?.slug ?? null} />

      <div className="mt-8">
        {categorySlug && !activeCategory ? (
          <EmptyState message="We couldn't find that category." />
        ) : products.length === 0 ? (
          <EmptyState message="No pieces in this category yet. Check back soon!" />
        ) : (
          <>
            <p className="mb-6 text-sm text-muted" aria-live="polite">
              Showing {products.length} {products.length === 1 ? "piece" : "pieces"}
              {activeCategory ? ` in ${activeCategory.name}` : ""}
            </p>
            <ProductGrid products={products} categories={categories} />
          </>
        )}
      </div>
    </>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-linen bg-cream/50 px-6 py-16 text-center">
      <p className="font-serif text-xl text-ink">{message}</p>
      <ButtonLink href="/catalogue" variant="secondary" className="mt-6">
        View all pieces
      </ButtonLink>
    </div>
  );
}

function CatalogueSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading products">
      <div className="flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 w-28 animate-pulse rounded-full bg-cream" />
        ))}
      </div>
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-cream" />
        ))}
      </div>
    </div>
  );
}
