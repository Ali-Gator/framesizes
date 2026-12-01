// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setUnit } from "@/lib/unit";

import { PosterSizes } from "../poster-sizes";

// React's act() needs this flag outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`, as a visitor in that unit sees it. */
const unitText = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.trim() ?? "";
};
const chipNames = (root: ParentNode) =>
  [...root.querySelectorAll(".ps-chips button")].map(
    (b) => b.querySelector(".pf-chip-n")?.textContent,
  );
const pressed = (root: ParentNode) =>
  [...root.querySelectorAll('.ps-chips button[aria-pressed="true"]')].map(
    (b) => b.querySelector(".pf-chip-n")?.textContent,
  );
const lines = (root: ParentNode, sel: string, unit: "in" | "cm" = "in") =>
  [...root.querySelectorAll(sel)].map((el) => unitText(el, unit));

const server = new DOMParser().parseFromString(renderToStaticMarkup(<PosterSizes />), "text/html");

describe("the widget in the server HTML", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on 18x24 and 24x36, portrait, above the sofa", () => {
    expect(server.querySelector("h2")?.textContent).toBe("Compare poster sizes at true scale");
    expect(chipNames(server)).toEqual([
      "8.5×11",
      "11×17",
      "12×18",
      "16×20",
      "18×24",
      "20×30",
      "24×30",
      "24×36",
      "27×40",
      "30×40",
      "36×48",
      "A4",
      "A3",
      "A2",
      "A1",
      "A0",
    ]);
    expect(pressed(server)).toEqual(["18×24", "24×36"]);
    expect(server.querySelector(".ps-count")?.textContent).toBe("2 of 3 picked");
    expect(server.querySelector(".ps-hint")?.textContent).toBe(
      "Tap up to three sizes. Tap a picked size to take it off.",
    );
    expect(
      server.querySelector('[aria-label="Orientation"] [aria-checked="true"]')?.textContent,
    ).toBe("Portrait");
    expect(server.querySelector('[aria-label="Next to"] [aria-checked="true"]')?.textContent).toBe(
      "Sofa",
    );
    expect(server.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "18x24 and 24x36 posters at true scale above a three-seat sofa",
    );
    expect(lines(server, ".ps-name")).toEqual(["18x24", "24x36"]);
    expect(lines(server, ".ps-size")).toEqual(["18 × 24 in", "24 × 36 in"]);
    expect(lines(server, ".ps-cmp li")).toEqual([
      "24x36 is 2 times the area of 18x24: 6 in wider, 12 in taller.",
    ]);
    expect(unitText(server.querySelector(".ps-wallline"))).toBe(
      "Above the sofa, every bottom edge is 42 in from the floor. Tops: 24x36 at 78 in, 18x24 at 66 in.",
    );
    expect(server.querySelector(".ps-dpi")?.textContent).toBe(
      "Large posters seen from a few feet away print well at 150 DPI, half these pixels.",
    );
    // A4 comes after a divider.
    expect(server.querySelectorAll(".ps-sep")).toHaveLength(1);
    expect(server.querySelector(".ps-sep + button .pf-chip-n")?.textContent).toBe("A4");
  });
});

let host: HTMLDivElement | undefined;
let root: Root | undefined;

function mount() {
  host = document.createElement("div");
  document.body.append(host);
  const r = createRoot(host);
  root = r;
  act(() => r.render(<PosterSizes />));
}
const doc = () => host as HTMLDivElement;
const button = (name: string) => {
  const found = [...doc().querySelectorAll<HTMLElement>('button, [role="radio"]')].find(
    (b) => b.querySelector(".pf-chip-n")?.textContent === name || b.textContent === name,
  );
  if (!found) throw new Error(`no button ${name}`);
  return found;
};
const click = (name: string) => act(() => button(name).click());
const note = () => doc().querySelector('[aria-live="polite"]')?.textContent ?? "";

beforeEach(() => localStorage.clear());
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = undefined;
  host = undefined;
  act(() => setUnit("in"));
  localStorage.clear();
});

