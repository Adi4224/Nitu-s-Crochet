import Image from "next/image";
import Link from "next/link";
import { getCategories, getVisibleProductCounts, getVisibleProducts } from "@/lib/data/catalog";
import { SectionHeading } from "@/components/ui/SectionHeading";

/*
  An async Server Component: it fetches its own data on the server, so the
  browser receives finished HTML and no data-loading JavaScript.

  Each category card borrows the cover photo of one of its products,
  so Nitu doesn't have to upload separate category images.
*/
export async function CategoryShowcase() {
  const [categories, counts, products] = await Promise.all([
    getCategories(),
    getVisibleProductCounts(),
    getVisibleProducts(),
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20" aria-labelledby="categories-heading">
      <SectionHeading id="categories-heading" eyebrow="Shop by category" title="Something for every little moment" />
      <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
        {categories.map((category) => {
          const cover = products.find((p) => p.categoryId === category.id)?.images[0];
          const count = counts[category.id] ?? 0;
          return (
            <li key={category.id}>
              <Link
                href={`/catalogue?category=${category.slug}`}
                className="group block overflow-hidden rounded-3xl bg-surface shadow-soft transition-shadow hover:shadow-lift"
              >
                <div className="relative aspect-[4/3] bg-cream">
                  {cover && (
                    <Image
                      src={cover.url}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="font-serif text-base text-ink group-hover:text-rose-deep sm:text-lg">{category.name}</h3>
                  <p className="mt-1 hidden text-sm text-muted sm:block">{category.description}</p>
                  <p className="mt-1 text-xs font-semibold text-sage-deep">
                    {count} {count === 1 ? "piece" : "pieces"}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
