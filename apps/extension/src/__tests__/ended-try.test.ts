import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { endedTry, endTry, finishEndedTry } from "../store";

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
