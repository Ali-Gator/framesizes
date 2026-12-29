"use client";

import { type ComponentProps, useRef, useState } from "react";

import { Button } from "./button";

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mk-icon">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
  </svg>
);

/**
 * The upload box of Q2 and Q3: a drop area from 48 rem of widget width, one button below it, and the
 * line on where the file goes. Its styles are Q2's (`dpi-checker.css`).
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-visitors-image-stays-on-the-device}
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-visitors-image-stays-on-the-device}
 */
export function ImageDrop({
  busy,
  onFile,
  label,
  variant,
  privacy,
}: {
  /** A file is being read: the button waits, a drop still counts. */
  busy: boolean;
  onFile: (file: File | undefined) => void;
  label: string;
  variant: ComponentProps<typeof Button>["variant"];
  privacy: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  // Enter and leave fire for each child the file passes over; Safari gives no relatedTarget.
  const overCount = useRef(0);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        tabIndex={-1}
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="q2-up">
        <div
          className={`ph-drop q2-drop${over ? " is-over" : ""}${busy ? " is-busy" : ""}`}
          onDragEnter={(e) => {
            e.preventDefault();
            overCount.current++;
            setOver(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={() => {
            overCount.current = Math.max(0, overCount.current - 1);
            if (!overCount.current) setOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            overCount.current = 0;
            setOver(false);
            onFile(e.dataTransfer.files[0]);
          }}
        >
          <span className="ph-drop-icon" aria-hidden="true">
            <UploadIcon />
          </span>
          <span className="ph-drop-t">
            <span className="mk-drop-title">
              {over ? "Drop to use this file" : "Drop an image here"}
            </span>
            <span className="mk-drop-sub">{privacy}</span>
          </span>
          <Button
            variant={variant}
            className="ph-choose"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <UploadIcon />
            {label}
          </Button>
        </div>
        <p className="ph-priv">{privacy}</p>
      </div>
    </>
  );
}
