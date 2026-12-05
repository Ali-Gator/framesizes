// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { GalleryIdeas } from "../gallery-ideas";

// React's act() needs this flag outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`, as a visitor in that unit sees it. */
const unitText = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.replace(/\s+/g, " ").trim() ?? "";
};
const group = (root: ParentNode, n: number) => root.querySelectorAll('[role="group"]')[n];
const pressed = (root: ParentNode) =>
  [...root.querySelectorAll('[aria-pressed="true"]')].map((b) => unitText(b));
const rows = (root: ParentNode) =>
  [...root.querySelectorAll(".gi-read-l > div")].map(
    (d) => `${d.querySelector("dt")?.textContent}: ${unitText(d.querySelector("dd"))}`,
  );
const checked = (root: ParentNode) =>
  (root.querySelector("input[type=radio]:checked") as HTMLInputElement | null)?.getAttribute(
    "aria-label",
  );
const scene = (root: ParentNode) => root.querySelector(".gi-main .gi-scene");

const server = new DOMParser().parseFromString(renderToStaticMarkup(<GalleryIdeas />), "text/html");

describe("the widget in the server HTML", () => {
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on the living room's Row of three", () => {
    expect(server.querySelector("h2")?.textContent).toBe("Gallery wall layout ideas that fit");
    expect(group(server, 0)?.getAttribute("aria-labelledby")).toBeTruthy();
    expect(
      [...(group(server, 0)?.querySelectorAll("button") ?? [])].map((b) => b.textContent),
    ).toEqual(["Living room", "Bedroom", "TV wall", "Staircase"]);
    expect(pressed(server)).toEqual(["Living room", "84 in Three-seat sofa"]);
    expect(
      server.querySelector(
        `#${CSS.escape(group(server, 1)?.getAttribute("aria-labelledby") ?? "")}`,
      )?.textContent,
    ).toBe("2 · Sofa width");
    expect(scene(server)?.getAttribute("aria-label")).toBe(
      "Gallery wall layout: Row of three in 16x20 frames above a three-seat sofa",
    );
    expect(server.querySelector(".gi-read-t")?.textContent).toBe("Row of three in 16x20");
    expect(unitText(server.querySelector(".gi-fit"))).toBe("60 in wide, about 71% of the sofa");
    expect(rows(server)).toEqual([
      "Frames: 3 × 16x20",
      "Group: 60 × 22 in",
      "Top edge: 64 in from the floor",
      "Above the sofa: 8 in",
    ]);
    expect(server.querySelector("legend")?.textContent).toBe("3 · Ideas that fit (3 of 4)");
    expect(checked(server)).toBe("Row of three, 16x20");
    const cardScenes = [...server.querySelectorAll(".gi-card .gi-scene")];
    expect(cardScenes).toHaveLength(3);
    expect(cardScenes.every((c) => c.getAttribute("aria-hidden") === "true")).toBe(true);
    const none = [...server.querySelectorAll(".gi-none")].map((p) => unitText(p));
    expect(none).toEqual([
      "Grid of nine does not fit: in 11x14 it would reach 96 in, above the ceiling's 6 in margin; in 8x10 it is only 43% of the sofa.",
    ]);
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-planner-link} */
    const link = server.querySelector(".gi-go a");
    expect(link?.getAttribute("href")).toBe("/gallery-wall-planner");
    expect(link?.textContent).toBe("Plan your own in the planner");
    expect(server.querySelector(".gi-go span")?.textContent).toBe(
      "Start from a template, move the frames, try your own wall photo and get the nail marks.",
    );
    expect(unitText(server.querySelector(".fs-widget-foot"))).toBe(
      "Frames drawn at their outside size, with a 1 in moulding and 3 in apart, on a 96 in (8 ft) wall.",
    );
    /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-default-state-in-centimetres} */
    expect(unitText(server.querySelector(".gi-fit"), "cm")).toBe(
      "152.4 cm wide, about 71% of the sofa",
    );
  });
});

describe("picking", () => {
  let root: Root | undefined;
  let host: HTMLDivElement;
  afterEach(() => {
    act(() => root?.unmount());
    host.remove();
  });
  const mount = () => {
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    act(() => root?.render(<GalleryIdeas />));
  };
  const click = (text: string) => {
    const b = [...host.querySelectorAll("button")].find((x) => unitText(x).startsWith(text));
    if (!b) throw new Error(`no ${text} button`);
    act(() => b.click());
  };
  const pick = (radio: string) => {
    const r = host.querySelector(`input[aria-label="${radio}"]`) as HTMLInputElement | null;
    if (!r) throw new Error(`no ${radio} card`);
    act(() => r.click());
  };

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-picking-a-room} */
  it("a room presses its default size and first idea", () => {
    mount();
    click("Staircase");
    expect(pressed(host)).toEqual(["Staircase", "14 steps Run 154 in"]);
    expect(checked(host)).toBe("Climbing row of four, 18x24");
    expect(
      host.querySelector(`[id="${group(host, 1)?.getAttribute("aria-labelledby")}"]`)?.textContent,
    ).toBe("2 · Steps in the flight");
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-picking-a-size-that-drops-the-idea} */
  it("a size that drops the idea takes the first", () => {
    mount();
    click("Bedroom");
    pick("Grid of six, 8x10");
    click("76 in");
    expect(checked(host)).toBe("Row of three, 11x14");
    expect(host.querySelector('input[aria-label^="Grid of six"]')).toBeNull();
    expect(host.querySelectorAll(".gi-none")).toHaveLength(2);
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-readout-is-announced} */
  it("a card changes the drawing and the readout, announced politely", () => {
    mount();
    pick("One big, two on each side, 24x36 + 11x14");
    expect(scene(host)?.getAttribute("aria-label")).toBe(
      "Gallery wall layout: One big, two on each side in 24x36 + 11x14 frames above a three-seat sofa",
    );
    expect(host.querySelector(".gi-read-t")?.textContent).toBe(
      "One big, two on each side in 24x36 + 11x14",
    );
    expect(unitText(host.querySelector(".gi-fit"))).toBe("58 in wide, about 69% of the sofa");
    expect(host.querySelector(".gi-read")?.getAttribute("aria-live")).toBe("polite");
  });
});
