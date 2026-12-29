"use client";

import { useEffect, useRef } from "react";

export interface ImageFile {
  url: string;
  width: number;
  height: number;
  name: string;
}

/**
 * Reads a picked or dropped image on the device: its size from an `<img>`, which applies the
 * file's EXIF orientation. The newest pick wins; an older one that finishes later is dropped and
 * its URL revoked, and so is one the visitor cancels. `url`, the upload in use, lives until it is
 * replaced, the sample returns or the page goes. `accept` refuses a size the caller cannot use.
 * Shared by F7 and PH1.
 * {@link openspec/specs/frame-mockup/spec.md#requirement-the-uploaded-artwork-stays-on-the-device}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-visitors-photo-stays-on-the-device}
 */
export function useImageFile(
  url: string | undefined,
  on: {
    reading: () => void;
    failed: (kind: "notimg" | "decode") => void;
    loaded: (file: ImageFile) => void;
  },
  accept: (size: { width: number; height: number }) => boolean = () => true,
) {
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);

  const latest = useRef(0);
  // Leaving the page drops a decode still running, so its URL is revoked when it ends. A flag set
  // back on mount, not a new ticket: Strict Mode's extra cleanup would drop a pick made meanwhile.
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => void (gone.current = true);
  }, []);
  async function pick(file: File | undefined) {
    if (!file) return;
    const ticket = ++latest.current;
    if (!file.type.startsWith("image/")) {
      on.failed("notimg");
      return;
    }
    on.reading();
    const objectUrl = URL.createObjectURL(file);
    let size: { width: number; height: number } | undefined;
    try {
      const img = new Image();
      img.src = objectUrl;
      await img.decode();
      size = { width: img.naturalWidth, height: img.naturalHeight };
    } catch {
      size = undefined;
    }
    if (gone.current || ticket !== latest.current) {
      URL.revokeObjectURL(objectUrl);
      return;
    }
    // No size offered (a zero or absurd side): nothing to use.
    if (!size?.width || !size.height || !accept(size)) {
      URL.revokeObjectURL(objectUrl);
      on.failed("decode");
      return;
    }
    on.loaded({ url: objectUrl, ...size, name: file.name });
  }
  /** Drops a read still running, as when the visitor goes back to the sample meanwhile. */
  function cancel() {
    latest.current++;
  }
  return { pick, cancel };
}
