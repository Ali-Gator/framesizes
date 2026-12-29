/*
 * A smaller copy of a wall photo, for a device with no room for the picked file (BL-223).
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-room-for-the-wall-photos-file}
 */

/** The copy's longer side at most, in pixels: twice the full-size tab's 1,200 px column. */
const MAX_SIDE = 2400;

/** The copy's size: the photo's shape, its longer side at most `MAX_SIDE`, never enlarged. */
export function copySize({ width, height }: { width: number; height: number }) {
  const k = Math.min(1, MAX_SIDE / Math.max(width, height));
  const side = (n: number) => Math.max(1, Math.round(n * k));
  return { width: side(width), height: side(height) };
}

/**
 * The copy, turned as the photo is shown, as a WebP: it keeps transparency. `null` when the photo
 * cannot be decoded or drawn, or the copy is no smaller.
 */
export async function smallerCopy(photo: Blob): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(photo, { imageOrientation: "from-image" });
    const { width, height } = copySize(bitmap);
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    // An empty canvas would be a small file too.
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const copy = await canvas.convertToBlob({ type: "image/webp", quality: 0.85 });
    return copy.size < photo.size ? copy : null;
  } catch {
    return null;
  }
}
