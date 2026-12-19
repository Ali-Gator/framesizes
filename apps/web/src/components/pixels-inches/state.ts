import {
  CM_PER_INCH,
  DEFAULT_DPI,
  DPI_PRESETS,
  pixelSize,
  readLength,
  readPixels,
  type Size,
  type Unit,
  writeLength,
} from "@framesizes/sizes";

import {
  type Dir,
  DPI_ERRORS,
  type DpiError,
  groupedHint,
  lengthError,
  pixelError,
  type SideKey,
} from "./copy";

/*
 * Q1's widget state: one pure reducer. The fields hold their text as typed (or as a swap, a unit
 * change or a link wrote it); everything shown is read from it, so a field always shows what was
 * typed and an error follows the text.
 */

export type { Dir, SideKey };

export interface Side {
  /** As typed, or as written by a swap or a link. */
  text: string;
  /** The unit the text is in (length direction only). */
  unit: Unit;
  /** Exact inches carried by a swap or a link; null once the field is edited. */
  exact: number | null;
}

export interface State {
  dir: Dir;
  w: Side;
  h: Side;
  /** A pressed chip's DPI. */
  preset: number | null;
  /** The Other DPI field. */
  other: string;
}

export type Action =
  | { type: "field"; side: SideKey; text: string; unit: Unit }
  | { type: "preset"; dpi: number }
  | { type: "other"; text: string }
  | { type: "swap"; unit: Unit }
  | { type: "clear" }
  | { type: "load"; state: State };

const side = (text: string): Side => ({ text, unit: "in", exact: null });

/** {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-widget-opens-on-1800--600-px-at-300-dpi} */
export const INITIAL: State = {
  dir: "px",
  w: side("1800"),
  h: side("600"),
  preset: DEFAULT_DPI,
  other: "",
};

/**
 * A typed DPI: digits grouped in threes by commas read as thousands ("1,200"), else digits with a
 * "." or "," decimal part ("299,7"). A trailing point is a number still being typed.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-dpi-comes-from-a-chip-or-the-other-field}
 */
export function readDpi(text: string): { dpi: number } | { error: DpiError } {
  const t = text.trim();
  if (t === "") return { error: "empty" };
  let n: number;
  if (/^\d{1,3}(,\d{3})+$/.test(t)) n = Number(t.replaceAll(",", ""));
  else if (/^\d*[.,]?\d+$|^\d+[.,]$/.test(t)) n = Number(t.replace(",", "."));
  else return { error: "notNumber" };
  if (!Number.isFinite(n)) return { error: "notNumber" };
  return n > 0 ? { dpi: n } : { error: "zero" };
}

/**
 * A length as a field shows it: to the hundredth, or two significant digits under 0.005, so a field
 * never holds "under 0.01".
 */
export function fieldForm(inches: number, unit: Unit): string {
  const n = unit === "cm" ? inches * CM_PER_INCH : inches;
  if (n < 0.005) return String(Number(n.toPrecision(2)));
  return writeLength(n, unit).slice(0, -(unit.length + 1));
}

export interface SideRead {
  /** The text the field shows. */
  text: string;
  error?: string;
  hint?: string;
  /** Pixels (pixel direction) or exact inches (length direction). */
  value?: number;
}

export interface Read {
  dpi?: number;
  dpiError?: string;
  /** The chip the DPI presses. */
  pressed: number | null;
  w: SideRead;
  h: SideRead;
  /** Both fields empty: no errors and no result. */
  cleared: boolean;
  result?: { px: Size; inches: Size };
}

function pixelSide(s: Side, key: SideKey): SideRead {
  const r = readPixels(s.text);
  if ("error" in r) return { text: s.text, error: pixelError(r, key) };
  return { text: s.text, value: r.px, hint: r.grouped ? groupedHint(r.px) : undefined };
}

/**
 * A length field in the header's unit. A side typed in the other unit shows converted and keeps
 * its exact value, so switching back shows what was typed.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-headers-unit-sets-the-length-fields-and-the-result}
 */
