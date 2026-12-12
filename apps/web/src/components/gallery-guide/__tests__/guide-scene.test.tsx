// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { groupOf } from "../answer";
import { Closeup } from "../closeup";
import { type Art, GuideScene } from "../guide-scene";
import { DEFAULT_PICKS } from "../picks";

const render = (el: React.ReactElement) =>
  new DOMParser().parseFromString(renderToStaticMarkup(el), "text/html").body
    .firstElementChild as HTMLElement;
const pills = (root: Element, unit: "in" | "cm") =>
  [...root.querySelectorAll(`.gg-pill .u-${unit}, .gg-lbl .u-${unit}`)].map((s) => s.textContent);
const num = (el: Element | null | undefined, a: string) => Number(el?.getAttribute(a));

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-default-drawing} */
describe("the default drawing", () => {
  const root = render(<GuideScene />);

  it("is one labelled image", () => {
    expect(root.getAttribute("role")).toBe("img");
    expect(root.getAttribute("aria-label")).toBe(
      "One big, two on each side, 46 in wide and 27 in high, 8 in above an 84 in sofa",
    );
  });

  it("draws the five frames at the engine's rects with a 1 in moulding", () => {
    const { frames } = groupOf(DEFAULT_PICKS);
    const drawn = [...root.querySelectorAll('[data-part="frame"]')];
    expect(drawn).toHaveLength(5);
    drawn.forEach((g, i) => {
      const f = frames[i]?.rect;
      const outer = g.querySelector(".gg-frame");
      const art = g.querySelector(".gg-art");
      expect(num(outer, "width")).toBe(f?.w);
      expect(num(outer, "height")).toBe(f?.h);
      expect(num(outer, "x")).toBe(f?.x);
      expect(num(outer, "y")).toBe(96 - ((f?.y ?? 0) + (f?.h ?? 0)));
      expect(num(art, "x") - num(outer, "x")).toBe(1);
      expect(num(outer, "width") - num(art, "width")).toBe(2);
    });
    expect(drawn.map((g) => g.getAttribute("data-id"))).toEqual([
      "8x10",
      "8x10",
      "18x24",
      "8x10",
      "8x10",
    ]);
  });

  it("draws the 84 in sofa and marks the width, height, gap and bottom in both units", () => {
    expect(root.querySelector('[data-part="sofa"]')?.getAttribute("data-width")).toBe("84");
    expect(pills(root, "in")).toEqual(["46 in", "27 in", "8 in", "42 in"]);
    expect(pills(root, "cm")).toEqual(["116.8 cm", "68.6 cm", "20.3 cm", "106.7 cm"]);
    expect(root.querySelector('[data-part="centre-line"]')).toBeNull();
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-open-wall-drawing} */
describe("the open wall drawing", () => {
  const root = render(<GuideScene picks={{ ...DEFAULT_PICKS, spot: "open" }} />);

  it("drops the sofa, keeps the lamp and plant, draws the 57 in line", () => {
    expect(root.querySelector('[data-part="sofa"]')).toBeNull();
    expect(root.querySelector('[data-part="lamp"]')).not.toBeNull();
    expect(root.querySelector('[data-part="plant"]')).not.toBeNull();
    const line = root.querySelector('[data-part="centre-line"]');
    expect(num(line, "y1")).toBe(96 - 57);
    expect(line?.getAttribute("class")).toBe("gg-centre");
    expect(pills(root, "in")).toContain("57 in");
    expect(pills(root, "in")).toContain("57 in centre line");
    expect(root.getAttribute("aria-label")).toBe(
      "One big, two on each side, 46 in wide and 27 in high, centred 57 in from the floor on an open wall",
    );
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-what-the-step-drawings-show} */
describe("the step drawings", () => {
  const scene = (art: Art) => render(<GuideScene art={art} />);

  it("step 1 measures the wall and the sofa, with the 56 in box and no frames", () => {
    const root = scene("measure");
    expect(root.querySelectorAll('[data-part="frame"], [data-part="paper"]')).toHaveLength(0);
    expect(
      [...root.querySelectorAll('[data-part="tape"]')].map((t) => t.getAttribute("data-length")),
    ).toEqual(["144", "84"]);
    expect(root.querySelector('[data-part="target"]')?.getAttribute("data-width")).toBe("56");
    expect(pills(root, "in")).toEqual([
      "144 in wall",
      "84 in sofa",
      "56 in, two-thirds",
      "42 in to 63 in",
    ]);
    expect(root.getAttribute("aria-label")).toBe(
      "Measuring the sofa and the wall with a tape measure",
    );
  });

  it("step 5 tapes the five paper templates up with a hook mark on each", () => {
    const root = scene("paper");
    expect(root.querySelectorAll('[data-part="paper"]')).toHaveLength(5);
    expect(root.querySelectorAll('[data-part="frame"]')).toHaveLength(0);
    expect(root.querySelectorAll('[data-part="hook"]')).toHaveLength(5);
    expect(root.querySelectorAll(".gg-bit")).toHaveLength(10);
  });

  it("step 6 runs a tape to the 42 in bottom, 8 in above the sofa's back, with the 57 in line", () => {
    const root = scene("height");
    expect(root.querySelector('[data-part="tape"]')?.getAttribute("data-length")).toBe("42");
    expect(root.querySelector('[data-part="centre-line"]')).not.toBeNull();
    expect(pills(root, "in")).toEqual(["42 in", "8 in", "57 in: open wall"]);
    expect(pills(root, "cm")).toEqual(["106.7 cm", "20.3 cm", "144.8 cm: open wall"]);
  });

  it("step 7 frames the 18x24 with a level on it, the other four still paper", () => {
    const root = scene("level");
    const framed = [...root.querySelectorAll('[data-part="frame"]')];
    expect(framed.map((g) => g.getAttribute("data-id"))).toEqual(["18x24"]);
    expect(root.querySelectorAll('[data-part="paper"]')).toHaveLength(4);
    expect(root.querySelector('[data-part="level"]')).not.toBeNull();
  });

  it("labels every picture differently, with no length", () => {
    const labels = (["measure", "paper", "height", "level"] as const).map((a) =>
      scene(a).getAttribute("aria-label"),
    );
    labels.push(
      render(<Closeup art="frames" />).getAttribute("aria-label"),
      render(<Closeup art="spacing" />).getAttribute("aria-label"),
    );
    expect(new Set(labels).size).toBe(6);
    for (const l of labels) expect(l).not.toMatch(/\d+ (in|cm)\b/);
  });
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-steps-numbers} */
describe("the close-ups", () => {
  it("step 2 gives an 8x10 and an 18x24 their outside sizes", () => {
    const root = render(<Closeup art="frames" />);
    expect(root.getAttribute("aria-label")).toBe(
      "Holding an 8x10 and an 18x24 frame side by side to compare their outside sizes",
    );
    const sizes = [...root.querySelectorAll(".gg-frame")].map((f) => [
      num(f, "width"),
      num(f, "height"),
    ]);
    expect(sizes).toEqual([
      [10, 12],
      [20, 26],
    ]);
    expect(pills(root, "in")).toEqual([
      "10 in",
      "12 in",
      "20 in",
      "26 in",
      "8x10 frame",
      "18x24 frame",
      "Picture 18 × 24 in",
    ]);
    expect(pills(root, "cm")).toContain("Picture 45.7 × 61 cm");
  });

  it("step 4 marks the 3 in gaps across and down in the 46 in group", () => {
    const root = render(<Closeup art="spacing" />);
    expect(root.getAttribute("aria-label")).toBe(
      "Checking the gaps between the frames with a ruler",
    );
    expect(root.querySelectorAll(".gg-frame")).toHaveLength(5);
    expect(pills(root, "in")).toEqual(["46 in", "3 in", "3 in", "3 in"]);
    expect(pills(root, "cm")).toEqual(["116.8 cm", "7.6 cm", "7.6 cm", "7.6 cm"]);
  });
});
