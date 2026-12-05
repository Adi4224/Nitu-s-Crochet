"use client";
/*
  PHOTO MANAGER for one product: upload, preview, reorder, remove.

  Upload flow (for each chosen photo):
    1. resize it in the browser (lib/images/resize.ts)
    2. upload it straight to Supabase Storage as the signed-in admin
       (Storage's security rules only allow admins)
    3. tell the server, which records it in the database (addProductImage)

  The first photo is the "cover" shown on product cards.
*/
import Image from "next/image";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import type { ProductImage } from "@/lib/types";
import { createClient, PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/browser";
import { resizeImage } from "@/lib/images/resize";
import { randomId } from "@/lib/random-id";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormAlert } from "@/components/admin/ui";
import { addProductImage, deleteProductImage, reorderProductImages } from "../actions";

const MAX_FILES_AT_ONCE = 10;

export function ImageManager({ productId, images }: { productId: string; images: ProductImage[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [optimisticImages, setOptimisticImages] = useOptimistic(images);
  const [isReordering, startReorder] = useTransition();
  const [progress, setProgress] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string }>({ ok: true, message: "" });

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []).slice(0, MAX_FILES_AT_ONCE);
    if (!files.length) return;

    const supabase = createClient();
    const errors: string[] = [];
    let uploaded = 0;
    setStatus({ ok: true, message: "" });

    for (const [index, file] of files.entries()) {
      setProgress(`Uploading photo ${index + 1} of ${files.length}…`);
      try {
        const { blob, extension } = await resizeImage(file);
        const path = `products/${productId}/${randomId()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (uploadError) throw new Error(`“${file.name}”: ${uploadError.message}`);

        const saveError = await addProductImage(productId, path);
        if (saveError) throw new Error(`“${file.name}”: ${saveError}`);
        uploaded++;
      } catch (error) {
        errors.push(error instanceof Error ? error.message : `“${file.name}” failed to upload.`);
      }
    }

    setProgress(null);
    if (inputRef.current) inputRef.current.value = ""; // allow choosing the same file again
    if (errors.length) setStatus({ ok: false, message: `${uploaded} uploaded. Problems: ${errors.join(" ")}` });
    else setStatus({ ok: true, message: uploaded === 1 ? "Photo added." : `${uploaded} photos added.` });
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= optimisticImages.length) return;
    const next = [...optimisticImages];
    [next[index], next[target]] = [next[target], next[index]];
    setStatus({ ok: true, message: "" });

    startReorder(async () => {
      setOptimisticImages(next); // show the new order immediately
      const error = await reorderProductImages(productId, next.map((img) => img.id));
      if (error) setStatus({ ok: false, message: error });
    });
  }

  const busy = progress !== null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          id="photo-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={busy}
        />
        <label
          htmlFor="photo-upload"
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-sage-deep px-5 py-3 text-sm font-semibold text-on-accent hover:bg-sage-deeper ${
            busy ? "pointer-events-none opacity-70" : ""
          }`}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
          {busy ? "Uploading…" : "Add photos"}
        </label>
        <p className="text-xs text-muted">JPG, PNG or WebP · up to {MAX_FILES_AT_ONCE} at a time · resized automatically</p>
      </div>

      {progress && (
        <p role="status" className="text-sm font-semibold text-sage-deep">
          {progress}
        </p>
      )}
      <FormAlert ok={status.ok} message={status.message} />

      {optimisticImages.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-linen p-6 text-center text-sm text-muted">
          No photos yet. Products without photos still show, but with an empty picture.
        </p>
      ) : (
        <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {optimisticImages.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded-2xl border border-linen bg-surface">
              <div className="relative aspect-square bg-cream">
                <Image src={image.url} alt={image.alt} fill sizes="(min-width: 640px) 30vw, 45vw" className="object-cover" />
                {index === 0 && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-ivory/95 px-2 py-0.5 text-xs font-semibold text-rose-deep">
                    <Star className="h-3 w-3" aria-hidden="true" /> Cover
                  </span>
                )}
                {!image.storagePath && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-ivory/95 px-2 py-0.5 text-xs font-semibold text-muted">
                    Sample
                  </span>
                )}
              </div>
              {/* flex-wrap: on very narrow phones the delete button moves to a
                  second line instead of being squashed. */}
              <div className="flex flex-wrap items-center justify-between gap-1 p-2">
                <div className="flex gap-1">
                  <IconButton label={`Move photo ${index + 1} earlier`} onClick={() => move(index, -1)} disabled={index === 0 || isReordering}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label={`Move photo ${index + 1} later`}
                    onClick={() => move(index, 1)}
                    disabled={index === optimisticImages.length - 1 || isReordering}
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>
                <ConfirmButton
                  title="Remove this photo?"
                  description={
                    <span className="flex items-center gap-3">
                      <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                        <Image src={image.url} alt="" fill sizes="64px" className="object-cover" />
                      </span>
                      It will be removed from the shop straight away. This can&apos;t be undone.
                    </span>
                  }
                  confirmLabel="Remove"
                  onConfirm={() => deleteProductImage(image.id)}
                  ariaLabel={`Remove photo ${index + 1}`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-rose-deep hover:bg-blush"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </ConfirmButton>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink hover:bg-cream disabled:opacity-30"
    >
      {children}
    </button>
  );
}
