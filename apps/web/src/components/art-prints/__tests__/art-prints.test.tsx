// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setUnit } from "@/lib/unit";

import { ArtPrints } from "../art-prints";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`, spaces collapsed. */
const text = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.replace(/\s+/g, " ").trim() ?? "";
};
const chips = (doc: ParentNode) =>
  [...doc.querySelectorAll(".ap-chips button")].map((b) => [
    b.querySelector(".mk-chip-n")?.textContent,
    b.querySelector(".mk-chip-s")?.textContent,
  ]);
const pressed = (doc: ParentNode) =>
  [...doc.querySelectorAll('.ap-chips [aria-pressed="true"] .mk-chip-n')].map((b) => b.textContent);
/** The rows of one list group (0: the first shown), each as its parts' text. */
const rows = (doc: ParentNode, group = 0, unit: "in" | "cm" = "in") =>
  [...(doc.querySelectorAll(".ap-grp")[group]?.querySelectorAll(".ap-row") ?? [])].map((r) => [
    r.querySelector(".ap-n")?.firstChild?.textContent,
    r.querySelector(".ap-n small")?.textContent ?? "",
    text(r.querySelector(".ap-d"), unit),
    r.querySelector(".ap-p")?.textContent,
    r.querySelector(".ap-f")?.textContent,
  ]);
const names = (doc: ParentNode, group = 0) => rows(doc, group).map((r) => r[0]);
const heads = (doc: ParentNode) =>
  [...doc.querySelectorAll(".ap-gh")].map((g) => [
    g.querySelector("h3")?.textContent,
    g.querySelector(".ap-cnt")?.textContent,
  ]);
const shape = (doc: ParentNode) =>
  [...doc.querySelectorAll(".ap-shape > span")].map((s) => s.textContent);
const expanded = (doc: ParentNode) =>
  [...doc.querySelectorAll('.ap-row[aria-expanded="true"] .ap-n')].map(
    (n) => n.firstChild?.textContent,
  );
const drawing = (doc: ParentNode) => doc.querySelector(".ap-draw svg");
const highlighted = (doc: ParentNode) =>
  doc.querySelector(".ap-draw .cmp-sel") ? drawing(doc)?.getAttribute("aria-label") : undefined;
/** The open panel's matted frames: name, border, badge, note. */
const mats = (doc: ParentNode, unit: "in" | "cm" = "in") =>
  [...doc.querySelectorAll(".ap-mats li")].map((li) => [
    li.querySelector(".ap-frc")?.textContent,
    text(li.querySelector(".ap-bdr b"), unit),
    li.querySelector(".pf-badge")?.textContent ?? "",
    text(li.querySelector(".pf-note"), unit),
  ]);
/** The open panel's own frame and its note. */
const own = (doc: ParentNode) =>
  [...(doc.querySelector(".ap-open .ap-fr")?.querySelectorAll(":scope > :not(.ap-k)") ?? [])]
    .map((s) => s.textContent)
    .join(" ");

const DEFAULT_FITS = [
  ["4x6", "", "4 × 6 in", "1200 × 1800 px", "4x6 frame"],
  ["8x12", "", "8 × 12 in", "2400 × 3600 px", "No ready-made frame"],
  ["12x18", "", "12 × 18 in", "3600 × 5400 px", "12x18 frame"],
  ["16x24", "", "16 × 24 in", "4800 × 7200 px", "No ready-made frame"],
  ["20x30", "", "20 × 30 in", "6000 × 9000 px", "20x30 frame"],
  ["24x36", "", "24 × 36 in", "7200 × 10800 px", "24x36 frame"],
];
const DEFAULT_CLOSE = [["11x17", "cuts 2.9%", "11 × 17 in", "3300 × 5100 px", "11x17 frame"]];

describe("the widget in the server HTML", () => {
  const server = new DOMParser().parseFromString(renderToStaticMarkup(<ArtPrints />), "text/html");

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on 2:3 portrait with nothing open", () => {
    expect(server.querySelector("section")?.getAttribute("aria-label")).toBe(
      "Art print sizes that fit your artwork",
    );
    expect(server.querySelector("h2")?.textContent).toBe("Your artwork’s shape");
    expect(chips(server)).toEqual([
      ["2:3", "6 sizes"],
      ["3:4", "5 sizes"],
      ["4:5", "4 sizes"],
      ["11:14", "2 sizes"],
      ["5:7", "3 sizes"],
      ["A sizes", "A5–A1"],
      ["1:1", "5 sizes"],
    ]);
    expect(pressed(server)).toEqual(["2:3"]);
    const inputs = [...server.querySelectorAll<HTMLInputElement>(".ap-fields input")];
    expect(inputs.map((i) => [i.value, i.placeholder])).toEqual([
      ["", "2"],
      ["", "3"],
    ]);
    expect(server.querySelector(".ap-clear")).toBeNull();
    expect(shape(server)).toEqual(["Shape", "2:3", "Portrait", "6 sizes fit without cropping"]);
    expect(server.querySelector(".ap-shape")?.getAttribute("aria-live")).toBe("polite");
    expect(heads(server)).toEqual([
      ["Fits 2:3 without cropping", "Tap a size for its frames6 sizes"],
      ["Close, with a small crop", "Up to 3% comes off two sides"],
    ]);
    expect(rows(server, 0)).toEqual(DEFAULT_FITS);
    expect(rows(server, 1)).toEqual(DEFAULT_CLOSE);
    expect(text(server.querySelector(".ap-grp .ap-d"), "cm")).toBe("10.2 × 15.2 cm");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-controls-and-states} */
  it("uses native controls with their states", () => {
    const rowButtons = [...server.querySelectorAll(".ap-row")];
    expect(rowButtons).toHaveLength(7);
    expect(rowButtons.every((b) => b.tagName === "BUTTON")).toBe(true);
    expect(rowButtons.every((b) => b.getAttribute("aria-expanded") === "false")).toBe(true);
    expect([...server.querySelectorAll(".ap-chips button")].map((b) => b.tagName)).toEqual(
      Array(7).fill("BUTTON"),
    );
    const labels = [...server.querySelectorAll(".ap-fields label")].map((l) => [
      l.textContent,
      server.getElementById(l.getAttribute("for") ?? "")?.tagName,
    ]);
    expect(labels).toEqual([
      ["Width", "INPUT"],
      ["Height", "INPUT"],
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-default-drawing} */
  it("draws the 2:3 sizes from one corner", () => {
    expect(server.querySelector(".ap-draw .ap-k")?.textContent).toBe("All sizes in this shape");
    expect(drawing(server)?.getAttribute("aria-label")).toBe(
      "Art print sizes that fit 2:3, drawn from one corner, 4x6 highlighted",
    );
    expect(
      [...server.querySelectorAll(".ap-draw rect[data-size]")].map((r) =>
        r.getAttribute("data-size"),
      ),
    ).toEqual(["24x36", "20x30", "16x24", "12x18", "8x12", "4x6"]);
    expect(server.querySelector(".ap-draw > figcaption")?.textContent).toBe(
      "Every size that fits 2:3 shares one corner and one diagonal: one file prints at all of them.",
    );
  });
});

let host: HTMLDivElement;
let root: Root;
const q = <T extends Element = HTMLElement>(sel: string) => host.querySelector<T>(sel);
const chip = (label: string) =>
  [...host.querySelectorAll<HTMLButtonElement>(".ap-chips button")].find(
    (b) => b.querySelector(".mk-chip-n")?.textContent === label,
  );
const row = (name: string) =>
  [...host.querySelectorAll<HTMLButtonElement>(".ap-row")].find(
    (b) => b.querySelector(".ap-n")?.firstChild?.textContent === name,
  );
const input = (side: "Width" | "Height") => {
  const label = [...host.querySelectorAll("label")].find((l) => l.textContent === side);
  return host.querySelector<HTMLInputElement>(`[id="${label?.getAttribute("for") ?? ""}"]`);
};
const click = (el: Element | null | undefined) =>
  act(async () => {
    (el as HTMLElement | null)?.click();
  });
const type = (side: "Width" | "Height", value: string) =>
  act(async () => {
    const field = input(side);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, value);
    field?.dispatchEvent(new Event("input", { bubbles: true }));
  });
const both = async (w: string, h: string) => {
  await type("Width", w);
  await type("Height", h);
};
const fields = () => [input("Width")?.value, input("Height")?.value];
const errorOf = (side: "Width" | "Height") => {
  const field = input(side);
  const id = field?.getAttribute("aria-describedby");
  return [
    field?.getAttribute("aria-invalid"),
    id ? host.querySelector(`[id="${id}"]`)?.textContent : null,
  ];
};

async function mount(path = "/art-print-sizes") {
  window.history.replaceState(null, "", path);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<ArtPrints />));
}

afterEach(async () => {
  if (!root) return;
  await act(async () => root.unmount());
  host.remove();
  await act(async () => setUnit("in"));
});

describe("picking a shape", () => {
  beforeEach(() => mount());

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-picking-the-45-chip} */
  it("lists 4:5", async () => {
    await click(chip("4:5"));
    expect(fields()).toEqual(["4", "5"]);
    expect(pressed(host)).toEqual(["4:5"]);
    expect(shape(host)).toEqual(["Shape", "4:5", "Portrait", "4 sizes fit without cropping"]);
    expect(names(host, 0)).toEqual(["4x5", "8x10", "16x20", "24x30"]);
    expect(rows(host, 1).map((r) => [r[0], r[1]])).toEqual([
      ["11x14", "cuts 1.8%"],
      ["22x28", "cuts 1.8%"],
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-a-sizes-chip} */
  it("lists the A sizes", async () => {
    await click(chip("A sizes"));
    expect(fields()).toEqual(["210", "297"]);
    expect(pressed(host)).toEqual(["A sizes"]);
    expect(shape(host)[1]).toBe("1:1.41");
    expect(names(host, 0)).toEqual(["A5", "A4", "A3", "A2", "A1"]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-square-artwork} */
  it("lists squares with nothing close", async () => {
    await click(chip("1:1"));
    expect(shape(host)).toEqual(["Shape", "1:1", "Square", "5 sizes fit without cropping"]);
    expect(names(host, 0)).toEqual(["8x8", "10x10", "12x12", "16x16", "20x20"]);
    expect(host.querySelectorAll(".ap-grp")).toHaveLength(1);
    expect(host.textContent).toContain("No size is close: the next shapes cut more than 3%.");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-landscape-artwork-turns-the-sizes} */
  it("turns the sizes for 6000 × 4000", async () => {
    await both("6000", "4000");
    expect(pressed(host)).toEqual([]);
    expect(shape(host)).toEqual([
      "Shape",
      "3:2",
      "Landscape: sizes turn to match",
      "6 sizes fit without cropping",
    ]);
    expect(rows(host, 0)[1]).toEqual([
      "8x12",
      "landscape",
      "12 × 8 in",
      "3600 × 2400 px",
      "No ready-made frame",
    ]);
    expect(rows(host, 0)[2]?.slice(2, 3)).toEqual(["18 × 12 in"]);
    expect(rows(host, 1)[0]?.slice(0, 3)).toEqual(["11x17", "landscape, cuts 2.9%", "17 × 11 in"]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-drawing-of-a-landscape-artwork} */
    const rects = [...host.querySelectorAll<SVGRectElement>(".ap-draw rect[data-size]")];
    expect(rects).toHaveLength(6);
    expect(
      rects.every((r) => Number(r.getAttribute("width")) > Number(r.getAttribute("height"))),
    ).toBe(true);
    expect(drawing(host)?.getAttribute("aria-label")).toContain("4x6 highlighted");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-an-a4-file} */
  it("lists an A4 file", async () => {
    await both("2480", "3508");
    expect(shape(host)[1]).toBe("1:1.41");
    expect(rows(host, 0)[0]).toEqual([
      "A5",
      "cuts 0.3%",
      "5.8 × 8.3 in",
      "1748 × 2480 px",
      "No ready-made frame",
    ]);
    expect(names(host, 1)).toEqual(["5x7", "10x14", "20x28"]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-sizes-in-cm} */
    expect(
      rows(host, 0, "cm")
        .map((r) => r[2])
        .slice(0, 2),
    ).toEqual(["14.8 × 21 cm", "21 × 29.7 cm"]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-letter-shaped-pixels} */
  it("lists letter-shaped pixels", async () => {
    await both("2550", "3300");
    expect(shape(host)[1]).toBe("17:22");
    expect(names(host, 0)).toEqual(["8.5x11"]);
    expect(names(host, 1)).toEqual(["6x8", "9x12", "11x14", "12x16", "18x24", "22x28", "30x40"]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-phone-screenshot} */
  it("names the least-cut size for 1080 × 1920", async () => {
    await both("1080", "1920");
    expect(shape(host)).toEqual(["Shape", "9:16", "Portrait", "No standard size fits"]);
    expect(text(q(".ap-warn"))).toBe("No standard size fits 9:16.The sizes below cut the least.");
    expect(heads(host)).toEqual([["Least cut", "A strip comes off two sides"]]);
    expect(rows(host, 0).map((r) => [r[0], r[1]])).toEqual([["11x17", "cuts 13.1%"]]);
    expect(q(".ap-custom")?.textContent).toBe(
      "Many print shops also print custom sizes cut to your file’s shape, and a custom frame or mat can follow it.",
    );
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-drawing-with-nothing-fitting} */
    expect(drawing(host)?.getAttribute("aria-label")).toBe(
      "Least-cut art print sizes for 9:16, drawn from one corner, 11x17 highlighted",
    );
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-thousands-comma} */
  it("reads thousands commas, then clears", async () => {
    await both("3,000", "4,500");
    expect(shape(host)[1]).toBe("2:3");
    expect(rows(host, 0)).toEqual(DEFAULT_FITS);
    expect(rows(host, 1)).toEqual(DEFAULT_CLOSE);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-clearing-the-fields} */
    await click(q(".ap-clear"));
    expect(document.activeElement).toBe(input("Width"));
    expect(fields()).toEqual(["", ""]);
    expect([input("Width")?.placeholder, input("Height")?.placeholder]).toEqual(["2", "3"]);
    expect(pressed(host)).toEqual(["2:3"]);
    expect(q(".ap-clear")).toBeNull();
    expect(rows(host, 0)).toEqual(DEFAULT_FITS);
  });
});

describe("bad input", () => {
  beforeEach(() => mount());
  const EMPTY = "Enter both sides of your artwork to see the sizes that fit it.";

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-one-field-empty} */
  it("names an empty height and hides the lists", async () => {
    await type("Width", "3000");
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-an-error-is-announced-with-its-field} */
    expect(errorOf("Height")).toEqual(["true", "Enter a height."]);
    expect(errorOf("Width")).toEqual([null, null]);
    expect(q(".ap-empty")?.textContent).toBe(EMPTY);
    expect(q(".ap-res")).toBeNull();
    expect(q(".ap-shape")?.textContent).toBe("");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-zero} */
  it("names zero, letters, a decimal comma and long and thin", async () => {
    await both("3000", "0");
    expect(errorOf("Height")).toEqual(["true", "Enter a height above 0."]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-letters} */
    await type("Height", "abc");
    expect(errorOf("Height")).toEqual(["true", "Enter a number, like 3000 or 8.5."]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-decimal-comma} */
    await both("8,5", "11");
    expect(errorOf("Width")).toEqual(["true", "Enter a number, like 3000 or 8.5."]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-too-long-and-thin} */
    await both("1", "50");
    expect(errorOf("Height")).toEqual([
      "true",
      "Too long and thin: keep the long side within 10 times the short side.",
    ]);
    expect(errorOf("Width")).toEqual([null, null]);
    expect(q(".ap-empty")?.textContent).toBe(EMPTY);
    expect(q(".ap-list")).toBeNull();
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-side-too-long-to-hold} */
  it("names a side too long to hold and keeps the address", async () => {
    await both("3000", "4500");
    expect(window.location.search).toBe("?ratio=2:3");
    await type("Height", "1" + "0".repeat(309));
    expect(errorOf("Height")).toEqual(["true", "Enter a number, like 3000 or 8.5."]);
    expect(errorOf("Width")).toEqual([null, null]);
    expect(q(".ap-empty")?.textContent).toBe(EMPTY);
    expect(q(".ap-list")).toBeNull();
    expect(window.location.search).toBe("?ratio=2:3");
  });
});

describe("opening a size", () => {
  beforeEach(() => mount());

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-8x12-opened} */
  it("opens 8x12's frames, one row at a time", async () => {
    await click(row("8x12"));
    expect(expanded(host)).toEqual(["8x12"]);
    expect(own(host)).toBe("No ready-made frame");
    expect(mats(host)).toEqual([
      ["11x14", "1¾ in at the sides, 1¼ in at the top and bottom", "", "Mat cut to order."],
      [
        "11x17",
        "1¾ in at the sides, 2¾ in at the top and bottom",
        "Pre-cut mat",
        "Sold with a mat cut for this size.",
      ],
      ["12x16", "2¼ in all round", "", "Mat cut to order."],
      ["12x18", "2¼ in at the sides, 3¼ in at the top and bottom", "", "Mat cut to order."],
    ]);
    expect(
      [...host.querySelectorAll(".ap-links a")].map((a) => [a.textContent, a.getAttribute("href")]),
    ).toEqual([
      ["Other mat widths: Frame and mat calculator", "/frame-mat-calculator"],
      ["Poster frame sizes", "/poster-frame-sizes"],
    ]);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-8x12-in-cm} */
    await act(async () => setUnit("cm"));
    expect(text(row("8x12")?.querySelector(".ap-d"), "cm")).toBe("20.3 × 30.5 cm");
    expect(row("8x12")?.querySelector(".ap-p")?.textContent).toBe("2400 × 3600 px");
    expect(mats(host, "cm").map((m) => m[1])).toEqual([
      "4.4 cm at the sides, 3.2 cm at the top and bottom",
      "4.4 cm at the sides, 7 cm at the top and bottom",
      "5.7 cm all round",
      "5.7 cm at the sides, 8.3 cm at the top and bottom",
    ]);
    // Names and cuts sit outside the unit spans: the switch leaves them.
    expect(row("8x12")?.querySelector(".ap-n .u-in, .ap-p .u-in, .ap-f .u-in")).toBeNull();
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-closing-an-open-size} */
  it("closes the open row and keeps the focus", async () => {
    const button = row("8x12");
    await act(async () => button?.focus());
    await click(button);
    await click(button);
    expect(expanded(host)).toEqual([]);
    expect(document.activeElement).toBe(button);
    expect(q(".ap-open")).toBeNull();
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-typing-closes-the-open-size} */
  it("closes on a chip or a field edit", async () => {
    await click(row("8x12"));
    await click(chip("3:4"));
    expect(expanded(host)).toEqual([]);
    await click(row("9x12"));
    expect(expanded(host)).toEqual(["9x12"]);
    await type("Width", "30");
    expect(expanded(host)).toEqual([]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-size-with-a-frame-of-its-own-size} */
  it("names 12x18's own frame", async () => {
    await click(row("12x18"));
    expect(own(host)).toBe("12x18 frame Takes the print as it is, no mat.");
    expect(mats(host).map((m) => [m[0], m[1]])).toEqual([
      ["16x20", "2¼ in at the sides, 1¼ in at the top and bottom"],
      ["18x24", "3¼ in all round"],
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-24x30-opened} */
  it("gives 24x30 a custom frame", async () => {
    await click(chip("4:5"));
    await click(row("24x30"));
    expect(own(host)).toBe("No ready-made frame");
    expect(text(q(".ap-cust"))).toBe(
      "No ready-made frame takes it with a mat. A 2 in mat needs a 27.5 × 33.5 in frame, made to order.",
    );
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-24x30-in-cm} */
    expect(text(q(".ap-cust"), "cm")).toBe(
      "No ready-made frame takes it with a mat. A 5.1 cm mat needs a 69.9 × 85.1 cm frame, made to order.",
    );
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a4-in-an-11x17-frame-cut-for-8x12} */
  it("names the 8x12 mat an A4 sits in", async () => {
    await both("2480", "3508");
    await click(row("A4"));
    expect(own(host)).toBe("A4 frame Takes the print as it is, no mat.");
    expect(mats(host)[1]).toEqual([
      "11x17",
      "1¾ in at the sides, 2¾ in at the top and bottom",
      "Pre-cut mat",
      "Mat cut for 8x12: it overlaps the A4 by under ⅛ in at the top and bottom.",
    ]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-landscape-size-opened} */
  it("names frames upright for a landscape 8x12", async () => {
    await both("6000", "4000");
    await click(row("8x12"));
    expect(mats(host).map((m) => m[0])).toEqual(["11x14", "11x17", "12x16", "12x18"]);
    expect(mats(host)[0]?.[1]).toBe("1¼ in at the sides, 1¾ in at the top and bottom");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-picking-in-the-drawing} */
  it("opens the size picked in the drawing", async () => {
    await act(async () => {
      const svg = drawing(host) as SVGSVGElement;
      // jsdom has no layout or DOMPoint: the click lands at stage units as it is.
      class Point {
        constructor(
          public x: number,
          public y: number,
        ) {}
        matrixTransform() {
          return this;
        }
      }
      (globalThis as { DOMPoint?: unknown }).DOMPoint = Point;
      svg.getScreenCTM = () => ({ inverse: () => ({}) }) as unknown as DOMMatrix;
      const r = host.querySelector('.ap-draw rect[data-size="16x24"]');
      const x = Number(r?.getAttribute("x")) + Number(r?.getAttribute("width"));
      const y = Number(r?.getAttribute("y"));
      svg.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y }));
    });
    expect(expanded(host)).toEqual(["16x24"]);
    expect(highlighted(host)).toContain("16x24 highlighted");
  });
});

describe("the address", () => {
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-picking-a-chip-and-opening-a-size} */
  it("writes the chip and the open size without a history entry", async () => {
    await mount();
    const length = window.history.length;
    await click(chip("4:5"));
    expect(window.location.search).toBe("?ratio=4:5");
    await click(row("16x20"));
    expect(window.location.search).toBe("?ratio=4:5&size=16x20");
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-a-sizes-chip-writes-its-lowest-terms} */
    await click(chip("A sizes"));
    expect(window.location.search).toBe("?ratio=70:99");
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-typed-pixels-write-their-lowest-terms} */
    await both("3000", "4500");
    expect(window.location.search).toBe("?ratio=2:3");
    await both("2480", "3508");
    expect(window.location.search).toBe("?ratio=620:877");
    // An error leaves the address as it was.
    await type("Height", "abc");
    expect(window.location.search).toBe("?ratio=620:877");
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-back-to-the-default} */
    await click(q(".ap-clear"));
    expect(window.location.search).toBe("");
    expect(window.history.length).toBe(length);
  });

  it("follows a new address while a field shows an error", async () => {
    await mount();
    await both("3000", "abc");
    await act(async () => {
      window.history.pushState(null, "", "/art-print-sizes?ratio=4:5&size=16x20");
    });
    expect(fields()).toEqual(["4", "5"]);
    expect(expanded(host)).toEqual(["16x20"]);
  });

  it("keeps what was typed once the address reads the lowest terms", async () => {
    await mount();
    await type("Width", "6");
    await type("Height", "8");
    expect(window.location.search).toBe("?ratio=3:4");
    expect(fields()).toEqual(["6", "8"]);
    expect(pressed(host)).toEqual([]);
    await both("3000", "4500");
    expect(window.location.search).toBe("?ratio=2:3");
    expect(fields()).toEqual(["3000", "4500"]);
    expect(pressed(host)).toEqual([]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-pick-keeps-another-key} */
  it("keeps another key before its own", async () => {
    await mount("/art-print-sizes?utm_source=news");
    await click(chip("4:5"));
    expect(window.location.search).toBe("?utm_source=news&ratio=4:5");
  });

  it("keeps what was typed beside another key", async () => {
    await mount("/art-print-sizes?utm_source=news");
    await both("3000", "4500");
    expect(window.location.search).toBe("?utm_source=news&ratio=2:3");
    expect(fields()).toEqual(["3000", "4500"]);
    expect(pressed(host)).toEqual([]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-a-shared-link} */
  it("opens a shared link", async () => {
    await mount("/art-print-sizes?ratio=4:5&size=16x20");
    expect(pressed(host)).toEqual(["4:5"]);
    expect(fields()).toEqual(["4", "5"]);
    expect(expanded(host)).toEqual(["16x20"]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-a-shared-link-for-an-a4-file} */
  it("opens an A4 file's link", async () => {
    await mount("/art-print-sizes?ratio=620:877");
    expect(pressed(host)).toEqual([]);
    expect(fields()).toEqual(["620", "877"]);
    expect(names(host, 0)).toEqual(["A5", "A4", "A3", "A2", "A1"]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-the-a-sizes-link} */
  it("opens the A sizes link", async () => {
    await mount("/art-print-sizes?ratio=70:99");
    expect(pressed(host)).toEqual(["A sizes"]);
    expect(fields()).toEqual(["210", "297"]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-with-a-size-that-is-not-listed} */
  it("opens no size the ratio does not list", async () => {
    await mount("/art-print-sizes?ratio=2:3&size=8x10");
    expect(rows(host, 0)).toEqual(DEFAULT_FITS);
    expect(expanded(host)).toEqual([]);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-that-is-not-usable} */
  it("shows the default for a link it cannot use", async () => {
    for (const path of ["/art-print-sizes?ratio=1:50", "/art-print-sizes?ratio=abc"]) {
      await mount(path);
      expect(fields()).toEqual(["", ""]);
      expect(pressed(host)).toEqual(["2:3"]);
      expect(rows(host, 0)).toEqual(DEFAULT_FITS);
      await act(async () => root.unmount());
      host.remove();
    }
    await mount();
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-a-shared-link} */
  it("leaves a shared link's address as it was", async () => {
    const length = window.history.length;
    await mount("/art-print-sizes?ratio=4:5&size=16x20");
    expect(window.location.search).toBe("?ratio=4:5&size=16x20");
    expect(window.history.length).toBe(length);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-with-a-size-that-is-not-listed} */
  it("drops a size the ratio does not list from the address", async () => {
    const length = window.history.length;
    await mount("/art-print-sizes?ratio=2:3&size=8x10");
    expect(window.location.search).toBe("?ratio=2:3");
    expect(window.history.length).toBe(length);
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-that-is-not-usable} */
  it("clears the address of a link it cannot use", async () => {
    for (const path of ["/art-print-sizes?ratio=1:50", "/art-print-sizes?ratio=abc"]) {
      await mount(path);
      expect(window.location.search).toBe("");
      await act(async () => root.unmount());
      host.remove();
    }
    await mount();
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-whose-ratio-is-not-in-lowest-terms} */
  it("writes a link's ratio in lowest terms", async () => {
    await mount("/art-print-sizes?ratio=8:10");
    expect(pressed(host)).toEqual(["4:5"]);
    expect(window.location.search).toBe("?ratio=4:5");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-link-that-is-not-usable-keeps-another-key} */
  it("keeps another key when it clears a link it cannot use", async () => {
    await mount("/art-print-sizes?ratio=abc&utm_source=news");
    expect(pressed(host)).toEqual(["2:3"]);
    expect(window.location.search).toBe("?utm_source=news");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-campaign-link-with-no-widget-keys} */
  it("leaves a campaign link with no widget keys as it was", async () => {
    await mount("/art-print-sizes?utm_source=news");
    expect(pressed(host)).toEqual(["2:3"]);
    expect(window.location.search).toBe("?utm_source=news");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#requirement-a-shared-address-opens-its-state} */
  it("cleans a repeated own key from the address", async () => {
    await mount("/art-print-sizes?ratio=4:5&ratio=abc");
    expect(pressed(host)).toEqual(["4:5"]);
    expect(window.location.search).toBe("?ratio=4:5");
  });
});
