import {
  DEFAULT_DPI,
  DPI_PRESETS,
  type DpiFormat,
  MAX_STORED_DPI,
  printSize,
  type Size,
} from "@framesizes/sizes";

import { SAMPLE } from "@/components/dpi-checker/state";
import type { DpiError } from "@/components/pixels-inches/copy";
import { readDpi } from "@/components/pixels-inches/state";

/*
 * Q3's widget state: one pure reducer. The image shown (the sample or a picked file), the new DPI,
 * the upload's note and how the download is going; everything shown is read from it by `read`.
 */

/** What a file stores: a number across and one down, or none. */
export type Stored = { x: number; y: number } | "none";

export interface FileSource {
  kind: "file";
  url: string;
  width: number;
  height: number;
  name: string;
  format: DpiFormat;
  stored: Stored;
  /** Read again at the download. */
  file: File;
}

export type Source = { kind: "sample" } | FileSource;

/** Why a picked file is not taken; `locked`: its DPI cannot be changed. */
export type Refusal = "notimg" | "decode" | "format" | "locked";
export type Note = "opened" | "replaced" | "back" | Refusal;

export interface State {
  source: Source;
  /** A pressed chip's DPI. */
  preset: number | null;
  /** The Other DPI field, as typed. */
  other: string;
  note?: Note;
  /** A file is being read; `mb` in whole MB for a file of 1 MB or more. */
  reading?: { mb: number | null };
  saving: "idle" | "making" | "done" | "failed";
}

export type Action =
  | { type: "reading"; bytes: number }
  | { type: "loaded"; file: Omit<FileSource, "kind"> }
  | { type: "failed"; kind: Refusal }
  | { type: "sample" }
  | { type: "preset"; dpi: number }
  | { type: "other"; text: string }
  | { type: "saving"; state: "making" | "done" | "failed" }
  | { type: "load"; dpi: Pick<State, "preset" | "other"> };

/** {@link openspec/specs/change-dpi/spec.md#requirement-the-widget-opens-on-the-sample-photo-at-300-dpi} */
export const INITIAL: State = {
  source: { kind: "sample" },
  preset: DEFAULT_DPI,
  other: "",
  saving: "idle",
};

const SAMPLE_STORED: Stored = { x: 72, y: 72 };

export type NewDpiError = DpiError | "under" | "over" | { below: number; above: number };

/**
 * A typed DPI: Q1's reader, then what a file can store, a whole number from 1 to 9999. "Over" comes
 * first, so 9999.5 is never answered with 10000.
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-new-dpi-comes-from-a-chip-or-the-other-field}
 */
export function readNewDpi(
  text: string,
): { dpi: number; grouped: boolean } | { error: NewDpiError } {
  const r = readDpi(text);
  if ("error" in r) return r;
  if (r.dpi > MAX_STORED_DPI) return { error: "over" };
  if (r.dpi < 1) return { error: "under" };
  if (!Number.isInteger(r.dpi))
    return { error: { below: Math.floor(r.dpi), above: Math.ceil(r.dpi) } };
  return { dpi: r.dpi, grouped: /^\d{1,3}(,\d{3})+$/.test(text.trim()) };
}

export interface Read {
  pixels: Size;
  stored: Stored;
  /** The new DPI; none while the field is in error. */
  dpi?: number;
  error?: NewDpiError;
  /** Typed as "1,200". */
  grouped: boolean;
  /** The chip the DPI presses. */
  pressed: number | null;
  /** Print sizes in inches; no `before` for a file that stores no DPI. */
  before?: Size;
  after?: Size;
}

/**
 * Everything the widget shows, read from the state.
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-print-before-and-after-is-drawn-at-one-scale}
 */
export function read(state: State): Read {
  const { source } = state;
  const { width: w, height: h } = source.kind === "sample" ? SAMPLE : source;
  const stored = source.kind === "sample" ? SAMPLE_STORED : source.stored;
  const pixels = { w, h };
  const typed =
    state.preset !== null ? { dpi: state.preset, grouped: false } : readNewDpi(state.other);
  const before =
    stored === "none"
      ? undefined
      : {
          w: (printSize(pixels, stored.x, "in") as Size).w,
          h: (printSize(pixels, stored.y, "in") as Size).h,
        };
  if ("error" in typed)
    return { pixels, stored, error: typed.error, grouped: false, pressed: null, before };
  return {
    pixels,
    stored,
    ...typed,
    pressed: DPI_PRESETS.find((p) => p.dpi === typed.dpi)?.dpi ?? null,
    before,
    after: printSize(pixels, typed.dpi, "in"),
  };
}

/**
 * {@link openspec/specs/change-dpi/spec.md#requirement-a-picked-image-replaces-the-one-shown}
 * {@link openspec/specs/change-dpi/spec.md#requirement-a-file-the-page-cannot-change-is-refused-at-the-pick}
 */
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "reading":
      return {
        ...state,
        note: undefined,
        reading: { mb: action.bytes >= 1e6 ? Math.round(action.bytes / 1e6) : null },
      };
    case "loaded":
      return {
        ...state,
        source: { kind: "file", ...action.file },
        note: state.source.kind === "sample" ? "opened" : "replaced",
        reading: undefined,
        saving: "idle",
      };
    case "failed":
      return { ...state, note: action.kind, reading: undefined };
    case "sample":
      return {
        ...state,
        source: { kind: "sample" },
        note: "back",
        reading: undefined,
        saving: "idle",
      };
    case "preset":
      return { ...state, preset: action.dpi, other: "", note: undefined, saving: "idle" };
    case "other":
      return { ...state, preset: null, other: action.text, note: undefined, saving: "idle" };
    case "load":
      return { ...state, ...action.dpi, note: undefined, saving: "idle" };
    case "saving":
      return { ...state, saving: action.state };
  }
}
