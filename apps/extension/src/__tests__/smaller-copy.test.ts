import { describe, expect, it } from "vitest";

import { copySize } from "../smaller-copy";

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-room-for-the-wall-photos-file} */
describe("the smaller copy's size", () => {
  it("puts the longer side at 2,400 px, either way round", () => {
    expect(copySize({ width: 3024, height: 4032 })).toEqual({ width: 1800, height: 2400 });
    expect(copySize({ width: 6000, height: 4000 })).toEqual({ width: 2400, height: 1600 });
  });

  it("never enlarges a photo", () => {
    expect(copySize({ width: 1200, height: 900 })).toEqual({ width: 1200, height: 900 });
    expect(copySize({ width: 2400, height: 2400 })).toEqual({ width: 2400, height: 2400 });
  });

  it("keeps at least a pixel of a very thin one", () => {
    expect(copySize({ width: 12000, height: 2 })).toEqual({ width: 2400, height: 1 });
  });
});
