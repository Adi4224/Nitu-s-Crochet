/*
  Shared data shapes.
  These mirror the database tables we will create in Phase 2, so when we
  swap mock data for Supabase the rest of the site does not need to change.
  (Database columns use snake_case; in TypeScript we use camelCase.)
*/

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type ProductImage = {
  id: string;
  url: string;
  alt: string;
  displayOrder: number;
  /** Path inside the Storage bucket; null for built-in placeholder illustrations. */
  storagePath: string | null;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Whole Taka for now. The database will use an exact NUMERIC type, never a float. */
  priceBdt: number;
  /** null = category was deleted; the product is kept and shown as "Uncategorised". */
  categoryId: string | null;
  /** Estimated working days to make the piece. An estimate, not a promise. */
  estimatedDays: number;
  isVisible: boolean;
  isFeatured: boolean;
  images: ProductImage[];
  /** true for illustrative sample content that must be replaced with Nitu's real work. */
  isPlaceholder: boolean;
  createdAt: string;
  updatedAt: string;
};

export const ENQUIRY_STATUSES = ["new", "contacted", "accepted", "declined", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type Enquiry = {
  id: string;
  /** null if the product has since been deleted — the snapshots below remain. */
  productId: string | null;
  productNameSnapshot: string;
  productPriceSnapshot: number;
  customerName: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
};
