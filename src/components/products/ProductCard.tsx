import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatBdt, formatEstimatedDays } from "@/lib/format";
import { NoPhoto } from "./NoPhoto";

type Props = { product: Product; categoryName: string | null };

export function ProductCard({ product, categoryName }: Props) {
  const cover = product.images[0];

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl bg-surface shadow-soft transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-cream">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <NoPhoto compact />
        )}
        {product.isPlaceholder && (
          <span className="absolute left-3 top-3 rounded-full bg-ivory/90 px-2.5 py-1 text-xs font-semibold text-muted">
            Sample
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-5">
        {categoryName && (
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-sage-deep">{categoryName}</p>
        )}
        <h3 className="font-serif text-lg leading-snug text-ink">
          {/* The ::after trick makes the whole card clickable while keeping one accessible link */}
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 hover:text-rose-deep">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between pt-3">
          <p className="text-lg font-bold text-rose-deep">{formatBdt(product.priceBdt)}</p>
          <p className="inline-flex items-center gap-1 text-xs text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatEstimatedDays(product.estimatedDays)}
          </p>
        </div>
      </div>
    </article>
  );
}
