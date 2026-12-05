import type { Product } from "@/lib/types";

/*
  Converts database rows (snake_case) into our TypeScript shapes (camelCase).
  Shared by the storefront (catalog.ts) and the admin dashboard (admin.ts)
  so both read products the same way.
*/

export const PRODUCT_COLUMNS = `
  id, name, slug, description, price_bdt, category_id, estimated_days,
  is_visible, is_featured, is_placeholder, created_at, updated_at,
  product_images ( id, image_url, storage_path, alt_text, display_order )
`;

type ImageRow = {
  id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string;
  display_order: number;
};

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price_bdt: number | string;
  category_id: string | null;
  estimated_days: number;
  is_visible: boolean;
  is_featured: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
  product_images: ImageRow[] | null;
};

export function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    // Postgres numeric arrives as a number (or a string for huge values); normalise it.
    priceBdt: Number(row.price_bdt),
    categoryId: row.category_id,
    estimatedDays: row.estimated_days,
    isVisible: row.is_visible,
    isFeatured: row.is_featured,
    isPlaceholder: row.is_placeholder,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    images: [...(row.product_images ?? [])]
      .sort((a, b) => a.display_order - b.display_order)
      .map((img) => ({
        id: img.id,
        url: img.image_url,
        storagePath: img.storage_path,
        alt: img.alt_text || row.name,
        displayOrder: img.display_order,
      })),
  };
}