function lengthSide(s: Side, key: SideKey, unit: Unit): SideRead {
  if (s.unit !== unit) {
    const typed = readLength(s.text);
    const raw =
      s.exact ?? (typed === undefined ? NaN : s.unit === "cm" ? typed / CM_PER_INCH : typed);
    if (Number.isFinite(raw) && raw > 0) return { text: fieldForm(raw, unit), value: raw };
  }
  if (s.exact !== null) return { text: s.text, value: s.exact };
  if (s.text.trim() === "") return { text: s.text, error: lengthError("empty", key, unit) };
  const n = readLength(s.text);
  if (n === undefined || !Number.isFinite(n))
    return { text: s.text, error: lengthError("notNumber", key, unit) };
  if (!(n > 0)) return { text: s.text, error: lengthError("zero", key, unit) };
  return { text: s.text, value: unit === "cm" ? n / CM_PER_INCH : n };
}

/**
 * Everything the widget shows, read from the state in the header's unit.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-pixels-convert-to-a-print-size-as-the-visitor-types}
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-bad-input-is-named-at-its-field}
 */
export function read(state: State, unit: Unit): Read {
  const d = state.preset !== null ? { dpi: state.preset } : readDpi(state.other);
  const dpi = "dpi" in d ? d.dpi : undefined;
  const dpiError = "error" in d ? DPI_ERRORS[d.error] : undefined;
  const pressed = DPI_PRESETS.find((p) => p.dpi === dpi)?.dpi ?? null;
  const cleared = state.w.text.trim() === "" && state.h.text.trim() === "";
  if (cleared)
    return {
      dpi,
      dpiError,
      pressed,
      cleared,
      w: { text: state.w.text },
      h: { text: state.h.text },
    };
  const sides =
    state.dir === "px"
      ? { w: pixelSide(state.w, "w"), h: pixelSide(state.h, "h") }
      : { w: lengthSide(state.w, "w", unit), h: lengthSide(state.h, "h", unit) };
  const out: Read = { dpi, dpiError, pressed, cleared, ...sides };
  const w = sides.w.value;
  const h = sides.h.value;
  if (dpi === undefined || w === undefined || h === undefined) return out;
  if (state.dir === "px")
    return { ...out, result: { px: { w, h }, inches: { w: w / dpi, h: h / dpi } } };
  const px = pixelSize({ w, h }, dpi) as Size;
  // A side under half a pixel rounds to 0 px, which no pixel size can be.
  for (const key of ["w", "h"] as const)
    if (px[key] < 1) sides[key] = { ...sides[key], error: lengthError("subPixel", key, unit, dpi) };
  if (px.w < 1 || px.h < 1) return { ...out, ...sides };
  return { ...out, result: { px, inches: { w, h } } };
}

/**
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-swap-turns-the-direction-and-keeps-the-exact-value}
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-dpi-comes-from-a-chip-or-the-other-field}
 */
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "field":
      return { ...state, [action.side]: { text: action.text, unit: action.unit, exact: null } };
    case "preset":
      return { ...state, preset: action.dpi, other: "" };
    case "other":
      return { ...state, preset: null, other: action.text };
    case "clear":
      return {
        ...state,
        w: { ...state.w, text: "", exact: null },
        h: { ...state.h, text: "", exact: null },
      };
    case "load":
      return action.state;
    case "swap": {
      const { unit } = action;
      const r = read(state, unit);
      if (r.result && state.dir === "px") {
        const len = (n: number): Side => ({ text: fieldForm(n, unit), unit, exact: n });
        return { ...state, dir: "len", w: len(r.result.inches.w), h: len(r.result.inches.h) };
      }
      if (r.result) {
        const pix = (n: number): Side => ({ text: String(n), unit, exact: null });
        return { ...state, dir: "px", w: pix(r.result.px.w), h: pix(r.result.px.h) };
      }
      // With a field in error: flip the direction and keep the text the fields show.
      const kept = (s: SideRead): Side => ({ text: s.text, unit, exact: null });
      return { ...state, dir: state.dir === "px" ? "len" : "px", w: kept(r.w), h: kept(r.h) };
    }
  }
}
