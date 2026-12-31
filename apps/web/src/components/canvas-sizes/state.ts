import {
  CANVAS_SIZES,
  type CanvasGroup,
  type CanvasSize,
  FRENCH_FORMATS,
  FRENCH_SERIES,
  type FrenchFormat,
  type FrenchSeries,
  type ReferenceId,
  shownCanvas,
} from "@framesizes/sizes";

/*
 * C1's widget state: one pure reducer. Each tab keeps its own pick and the orientation the visitor
 * asked for; what the wall forces on a canvas is derived in `view`, never stored, so the canvas
 * stands up again wherever it fits.
 */

export type Tab = "standard" | "artist";
export type Orientation = "portrait" | "landscape";
export type Depth = 0.75 | 1.5;

export interface State {
  tab: Tab;
  /** An id of `CANVAS_SIZES`. */
  size: string;
  /** An id of `FRENCH_FORMATS`. */
  format: string;
  wanted: Record<Tab, Orientation>;
  depth: Depth;
  reference: ReferenceId;
  /** The group a narrow widget shows. */
  group: CanvasGroup;
}

export type Action =
  | { type: "tab"; tab: Tab }
  | { type: "size"; id: string }
  | { type: "group"; group: CanvasGroup }
  | { type: "series"; series: FrenchSeries }
  | { type: "number"; number: number }
  | { type: "turn"; to: Orientation }
  | { type: "depth"; depth: Depth }
  | { type: "reference"; id: ReferenceId }
  | { type: "load"; state: State };

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-widget-opens-on-a-24x36-canvas-above-the-sofa} */
export const INITIAL: State = {
  tab: "standard",
  size: "24x36",
  format: "10F",
  wanted: { standard: "portrait", artist: "portrait" },
  depth: 1.5,
  reference: "sofa",
  group: "large",
};

export const findCanvas = (id: string | null): CanvasSize | undefined =>
  CANVAS_SIZES.find((c) => c.id === id);
export const findFormat = (id: string | null): FrenchFormat | undefined =>
  FRENCH_FORMATS.find((f) => f.id === id);

function must<T>(found: T | undefined, id: string): T {
  if (!found) throw new Error(`${id} is not on the page`);
  return found;
}
export const canvas = (id: string) => must(findCanvas(id), id);
export const format = (id: string) => must(findFormat(id), id);
export const seriesOf = (id: FrenchSeries) =>
  must(
    FRENCH_SERIES.find((s) => s.id === id),
    id,
  );

/**
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-each-tab-keeps-its-own-pick}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-artist-formats-are-picked-by-series-and-number}
 */
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "tab":
      return { ...state, tab: action.tab };
    case "size":
      return { ...state, size: action.id, group: canvas(action.id).group };
    case "group":
      return { ...state, group: action.group };
    case "series":
      // The pressed series again: its button and its row both send it.
      if (action.series === format(state.format).series) return state;
      return {
        ...state,
        format: `${format(state.format).number}${action.series}`,
        wanted: { ...state.wanted, artist: seriesOf(action.series).orientation },
      };
    case "number":
      return { ...state, format: `${action.number}${format(state.format).series}` };
    case "turn":
      return { ...state, wanted: { ...state.wanted, [state.tab]: action.to } };
    case "depth":
      return { ...state, depth: action.depth };
    case "reference":
      return { ...state, reference: action.id };
    case "load":
      return action.state;
  }
}

/** Why an orientation is off: turned by the wall, sideways anyway, or a square. */
export type Note = "forced" | "quiet" | "square" | null;

/**
 * The canvas as the wall shows it: its front as it hangs, and what may still be turned.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-a-canvas-too-tall-above-the-sofa-is-shown-on-its-side}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-a-square-canvas-has-no-orientation}
 */
export function view(state: State) {
  const item = state.tab === "standard" ? canvas(state.size) : format(state.format);
  const wanted = state.wanted[state.tab];
  const { orientation, tooTall, rect } = must(shownCanvas(item, wanted, state.reference), item.id);
  const square = item.w === item.h;
  let note: Note = null;
  if (square) note = "square";
  else if (tooTall) note = wanted === "portrait" ? "forced" : "quiet";
  return { item, orientation, rect, tooTall, square, canTurn: !square && !tooTall, note };
}
export type View = ReturnType<typeof view>;
