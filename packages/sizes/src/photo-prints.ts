import { findFrame } from "./frames";
import { type Art, cutOf, type PixelRect, visiblePart } from "./mockup";
import type { Size } from "./units";

/*
 * The photo print chart (PH1): its own list of photo print sizes with their shapes, and the crop
 * each size makes of a photo, by F7's cut and visible-part rules. Lengths in inches, photos in
 * pixels. The sizes are checked in the t15-photo-print-engine change (`verification.md`).
 */

export type PhotoGroup = "small" | "enlargement" | "square";

/** A size on the photo print chart, upright. `id` names it: `wallet`, `4x6`, `8.5x11`. */
export interface PhotoPrint extends Size {
  id: string;
  group: PhotoGroup;
  use: string;
  /** Width to height in the lowest whole numbers, short side first: `2:3`, `17:22`. */
  shape: string;
}

/** A print turned to the photo, the share of the photo it cuts (0..1) and the part it keeps. */
export interface Crop<T extends Size> {
  print: T;
  cut: number;
  kept: PixelRect;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * Every chart size is a whole or half inch, so doubling the sides gives whole numbers.
 * {@link openspec/specs/size-engine/spec.md#requirement-each-photo-print-size-names-its-shape}
 */
function shape({ w, h }: Size): string {
  const a = Math.round(Math.min(w, h) * 2);
  const b = Math.round(Math.max(w, h) * 2);
  const d = gcd(a, b);
  return `${a / d}:${b / d}`;
}

const print = (id: string, group: PhotoGroup, use: string, w: number, h: number): PhotoPrint => ({
  id,
  group,
  use,
  w,
  h,
  shape: shape({ w, h }),
});

function catalog(id: string, group: PhotoGroup, use: string): PhotoPrint {
  const frame = findFrame(id);
  if (!frame) throw new Error(`${id} is not a catalog frame`);
  return print(id, group, use, frame.w, frame.h);
}

/**
 * The chart's photo print sizes, in its order: sizes the frame catalog holds come from it.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-photo-print-chart-lists-standard-photo-print-sizes-from-wallet-to-20x30}
 */
export const PHOTO_PRINTS: readonly PhotoPrint[] = [
  print("wallet", "small", "Wallets, school photos and keepsakes", 2.5, 3.5),
  print("3.5x5", "small", "Small album prints and photo cards", 3.5, 5),
  catalog("4x6", "small", "The everyday snapshot print"),
  catalog("5x7", "small", "Cards, invitations and small frames"),
  catalog("8x10", "enlargement", "Classic portraits and school photos"),
  catalog("8.5x11", "enlargement", "Letter-size prints from a home printer"),
  catalog("11x14", "enlargement", "Portraits for a wall"),
  catalog("12x18", "enlargement", "Enlargements of camera photos"),
  catalog("16x20", "enlargement", "Family portraits and wall prints"),
  print("16x24", "enlargement", "Large prints of camera photos", 16, 24),
  catalog("20x30", "enlargement", "Statement prints for a large wall"),
  print("4x4", "square", "Small square prints of square photos", 4, 4),
  print("5x5", "square", "Square prints for albums and gifts", 5, 5),
  catalog("8x8", "square", "Square prints for frames and photo books"),
  catalog("12x12", "square", "Large square wall prints"),
];

/**
 * When and against what the chart's sizes were checked.
 * {@link openspec/specs/size-engine/spec.md#requirement-the-photo-print-chart-says-when-and-against-what-it-was-checked}
 */
export const PHOTO_CHECK = {
  date: "2026-12-14",
  sources: [
    { name: "Mpix", url: "https://mpix.com/photo-prints" },
    { name: "Shutterfly", url: "https://www.shutterfly.com/prints" },
    { name: "Walgreens Photo", url: "https://photo.walgreens.com/store/prints" },
    { name: "Walmart Photo", url: "https://photos3.walmart.com/about/prints" },
    { name: "Snapfish", url: "https://www.snapfish.com/photo-prints" },
    { name: "Nations Photo Lab", url: "https://www.nationsphotolab.com/products/glossy-prints" },
  ],
} as const;

/** {@link openspec/specs/size-engine/spec.md#requirement-a-photo-or-print-that-is-not-a-positive-size-gets-no-crop-answer} */
const positive = (n: number) => Number.isFinite(n) && n > 0;

/**
 * The print turned to the photo (landscape for a wider photo, else upright), the share of the
 * photo it cuts and the part it keeps; `focus` (0..1, 0.5 by default) slides the kept part.
 * {@link openspec/specs/size-engine/spec.md#requirement-a-photo-print-size-says-how-much-of-a-photo-it-cuts}
 * {@link openspec/specs/size-engine/spec.md#requirement-the-part-of-a-photo-a-print-keeps-is-centred-and-follows-a-focus-point}
 */
export function photoCrop<T extends Size>(
  photo: Art,
  print: T,
  focus?: number,
): Crop<T> | undefined {
  if (![photo.width, photo.height, print.w, print.h].every(positive)) return undefined;
  const long = Math.max(print.w, print.h);
  const short = Math.min(print.w, print.h);
  const turned: T =
    photo.width > photo.height ? { ...print, w: long, h: short } : { ...print, w: short, h: long };
  const kept = visiblePart(photo, turned, focus);
  if (!kept) return undefined;
  return { print: turned, cut: cutOf(photo, turned), kept };
}
