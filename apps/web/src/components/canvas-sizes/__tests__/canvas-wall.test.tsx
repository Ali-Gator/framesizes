// @vitest-environment jsdom
import { CANVAS_SIZES, FRENCH_FORMATS, type ReferenceId } from "@framesizes/sizes";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CanvasCorner } from "../canvas-corner";
import { CanvasWall, NARROW } from "../canvas-wall";
import { INITIAL, type Orientation, type State, view } from "../state";

const REFERENCES: ReferenceId[] = ["sofa", "person", "door"];
const see = (id: string, reference: ReferenceId, way: Orientation = "portrait"): State => ({
  ...INITIAL,
  reference,
  wanted: { standard: way, artist: way },
  ...(/[FPM]$/.test(id) ? { tab: "artist", format: id } : { size: id }),
});
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const draw = (state: State) =>
  parse(
    renderToStaticMarkup(
      <CanvasWall view={view(state)} reference={state.reference} onTurn={() => {}} />,
    ),
  );
const num = (el: Element | null | undefined, name: string) => Number(el?.getAttribute(name));
const at = (el: Element | null) =>
  (el?.getAttribute("transform")?.match(/-?[\d.]+/g) ?? []).map(Number) as [number, number];

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-canvas-hangs-on-the-wall-at-true-scale} */
/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-largest-canvas-stays-inside-the-drawing} */
describe("every canvas beside every reference", () => {
  const ids = [...CANVAS_SIZES, ...FRENCH_FORMATS].map((c) => c.id);
  it("covers 86 sizes", () => expect(ids).toHaveLength(86));

  it.each(REFERENCES)("is at true scale with its labels in the stage: %s", (reference) => {
    for (const id of ids)
      for (const way of ["portrait", "landscape"] as const) {
        const state = see(id, reference, way);
        const { rect } = view(state);
        const doc = draw(state);
        const canvas = doc.querySelector(".cs-canvas");
        const [x, y] = at(canvas);
        const line = canvas?.querySelector(".cs-canvas-line");
        const [w, h] = [num(line, "width"), num(line, "height")];
        expect(w, id).toBeCloseTo(rect.w * 3.5);
        expect(h, id).toBeCloseTo(rect.h * 3.5);
        // Its bottom edge above the sofa at 42 in, its centre at 57 in beside the others.
        const [edge, inches] = reference === "sofa" ? [y + h, 42] : [y + h / 2, 57];
        expect(edge, id).toBeCloseTo(352 - inches * 3.5);
        expect(x, id).toBeGreaterThanOrEqual(NARROW.left);
        expect(x + w, id).toBeLessThanOrEqual(NARROW.right);
        expect(y, id).toBeGreaterThanOrEqual(0);

        const labels = [...doc.querySelectorAll(".cs-lb")];
        expect(labels).toHaveLength(2);
        for (const label of labels) {
          const [lx, ly] = at(label);
          for (const pill of label.querySelectorAll("rect")) {
            const left = lx + parseFloat(pill.getAttribute("x") ?? "") * NARROW.em;
            const right = left + parseFloat(pill.getAttribute("width") ?? "") * NARROW.em;
            expect(left, id).toBeGreaterThanOrEqual(NARROW.left);
            expect(right, id).toBeLessThanOrEqual(NARROW.right);
          }
          expect(ly - 0.75 * NARROW.em, id).toBeGreaterThanOrEqual(0);
          expect(ly + 0.75 * NARROW.em, id).toBeLessThanOrEqual(384);
        }
        // The two labels never touch, in either unit.
        const [wide, high] = labels.map((label) => {
          const [lx, ly] = at(label);
          return [...label.querySelectorAll("rect")].map((pill) => {
            const left = lx + parseFloat(pill.getAttribute("x") ?? "") * NARROW.em;
            return {
              y: ly,
              left,
              right: left + parseFloat(pill.getAttribute("width") ?? "") * NARROW.em,
            };
          });
        });
        wide?.forEach((a, unit) => {
          const b = high?.[unit];
          const apart =
            Math.abs(a.y - (b?.y ?? 0)) >= 1.5 * NARROW.em ||
            a.right <= (b?.left ?? 0) ||
            (b?.right ?? 0) <= a.left;
          expect(apart, `labels of ${id} ${way} by the ${reference}`).toBe(true);
        });
      }
  });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-what-stands-next-to-the-canvas} */
it("names the drawing", () => {
  const name = (r: ReferenceId) =>
    draw(see("24x36", r)).querySelector('svg[role="img"]')?.getAttribute("aria-label");
  expect(REFERENCES.map(name)).toEqual([
    "24x36 canvas at true scale above a three-seat sofa",
    "24x36 canvas at true scale next to a person",
    "24x36 canvas at true scale next to a door",
  ]);
});

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-visitor-turns-the-canvas} */
/** {@link openspec/specs/canvas-sizes/spec.md#scenario-40x60-above-the-sofa} */
/** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-square-between-two-others} */
it("offers the turn button only for a canvas that can turn", () => {
  const button = (id: string, r: ReferenceId = "sofa") =>
    draw(see(id, r)).querySelector("button")?.getAttribute("aria-label") ?? null;
  expect(button("24x36")).toBe("Turn the canvas");
  expect(button("40x60")).toBeNull();
  expect(button("40x60", "door")).toBe("Turn the canvas");
  expect(button("20x20")).toBeNull();
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-depth-drawing} */
it("draws both corners at one scale, each with ids of its own", () => {
  const doc = parse(
    renderToStaticMarkup(
      <>
        <CanvasCorner depth={0.75} />
        <CanvasCorner depth={1.5} />
      </>,
    ),
  );
  const ids = [...doc.querySelectorAll("[id]")].map((e) => e.id);
  expect(new Set(ids).size).toBe(4);
  const run = [...doc.querySelectorAll(".cs-corner-edge")].map((p) => {
    const [x, y] = (p.getAttribute("d")?.match(/L([\d.]+) ([\d.]+)/) ?? []).slice(1).map(Number);
    return Math.hypot((x ?? 0) - 140, (y ?? 0) - 132);
  });
  // 44 units to the inch.
  expect(run[0]).toBeCloseTo(33, 1);
  expect(run[1]).toBeCloseTo(66, 1);
});
