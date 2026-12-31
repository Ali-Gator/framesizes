import { describe, expect, it } from "vitest";

import { ownQuery, readQuery, writeQuery } from "../query";
import { INITIAL, view } from "../state";

const opened = (search: string) => {
  const s = readQuery(search);
  return [s.tab, view(s).item.id, s.wanted[s.tab], s.depth, s.group];
};

describe("writing the address", () => {
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-address-follows-the-picks} */
  it("writes the pick in full", () => {
    expect(writeQuery(INITIAL)).toBe("size=24x36&depth=1.5");
    expect(writeQuery({ ...INITIAL, size: "30x40", depth: 0.75 })).toBe("size=30x40&depth=0.75");
    expect(writeQuery({ ...INITIAL, tab: "artist", format: "10P" })).toBe("size=10P");
  });
});

describe("reading the address", () => {
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-pick-from-the-address} */
  it("opens both forms the way the size usually hangs", () => {
    expect(opened("?size=30x40&depth=0.75")).toEqual([
      "standard",
      "30x40",
      "portrait",
      0.75,
      "large",
    ]);
    expect(opened("?size=10P").slice(0, 3)).toEqual(["artist", "10P", "landscape"]);
    expect(opened("?size=10F").slice(0, 3)).toEqual(["artist", "10F", "portrait"]);
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-from-the-address} */
  it("shows the size's group", () => {
    expect(opened("?size=12x36")[4]).toBe("panoramic");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-that-does-not-exist} */
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-without-a-usable-depth} */
  it("falls back for each key on its own", () => {
    expect(readQuery("")).toEqual(INITIAL);
    expect(readQuery("?size=99x99")).toEqual(INITIAL);
    expect(readQuery("?size=99x99&depth=0.75")).toEqual({ ...INITIAL, depth: 0.75 });
    expect(opened("?size=30x40")).toEqual(["standard", "30x40", "portrait", 1.5, "large"]);
    expect(opened("?size=30x40&depth=2")).toEqual(opened("?size=30x40"));
  });
});

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-pick-lives-in-the-address} */
it("keeps only the widget's own pairs", () => {
  expect(ownQuery("?utm_source=x&size=30x40&depth=0.75")).toBe("size=30x40&depth=0.75");
  expect(ownQuery("?utm_source=x")).toBe("");
});
