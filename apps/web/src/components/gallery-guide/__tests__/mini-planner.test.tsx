// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setUnit } from "@/lib/unit";

import { MiniPlanner } from "../mini-planner";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`, as a visitor in that unit sees it. */
const unitText = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.replace(/\s+/g, " ").trim() ?? "";
};
const checkedLayout = (root: ParentNode) =>
  root.querySelector<HTMLInputElement>(".gg-tpl input:checked")?.closest("label")?.textContent;
const pickedOptions = (root: ParentNode, unit: "in" | "cm" = "in") =>
  [...root.querySelectorAll('[role="radio"][aria-checked="true"]')].map((b) => unitText(b, unit));
const rows = (root: ParentNode, unit: "in" | "cm" = "in") =>
  [...root.querySelectorAll(".gg-read-l > div")].map(
    (d) => `${d.querySelector("dt")?.textContent}: ${unitText(d.querySelector("dd"), unit)}`,
  );
const read = (root: ParentNode, sel: string, unit: "in" | "cm" = "in") =>
  unitText(root.querySelector(sel), unit);
const label = (root: ParentNode) =>
  root.querySelector('.gg-scene[role="img"]')?.getAttribute("aria-label");

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-mini-planner-in-the-server-html} */
describe("the mini planner in the server HTML", () => {
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(<MiniPlanner />), "text/html");

  it("opens on One big, two on each side above the sofa at 3 in", () => {
    expect(doc.querySelector("h3")?.textContent).toBe("Try a layout before you buy");
    expect(doc.querySelector("h2")).toBeNull();
    expect(checkedLayout(doc)).toBe("One big, two on each side");
    expect(pickedOptions(doc)).toEqual(["Above an 84 in sofa", "3 in"]);
    expect(label(doc)).toBe(
      "One big, two on each side, 46 in wide and 27 in high, 8 in above an 84 in sofa",
    );
    expect(read(doc, ".gg-read-t")).toBe("One big, two on each side, 3 in gaps");
    expect(read(doc, ".gg-fit")).toBe("46 in wide, about 55% of the sofa");
    expect(rows(doc)).toEqual([
      "Frames: 18x24 + 4 × 8x10",
      "Group: 46 × 27 in",
      "Above the sofa: 8 in",
      "Bottom edge: 42 in from the floor",
      "Top edge: 69 in from the floor",
    ]);
    expect(read(doc, ".gg-note")).toBe(
      "Two-thirds of this sofa is 56 in. For a wider group, use bigger frames in the planner.",
    );
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-picks-labels} */
  it("offers the five layouts with hidden pictures, the spots and the gaps", () => {
    const cards = [...doc.querySelectorAll(".gg-tpl")];
    expect(cards.map((c) => c.textContent)).toEqual([
      "Row of three",
      "Grid of four",
      "Grid of nine",
      "One big, two on each side",
      "Two rows",
    ]);
    for (const c of cards)
      expect(c.querySelector(".gg-thumb")?.getAttribute("aria-hidden")).toBe("true");
    const options = (name: string) =>
      [...(doc.querySelector(`[role="radiogroup"][aria-label="${name}"]`)?.children ?? [])].map(
        (b) => unitText(b),
      );
    expect(options("Where")).toEqual(["Above an 84 in sofa", "Open wall"]);
    expect(options("Gap between frames")).toEqual(["2 in", "3 in"]);
    expect(doc.querySelector(".gg-read")?.getAttribute("aria-live")).toBe("polite");
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-planner-link} */
  it("links to the planner's start with its hint, and ends with the foot line", () => {
    const link = doc.querySelector(".gg-go a");
    expect(link?.getAttribute("href")).toBe("/gallery-wall-planner");
    expect(link?.textContent).toBe("Open in the planner");
    expect(doc.querySelector(".gg-go span")?.textContent).toBe(
      "Move frames, change sizes, try a photo of your own wall and get the nail marks.",
    );
    expect(read(doc, ".fs-widget-foot")).toBe(
      "Frames drawn at their outside size, with a 1 in moulding, on a 144 × 96 in (12 × 8 ft) wall.",
    );
  });
});

describe("picking in the mini planner", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    window.history.replaceState(null, "", "/guides/how-to-make-a-gallery-wall");
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await act(async () => root.render(<MiniPlanner />));
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    await act(async () => setUnit("in"));
  });

  const pickLayout = (id: string) =>
    act(async () => host.querySelector<HTMLInputElement>(`.gg-tpl input[value="${id}"]`)?.click());
  const pickOption = (value: string) =>
    act(async () =>
      host.querySelector<HTMLButtonElement>(`[role="radio"][data-value="${value}"]`)?.click(),
    );

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-two-rows-on-an-open-wall-with-a-2-in-gap} */
  it("updates the readout, the label and the query for Two rows, Open wall, 2 in", async () => {
    const length = window.history.length;
    await pickLayout("two-rows");
    await pickOption("open");
    await pickOption("2");
    expect(checkedLayout(host)).toBe("Two rows");
    expect(read(host, ".gg-read-t")).toBe("Two rows, 2 in gaps");
    expect(read(host, ".gg-fit")).toBe("Centre 57 in from the floor");
    expect(rows(host)).toEqual([
      "Frames: 11x14, 16x20, 11x14 over 3 × 10x8",
      "Group: 48 × 34 in",
      "Bottom edge: 40 in from the floor",
      "Top edge: 74 in from the floor",
    ]);
    expect(read(host, ".gg-note")).toBe("On an open wall the group is centred across the wall.");
    expect(label(host)).toBe(
      "Two rows, 48 in wide and 34 in high, centred 57 in from the floor on an open wall",
    );
    expect(host.querySelector('[data-part="sofa"]')).toBeNull();
    expect(window.location.search).toBe("?layout=two-rows&spot=open&gap=2");
    expect(window.history.length).toBe(length);
    expect(host.querySelector(".gg-go a")?.getAttribute("href")).toBe("/gallery-wall-planner");
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-grid-of-four-over-the-sofa} */
  it("says Grid of four is small over the sofa, and keeps it drawn", async () => {
    await pickLayout("grid-of-four");
    expect(read(host, ".gg-fit")).toBe(
      "29 in wide, about 35% of the sofa: under half, so it looks small here.",
    );
    expect(host.querySelector(".gg-fit")?.classList.contains("gg-small")).toBe(true);
    expect(host.querySelectorAll('[data-part="frame"]')).toHaveLength(4);
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-default-in-cm} */
  it("labels the drawing in cm when the unit is cm", async () => {
    await act(async () => setUnit("cm"));
    expect(label(host)).toBe(
      "One big, two on each side, 116.8 cm wide and 68.6 cm high, 20.3 cm above a 213.4 cm sofa",
    );
    expect(pickedOptions(host, "cm")).toEqual(["Above a 213.4 cm sofa", "7.6 cm"]);
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-pick-writes-the-query} */
  it("goes back to no query when the picks return to the default", async () => {
    await pickOption("2");
    expect(window.location.search).toBe("?layout=one-big-two-each-side&spot=sofa&gap=2");
    await pickOption("3");
    expect(window.location.search).toBe("");
  });
});

describe("picking with another key in the address", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    window.history.replaceState(null, "", "/guides/how-to-make-a-gallery-wall?utm_source=news");
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await act(async () => root.render(<MiniPlanner />));
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-pick-keeps-another-key} */
  it("keeps utm_source before the picks", async () => {
    await act(async () =>
      host.querySelector<HTMLInputElement>('.gg-tpl input[value="two-rows"]')?.click(),
    );
    for (const value of ["open", "2"])
      await act(async () =>
        host.querySelector<HTMLButtonElement>(`[role="radio"][data-value="${value}"]`)?.click(),
      );
    expect(window.location.pathname).toBe("/guides/how-to-make-a-gallery-wall");
    expect(window.location.search).toBe("?utm_source=news&layout=two-rows&spot=open&gap=2");
  });
});
