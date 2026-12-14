"use client";

import { PHOTO_PRINTS } from "@framesizes/sizes";

import { SizeCompare } from "@/components/ui/size-compare";
import { useUnit } from "@/lib/unit";

const MAJOR = new Set(["wallet", "4x6", "5x7", "8x10", "11x14", "16x20", "20x30"]);
const SIZES = PHOTO_PRINTS.map((p) => ({ id: p.id, w: p.w, h: p.h, major: MAJOR.has(p.id) }));

/**
 * All fifteen prints from one corner, 4x6 filled, labelled in the visitor's unit.
 * {@link openspec/specs/photo-print-sizes/spec.md#scenario-all-sizes-from-one-corner}
 */
export function PhotoCompare() {
  return (
    <SizeCompare
      sizes={SIZES}
      value="4x6"
      unit={useUnit()}
      name="Standard photo print sizes chart"
    />
  );
}
