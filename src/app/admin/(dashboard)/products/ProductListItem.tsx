"use client";
import Image from "next/image";
import Link from "next/link";
import { ImageOff, Pencil } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatBdt } from "@/lib/format";
import { ToggleSwitch } from "@/components/admin/ToggleSwitch";
import { setProductFlag } from "./actions";

/* One product on the admin list. Card layout so it works well on phones. */
export function ProductListItem({ product, categoryName }: { product: Product; categoryName: string | null }) {
  const cover = product.images[0];

  return (
    <li className="flex gap-4 rounded-3xl bg-surface p-4 shadow-soft">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream sm:h-24 sm:w-24">
        {cover ? (
          <Image src={cover.url} alt="" fill sizes="96px" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-muted" title="No photos yet">
            <ImageOff className="h-6 w-6" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate font-serif text-lg text-ink">{product.name}</h2>
            <p className="text-sm text-muted">
              {formatBdt(product.priceBdt)} · {categoryName ?? "Uncategorised"}
              {product.images.length === 0 && " · no photos"}
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {!product.isVisible && <Badge tone="muted">Hidden</Badge>}
              {product.isFeatured && product.isVisible && <Badge tone="sage">On homepage</Badge>}
              {product.isPlaceholder && <Badge tone="rose">Sample</Badge>}
            </div>
          </div>
          <Link
            href={`/admin/products/${product.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-linen px-4 py-2 text-sm font-semibold text-ink hover:border-rose-deep hover:text-rose-deep"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
            <span className="sr-only"> {product.name}</span>
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <ToggleSwitch
            label="Visible"
            accessibleLabel={`Visible on shop: ${product.name}`}
            checked={product.isVisible}
            onChange={(next) => setProductFlag(product.id, "is_visible", next)}
          />
          <ToggleSwitch
            label="Featured"
            accessibleLabel={`Featured on homepage: ${product.name}`}
            checked={product.isFeatured}
            onChange={(next) => setProductFlag(product.id, "is_featured", next)}
          />
        </div>
      </div>
    </li>
  );
}

function Badge({ tone, children }: { tone: "muted" | "sage" | "rose"; children: React.ReactNode }) {
  const tones = { muted: "bg-linen text-muted", sage: "bg-sage-light text-sage-deep", rose: "bg-blush text-rose-deep" };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