describe("picking", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#requirement-one-to-three-sizes-are-picked} */
  it("announces its notes politely", () => {
    mount();
    expect(doc().querySelector(".ps-live")?.getAttribute("aria-live")).toBe("polite");
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-third-pick} */
  it("a third pick adds a line per pick after the smallest", () => {
    mount();
    click("11×17");
    expect(pressed(doc())).toEqual(["11×17", "18×24", "24×36"]);
    expect(doc().querySelector(".ps-count")?.textContent).toBe("3 of 3 picked");
    expect(lines(doc(), ".ps-cmp li")).toEqual([
      "18x24 is 2.3 times the area of 11x17: 7 in wider, 7 in taller.",
      "24x36 is 4.6 times the area of 11x17: 13 in wider, 19 in taller.",
    ]);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-fourth-tap} */
  it("a fourth tap takes off the oldest pick and says so", () => {
    mount();
    click("11×17");
    click("36×48");
    expect(pressed(doc())).toEqual(["11×17", "24×36", "36×48"]);
    expect(note()).toBe("Compare up to three sizes. 18x24 came off to make room for 36x48.");
    expect(doc().querySelector(".ps-hint")).toBeNull();
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-taking-a-pick-off} */
  it("a tap takes a pick off", () => {
    mount();
    click("18×24");
    expect(pressed(doc())).toEqual(["24×36"]);
    expect(doc().querySelector(".ps-count")?.textContent).toBe("1 of 3 picked");
    expect(doc().querySelector(".ps-cmp")).toBeNull();
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-last-pick} */
  it("the last pick stays and the note says why", () => {
    mount();
    click("18×24");
    click("24×36");
    expect(pressed(doc())).toEqual(["24×36"]);
    expect(note()).toBe(
      "One size always stays on the wall. Pick another size first, then take 24x36 off.",
    );
    click("Landscape");
    expect(note()).toBe("");
  });
});

describe("landscape", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-landscape} */
  it("turns the chips, the list and the wall line", () => {
    mount();
    click("Landscape");
    const chip = (name: string) => button(name).querySelector(".pf-chip-s")?.textContent;
    expect(chip("24×18")).toBe("61×46 cm");
    expect(chip("A2")).toBe("594×420 mm");
    expect(lines(doc(), ".ps-name")).toEqual(["24x18", "36x24"]);
    expect(unitText(doc().querySelector(".ps-wallline"))).toBe(
      "Above the sofa, every bottom edge is 42 in from the floor. Tops: 36x24 at 66 in, 24x18 at 60 in.",
    );
  });
});

describe("the reference", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-next-to-a-person} */
  it("Person and Door change the caption, the wall line and the label", () => {
    mount();
    click("Person");
    expect(unitText(doc().querySelector(".ps-draw figcaption"))).toBe(
      "Centred 57 in from the floor, next to a person 5 ft 9 in tall. Wall 96 in (8 ft) high. Posters drawn without frames.",
    );
    expect(unitText(doc().querySelector(".ps-wallline"))).toBe(
      "Every centre is 57 in from the floor. 24x36 runs from 39 in to 75 in, 18x24 runs from 45 in to 69 in.",
    );
    expect(doc().querySelector("svg")?.getAttribute("aria-label")).toBe(
      "18x24 and 24x36 posters at true scale next to a person",
    );
    click("Door");
    expect(unitText(doc().querySelector(".ps-draw figcaption"))).toMatch(
      /^Centred 57 in from the floor, next to a door 6 ft 8 in tall\./,
    );
    expect(doc().querySelector("svg")?.getAttribute("aria-label")).toBe(
      "18x24 and 24x36 posters at true scale next to a door",
    );
  });
});

describe("the unit", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-centimetres} */
  it("switches every length and leaves chip names and pixels", () => {
    mount();
    const names = chipNames(doc());
    act(() => setUnit("cm"));
    expect(document.documentElement.dataset.unit).toBe("cm");
    expect(chipNames(doc())).toEqual(names);
    expect(lines(doc(), ".ps-size", "cm")).toEqual(["45.7 × 61 cm", "61 × 91.4 cm"]);
    expect(lines(doc(), ".ps-px", "cm")).toEqual([
      "Pixels at 300 DPI 5400 × 7200 px",
      "Pixels at 300 DPI 7200 × 10800 px",
    ]);
    expect(unitText(doc().querySelector(".ps-draw figcaption"), "cm")).toBe(
      "Bottom edges 20 cm above a sofa 213 cm wide. Wall 244 cm high. Posters drawn without frames.",
    );
    expect(unitText(doc().querySelector(".ps-wallline"), "cm")).toBe(
      "Above the sofa, every bottom edge is 106.7 cm from the floor. Tops: 24x36 at 198.1 cm, 18x24 at 167.6 cm.",
    );
    expect(lines(doc(), ".ps-cmp li", "cm")).toEqual([
      "24x36 is 2 times the area of 18x24: about 15.2 cm wider, 30.5 cm taller.",
    ]);
  });
});
