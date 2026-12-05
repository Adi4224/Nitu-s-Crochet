/*
  Shrinks a photo in the BROWSER before it's uploaded.

  Phone photos are often 4000px wide and 5–10 MB. On a website they're
  shown at most ~1000px wide, so we scale to 1600px and re-save as WebP
  (or JPEG on browsers that can't make WebP). Result: ~200–500 KB per photo
  — faster uploads on mobile data, faster pages, and less storage used.

  This runs on Nitu's phone/computer using the built-in <canvas>; no
  extra library is needed.
*/

const MAX_SIZE = 1600;
const QUALITY = 0.85;

export type ResizedImage = { blob: Blob; extension: "webp" | "jpg" };

export async function resizeImage(file: File): Promise<ResizedImage> {
  let bitmap: ImageBitmap;
  try {
    // "from-image" respects the phone's rotation info, so photos aren't sideways.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`“${file.name}” couldn't be read. Please use a JPG, PNG or WebP photo.`);
  }

  const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser couldn't process this photo.");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const toBlob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));

  const webp = await toBlob("image/webp");
  // Some browsers silently return PNG when they can't make WebP — check the type.
  if (webp && webp.type === "image/webp") return { blob: webp, extension: "webp" };

  const jpeg = await toBlob("image/jpeg");
  if (jpeg) return { blob: jpeg, extension: "jpg" };

  throw new Error("Your browser couldn't process this photo.");
}
