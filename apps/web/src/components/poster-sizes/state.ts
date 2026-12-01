import { type ChartPoster, POSTER_CHART, type ReferenceId } from "@framesizes/sizes";

export type Note = { kind: "replaced"; out: string; in: string } | { kind: "last"; id: string };

export interface State {
  /** Chart ids in pick order, one to three. */
  picks: readonly string[];
  landscape: boolean;
  reference: ReferenceId;
  note?: Note;
}

export type Action =
  | { type: "tap"; id: string }
  | { type: "landscape"; on: boolean }
  | { type: "reference"; id: ReferenceId };

/** {@link openspec/specs/poster-sizes/spec.md#requirement-the-widget-opens-on-18x24-and-24x36-above-the-sofa} */
export const INITIAL: State = { picks: ["18x24", "24x36"], landscape: false, reference: "sofa" };

export const MAX_PICKS = 3;

/**
 * The widget's state. A tap adds a size, takes it off, replaces the oldest pick when three are
 * picked, or keeps the only pick; every action clears the note but a tap that sets one.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-one-to-three-sizes-are-picked}
 */
export function reducer(state: State, action: Action): State {
  const { note: _, ...rest } = state;
  switch (action.type) {
    case "tap": {
      const { id } = action;
      if (state.picks.includes(id)) {
        if (state.picks.length === 1) return { ...rest, note: { kind: "last", id } };
        return { ...rest, picks: state.picks.filter((p) => p !== id) };
      }
      if (state.picks.length < MAX_PICKS) return { ...rest, picks: [...state.picks, id] };
      const [out, ...kept] = state.picks;
      return { ...rest, picks: [...kept, id], note: { kind: "replaced", out: out ?? "", in: id } };
    }
    case "landscape":
      return { ...rest, landscape: action.on };
    case "reference":
      return { ...rest, reference: action.id };
  }
}

/** A chart poster as the widget shows it: turned when landscape, `id` and `use` kept. */
export function turned(p: ChartPoster, landscape: boolean): ChartPoster {
  return landscape ? { ...p, w: p.h, h: p.w } : p;
}

/** The chart poster with this id. */
export function chartPoster(id: string): ChartPoster {
  const p = POSTER_CHART.find((x) => x.id === id);
  if (!p) throw new Error(`${id} is not on the poster chart`);
  return p;
}

/**
 * The picks as sized posters, in pick order.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-landscape-turns-every-pick}
 */
export function posters(state: Pick<State, "picks" | "landscape">): ChartPoster[] {
  return state.picks.map((id) => turned(chartPoster(id), state.landscape));
}
