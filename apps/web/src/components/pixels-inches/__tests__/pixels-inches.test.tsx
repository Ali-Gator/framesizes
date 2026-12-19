// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { setUnit } from "@/lib/unit";

import { PixelsInches } from "../pixels-inches";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Unit = "in" | "cm";
type Field = "Width" | "Height";

/** Text with only one half of each `<U>`, spaces collapsed. */
const text = (el: Element | null | undefined, unit: Unit = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.replace(/\s+/g, " ").trim() ?? "";
};

let host: HTMLDivElement;
let root: Root;

const q = (sel: string) => host.querySelector(sel);
const input = (side: Field) => {
  const label = [...host.querySelectorAll("label")].find((l) => l.textContent === side);
  return host.querySelector<HTMLInputElement>(`[id="${label?.getAttribute("for") ?? ""}"]`);
};
const other = () => host.querySelector<HTMLInputElement>('[aria-label="Other DPI"]');
const setValue = (field: HTMLInputElement | null, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, value);
    field?.dispatchEvent(new Event("input", { bubbles: true }));
  });
const type = (side: Field, value: string) => setValue(input(side), value);
const both = async (w: string, h: string) => {
  await type("Width", w);
  await type("Height", h);
};
const click = (el: Element | null | undefined) =>
  act(async () => {
    (el as HTMLElement | null)?.click();
  });
const chip = (dpi: string) =>
  [...host.querySelectorAll(".q1-chip")].find((b) => b.textContent === dpi);
const swap = () => click(q(".q1-swap"));
const clear = () =>
  click([...host.querySelectorAll("button")].find((b) => b.textContent === "Clear"));
const fields = () => [input("Width")?.value, input("Height")?.value];
const suffix = () => q(".q1-f .mc-suf")?.textContent;
const pressed = () =>
  [...host.querySelectorAll('.q1-chip[aria-pressed="true"]')].map((b) => b.textContent);
const heading = (unit: Unit = "in") => text(q("h2"), unit);
const label = () => q(".q1-k")?.textContent;
const value = (unit: Unit = "in") => text(q(".q1-v"), unit);
const sum = (unit: Unit = "in") => text(q(".q1-how"), unit);
const empty = () => q(".q1-empty")?.textContent;
const use = () => text(q(".q1-use"));
const noteOf = (field: HTMLInputElement | null) => {
  const id = field?.getAttribute("aria-describedby");
  return [
    field?.getAttribute("aria-invalid"),
    id ? host.querySelector(`[id="${id}"]`)?.textContent : null,
  ];
};

async function mount(path = "/pixels-to-inches") {
  window.history.replaceState(null, "", path);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<PixelsInches />));
}

afterEach(async () => {
  if (!root) return;
  await act(async () => root.unmount());
  host.remove();
  await act(async () => setUnit("in"));
});

