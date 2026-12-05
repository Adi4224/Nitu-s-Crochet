import Link from "next/link";
import type { Category } from "@/lib/types";

/*
  Category filter as plain links (/catalogue?category=plushies).
  No JavaScript needed, works with the back button, and filtered views
  can be shared as a link.
*/
type Props = { categories: Category[]; activeSlug: string | null };

export function CategoryFilter({ categories, activeSlug }: Props) {
  const options = [{ slug: null, name: "All" }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))];

  return (
    <nav aria-label="Filter by category" className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {options.map((option) => {
          const active = option.slug === activeSlug;
          return (
            <li key={option.slug ?? "all"}>
              <Link
                href={option.slug ? `/catalogue?category=${option.slug}` : "/catalogue"}
                aria-current={active ? "page" : undefined}
                className={`inline-block whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-rose-deep bg-rose-deep text-on-accent"
                    : "border-linen bg-surface text-ink hover:border-rose hover:text-rose-deep"
                }`}
              >
                {option.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
