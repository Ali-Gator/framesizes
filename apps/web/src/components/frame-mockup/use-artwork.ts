"use client";

import { mockupSizes } from "@framesizes/sizes";

import { useImageFile } from "@/components/ui/use-image-file";

import type { Action, Artwork } from "./state";

/**
 * Reads a picked or dropped file on the device through the shared reader; a size the mockup
 * cannot frame counts as a file the browser cannot open.
 * {@link openspec/specs/frame-mockup/spec.md#requirement-the-uploaded-artwork-stays-on-the-device}
 * {@link openspec/specs/frame-mockup/spec.md#requirement-a-file-that-cannot-be-used-leaves-the-artwork-as-it-was}
 */
export function useArtwork(art: Artwork, dispatch: (action: Action) => void) {
  return useImageFile(
    art.sample ? undefined : art.url,
    {
      reading: () => dispatch({ type: "reading" }),
      failed: (kind) => dispatch({ type: "failed", kind }),
      loaded: ({ url, width, height }) =>
        dispatch({ type: "uploaded", art: { url, width, height } }),
    },
    (size) => !!mockupSizes(size),
  );
}
