// @vitest-environment jsdom
import { roomIdeas } from "@framesizes/sizes";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { RoomScene } from "../room-scene";

const render = (el: ReactElement) => {
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(el), "text/html");
  const root = doc.body.firstElementChild;
  if (!root) throw new Error("nothing rendered");
  return root;
};
const num = (el: Element, name: string) => Number(el.getAttribute(name));
/** A rect back in engine inches (`y` up from the floor). */
const rectOf = (el: Element) => ({
  x: num(el, "x"),
  y: -(num(el, "y") + num(el, "height")),
  w: num(el, "width"),
  h: num(el, "height"),
});
const marks = (root: Element, unit: "in" | "cm" = "in") =>
  [...root.querySelectorAll(`.gi-pill .u-${unit}`)].map((m) => m.textContent);
const viewBox = (root: Element) =>
  (root.querySelector("svg")?.getAttribute("viewBox") ?? "").split(" ").map(Number);

describe("RoomScene", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-default-drawing} */
  it("draws the default row of three over the 84 in sofa", () => {
    const root = render(<RoomScene room="living" size="sofa" idea="row3" />);
    expect(root.getAttribute("role")).toBe("img");
    expect(root.getAttribute("aria-label")).toBe(
      "Row of three in 16x20 frames above a three-seat sofa",
    );
    const frames = [...root.querySelectorAll(".gi-frame")].map(rectOf);
    const engine = roomIdeas("living", "sofa")?.ideas[0]?.frames.map((f) => f.rect);
    expect(frames).toEqual(engine);
    expect(frames.map((f) => [f.w, f.h, f.y])).toEqual([
      [18, 22, 42],
      [18, 22, 42],
      [18, 22, 42],
    ]);
    expect(frames.map((f) => f.x)).toEqual([-30, -9, 12]);
    const arts = [...root.querySelectorAll(".gi-art")].map(rectOf);
    expect(arts[0]).toEqual({ x: -29, y: 43, w: 16, h: 20 });
    const sofa = root.querySelector(".gi-sofa rect");
    expect(sofa && num(sofa, "width")).toBe(84);
    expect(marks(root)).toEqual(["60 in", "8 in"]);
    expect(marks(root, "cm")).toEqual(["152.4 cm", "20.3 cm"]);
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-two-on-each-side-of-a-65-in-tv} */
  it("draws two columns beside a 65 in TV", () => {
    const root = render(<RoomScene room="tv" size="tv65" idea="sides" />);
    const tv = root.querySelector(".gi-tv");
    if (!tv) throw new Error("no TV");
    const screen = rectOf(tv);
    expect([screen.w, screen.h].map((n) => Math.round(n * 10) / 10)).toEqual([56.7, 31.9]);
    expect(screen.y + screen.h / 2).toBeCloseTo(42, 1);
    expect(screen.x + screen.w / 2).toBeCloseTo(0, 1);
    const frames = [...root.querySelectorAll(".gi-frame")].map(rectOf);
    expect(frames).toHaveLength(4);
    expect(frames.filter((f) => f.x < 0)).toHaveLength(2);
    expect(frames.every((f) => f.w === 13 && f.h === 16)).toBe(true);
    expect(marks(root)).toEqual(["88.7 in", "3 in"]);
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-flight-of-stairs} */
  it("draws 14 steps with a row of five climbing", () => {
    const root = render(<RoomScene room="stairs" size="s14" idea="climb5" />);
    expect(root.querySelectorAll(".gi-nosing")).toHaveLength(14);
    expect(root.querySelector(".gi-nosing-line")).not.toBeNull();
    expect(root.querySelectorAll(".gi-frame")).toHaveLength(5);
    expect(marks(root)).toEqual(["57 in"]);
    expect(root.querySelectorAll(".gi-dot")).toHaveLength(2);
    expect(root.getAttribute("aria-label")).toBe(
      "Climbing row of five in 16x20 frames on a 14-step staircase",
    );
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-a-16-step-flight-on-a-phone} */
  it("holds a whole 16-step flight and its group", () => {
    const root = render(<RoomScene room="stairs" size="s16" idea="climb5" />);
    const [x, y, w, h] = viewBox(root) as [number, number, number, number];
    expect(x).toBeLessThanOrEqual(0);
    expect(x + w).toBeGreaterThanOrEqual(16 * 11);
    const tops = [...root.querySelectorAll(".gi-frame")].map((f) => num(f, "y"));
    expect(Math.min(...tops)).toBeGreaterThanOrEqual(y);
    expect(y).toBeLessThanOrEqual(-16 * 7);
    expect(y + h).toBeGreaterThanOrEqual(0);
  });

  it("a decorative thumb is hidden and has no marks", () => {
    const root = render(<RoomScene room="living" size="sofa" idea="grid6" thumb decorative />);
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.getAttribute("role")).toBeNull();
    expect(root.querySelectorAll(".gi-pill, .gi-dim")).toHaveLength(0);
  });
});
