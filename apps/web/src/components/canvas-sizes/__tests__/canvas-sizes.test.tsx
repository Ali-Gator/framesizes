// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CanvasSizes } from "../canvas-sizes";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`, spaces collapsed. */
const text = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.replace(/\s+/g, " ").trim() ?? "";
};
const radios = (doc: ParentNode) =>
  [...doc.querySelectorAll('[role="radio"][aria-checked="true"]')].map((r) => text(r));
const pressed = (doc: ParentNode) =>
  [...doc.querySelectorAll('.cs-pick [aria-pressed="true"] .cs-chip-n')].map((b) => text(b));
const facts = (doc: ParentNode, unit: "in" | "cm" = "in") =>
  [...doc.querySelectorAll(".cs-dl > div")].map((d) => [
    text(d.querySelector("dt")),
    text(d.querySelector("dd"), unit),
  ]);

describe("the widget in the server HTML", () => {
  const server = new DOMParser().parseFromString(
    renderToStaticMarkup(<CanvasSizes />),
    "text/html",
  );

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on 24x36, portrait, 1½ in deep, above the sofa", () => {
    expect(radios(server)).toEqual(["Standard sizes", "Large", "Portrait", "Sofa", "1½ in"]);
    expect(pressed(server)).toEqual(["24×36"]);
    expect(server.querySelector('.cs-wall [role="img"]')?.getAttribute("aria-label")).toBe(
      "24x36 canvas at true scale above a three-seat sofa",
    );
    expect(text(server.querySelector(".cs-name"))).toBe("24x36 canvasCommon size");
    expect(text(server.querySelector(".cs-size"))).toBe("24 × 36 in");
    expect(text(server.querySelector(".cs-size"), "cm")).toBe("61 × 91.4 cm");
    expect(facts(server)).toEqual([
      ["Sold for", "Canvas prints and blank canvas"],
      ["Suits", "One canvas above a sofa or a bed"],
      ["Hangs", "Bottom 42 in from the floor, top 78 in"],
    ]);
    expect(facts(server, "cm")[2]?.[1]).toBe("Bottom 106.7 cm from the floor, top 198.1 cm");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-groups-on-a-desktop} */
  it("has five labelled groups and marks the six common sizes", () => {
    const groups = [...server.querySelectorAll(".cs-grp")];
    expect(groups.map((g) => g.querySelectorAll("button").length)).toEqual([5, 4, 6, 8, 3]);
    expect(
      groups.map(
        (g) => server.getElementById(g.getAttribute("aria-labelledby") ?? "")?.textContent,
      ),
    ).toEqual(["Small", "Medium", "Large", "Square", "Panoramic"]);
    expect([...server.querySelectorAll(".cs-grp button:has(.cs-dot)")].map((b) => text(b))).toEqual(
      [
        "8×10 20×25 cm, common size",
        "11×14 28×36 cm, common size",
        "16×20 41×51 cm, common size",
        "18×24 46×61 cm, common size",
        "24×36 61×91 cm, common size",
        "30×40 76×102 cm, common size",
      ],
    );
    expect(text(server.querySelector(".cs-key"))).toBe("Common size");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-widget-gives-the-print-file-for-the-depth} */
  it("has the depth control before the print file, outside the live regions", () => {
    const depth = server.querySelector('[aria-label="Depth"]');
    const file = server.querySelector(".cs-file");
    if (!depth || !file) throw new Error("the depth control and the print file are missing");
    expect(depth.compareDocumentPosition(file) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(depth.closest("[aria-live]")).toBeNull();
    expect(file.getAttribute("aria-live")).toBe("polite");
    expect([...file.children].map((c) => text(c))).toEqual([
      "Print file, 1½ in deep",
      "28 × 40 in",
      "8400 × 12000 px at 300 DPI",
      "2 in more on every side, for the edge and the back.",
    ]);
  });
});

describe("the widget in use", () => {
  let host: HTMLDivElement;
  let root: Root;
  const mount = () => {
    root = createRoot(host);
    act(() => root.render(<CanvasSizes />));
  };
  beforeEach(() => {
    history.replaceState(null, "", "/canvas-sizes");
    host = document.body.appendChild(document.createElement("div"));
    mount();
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });
  const press = (name: string) =>
    act(() => {
      const all = [...host.querySelectorAll<HTMLButtonElement>("button")];
      const found = all.find((b) =>
        [text(b), text(b.querySelector(".cs-chip-n")), b.getAttribute("aria-label")].includes(name),
      );
      if (!found) throw new Error(`no button ${name}`);
      found.click();
    });
  const radio = (name: string) =>
    [...host.querySelectorAll<HTMLButtonElement>('[role="radio"]')].find((r) => text(r) === name);

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-40x60-above-the-sofa} */
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-it-stands-up-again} */
  it("says in a live region that 40x60 was turned, and drops the line beside the door", () => {
    const live = host.querySelector(".cs-live");
    expect(text(live)).toBe("");
    press("40×60");
    expect(host.querySelector(".cs-live")).toBe(live);
    expect(text(live)).toBe(
      "40 × 60 in is too tall above a sofa upright, so it is shown on its side.",
    );
    expect(radio("Portrait")?.disabled).toBe(true);
    expect(radio("Portrait")?.getAttribute("aria-describedby")).toBe(live?.firstElementChild?.id);
    expect(radio("Landscape")?.getAttribute("aria-checked")).toBe("true");
    press("Door");
    expect(text(live)).toBe("");
    expect(radio("Portrait")?.hasAttribute("aria-describedby")).toBe(false);
    expect(radio("Portrait")?.getAttribute("aria-checked")).toBe("true");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-square-between-two-others} */
  it("turns both orientations off for a square, neither picked", () => {
    press("20×20");
    for (const way of ["Portrait", "Landscape"]) {
      expect(radio(way)?.disabled).toBe(true);
      expect(radio(way)?.getAttribute("aria-checked")).toBe("false");
      expect(text(host.querySelector(`#${radio(way)?.getAttribute("aria-describedby")}`))).toBe(
        "A square looks the same either way.",
      );
    }
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-artist-formats-have-no-print-file} */
  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-number-10-in-the-three-series} */
  it("compares the number in the artist formats and shows no depth or file", () => {
    press("Artist formats");
    expect(host.querySelector('[aria-label="Depth"], .cs-corner, .cs-file')).toBeNull();
    expect(text(host.querySelector(".cs-three-t"))).toBe("No. 10 in the three series");
    const rows = [...host.querySelectorAll(".cs-row")];
    expect(rows.map((r) => [text(r), r.getAttribute("aria-pressed")])).toEqual([
      ["10F 46 × 55 cm Figure", "true"],
      ["10P 55 × 38 cm Landscape (Paysage)", "false"],
      ["10M 55 × 33 cm Marine", "false"],
    ]);
    press("10M 55 × 33 cm Marine");
    expect(text(host.querySelector(".cs-name"))).toBe("10M canvas");
    expect(radio("Landscape")?.getAttribute("aria-checked")).toBe("true");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-address-follows-the-picks} */
  it("writes picks to the address and nothing else", () => {
    const length = history.length;
    for (const [name, search] of [
      ["Door", ""],
      ["Landscape", ""],
      ["Square", ""],
      ["30×40", "?size=30x40&depth=1.5"],
      ["¾ in", "?size=30x40&depth=0.75"],
      ["Artist formats", "?size=10F"],
      ["Landscape (Paysage)", "?size=10P"],
      ["Standard sizes", "?size=30x40&depth=0.75"],
    ] as const) {
      press(name);
      expect(location.search, name).toBe(search);
    }
    expect(history.length).toBe(length);
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-that-does-not-exist} */
  it("leaves an unknown address alone until the first pick", () => {
    act(() => root.unmount());
    history.replaceState(null, "", "/canvas-sizes?size=99x99");
    mount();
    expect(text(host.querySelector(".cs-name"))).toBe("24x36 canvasCommon size");
    press("Door");
    expect(location.search).toBe("?size=99x99");
    press("16×20");
    expect(location.search).toBe("?size=16x20&depth=1.5");
    expect(pressed(host)).toEqual(["16×20"]);
  });
});