describe("the widget in the server HTML", () => {
  const server = new DOMParser().parseFromString(
    renderToStaticMarkup(<PixelsInches />),
    "text/html",
  );
  const s = (sel: string) => server.querySelector(sel);

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on 1800 × 600 px at 300 DPI", () => {
    const section = s("section");
    const h2 = s("h2");
    expect(section?.getAttribute("aria-labelledby")).toBe(h2?.id);
    expect([text(h2, "in"), text(h2, "cm")]).toEqual(["Pixels to inches", "Pixels to centimetres"]);
    expect(s(".q1-swap")?.textContent).toBe("Swap");
    const labels = [...server.querySelectorAll(".q1-f label")].map((l) => l.textContent);
    expect(labels).toEqual(["Width", "Height"]);
    const values = [...server.querySelectorAll(".q1-f input")].map((i) => i.getAttribute("value"));
    expect(values).toEqual(["1800", "600"]);
    expect(s(".q1-f .mc-suf")?.textContent).toBe("px");
    const chips = [...server.querySelectorAll(".q1-chip")];
    expect(chips.map((c) => c.textContent)).toEqual(["72", "96", "150", "300"]);
    expect(chips.map((c) => c.getAttribute("aria-pressed"))).toEqual([
      "false",
      "false",
      "false",
      "true",
    ]);
    expect(s('[aria-label="Other DPI"]')?.getAttribute("value")).toBe("");
    expect(text(s(".q1-use"))).toBe("300 DPI: Photo and art prints seen up close.");
    expect(s(".q1-k")?.textContent).toBe("Print size at 300 DPI");
    expect([text(s(".q1-v"), "in"), text(s(".q1-v"), "cm")]).toEqual([
      "6 × 2 in",
      "15.24 × 5.08 cm",
    ]);
    expect([text(s(".q1-how"), "in"), text(s(".q1-how"), "cm")]).toEqual([
      "1800 ÷ 300 = 6 in · 600 ÷ 300 = 2 in",
      "1800 ÷ 300 × 2.54 = 15.24 cm · 600 ÷ 300 × 2.54 = 5.08 cm",
    ]);
    expect(s(".q1-res")?.getAttribute("aria-live")).toBe("polite");
    expect(s(".q1-clear")?.textContent).toBe("Clear");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-controls-and-states} */
  it("names its controls for a screen reader", () => {
    expect(s(".q1-swap")?.getAttribute("aria-label")).toBe("Swap: convert inches to pixels");
    expect(s(".q1-row")?.getAttribute("role")).toBe("group");
    expect([...server.querySelectorAll(".q1-chip")].every((c) => c.tagName === "BUTTON")).toBe(
      true,
    );
  });
});

