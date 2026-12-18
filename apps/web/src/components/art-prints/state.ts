import { type Art, artFits, ART_LONGEST, ART_PRINTS, type ArtGroup } from "@framesizes/sizes";

/*
 * PH2's widget state: one pure reducer. The fields as typed and the open size; the artwork, the
 * pressed chip and the field errors are read from them, so a field always shows what was typed.
 */

export type ChipId = "2:3" | "3:4" | "4:5" | "11:14" | "5:7" | "A" | "1:1";

export interface Chip {
  id: ChipId;
  label: string;
  sub: string;
  w: number;
  h: number;
}

const count = (group: ArtGroup) => {
  const n = ART_PRINTS.filter((p) => p.group === group).length;
  return `${n} ${n === 1 ? "size" : "sizes"}`;
};

/**
 * The shape chips, in order, each with the two numbers it fills in.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-shape-comes-from-a-chip-or-two-typed-sides}
 */
export const CHIPS: readonly Chip[] = [
  { id: "2:3", label: "2:3", sub: count("2:3"), w: 2, h: 3 },
  { id: "3:4", label: "3:4", sub: count("3:4"), w: 3, h: 4 },
  { id: "4:5", label: "4:5", sub: count("4:5"), w: 4, h: 5 },
  { id: "11:14", label: "11:14", sub: count("11:14"), w: 11, h: 14 },
  { id: "5:7", label: "5:7", sub: count("5:7"), w: 5, h: 7 },
  { id: "A", label: "A sizes", sub: "A5–A1", w: 210, h: 297 },
  { id: "1:1", label: "1:1", sub: count("square"), w: 1, h: 1 },
];

/** The chip of the default state. */
export const DEFAULT_CHIP = CHIPS[0] as Chip;

export interface State {
  /** The fields as typed; both "" is the default. */
  w: string;
  h: string;
  /** An art print id, open under its row. */
  open: string | null;
}

export type Side = "w" | "h";

export type Action =
  | { type: "chip"; id: ChipId }
  | { type: "field"; side: Side; text: string }
  | { type: "clear" }
  | { type: "toggle"; id: string }
  | { type: "open"; id: string }
  | { type: "load"; state: State };

export const INITIAL: State = { w: "", h: "", open: null };

/**
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-shape-comes-from-a-chip-or-two-typed-sides}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-a-size-opens-its-frames}
 */
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "chip": {
      const chip = CHIPS.find((c) => c.id === action.id);
      return chip ? { w: String(chip.w), h: String(chip.h), open: null } : state;
    }
    case "field":
      return { ...state, [action.side]: action.text, open: null };
    case "clear":
      return INITIAL;
    case "toggle":
      return { ...state, open: state.open === action.id ? null : action.id };
    case "open":
      return { ...state, open: action.id };
    case "load":
      return action.state;
  }
}

const NUMBER = "Enter a number, like 3000 or 8.5.";
export const LONG = "Too long and thin: keep the long side within 10 times the short side.";

/**
 * One field's text as a number: a comma between groups of three digits is a thousands
 * separator, any other comma an error ("8,5" is never 85 or 8.5).
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-bad-input-is-named-at-its-field}
 */
export function readSide(text: string): { n: number } | { error: "number" | "positive" | "empty" } {
  const t = text.trim();
  if (t === "") return { error: "empty" };
  let digits: string | undefined;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) digits = t.replace(/,/g, "");
  // "8." is a number still being typed: it reads as 8, so typing 8.5 never flashes an error.
  else if (/^\d*\.?\d+$|^\d+\.$/.test(t)) digits = t;
  else if (/^-\s*(\d{1,3}(,\d{3})+(\.\d+)?|\d*\.?\d+)$/.test(t)) return { error: "positive" };
  if (digits === undefined) return { error: "number" };
  const n = Number(digits);
  // A side too long to hold overflows to Infinity: not a number.
  if (!Number.isFinite(n)) return { error: "number" };
  return n > 0 ? { n } : { error: "positive" };
}

const NAMES: Record<Side, string> = { w: "width", h: "height" };

export type Read =
  { art: Art; chip: ChipId | null } | { errors: Partial<Record<Side, string>>; chip: null };

/**
 * The artwork the fields give, and the chip they press; or each field's error.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-shape-comes-from-a-chip-or-two-typed-sides}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-bad-input-is-named-at-its-field}
 */
export function read({ w, h }: Pick<State, "w" | "h">): Read {
  if (w.trim() === "" && h.trim() === "")
    return { art: { width: DEFAULT_CHIP.w, height: DEFAULT_CHIP.h }, chip: DEFAULT_CHIP.id };
  const sides = { w: readSide(w), h: readSide(h) };
  const errors: Partial<Record<Side, string>> = {};
  for (const side of ["w", "h"] as const) {
    const r = sides[side];
    if ("n" in r) continue;
    errors[side] =
      r.error === "empty"
        ? `Enter a ${NAMES[side]}.`
        : r.error === "positive"
          ? `Enter a ${NAMES[side]} above 0.`
          : NUMBER;
  }
  if (!("n" in sides.w) || !("n" in sides.h)) return { errors, chip: null };
  const width = sides.w.n;
  const height = sides.h.n;
  if (Math.max(width, height) / Math.min(width, height) > ART_LONGEST)
    return { errors: height > width ? { h: LONG } : { w: LONG }, chip: null };
  const chip = CHIPS.find((c) => c.w === width && c.h === height);
  return { art: { width, height }, chip: chip?.id ?? null };
}

/** Every size the lists show for an artwork, in list order. */
export function listed(art: Art) {
  const fits = artFits(art);
  return fits ? [...fits.fit, ...fits.close, ...fits.closest] : [];
}

/**
 * The open size, if the lists show it for the current shape; any other id reads as closed.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-a-size-opens-its-frames}
 */
export function openOf(state: State): string | null {
  const r = read(state);
  if (!("art" in r) || state.open === null) return null;
  return listed(r.art).some((f) => f.print.id === state.open) ? state.open : null;
}
