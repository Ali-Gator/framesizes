// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { view } from "../answer";
import { HangScene } from "../hang-scene";
import { type Action, type Field, INITIAL, reducer } from "../state";

const run = (...actions: Action[]) => actions.reduce(reducer, INITIAL);
const type = (field: Field, text: string): Action => ({ type: "type", field, text });
const headboard: Action[] = [
  { type: "spot", spot: "above" },
  { type: "chip", chip: "headboard", unit: "in" },
];

function scene(...actions: Action[]) {
  const v = view(run(...actions), "in");
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<HangScene v={v} label={v.label.in} />);
  const pills = (unit: "in" | "cm") =>
    [...host.querySelectorAll(".hg-pill")].map((p) => {
      const copy = p.cloneNode(true) as Element;
      copy.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
      return copy.textContent;
    });
  return { host, pills, svg: host.querySelector("svg") };
}

describe("the drawing", () => {
  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-default-drawing} */
  it("draws the default wall, frame and pills", () => {
    const { host, pills, svg } = scene();
    expect(svg?.getAttribute("viewBox")).toBe("0 0 168 100");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(svg?.getAttribute("aria-label")).toBe("A 22 in frame on the wall, from 46 in to 68 in");
    expect(host.querySelector('[data-part="centre-line"]')?.getAttribute("y1")).toBe("39");
    const frame = host.querySelector('[data-part="frame"] rect');
    // 22 in tall, 18 in wide with no width, bottom at 46 in: top at 96 − 68 = 28.
    expect(frame?.getAttribute("width")).toBe("18");
    expect(frame?.getAttribute("height")).toBe("22");
    expect(frame?.getAttribute("x")).toBe("75");
    expect(frame?.getAttribute("y")).toBe("28");
    expect(pills("in")).toEqual([
      "Centre 57 in",
      "Top 68 in",
      "Bottom 46 in",
      "8 ft ceiling",
      "57 in centre line",
    ]);
    expect(pills("cm")).toEqual([
      "Centre 144.8 cm",
      "Top 172.7 cm",
      "Bottom 116.8 cm",
      "8 ft ceiling",
      "144.8 cm centre line",
    ]);
    expect(host.querySelectorAll('[data-part="nail"]')).toHaveLength(0);
    expect(host.querySelectorAll(".hg-pills")[0]?.getAttribute("aria-hidden")).toBe("true");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-nail-on-the-drawing} */
  it("draws the nail and the measuring line to it", () => {
    const { host, pills, svg } = scene(type("drop", "2"));
    expect(pills("in")[0]).toBe("66 in");
    const nails = host.querySelectorAll('[data-part="nail"]');
    expect(nails).toHaveLength(1);
    expect(nails[0]?.getAttribute("cx")).toBe("84");
    expect(nails[0]?.getAttribute("cy")).toBe("30");
    expect(svg?.getAttribute("aria-label")).toBe(
      "A 22 in frame on the wall, from 46 in to 68 in, nail at 66 in",
    );
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-over-a-34-in-sofa} */
  it("draws the sofa with the 8 in mark and no centre line", () => {
    const { host, pills } = scene(type("drop", "2"), { type: "spot", spot: "above" });
    expect(host.querySelector(".hg-sofa")).not.toBeNull();
    expect(host.querySelector(".hg-bed")).toBeNull();
    expect(host.querySelector('[data-part="centre-line"]')).toBeNull();
    expect(pills("in")).toContain("8 in");
    expect(pills("in")).not.toContain("57 in centre line");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-over-a-48-in-headboard} */
  it("draws the bed with its headboard at 48 in", () => {
    const { host } = scene(type("drop", "2"), ...headboard);
    expect(host.querySelector(".hg-bed")).not.toBeNull();
    expect(host.querySelector(".hg-sofa")).toBeNull();
    expect(host.querySelector(".hg-bed .hg-furn")?.getAttribute("height")).toBe("48");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-20--26-in-frame-on-two-d-rings} */
  it("draws two nails and their distance apart", () => {
    const { host, pills } = scene(
      { type: "hanger", hanger: "two" },
      type("height", "26"),
      type("width", "20"),
      type("drop", "3"),
      type("inset", "4"),
    );
    const nails = [...host.querySelectorAll('[data-part="nail"]')].map((n) => n.getAttribute("cx"));
    expect(nails).toEqual(["78", "90"]);
    expect(pills("in")).toContain("12 in apart");
    expect(pills("cm")).toContain("30.5 cm apart");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-tight-under-8-ft-room-under-9-ft} */
  it("grows with a 9 ft ceiling", () => {
    const { svg, pills } = scene({ type: "ceiling", ceiling: 108 });
    expect(svg?.getAttribute("viewBox")).toBe("0 0 168 112");
    expect(pills("in")).toContain("9 ft ceiling");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-above-the-ceiling} */
  it("draws a refused frame as a dashed outline on an empty wall", () => {
    const { host, svg } = scene(...headboard, type("height", "42"));
    expect(host.querySelector('[data-part="ghost"]')).not.toBeNull();
    expect(host.querySelector('[data-part="frame"]')).toBeNull();
    expect(svg?.getAttribute("aria-label")).toBe("An empty wall, floor to ceiling");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-frame-height-that-is-not-a-number} */
  it("draws no frame for a bad height", () => {
    const { host } = scene(type("height", "abc"));
    expect(host.querySelector('[data-part="ghost"]')).toBeNull();
    expect(host.querySelector('[data-part="frame"]')).toBeNull();
  });
});
