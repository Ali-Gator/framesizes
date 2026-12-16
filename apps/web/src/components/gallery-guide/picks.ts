import { TEMPLATES } from "@framesizes/sizes";

/*
 * The mini planner's picks, kept in the page's query: `?layout=two-rows&spot=open&gap=2`. No query
 * is the default; each pick falls back to its own default on a missing or unknown value.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-picks-are-kept-in-the-pages-address}
 */

export type Spot = "sofa" | "open";
export type Gap = 2 | 3;

export interface Picks {
  /** A template id from the engine's `TEMPLATES`. */
  layout: string;
  spot: Spot;
  gap: Gap;
}

export const DEFAULT_PICKS: Picks = { layout: "one-big-two-each-side", spot: "sofa", gap: 3 };

export const SPOTS: readonly Spot[] = ["sofa", "open"];
export const GAPS: readonly Gap[] = [2, 3];

export function readPicks(search: string): Picks {
  const q = new URLSearchParams(search);
  const layout = q.get("layout");
  const spot = SPOTS.find((s) => s === q.get("spot"));
  const gap = GAPS.find((g) => String(g) === q.get("gap"));
  return {
    layout: TEMPLATES.some((t) => t.id === layout) && layout ? layout : DEFAULT_PICKS.layout,
    spot: spot ?? DEFAULT_PICKS.spot,
    gap: gap ?? DEFAULT_PICKS.gap,
  };
}

/** The picks' own query keys, in the order `writePicks` writes them. */
export const PICK_KEYS = ["layout", "spot", "gap"] as const;

export function writePicks({ layout, spot, gap }: Picks): string {
  const d = DEFAULT_PICKS;
  if (layout === d.layout && spot === d.spot && gap === d.gap) return "";
  return `layout=${layout}&spot=${spot}&gap=${gap}`;
}
