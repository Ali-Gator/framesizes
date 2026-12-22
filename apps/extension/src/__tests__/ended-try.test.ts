import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { endedTry, endTry, finishEndedTry, isOver } from "../store";

/*
 * The note of the last ended try (BL-213). What it saves is proven in e2e/extension-try.spec.ts.
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-try-ends-by-adding-the-print-or-going-back}
 */
let text: string | null;
beforeEach(() => {
  text = null;
  vi.stubGlobal("localStorage", {
    getItem: () => text,
    setItem: (_: string, value: string) => (text = value),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("the ended try's note", () => {
  it("reads back the last ended try and its frame", () => {
    expect(endedTry()).toBeNull();
    endTry("t1", "a1");
    expect(endedTry()).toEqual({ id: "t1", frame: "a1" });
    endTry("t2");
    expect(endedTry()).toEqual({ id: "t2" });
  });

  it("keeps the frame one panel added when another goes back from the same try", () => {
    endTry("t1", "a1");
    expect(endTry("t1")).toEqual({ id: "t1", frame: "a1" });
    expect(endedTry()).toEqual({ id: "t1", frame: "a1" });
  });

  it("reads a broken note as none", () => {
    for (const broken of ["", "{", "null", "7", "{}", '{"id":7}', "[]"]) {
      text = broken;
      expect(endedTry(), broken).toBeNull();
    }
    text = '{"id":"t1","frame":7}';
    expect(endedTry()).toEqual({ id: "t1" });
  });

  it("does without storage, blocked or missing as in the worker", async () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    for (const storage of [{ getItem: blocked, setItem: blocked }, undefined]) {
      vi.stubGlobal("localStorage", storage);
      expect(endTry("t1", "a1")).toEqual({ id: "t1", frame: "a1" });
      expect(endedTry()).toBeNull();
      await expect(finishEndedTry()).resolves.toBeUndefined();
    }
  });
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-before-the-wall-could-be-saved} */
describe("whether an ended try is over for a loading page", () => {
  const wall = (at: number, ...ids: string[]) => ({
    v: 2,
    at,
    planner: { added: ids.map((id) => ({ id })), moved: { a1: {} } },
  });
  const added = { id: "t1", frame: "a1" };

  it("counts a frame on the wall the page will show", () => {
    expect(isOver(added, null, wall(1, "a0", "a1"))).toBe(true);
    expect(isOver(added, wall(2, "a1"), wall(1))).toBe(true);
    expect(isOver(added, wall(2, "a1"), undefined)).toBe(true);
  });

  it("does not count a frame on no wall, or only on one that lost", () => {
    expect(isOver(added, null, undefined)).toBe(false);
    expect(isOver(added, null, wall(1, "a10"))).toBe(false);
    expect(isOver(added, wall(1, "a1"), wall(2))).toBe(false);
    expect(isOver(added, wall(2), wall(1, "a1"))).toBe(false);
    for (const broken of [7, "a1", {}, { v: 2, at: 9, planner: { added: "a1" } }])
      expect(isOver(added, broken, broken)).toBe(false);
  });

  it("does not count a photo wall with no photo, which the planner shows without its frames", () => {
    const photoWall = (photo: object | null) => ({
      ...wall(1, "a1"),
      planner: { wall: "photo", added: [{ id: "a1" }] },
      photo,
    });
    expect(isOver(added, null, photoWall({ stamp: "s" }))).toBe(true);
    expect(isOver(added, null, photoWall(null))).toBe(false);
  });

  it("always counts Back, even after the try was offered again", () => {
    expect(isOver({ id: "t1" }, null, undefined)).toBe(true);
    endTry("t1", "a1");
    expect(endTry("t1", undefined, "a1")).toEqual({ id: "t1" });
  });
});
