/*
 * PH1's widget state: one pure reducer. The photo, the size shown large and each size's own focus;
 * every number the widget shows comes from the engine through `copy.ts`.
 */

/** The photo every size crops: the sample or the visitor's file, read on the device. */
export interface Photo {
  url: string;
  width: number;
  height: number;
  /** The file's name, for an upload. */
  name?: string;
  sample: boolean;
}

/** What the live region says: an upload's note, the sample coming back, or why a file was refused. */
export type Note = "opened" | "replaced" | "back" | "notimg" | "decode";

export interface State {
  photo: Photo;
  /** The chart id shown large: `4x6`, `wallet`. */
  size: string;
  /** Each size's focus, 0..1; a size not here is centred. */
  focus: Readonly<Record<string, number>>;
  reading: boolean;
  note?: Note;
}

export type Action =
  | { type: "pick"; id: string }
  | { type: "focus"; id: string; to: number }
  | { type: "centre"; id: string }
  | { type: "reading" }
  | { type: "uploaded"; photo: Omit<Photo, "sample"> }
  | { type: "failed"; kind: "notimg" | "decode" }
  | { type: "sample" };

/**
 * The site's own drawn sample: the engine reads these numbers, not the decoded SVG.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-widget-opens-on-the-sample-photo-with-4x6-large}
 */
export const SAMPLE: Photo = {
  url: "/photo-print-sizes/sample.svg",
  width: 4032,
  height: 3024,
  sample: true,
};

export const INITIAL: State = { photo: SAMPLE, size: "4x6", focus: {}, reading: false };

/** A size's focus: its own, or the centre. */
export const focusOf = (state: Pick<State, "focus">, id: string) => state.focus[id] ?? 0.5;

const clamp = (n: number) => Math.min(1, Math.max(0, Number.isNaN(n) ? 0.5 : n));

/**
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-an-uploaded-photo-replaces-the-sample-everywhere}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-a-file-that-cannot-be-used-leaves-the-photo-as-it-was}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-kept-part-moves-for-one-size-at-a-time}
 */
export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "pick":
      return { ...state, size: action.id, note: undefined };
    case "focus":
      return {
        ...state,
        focus: { ...state.focus, [action.id]: clamp(action.to) },
        note: undefined,
      };
    case "centre": {
      const focus = { ...state.focus };
      delete focus[action.id];
      return { ...state, focus, note: undefined };
    }
    case "reading":
      return { ...state, reading: true };
    case "uploaded":
      return {
        ...state,
        photo: { ...action.photo, sample: false },
        focus: {},
        reading: false,
        note: state.photo.sample ? "opened" : "replaced",
      };
    case "failed":
      return { ...state, reading: false, note: action.kind };
    case "sample":
      return { ...state, photo: SAMPLE, focus: {}, reading: false, note: "back" };
  }
}
