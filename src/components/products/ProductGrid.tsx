import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

type Props = { products: Product[]; categories: Category[] };

/** Responsive grid: 1 column on phones, 2 on tablets, 3–4 on desktops. */
export function ProductGrid({ products, categories }: Props) {
  const nameById = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} className="grid">
          <ProductCard
            product={product}
            categoryName={product.categoryId ? (nameById.get(product.categoryId) ?? null) : null}
          />
        </li>
      ))}
    </ul>
  );
}
