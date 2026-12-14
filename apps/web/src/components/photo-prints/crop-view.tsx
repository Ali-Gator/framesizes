import type { CSSProperties, ReactNode } from "react";

import type { CropView as Crop } from "./copy";

/** The photo's box inside the 4:3 stage: full width for a photo at least 4:3, else full height. */
export function photoBox({ width, height }: { width: number; height: number }): CSSProperties {
  const shape = width / height;
  const stage = 4 / 3;
  return shape >= stage
    ? { width: "100%", height: `${Number(((stage / shape) * 100).toFixed(3))}%` }
    : { height: "100%", width: `${Number(((shape / stage) * 100).toFixed(3))}%` };
}

/**
 * A photo on its stage with the kept part outlined and the cut strips shaded by the outline's
 * shadow, clipped by the photo's box. `keep` replaces the plain outline (the large view's button).
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-each-tile-shows-its-sizes-cut-and-opens-it-large}
 */
export function CropView({
  photo,
  crop,
  alt = "",
  keep,
  children,
}: {
  photo: { url: string; width: number; height: number };
  crop: Crop;
  alt?: string;
  keep?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <span className="ph-stage">
      <span className="ph-photo" style={photoBox(photo)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a blob: upload or the sample, drawn as is */}
        <img
          className="ph-img"
          src={photo.url}
          alt={alt}
          width={photo.width}
          height={photo.height}
          draggable={false}
        />
        {keep ?? <span className="ph-keep" style={crop.box} />}
        {children}
      </span>
    </span>
  );
}