describe("pixels to a print size", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-1920--1080-at-300-dpi} */
  it("converts as the visitor types", async () => {
    await mount();
    await both("1920", "1080");
    expect(value()).toBe("6.4 × 3.6 in");
    expect(sum()).toBe("1920 ÷ 300 = 6.4 in · 1080 ÷ 300 = 3.6 in");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-picking-72-dpi} */
  it("follows a picked chip", async () => {
    await mount();
    await both("1920", "1080");
    await click(chip("72"));
    expect(pressed()).toEqual(["72"]);
    expect(use()).toBe("72 DPI: The old screen default, still in many web images.");
    expect([label(), value()]).toEqual(["Print size at 72 DPI", "26.67 × 15 in"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-96-on-a-desktop} */
  it("follows the 96 chip", async () => {
    await mount();
    await both("1920", "1080");
    await click(chip("96"));
    expect([pressed(), other()?.value]).toEqual([["96"], ""]);
    expect(use()).toBe("96 DPI: The CSS pixel and the Windows screen default.");
    expect(value()).toBe("20 × 11.25 in");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-6000--4000-in-cm} */
  it("converts to cm", async () => {
    await mount();
    await act(async () => setUnit("cm"));
    await both("6000", "4000");
    expect(value("cm")).toBe("50.8 × 33.87 cm");
    expect(sum("cm")).toBe("6000 ÷ 300 × 2.54 = 50.8 cm · 4000 ÷ 300 × 2.54 = 33.87 cm");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-tiny-result} */
  it("sets a result under 0.01 in smaller, in inches only", async () => {
    await mount();
    await both("1", "1");
    expect(q(".q1-v .u-in")?.className).toContain("is-tiny");
    expect(q(".q1-v .u-cm")?.className).not.toContain("is-tiny");
    expect([value("in"), value("cm")]).toEqual(["under 0.01 × under 0.01 in", "0.01 × 0.01 cm"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-typed-dpi} */
  it("takes a typed DPI", async () => {
    await mount();
    await setValue(other(), "299.7");
    expect(pressed()).toEqual([]);
    expect(use()).toBe("299.7 DPI: your own DPI. Any number above 0 works.");
    expect(label()).toBe("Print size at 299.7 DPI");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-thousands-comma-in-the-dpi} */
  it("reads a thousands comma and a decimal comma in Other", async () => {
    await mount();
    await setValue(other(), "1,200");
    expect(label()).toBe("Print size at 1200 DPI");
    await setValue(other(), "299,7");
    expect(label()).toBe("Print size at 299.7 DPI");
  });
});

describe("Swap", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-swapping-the-opening-state} */
  it("turns the opening state into inches to pixels", async () => {
    await mount();
    await swap();
    expect(heading()).toBe("Inches to pixels");
    expect([fields(), suffix()]).toEqual([["6", "2"], "in"]);
    expect([label(), value(), sum()]).toEqual([
      "Pixels at 300 DPI",
      "1800 × 600 px",
      "6 in × 300 = 1800 px · 2 in × 300 = 600 px",
    ]);
    expect(q(".q1-swap")?.getAttribute("aria-label")).toBe("Swap: convert pixels to inches");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-swap-pressed-twice} */
  it("comes back on a second press", async () => {
    await mount();
    await swap();
    await swap();
    expect([fields(), suffix(), value()]).toEqual([["1800", "600"], "px", "6 × 2 in"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-exact-value-survives-the-round-trip} */
  it("keeps the exact value", async () => {
    await mount();
    await both("1000", "1000");
    await swap();
    expect([fields(), value()]).toEqual([["3.33", "3.33"], "1000 × 1000 px"]);
    await swap();
    expect(fields()).toEqual(["1000", "1000"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-editing-drops-the-exact-value} */
  it("drops the exact value of an edited field", async () => {
    await mount();
    await both("1000", "1000");
    await swap();
    // Retyped: the field passes through "3.3" on the way, as typing does.
    await type("Width", "3.3");
    await type("Width", "3.33");
    expect(value()).toBe("999 × 1000 px");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-inches-to-pixels} */
  it("converts inches to pixels", async () => {
    await mount();
    await swap();
    await both("8", "10");
    expect([value(), sum()]).toEqual([
      "2400 × 3000 px",
      "8 in × 300 = 2400 px · 10 in × 300 = 3000 px",
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-centimetres-to-pixels} */
  it("converts centimetres to pixels", async () => {
    await mount();
    await act(async () => setUnit("cm"));
    await swap();
    await both("21", "29.7");
    expect([heading("cm"), suffix(), value()]).toEqual([
      "Centimetres to pixels",
      "cm",
      "2480 × 3508 px",
    ]);
    expect(sum("cm")).toBe("21 cm ÷ 2.54 × 300 = 2480 px · 29.7 cm ÷ 2.54 × 300 = 3508 px");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-swap-with-a-field-in-error} */
  it("flips the direction with a field in error", async () => {
    await mount();
    await type("Height", "abc");
    await swap();
    expect([heading(), fields(), suffix()]).toEqual(["Inches to pixels", ["1800", "abc"], "in"]);
    expect(noteOf(input("Height"))).toEqual(["true", "Use a number, like 8 or 8 1/2."]);
    expect([label(), empty()]).toEqual([
      "Pixels at 300 DPI",
      "The pixels show once the marked field is fixed.",
    ]);
  });
});

describe("the header's unit", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-switching-to-cm-after-a-swap} */
  it("shows a swapped size in cm", async () => {
    await mount();
    await swap();
    await act(async () => setUnit("cm"));
    expect([heading("cm"), fields(), suffix(), value()]).toEqual([
      "Centimetres to pixels",
      ["15.24", "5.08"],
      "cm",
      "1800 × 600 px",
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-typed-length-keeps-its-value-across-the-switch} */
  it("keeps a typed length across a switch and back", async () => {
    await mount();
    await swap();
    await both("8", "10");
    await act(async () => setUnit("cm"));
    expect([fields(), value()]).toEqual([["20.32", "25.4"], "2400 × 3000 px"]);
    await act(async () => setUnit("in"));
    expect([fields(), value()]).toEqual([["8", "10"], "2400 × 3000 px"]);
  });
});

describe("bad input", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-an-empty-field} */
  it("names an empty field at the field, with its description", async () => {
    await mount();
    await both("1920", "");
    expect(noteOf(input("Height"))).toEqual(["true", "Enter the height in pixels."]);
    expect([label(), empty()]).toEqual([
      "Print size at 300 DPI",
      "The print size shows once the marked field is fixed.",
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-an-error-is-announced-with-its-field} */
  it("points the field's description to its error", async () => {
    await mount();
    await type("Height", "");
    const id = input("Height")?.getAttribute("aria-describedby");
    expect(host.querySelector(`[id="${id}"]`)?.classList.contains("mc-error")).toBe(true);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-zero-pixels} */
  it("names zero pixels", async () => {
    await mount();
    await both("0", "1080");
    expect(noteOf(input("Width"))).toEqual(["true", "Enter a width of 1 px or more."]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-letters} */
  it("names letters", async () => {
    await mount();
    await both("1920", "abc");
    expect(noteOf(input("Height"))).toEqual(["true", "Use a whole number of pixels, like 1920."]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-part-of-a-pixel} */
  it("names part of a pixel", async () => {
    await mount();
    await both("1200.5", "800");
    expect(noteOf(input("Width"))).toEqual(["true", "Pixels are whole numbers. Use 1200 or 1201."]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-dpi-of-0} */
  it("names a DPI of 0", async () => {
    await mount();
    await setValue(other(), "0");
    expect(pressed()).toEqual([]);
    expect(noteOf(other())).toEqual(["true", "Enter a DPI above 0."]);
    expect(q(".q1-use")).toBeNull();
    expect([label(), empty()]).toEqual([
      "Print size",
      "The print size shows once the marked field is fixed.",
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-other-dpi-errors} */
  it("names an empty and a wrong Other", async () => {
    await mount();
    await setValue(other(), "5");
    await setValue(other(), "");
    expect(noteOf(other())).toEqual(["true", "Pick a DPI or type one."]);
    await setValue(other(), "abc");
    expect(noteOf(other())).toEqual(["true", "Use a number, like 300."]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-thousands-comma-in-pixels} */
  it("reads a thousands comma with a hint", async () => {
    await mount();
    await both("1,920", "1,080");
    expect(noteOf(input("Width"))).toEqual([null, "Read as 1920 px."]);
    expect(noteOf(input("Height"))).toEqual([null, "Read as 1080 px."]);
    expect(value()).toBe("6.4 × 3.6 in");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-length-field-errors} */
  it("names length errors in both units", async () => {
    await mount();
    await swap();
    await type("Height", "10");
    await type("Width", "abc");
    expect(noteOf(input("Width"))[1]).toBe("Use a number, like 8 or 8 1/2.");
    await type("Width", "0");
    expect(noteOf(input("Width"))[1]).toBe("Enter a width above 0 in.");
    await type("Width", "");
    expect(noteOf(input("Width"))[1]).toBe("Enter the width in inches.");
    await act(async () => setUnit("cm"));
    await type("Width", "abc");
    expect(noteOf(input("Width"))[1]).toBe("Use a number, like 20.3.");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-length-under-half-a-pixel} */
  it("names a length under half a pixel", async () => {
    await mount();
    await swap();
    await both("0.001", "10");
    expect(noteOf(input("Width"))).toEqual(["true", "Too small for 1 px at 300 DPI."]);
    expect([label(), empty()]).toEqual([
      "Pixels at 300 DPI",
      "The pixels show once the marked field is fixed.",
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-lengths-with-a-fraction-and-a-comma} */
  it("reads a fraction and a decimal comma", async () => {
    await mount();
    await swap();
    await both("8 1/2", "11");
    expect(value()).toBe("2550 × 3300 px");
    await type("Width", "8,5");
    expect(value()).toBe("2550 × 3300 px");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-clearing-the-fields} */
  it("clears the fields and keeps the direction and DPI", async () => {
    await mount();
    await click(chip("72"));
    await clear();
    expect([fields(), pressed(), q(".q1-clear"), q('[aria-invalid="true"]')]).toEqual([
      ["", ""],
      ["72"],
      null,
      null,
    ]);
    expect(empty()).toBe("Type a width and height in pixels to see the print size.");
    expect(document.activeElement).toBe(input("Width"));
    await swap();
    expect(empty()).toBe("Type a width and height in inches to see the pixels.");
  });
});

describe("the address", () => {
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-typed-pixels-and-a-chip} */
  it("writes the size and DPI without a history entry", async () => {
    await mount();
    const length = window.history.length;
    await both("1920", "1080");
    await click(chip("72"));
    expect(window.location.search).toBe("?px=1920x1080&dpi=72");
    expect(window.history.length).toBe(length);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-after-a-swap} */
  it("writes lengths after a swap, in the header's unit", async () => {
    await mount();
    await both("1000", "1500");
    await swap();
    expect(window.location.search).toBe("?in=3.333333x5&dpi=300");
    await act(async () => setUnit("cm"));
    expect(window.location.search).toBe("?cm=8.466667x12.7&dpi=300");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-an-error-keeps-the-address} */
  it("keeps the address while a field is in error", async () => {
    await mount("/pixels-to-inches?px=1920x1080&dpi=300");
    await type("Height", "abc");
    expect(window.location.search).toBe("?px=1920x1080&dpi=300");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-back-to-no-query} */
  it("removes the query on Clear", async () => {
    await mount("/pixels-to-inches?px=1920x1080&dpi=72");
    await clear();
    expect(window.location.search).toBe("");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-thousands-comma-in-pixels} */
  it("keeps a typed thousands comma once the address follows", async () => {
    await mount();
    await type("Width", "1,920");
    expect(window.location.search).toBe("?px=1920x600&dpi=300");
    expect(input("Width")?.value).toBe("1,920");
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-opening-a-pixel-link} */
  it("opens a pixel link", async () => {
    await mount("/pixels-to-inches?px=1920x1080&dpi=72");
    expect([fields(), pressed(), value()]).toEqual([["1920", "1080"], ["72"], "26.67 × 15 in"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-opening-a-swapped-link} */
  it("opens a swapped link", async () => {
    await mount("/pixels-to-inches?in=3.333333x5&dpi=300");
    expect([heading(), fields(), value()]).toEqual([
      "Inches to pixels",
      ["3.33", "5"],
      "1000 × 1500 px",
    ]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-opening-a-cm-link-with-the-unit-in-inches} */
  it("opens a cm link in inches", async () => {
    await mount("/pixels-to-inches?cm=21x29.7&dpi=300");
    expect([fields(), suffix(), value()]).toEqual([["8.27", "11.69"], "in", "2480 × 3508 px"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-96-on-a-phone} */
  it("opens 96 in Other with its use line", async () => {
    await mount("/pixels-to-inches?px=1920x1080&dpi=96");
    expect([other()?.value, use(), value()]).toEqual([
      "96",
      "96 DPI: The CSS pixel and the Windows screen default.",
      "20 × 11.25 in",
    ]);
    await act(async () => root.unmount());
    host.remove();
    await mount("/pixels-to-inches?dpi=96");
    expect([fields(), other()?.value]).toEqual([["1800", "600"], "96"]);
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-link-that-is-not-usable} */
  it("opens the opening state for a link it cannot use", async () => {
    for (const path of [
      "/pixels-to-inches?px=abc&dpi=300",
      "/pixels-to-inches?px=1920x1080&dpi=0",
    ]) {
      await mount(path);
      expect([fields(), pressed(), value()]).toEqual([["1800", "600"], ["300"], "6 × 2 in"]);
      await act(async () => root.unmount());
      host.remove();
    }
    await mount();
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#requirement-a-shared-address-opens-its-state} */
  it("follows a soft navigation", async () => {
    await mount();
    await act(async () => {
      window.history.pushState(null, "", "/pixels-to-inches?px=1920x1080&dpi=72");
    });
    expect([fields(), pressed()]).toEqual([["1920", "1080"], ["72"]]);
  });
});
