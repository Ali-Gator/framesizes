import { CM_PER_INCH, readPixels, type Unit } from "@framesizes/sizes";

import { fieldForm } from "@/components/pixels-inches/state";

import { INITIAL, read, type Side, type State } from "./state";

/*
 * Q2's address: typed pixels `px=1200x1800` and a typed print size `print=10x11` (`print=25.4x27.94cm`
 * in cm). A picked file never goes in it; no query is the sample with nothing typed.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-typed-values-live-in-the-address}
 */

export const KEYS = ["px", "print"] as const;

/** Up to 6 decimals, trailing zeros dropped. */
const six = (n: number) => String(Number(n.toFixed(6)));
/** A plain decimal above 0: what the address holds and `readQuery` reads. */
const positive = (text: string) => (/^\d*\.?\d+$/.test(text) ? Number(text) : NaN);

/**
 * The query for a state: `""` with nothing typed, `undefined` while a field is in error or the print
 * size has one side only (the address stays as it was).
 */
export function writeQuery(state: State, unit: Unit): string | undefined {
  const r = read(state, unit);
  const parts: string[] = [];
  if (state.source.kind === "typed") {
    if (!r.pixels) return undefined;
    parts.push(`px=${r.pixels.w}x${r.pixels.h}`);
  }
  const { status, w, h } = r.print;
  if (status === "error" || status === "half") return undefined;
  if (status === "ok") {
    const k = unit === "cm" ? CM_PER_INCH : 1;
    const [pw, ph] = [six((w.value as number) * k), six((h.value as number) * k)];
    // A length `readQuery` cannot read back (0 at 6 decimals, an exponent) leaves the address alone.
    if (!(positive(pw) > 0 && positive(ph) > 0)) return undefined;
    parts.push(`print=${pw}x${ph}${unit === "cm" ? "cm" : ""}`);
  }
  return parts.join("&");
}

/**
 * The state a query opens: each key read alone, one it cannot read dropped.
 * {@link openspec/specs/dpi-checker/spec.md#scenario-opening-a-shared-link}
 * {@link openspec/specs/dpi-checker/spec.md#scenario-a-link-it-cannot-read}
 */
export function readQuery(search: string): State {
  const q = new URLSearchParams(search);
  let state = INITIAL;
  const px = q.get("px")?.split("x");
  if (px?.length === 2) {
    const sides = px.map(readPixels);
    if (sides.every((s) => "px" in s && !s.grouped))
      state = { ...state, source: { kind: "typed" }, pw: px[0] as string, ph: px[1] as string };
  }
  const print = /^(\d*\.?\d+)x(\d*\.?\d+)(cm)?$/.exec(q.get("print") ?? "");
  if (print) {
    const unit: Unit = print[3] ? "cm" : "in";
    const [w, h] = [Number(print[1]), Number(print[2])];
    if (w > 0 && h > 0 && Number.isFinite(w) && Number.isFinite(h)) {
      const side = (n: number): Side => {
        const exact = unit === "cm" ? n / CM_PER_INCH : n;
        return { text: fieldForm(exact, unit), unit, exact };
      };
      state = { ...state, printW: side(w), printH: side(h) };
    }
  }
  return state;
}
