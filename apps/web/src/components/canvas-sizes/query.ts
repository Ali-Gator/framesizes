import { CANVAS_DEPTHS } from "@framesizes/sizes";

import { type Depth, findCanvas, findFormat, INITIAL, seriesOf, type State } from "./state";

/*
 * C1's address: `?size=24x36&depth=1.5` for a standard size, `?size=10F` for an artist format.
 * Orientation, group and what stands next to the canvas are never in it.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-pick-lives-in-the-address}
 */

export const KEYS = ["size", "depth"];

/** The pick, always in full. */
export const writeQuery = (s: State) =>
  s.tab === "standard" ? `size=${s.size}&depth=${s.depth}` : `size=${s.format}`;

/** The address's own pairs, other keys left out, to tell a new address from the one last seen. */
export function ownQuery(search: string) {
  const own = [...new URLSearchParams(search)].filter(([key]) => KEYS.includes(key));
  return own.map(([key, value]) => `${key}=${value}`).join("&");
}

/**
 * The state a query opens: an unknown size is 24x36 and an unknown depth 1½ in, each on its own.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-a-shared-address-opens-its-pick}
 */
export function readQuery(search: string): State {
  const q = new URLSearchParams(search);
  const id = q.get("size");
  const depth = (CANVAS_DEPTHS.find((d) => String(d.depth) === q.get("depth"))?.depth ??
    INITIAL.depth) as Depth;
  const found = findFormat(id);
  if (found) {
    const artist = seriesOf(found.series).orientation;
    return {
      ...INITIAL,
      tab: "artist",
      format: found.id,
      depth,
      wanted: { ...INITIAL.wanted, artist },
    };
  }
  const size = findCanvas(id);
  return size ? { ...INITIAL, depth, size: size.id, group: size.group } : { ...INITIAL, depth };
}
