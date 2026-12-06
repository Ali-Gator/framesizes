import {
  CEILINGS,
  CM_PER_INCH,
  type HangQuestion,
  HEADBOARD,
  inEighths,
  readLength,
  SOFA,
  toCm,
  type Unit,
} from "@framesizes/sizes";

/** The widget's typed fields. */
export type Field = "height" | "width" | "drop" | "inset" | "furniture";
export const FIELDS: readonly Field[] = ["height", "width", "drop", "inset", "furniture"];
export type Spot = "wall" | "above";
export type HangerKind = "one" | "two";
export type Ceiling = (typeof CEILINGS)[number];
/** The phone's group buttons; a desktop shows every group. */
export type Tab = "where" | "frame" | "hanger" | "ceiling";
export type Chip = "sofa" | "headboard";

export interface State {
  spot: Spot;
  hanger: HangerKind;
  ceiling: Ceiling;
  /** As typed, in the unit shown. */
  fields: Record<Field, string>;
  /** Inches a unit switch or a chip wrote, kept until the field changes. */
  exact: Partial<Record<Field, number>>;
  tab: Tab;
}

export type Action =
  | { type: "spot"; spot: Spot }
  | { type: "hanger"; hanger: HangerKind }
  | { type: "ceiling"; ceiling: Ceiling }
  | { type: "type"; field: Field; text: string }
  | { type: "chip"; chip: Chip; unit: Unit }
  | { type: "unit"; from: Unit; to: Unit }
  | { type: "tab"; tab: Tab };

/** {@link openspec/specs/hanging-height/spec.md#requirement-the-widget-opens-on-an-open-wall-with-the-drop-empty} */
export const INITIAL: State = {
  spot: "wall",
  hanger: "one",
  ceiling: CEILINGS[0],
  fields: { height: "22", width: "", drop: "", inset: "", furniture: String(SOFA.back) },
  exact: {},
  tab: "hanger",
};

export const CHIPS: Record<Chip, number> = { sofa: SOFA.back, headboard: HEADBOARD };

export type Read = { empty: true } | { bad: true } | { inches: number };

/** A length as a field holds it: inches in eighths, centimetres to one decimal. */
export const typedLength = (inches: number, unit: Unit) =>
  unit === "cm" ? String(toCm(inches)) : inEighths(inches);

/**
 * A field's length: the inches a unit switch or a chip kept, else its text in `unit`.
 * {@link openspec/specs/hanging-height/spec.md#requirement-fields-read-fractions-and-follow-the-unit}
 */
export function read(state: State, field: Field, unit: Unit): Read {
  const kept = state.exact[field];
  if (kept !== undefined) return { inches: kept };
  const text = state.fields[field].trim();
  if (!text) return { empty: true };
  const n = readLength(text);
  if (n === undefined) return { bad: true };
  return { inches: unit === "cm" ? n / CM_PER_INCH : n };
}

const inches = (r: Read) => ("inches" in r ? r.inches : null);

/**
 * The engine's question: an empty or bad drop, width or inset is `null`; an empty or bad height or
 * furniture height is `NaN`, so `whyNoHang` names that field.
 */
export function question(state: State, unit: Unit): HangQuestion {
  const r = (f: Field) => read(state, f, unit);
  const drop = inches(r("drop"));
  return {
    height: inches(r("height")) ?? Number.NaN,
    width: inches(r("width")),
    hanger:
      state.hanger === "one"
        ? { kind: "one", drop }
        : { kind: "two", drop, inset: inches(r("inset")) },
    spot:
      state.spot === "wall"
        ? { kind: "wall" }
        : { kind: "above", furniture: inches(r("furniture")) ?? Number.NaN },
    ceiling: state.ceiling,
  };
}

function setField(state: State, field: Field, text: string, kept?: number): State {
  const exact = { ...state.exact };
  if (kept === undefined) delete exact[field];
  else exact[field] = kept;
  return { ...state, fields: { ...state.fields, [field]: text }, exact };
}

/**
 * {@link openspec/specs/hanging-height/spec.md#requirement-above-furniture-the-frame-hangs-8-inches-over-it}
 * {@link openspec/specs/hanging-height/spec.md#requirement-fields-read-fractions-and-follow-the-unit}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-widget-lays-out-for-desktop-and-phone}
 */
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "spot":
      return { ...state, spot: action.spot };
    case "hanger":
      return { ...state, hanger: action.hanger };
    case "ceiling":
      return { ...state, ceiling: action.ceiling };
    case "tab":
      return { ...state, tab: action.tab };
    case "type":
      return state.fields[action.field] === action.text
        ? state
        : setField(state, action.field, action.text);
    case "chip": {
      const n = CHIPS[action.chip];
      return setField(state, "furniture", typedLength(n, action.unit), n);
    }
    case "unit": {
      if (action.from === action.to) return state;
      // The inches read before the first switch are kept, so 22 → 55.9 → 22 never drifts.
      const fields = { ...state.fields };
      const exact = { ...state.exact };
      for (const field of FIELDS) {
        const r = read(state, field, action.from);
        if (!("inches" in r)) continue;
        fields[field] = typedLength(r.inches, action.to);
        exact[field] = r.inches;
      }
      return { ...state, fields, exact };
    }
  }
}
