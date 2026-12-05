"use client";
/*
  Client Component: clicking a thumbnail changes the large photo,
  which needs state (useState) in the browser.
*/
import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/types";
import { NoPhoto } from "./NoPhoto";

export function ProductGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex];

  if (!active) {
    return (
      <div className="aspect-square overflow-hidden rounded-3xl shadow-soft" title={`No photos yet for ${productName}`}>
        <NoPhoto />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-cream shadow-soft">
        <Image
          src={active.url}
          alt={active.alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <ul className="mt-4 flex gap-3" aria-label="Choose a photo">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show photo ${index + 1} of ${images.length}`}
                aria-pressed={index === activeIndex}
                className={`relative block h-20 w-20 overflow-hidden rounded-2xl border-2 transition-colors ${
                  index === activeIndex ? "border-rose-deep" : "border-transparent hover:border-rose"
                }`}
              >
                <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
