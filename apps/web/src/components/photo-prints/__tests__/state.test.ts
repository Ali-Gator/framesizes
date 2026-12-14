import { describe, expect, it } from "vitest";

import { focusOf, INITIAL, reducer, SAMPLE, type State } from "../state";

const upload = (state: State, width: number, height: number, name = "IMG_2077.jpg") =>
  reducer(state, { type: "uploaded", photo: { url: "blob:1", width, height, name } });

describe("the widget state", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on the 4032 × 3024 sample with 4x6 large, every size centred and no note", () => {
    expect(INITIAL.photo).toEqual(SAMPLE);
    expect(SAMPLE).toMatchObject({ width: 4032, height: 3024, sample: true });
    expect(INITIAL.size).toBe("4x6");
    expect(INITIAL.focus).toEqual({});
    expect(INITIAL.note).toBeUndefined();
    expect(INITIAL.reading).toBe(false);
    expect(focusOf(INITIAL, "4x6")).toBe(0.5);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-pressing-a-tile} */
  it("picks a size to show large", () => {
    expect(reducer(INITIAL, { type: "pick", id: "8x10" }).size).toBe("8x10");
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-moving-one-size-leaves-the-others} */
  it("keeps a focus per size, clamped to 0..1", () => {
    let s = reducer(INITIAL, { type: "focus", id: "8x10", to: -0.3 });
    s = reducer(s, { type: "focus", id: "4x6", to: 1.7 });
    expect(focusOf(s, "8x10")).toBe(0);
    expect(focusOf(s, "4x6")).toBe(1);
    expect(focusOf(s, "5x7")).toBe(0.5);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-back-to-the-centre} */
  it("centres one size and leaves the others", () => {
    let s = reducer(INITIAL, { type: "focus", id: "8x10", to: 0 });
    s = reducer(s, { type: "focus", id: "4x6", to: 0 });
    s = reducer(s, { type: "centre", id: "4x6" });
    expect(focusOf(s, "4x6")).toBe(0.5);
    expect(focusOf(s, "8x10")).toBe(0);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-while-a-photo-opens} */
  it("marks a read in progress and keeps the rest", () => {
    const s = reducer(INITIAL, { type: "reading" });
    expect(s.reading).toBe(true);
    expect(s.photo).toBe(INITIAL.photo);
  });

  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-first-upload}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-replacing-a-photo}
   */
  it("takes an upload: every crop centred, the size kept, opened then replaced", () => {
    let s = reducer(INITIAL, { type: "pick", id: "8x10" });
    s = reducer(s, { type: "focus", id: "8x10", to: 0 });
    s = reducer(s, { type: "reading" });
    s = upload(s, 3024, 4032);
    expect(s.photo).toEqual({
      url: "blob:1",
      width: 3024,
      height: 4032,
      name: "IMG_2077.jpg",
      sample: false,
    });
    expect(s).toMatchObject({ size: "8x10", focus: {}, reading: false, note: "opened" });
    s = reducer(s, { type: "focus", id: "8x10", to: 1 });
    s = upload(s, 3024, 3024, "IMG_2103.jpg");
    expect(s).toMatchObject({ size: "8x10", focus: {}, note: "replaced" });
  });

  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-not-an-image}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-an-image-the-browser-cannot-open}
   */
  it("keeps the photo, the size and every focus when a file fails", () => {
    let s = upload(INITIAL, 3024, 4032);
    s = reducer(s, { type: "pick", id: "5x7" });
    s = reducer(s, { type: "focus", id: "5x7", to: 0.2 });
    s = reducer(s, { type: "reading" });
    const failed = reducer(s, { type: "failed", kind: "decode" });
    expect(failed).toMatchObject({ photo: s.photo, size: "5x7", focus: s.focus, reading: false });
    expect(failed.note).toBe("decode");
    expect(reducer(s, { type: "failed", kind: "notimg" }).note).toBe("notimg");
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-back-to-the-sample} */
  it("brings the sample back with every crop centred", () => {
    let s = upload(INITIAL, 3024, 4032);
    s = reducer(s, { type: "focus", id: "4x6", to: 0 });
    s = reducer(s, { type: "sample" });
    expect(s).toMatchObject({
      photo: SAMPLE,
      size: "4x6",
      focus: {},
      reading: false,
      note: "back",
    });
  });
});
