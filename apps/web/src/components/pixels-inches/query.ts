import { CM_PER_INCH, DEFAULT_DPI, readPixels, type Unit } from "@framesizes/sizes";

import { fieldForm, INITIAL, read, type State } from "./state";

/*
 * Q1's address: `?px=1800x600&dpi=300` one way, `?in=8x10&dpi=300` or `?cm=21x29.7&dpi=300` the
 * other. No query is the opening state.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-size-dpi-and-direction-live-in-the-address}
 */

export const KEYS = ["px", "in", "cm", "dpi"] as const;

/** A plain decimal above 0: what the address holds and `readQuery` reads. */
const positive = (text: string) => (/^\d*\.?\d+$/.test(text) ? Number(text) : NaN);
const readable = (text: string) => positive(text) > 0;

/** Up to 6 decimals, trailing zeros dropped. */
const six = (n: number) => String(Number(n.toFixed(6)));

/**
 * The query for a state: `""` for the opening state and cleared fields, `undefined` while a field
 * or the DPI shows an error (the address stays as it was).
 */
export function writeQuery(state: State, unit: Unit): string | undefined {
  const r = read(state, unit);
  if (r.cleared) return "";
  if (!r.result || r.dpi === undefined) return undefined;
  const { px, inches } = r.result;
  const dpi = String(r.dpi);
  if (state.dir === "px") {
    if (px.w === 1800 && px.h === 600 && r.dpi === DEFAULT_DPI) return "";
    return readable(dpi) ? `px=${px.w}x${px.h}&dpi=${dpi}` : undefined;
  }
  const k = unit === "cm" ? CM_PER_INCH : 1;
  const [w, h] = [six(inches.w * k), six(inches.h * k)];
  // A number `readQuery` cannot read back (an exponent, or 0 at 6 decimals) leaves the address
  // alone, as an error does: writing it would reload the widget as the opening state.
  return [w, h, dpi].every(readable) ? `${unit}=${w}x${h}&dpi=${dpi}` : undefined;
}

const pair = (text: string | null) => {
  const parts = text?.split("x");
  return parts?.length === 2 ? (parts as [string, string]) : undefined;
};

/**
 * The state a query opens; a query that is not usable opens the opening state.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-a-shared-address-opens-its-state}
 */
export function readQuery(search: string): State {
  const q = new URLSearchParams(search);
  const dpiText = q.get("dpi");
  let dpi: { preset: number | null; other: string } = { preset: DEFAULT_DPI, other: "" };
  if (dpiText !== null) {
    const n = positive(dpiText);
    if (!(n > 0) || !Number.isFinite(n)) return INITIAL;
    // 96 shows in Other: its chip is hidden on a phone, and a typed 96 presses it on a desktop.
    dpi = [72, 150, 300].includes(n)
      ? { preset: n, other: "" }
      : { preset: null, other: String(n) };
  }
  const px = q.get("px");
  if (px !== null) {
    const sides = pair(px)?.map(readPixels);
    if (!sides?.every((s) => "px" in s && !s.grouped)) return INITIAL;
    const [w, h] = sides.map((s) => String("px" in s ? s.px : "")) as [string, string];
    return { ...dpi, dir: "px", w: { ...INITIAL.w, text: w }, h: { ...INITIAL.h, text: h } };
  }
  for (const unit of ["in", "cm"] as const) {
    const text = q.get(unit);
    if (text === null) continue;
    const sides = pair(text)?.map(positive);
    if (!sides?.every((n) => n > 0 && Number.isFinite(n))) return INITIAL;
    const side = (n: number) => {
      const exact = unit === "cm" ? n / CM_PER_INCH : n;
      return { text: fieldForm(exact, unit), unit, exact };
    };
    return { ...dpi, dir: "len", w: side(sides[0] as number), h: side(sides[1] as number) };
  }
  return { ...INITIAL, ...dpi };
}
