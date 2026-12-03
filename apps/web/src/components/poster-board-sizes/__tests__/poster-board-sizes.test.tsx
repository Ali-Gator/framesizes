// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PosterBoardSizes } from "../poster-board-sizes";

// React's act() needs this flag outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`, as a visitor in that unit sees it. */
const unitText = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.trim() ?? "";
};
const chipNames = (root: ParentNode, sel = "") =>
  [...root.querySelectorAll(`.ps-chips button${sel}`)].map(
    (b) => b.querySelector(".pf-chip-n")?.textContent,
  );
const fact = (root: ParentNode, name: string) =>
  [...root.querySelectorAll(".pb-facts > div")]
    .find((d) => d.querySelector("dt")?.textContent === name)
    ?.querySelector("dd");
const factParts = (root: ParentNode, name: string, unit: "in" | "cm" = "in") => {
  const dd = fact(root, name);
  const small = dd?.querySelector("small")?.textContent ?? "";
  const main = unitText(dd, unit).replace(small, "").trim();
  return [main, small];
};

const server = new DOMParser().parseFromString(
  renderToStaticMarkup(<PosterBoardSizes />),
  "text/html",
);

describe("the widget in the server HTML", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on 22x28 with its drawing, readout and Print layout, no preview", () => {
    expect(server.querySelector("h2")?.textContent).toBe("Poster board layout grid");
    expect(chipNames(server)).toEqual([
      "22×28",
      "14×22",
      "16×20",
      "20×30",
      "24×36",
      "30×40",
      "48×36 tri-fold",
      "40×28 tri-fold",
    ]);
    expect(chipNames(server, '[aria-pressed="true"]')).toEqual(["22×28"]);
    expect(server.querySelector(".pb-stage svg")?.getAttribute("aria-label")).toBe(
      "22x28 poster board layout with 4 Letter pages, drawn to scale",
    );
    expect(server.querySelector(".pb-name")?.textContent).toBe("22x28 poster board");
    expect(unitText(server.querySelector(".pb-size"))).toBe("22 × 28 in");
    expect(factParts(server, "Letter pages")).toEqual(["4 upright", "Two rows of two"]);
    expect(server.querySelector(".pb-print button")?.textContent).toBe("Print layout");
    expect(server.querySelector(".pb-preview, .pb-sheet")).toBeNull();
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-chip-labels-and-groups} */
  it("groups the chips by kind with dividers before 16x20 and the 48x36 tri-fold", () => {
    const subs = [...server.querySelectorAll(".ps-chips .pf-chip-s")].map((s) => s.textContent);
    expect(subs).toEqual([
      "Poster board",
      "Poster board",
      "Foam board",
      "Foam board",
      "Foam board",
      "Foam board",
      "Tri-fold board",
      "Tri-fold board",
    ]);
    expect(
      [...server.querySelectorAll(".ps-sep + button .pf-chip-n")].map((n) => n.textContent),
    ).toEqual(["16×20", "48×36 tri-fold"]);
    expect(server.querySelector('[role="group"]')?.getAttribute("aria-labelledby")).toBeTruthy();
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-flat-boards-readout} */
  it("describes 22x28", () => {
    expect(server.querySelector(".pb-use")?.textContent).toBe(
      "The standard poster board for school and event posters",
    );
    expect(factParts(server, "Panels")).toEqual(["One flat panel", ""]);
    expect(factParts(server, "Folded")).toEqual(["Does not fold", ""]);
    expect(factParts(server, "Title strip")).toEqual(["Top 4 in", "Across the top of the board"]);
    expect(factParts(server, "Print")).toEqual(["1:3", "Upright Letter page"]);
    expect(server.querySelector(".pb-folded")).toBeNull();
    expect(unitText(server.querySelector(".pb-print p"))).toBe(
      "One Letter page, upright: 1 in on the page = 3 in on the board. Every dimension and a scale bar are on it.",
    );
  });
});

let host: HTMLDivElement | undefined;
let root: Root | undefined;

function mount() {
  host = document.createElement("div");
  document.body.append(host);
  const r = createRoot(host);
  root = r;
  act(() => r.render(<PosterBoardSizes />));
}
const doc = () => host as HTMLDivElement;
const chip = (name: string) => {
  const found = [...doc().querySelectorAll<HTMLButtonElement>(".ps-chips button")].find(
    (b) => b.querySelector(".pf-chip-n")?.textContent === name,
  );
  if (!found) throw new Error(`no chip ${name}`);
  return found;
};
const printButton = () => doc().querySelector<HTMLButtonElement>(".pb-print button");

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = undefined;
  host = undefined;
  vi.restoreAllMocks();
});

