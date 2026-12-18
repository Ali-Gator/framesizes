import { CHIPS, INITIAL, listed, read, readSide, type State } from "./state";

/*
 * PH2's address: `?ratio=2:3&size=8x12`. No query is the default; the ratio is the artwork's
 * shape in lowest whole terms, so a shared link gives the same list as the page it came from.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-shape-and-the-open-size-live-in-the-address}
 */

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** A side with at most two decimals, scaled to a whole number; `undefined` otherwise. */
function hundredths(n: number): number | undefined {
  const scaled = Math.round(n * 100);
  return Math.abs(n * 100 - scaled) < 1e-6 ? scaled : undefined;
}
/**
 * A side as typed, trailing zeros dropped and never in exponent form: `1.125`, `0.0000001`.
 * Expands `String(n)`'s exponent by hand: `toLocaleString` with more than 20 fraction digits
 * throws in browsers before Intl.NumberFormat v3 (Firefox 115).
 */
function plain(n: number): string {
  const s = String(n);
  const m = /^(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(s);
  if (!m) return s;
  const digits = m[1] + (m[2] ?? "");
  const e = Number(m[3]);
  return e > 0 ? digits.padEnd(e + 1, "0") : `0.${"0".repeat(-e - 1)}${digits}`;
}

/**
 * Two sides in lowest whole terms when both have at most two decimals, else as they are. Whole
 * sides reduce unscaled: ×100 rounds from about 1e21, while `%` on whole doubles is exact.
 */
export function terms(width: number, height: number): string {
  const whole = Number.isInteger(width) && Number.isInteger(height);
  const w = whole ? width : hundredths(width);
  const h = whole ? height : hundredths(height);
  if (w === undefined || h === undefined) return `${plain(width)}:${plain(height)}`;
  const d = gcd(w, h);
  return `${plain(w / d)}:${plain(h / d)}`;
}

/**
 * The query for a state: `""` for the default, `undefined` while a field shows an error (the
 * address stays as it was).
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-shape-and-the-open-size-live-in-the-address}
 */
export function writeQuery(state: State): string | undefined {
  if (state.w.trim() === "" && state.h.trim() === "" && state.open === null) return "";
  const r = read(state);
  if (!("art" in r)) return undefined;
  const { width, height } = r.art;
  const open =
    state.open !== null && listed(r.art).some((f) => f.print.id === state.open)
      ? `&size=${state.open}`
      : "";
  return `ratio=${terms(width, height)}${open}`;
}

/**
 * The state a query opens: a chip's lowest terms press that chip, any other usable ratio fills
 * the fields with its terms, and a size opens only if it is listed for that ratio.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-a-shared-address-opens-its-state}
 */
export function readQuery(search: string): State {
  const q = new URLSearchParams(search);
  const ratio = q.get("ratio");
  const parts = ratio?.split(":");
  if (!parts || parts.length !== 2) return INITIAL;
  const [a, b] = parts.map(readSide);
  if (!a || !b || !("n" in a) || !("n" in b)) return INITIAL;
  const key = terms(a.n, b.n);
  const chip = CHIPS.find((c) => terms(c.w, c.h) === key);
  const fields = chip ? { w: String(chip.w), h: String(chip.h) } : { w: plain(a.n), h: plain(b.n) };
  const r = read(fields);
  if (!("art" in r)) return INITIAL;
  const size = q.get("size");
  const open = size !== null && listed(r.art).some((f) => f.print.id === size) ? size : null;
  return { ...fields, open };
}
