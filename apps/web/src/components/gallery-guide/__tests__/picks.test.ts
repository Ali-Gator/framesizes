import { describe, expect, it } from "vitest";

import { DEFAULT_PICKS, readPicks, writePicks } from "../picks";

/** {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-picks-are-kept-in-the-pages-address} */
describe("readPicks", () => {
  it("opens on One big, two on each side, above the sofa, 3 in, with no query", () => {
    expect(readPicks("")).toEqual({ layout: "one-big-two-each-side", spot: "sofa", gap: 3 });
    expect(readPicks("")).toEqual(DEFAULT_PICKS);
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-pick-writes-the-query} */
  it("reads the three picks from the query", () => {
    expect(readPicks("?layout=two-rows&spot=open&gap=2")).toEqual({
      layout: "two-rows",
      spot: "open",
      gap: 2,
    });
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-an-unknown-value} */
  it("falls back to the default for an unknown value, for that pick only", () => {
    expect(readPicks("?layout=spiral&spot=open&gap=2")).toEqual({
      layout: "one-big-two-each-side",
      spot: "open",
      gap: 2,
    });
    expect(readPicks("?layout=grid-of-four&spot=roof&gap=7")).toEqual({
      layout: "grid-of-four",
      spot: "sofa",
      gap: 3,
    });
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-pick-writes-the-query} */
describe("writePicks", () => {
  it("writes nothing for the default", () => {
    expect(writePicks(DEFAULT_PICKS)).toBe("");
  });

  it("writes all three picks otherwise", () => {
    expect(writePicks({ layout: "two-rows", spot: "open", gap: 2 })).toBe(
      "layout=two-rows&spot=open&gap=2",
    );
    expect(writePicks({ ...DEFAULT_PICKS, gap: 2 })).toBe(
      "layout=one-big-two-each-side&spot=sofa&gap=2",
    );
  });
});