describe("picking", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-picking-another-board} */
  it("picks 48x36 and redraws the drawing, the readout and the folded board", () => {
    mount();
    act(() => chip("48×36 tri-fold").click());
    expect(chipNames(doc(), '[aria-pressed="true"]')).toEqual(["48×36 tri-fold"]);
    expect(doc().querySelector(".pb-stage svg")?.getAttribute("aria-label")).toBe(
      "48x36 tri-fold board layout with 12 Letter pages, drawn to scale",
    );
    expect(doc().querySelector(".pb-name")?.textContent).toBe("48x36 tri-fold board");
    expect(unitText(doc().querySelector(".pb-size"))).toBe("48 × 36 in open");
    expect(factParts(doc(), "Panels")).toEqual([
      "12 · 24 · 12 in",
      "A quarter, a half and a quarter of the width",
    ]);
    expect(factParts(doc(), "Panels", "cm")[0]).toBe("30.5 · 61 · 30.5 cm");
    expect(factParts(doc(), "Folded")).toEqual(["24 × 36 in", ""]);
    expect(factParts(doc(), "Letter pages")).toEqual([
      "3 · 6 · 3 = 12",
      "Upright on the side panels, sideways in the centre",
    ]);
    expect(factParts(doc(), "Title strip")).toEqual([
      "Top 4 in",
      "Across the top of the centre panel",
    ]);
    expect(factParts(doc(), "Print")).toEqual(["1:5", "Sideways Letter page"]);
    expect(doc().querySelector(".pb-folded svg")?.getAttribute("aria-label")).toBe(
      "48x36 tri-fold board folded, drawn to scale",
    );
    expect(unitText(doc().querySelector(".pb-folded p"))).toBe(
      "Folded, the side panels meet in the middle: 24 × 36 in.",
    );
    expect([...doc().querySelectorAll(".pb-legend li")].map((l) => l.textContent)).toEqual([
      "Title strip",
      "Letter page",
      "Fold line",
    ]);
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-readout-is-announced} */
  it("announces the readout politely", () => {
    mount();
    act(() => chip("40×28 tri-fold").click());
    const live = doc().querySelector('[aria-live="polite"]');
    expect(live?.querySelector(".pb-name")?.textContent).toBe("40x28 tri-fold board");
  });
});

describe("Print layout", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-48x36-tri-fold-printout} */
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-printing-again} */
  it("shows the preview and opens the print dialog on every press", () => {
    const printed = vi.spyOn(window, "print").mockImplementation(() => {
      // The sheet is in the DOM and marked for printing when the dialog takes its snapshot.
      expect(document.documentElement.hasAttribute("data-print-layout")).toBe(true);
      expect(document.body.querySelector(":scope > .pb-printcopy svg")).not.toBeNull();
    });
    mount();
    act(() => chip("48×36 tri-fold").click());
    act(() => printButton()?.click());
    expect(printed).toHaveBeenCalledTimes(1);
    const sheet = doc().querySelector(".pb-preview .pb-sheet");
    expect(sheet?.getAttribute("aria-label")).toBe(
      "Print layout: 48x36 tri-fold board on a sideways Letter page at 1:5",
    );
    expect(unitText(doc().querySelector(".pb-preview figcaption"))).toBe(
      "Sideways Letter page at 1:5. The board prints 9.6 × 7.2 in inside the ½ in margin.",
    );
    act(() => printButton()?.click());
    expect(printed).toHaveBeenCalledTimes(2);
    expect(doc().querySelector(".pb-preview .pb-sheet")).not.toBeNull();
    expect(document.querySelectorAll(".pb-printcopy")).toHaveLength(1);
    // After printing, a print from the browser's menu prints the page as usual.
    act(() => {
      window.dispatchEvent(new Event("afterprint"));
    });
    expect(document.documentElement.hasAttribute("data-print-layout")).toBe(false);
    expect(
      [...document.head.querySelectorAll("style")].some((s) => s.textContent?.includes("@page")),
    ).toBe(false);
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-printing-again} */
  it("ends the print when the browser leaves print media without an afterprint", () => {
    let onChange: ((e: { matches: boolean }) => void) | undefined;
    vi.spyOn(window, "print").mockImplementation(() => undefined);
    window.matchMedia = vi.fn(() => ({
      addEventListener: (_: string, f: (e: { matches: boolean }) => void) => (onChange = f),
      removeEventListener: () => (onChange = undefined),
    })) as unknown as typeof window.matchMedia;
    mount();
    act(() => printButton()?.click());
    expect(document.documentElement.hasAttribute("data-print-layout")).toBe(true);
    act(() => onChange?.({ matches: false }));
    expect(document.documentElement.hasAttribute("data-print-layout")).toBe(false);
    expect(onChange).toBeUndefined();
  });
});
