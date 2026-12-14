// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setUnit } from "@/lib/unit";

import { PhotoPrints } from "../photo-prints";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`. */
const unitText = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.replace(/\s+/g, " ").trim() ?? "";
};
const readLines = (doc: ParentNode, unit: "in" | "cm" = "in") =>
  [...doc.querySelectorAll(".ph-read p")].map((p) => unitText(p, unit));
const tiles = (doc: ParentNode) =>
  [...doc.querySelectorAll(".ph-tile")].map((t) => [
    t.querySelector(".ph-cap b")?.textContent,
    t.querySelector(".ph-cap > span:last-child")?.textContent,
  ]);
const pressedTiles = (doc: ParentNode) =>
  [...doc.querySelectorAll('.ph-tile[aria-pressed="true"] .ph-cap b')].map((b) => b.textContent);
const chips = (doc: ParentNode) =>
  [...doc.querySelectorAll(".ph-chiprow button")].map((b) => [
    b.querySelector(".mk-chip-n")?.textContent,
    b.querySelector(".mk-chip-s")?.textContent,
  ]);
const pressedChips = (doc: ParentNode) =>
  [...doc.querySelectorAll('.ph-chiprow [aria-pressed="true"] .mk-chip-n')].map(
    (b) => b.textContent,
  );
/** Each tile's kept outline, `left top width height`. */
const outlines = (doc: ParentNode) =>
  [...doc.querySelectorAll<HTMLElement>(".ph-tile .ph-keep")].map((k) =>
    [k.style.left, k.style.top, k.style.width, k.style.height].join(" "),
  );

describe("the widget in the server HTML", () => {
  const server = new DOMParser().parseFromString(
    renderToStaticMarkup(<PhotoPrints />),
    "text/html",
  );

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on the sample with 4x6 large", () => {
    expect(server.querySelector("section")?.getAttribute("aria-label")).toBe("Photo crop preview");
    expect(server.querySelector(".ph-line .mk-art-t")?.textContent).toBe("Sample photo");
    expect(server.querySelector(".ph-line .mk-art-s")?.textContent).toBe(
      "4032 × 3024 px · 4:3, the shape of a phone photo",
    );
    expect(tiles(server)).toEqual([
      ["Wallet", "5% cut"],
      ["4×6", "11% cut"],
      ["5×7", "5% cut"],
      ["8×10", "6% cut"],
    ]);
    expect(pressedTiles(server)).toEqual(["4×6"]);
    // A tile is named by its caption alone: no label, nothing hidden (the e2e reads the name).
    const tile = server.querySelectorAll(".ph-tile")[1];
    expect(tile?.textContent).toBe("4×6 11% cut");
    expect(tile?.hasAttribute("aria-label")).toBe(false);
    expect(tile?.querySelector("[aria-hidden]")).toBeNull();
    expect(server.querySelector(".ph-chips h3")?.textContent).toBe("Every size");
    expect(chips(server)).toHaveLength(15);
    expect(pressedChips(server)).toEqual(["4×6"]);
    expect(readLines(server)).toEqual([
      "4x6 print, landscape",
      "6 × 4 in",
      "1800 × 1200 px at 300 DPI",
      "4x6 cuts 11% of this photo, from the top and bottom.",
      "It prints 4032 × 2688 px of the photo’s 4032 × 3024 px: 168 px off the top, 168 px off the bottom.",
      "Drag the outline, or use the arrow keys, to choose what stays. Only 4x6 moves.",
    ]);
    expect(server.body.textContent).not.toContain("Use the sample again");
    expect(server.body.textContent).not.toContain("Centre it again");
    expect(server.querySelector(".ph-priv")?.textContent).toBe(
      "JPEG or PNG. Your photo stays on your device.",
    );
    const keep = server.querySelector<HTMLElement>(".ph-big .ph-keep");
    expect([keep?.style.left, keep?.style.top, keep?.style.width, keep?.style.height]).toEqual([
      "0%",
      "5.556%",
      "100%",
      "88.889%",
    ]);
    expect(server.querySelector(".ph-big img")?.getAttribute("src")).toBe(
      "/photo-print-sizes/sample.svg",
    );
    expect(server.querySelector(".ph-big img")?.getAttribute("alt")).toBe(
      "Sample photo: green hills above a lake with a red sailboat",
    );
    expect(server.querySelector(".ph-tile img")?.getAttribute("alt")).toBe("");
    // Checklist 12: the sample's intrinsic size is in the HTML.
    expect(server.querySelector(".ph-big img")?.getAttribute("width")).toBe("4032");
    expect(server.querySelector(".ph-big img")?.getAttribute("height")).toBe("3024");
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-outline-is-named} */
  it("names the outline", () => {
    const keep = server.querySelector(".ph-big .ph-keep");
    expect(keep?.tagName).toBe("BUTTON");
    expect(keep?.getAttribute("aria-label")).toBe(
      "The part of the photo the 4 by 6 print keeps. Arrow keys move it.",
    );
  });
});

let host: HTMLDivElement;
let root: Root;
const q = <T extends Element = HTMLElement>(sel: string) => host.querySelector<T>(sel);
const byText = (text: string) =>
  [...host.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) =>
      (b.querySelector(".mk-chip-n, .ph-cap b")?.textContent ?? b.textContent?.trim()) === text,
  );
const click = (el: Element | null | undefined) =>
  act(() => {
    (el as HTMLElement | null)?.click();
  });
const key = (k: string, shiftKey = false) =>
  act(() => {
    q(".ph-big .ph-keep")?.dispatchEvent(
      new KeyboardEvent("keydown", { key: k, shiftKey, bubbles: true }),
    );
  });
const kept = () => q(".ph-kept")?.textContent ?? "";
/** A tile by the size its name starts with. */
const tileNamed = (name: string) =>
  [...host.querySelectorAll(".ph-tile")].find(
    (t) => t.querySelector(".ph-cap b")?.textContent === name,
  );

/** Image decoding in jsdom: a picked file decodes to the size set for its URL, or fails. */
function stubImages() {
  let n = 0;
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:test/${++n}`);
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  const sizes = new Map<string, [number, number]>();
  Object.defineProperty(HTMLImageElement.prototype, "decode", {
    configurable: true,
    value(this: HTMLImageElement) {
      const size = sizes.get(this.src);
      if (!size) return Promise.reject(new Error("bad image"));
      Object.defineProperty(this, "naturalWidth", { configurable: true, value: size[0] });
      Object.defineProperty(this, "naturalHeight", { configurable: true, value: size[1] });
      return Promise.resolve();
    },
  });
  return {
    next(width: number, height: number) {
      sizes.set(`blob:test/${n + 1}`, [width, height]);
    },
  };
}
async function choose(file: File) {
  const input = q<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("no input");
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  await act(async () => {
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await Promise.resolve();
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}
const jpeg = (name: string, type = "image/jpeg") => new File(["x"], name, { type });

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<PhotoPrints />));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  act(() => setUnit("in"));
});

describe("live regions", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-first-upload} */
  it("puts the notes in one polite region and the readout in another", () => {
    expect(q(".ph-status")?.getAttribute("aria-live")).toBe("polite");
    expect(q(".ph-read")?.getAttribute("aria-live")).toBe("polite");
  });
});

describe("picking a size", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-pressing-a-tile} */
  it("shows the pressed tile's size large", () => {
    click(tileNamed("8×10"));
    expect(pressedTiles(host)).toEqual(["8×10"]);
    expect(pressedChips(host)).toEqual(["8×10"]);
    expect(readLines(host).slice(0, 2)).toEqual(["8x10 print, landscape", "10 × 8 in"]);
    expect(q(".ph-cut")?.textContent).toBe("8x10 cuts 6% of this photo, from the left and right.");
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-square-size-on-a-landscape-photo} */
  it("shows a chip's size large, with no tile pressed", () => {
    click(byText("8×8"));
    expect(pressedTiles(host)).toEqual([]);
    expect(pressedChips(host)).toEqual(["8×8"]);
    expect(readLines(host).slice(0, 5)).toEqual([
      "8x8 print, square",
      "8 × 8 in",
      "2400 × 2400 px at 300 DPI",
      "8x8 cuts 25% of this photo, from the left and right.",
      "It prints 3024 × 3024 px of the photo’s 4032 × 3024 px: 504 px off the left, 504 px off the right.",
    ]);
  });
});

describe("moving the kept part", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-4x6-moved-fully-up} */
  it("moves 4x6 to the top with Home and leaves the other tiles centred", () => {
    const before = outlines(host);
    key("Home");
    expect(kept()).toBe(
      "It prints 4032 × 2688 px of the photo’s 4032 × 3024 px: 0 px off the top, 336 px off the bottom.",
    );
    const after = outlines(host);
    expect(after[1]).toBe("0% 0% 100% 88.889%");
    expect([after[0], after[2], after[3]]).toEqual([before[0], before[2], before[3]]);
    expect(byText("Centre it again")).toBeDefined();
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-arrow-keys} */
  it("steps a quarter with Shift and a twentieth without", () => {
    key("ArrowDown", true);
    key("ArrowDown", true);
    key("ArrowDown");
    expect(kept().endsWith("336 px off the top, 0 px off the bottom.")).toBe(true);
    key("End");
    key("ArrowUp");
    key("ArrowDown");
    expect(kept().endsWith("336 px off the top, 0 px off the bottom.")).toBe(true);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-back-to-the-centre} */
  it("centres it again and hides the button", () => {
    key("ArrowDown");
    key("ArrowUp");
    expect(byText("Centre it again")).toBeUndefined();
    key("End");
    click(byText("Centre it again"));
    expect(kept().endsWith("168 px off the top, 168 px off the bottom.")).toBe(true);
    expect(byText("Centre it again")).toBeUndefined();
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-moving-one-size-leaves-the-others} */
  it("moves only the size shown large", () => {
    click(tileNamed("8×10"));
    key("Home");
    click(tileNamed("4×6"));
    expect(kept().endsWith("168 px off the top, 168 px off the bottom.")).toBe(true);
    click(tileNamed("8×10"));
    expect(kept()).toBe(
      "It prints 3780 × 3024 px of the photo’s 4032 × 3024 px: 0 px off the left, 252 px off the right.",
    );
  });

  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-size-that-cuts-nothing}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-camera-photo}
   */
  it("cannot move a camera photo's 4x6", async () => {
    const images = stubImages();
    images.next(6000, 4000);
    await choose(jpeg("DSC_0815.jpg"));
    expect(q<HTMLButtonElement>(".ph-big .ph-keep")?.disabled).toBe(true);
    expect(tiles(host)[1]).toEqual(["4×6", "Nothing cut"]);
    expect(tileNamed("4×6")?.textContent).toBe("4×6 Nothing cut");
    expect(q(".ph-hint")?.textContent).toBe("Nothing to move: the photo already has this shape.");
  });
});

describe("uploads", () => {
  /**
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-not-an-image}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-an-image-the-browser-cannot-open}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-first-upload}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-replacing-a-photo}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-back-to-the-sample}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-portrait-phone-photo}
   * {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-square-photo}
   */
  it("refuses bad files, takes photos, keeps the size and centres every crop", async () => {
    const images = stubImages();
    const status = () => q(".ph-status")?.textContent ?? "";
    const tileSrc = () => q(".ph-tile img")?.getAttribute("src");

    await choose(new File(["%PDF"], "doc.pdf", { type: "application/pdf" }));
    expect(status()).toBe(
      "This file is not an image. Choose a JPEG or a PNG.The last photo stays.",
    );
    expect(tileSrc()).toBe("/photo-print-sizes/sample.svg");

    await choose(jpeg("IMG_9.heic", "image/heic")); // no size registered: it fails to decode
    expect(status()).toBe(
      "Your browser cannot open this file. Try a JPEG or a PNG.The last photo stays.",
    );
    expect(tileSrc()).toBe("/photo-print-sizes/sample.svg");

    images.next(3024, 4032);
    await choose(jpeg("IMG_2077.jpg"));
    expect(q(".ph-line .mk-art-t")?.textContent).toBe("Your photo · IMG_2077.jpg");
    expect(q(".ph-line .mk-art-s")?.textContent).toBe(
      "3024 × 4032 px · 3:4, a phone photo held upright",
    );
    expect(status()).toBe("Your photo is in. Each size shows what it cuts from it.");
    expect(byText("Use the sample again")).toBeDefined();
    expect(readLines(host).slice(0, 5)).toEqual([
      "4x6 print, upright",
      "4 × 6 in",
      "1200 × 1800 px at 300 DPI",
      "4x6 cuts 11% of this photo, from the left and right.",
      "It prints 2688 × 4032 px of the photo’s 3024 × 4032 px: 168 px off the left, 168 px off the right.",
    ]);
    expect(q(".ph-big img")?.getAttribute("alt")).toBe("Your photo");

    await choose(jpeg("IMG_9.heic", "image/heic"));
    expect(q(".ph-line .mk-art-t")?.textContent).toBe("Your photo · IMG_2077.jpg");

    key("Home");
    images.next(3024, 3024);
    await choose(jpeg("IMG_2103.jpg"));
    expect(status()).toBe("New photo. Every size shows its new crop.");
    expect(pressedTiles(host)).toEqual(["4×6"]);
    expect(kept()).toBe(
      "It prints 2016 × 3024 px of the photo’s 3024 × 3024 px: 504 px off the left, 504 px off the right.",
    );
    expect(tiles(host)).toEqual([
      ["Wallet", "29% cut"],
      ["4×6", "33% cut"],
      ["5×7", "29% cut"],
      ["8×10", "20% cut"],
    ]);

    click(byText("Use the sample again"));
    expect(status()).toBe("The sample photo is back.");
    expect(tileSrc()).toBe("/photo-print-sizes/sample.svg");
    expect(q(".ph-big img")?.getAttribute("src")).toBe("/photo-print-sizes/sample.svg");
    expect(byText("Use the sample again")).toBeUndefined();
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-while-a-photo-opens} */
  it("disables Choose a photo while a file opens", async () => {
    let resolve: () => void = () => {};
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => "blob:test/slow");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    Object.defineProperty(HTMLImageElement.prototype, "decode", {
      configurable: true,
      value(this: HTMLImageElement) {
        Object.defineProperty(this, "naturalWidth", { configurable: true, value: 4000 });
        Object.defineProperty(this, "naturalHeight", { configurable: true, value: 3000 });
        return new Promise<void>((r) => (resolve = r));
      },
    });
    const input = q<HTMLInputElement>('input[type="file"]');
    Object.defineProperty(input, "files", { configurable: true, value: [jpeg("big.jpg")] });
    await act(async () => {
      input?.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();
    });
    expect(byText("Choose a photo")?.disabled).toBe(true);
    expect(q(".ph-status")?.textContent).toBe("Opening your photo…");
    await act(async () => {
      resolve();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(byText("Choose a photo")?.disabled).toBe(false);
    expect(q(".ph-line .mk-art-s")?.textContent).toBe(
      "4000 × 3000 px · 4:3, the shape of a phone photo",
    );
  });
});

describe("the unit", () => {
  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-centimetres} */
  it("switches the length and leaves pixels and percentages", () => {
    act(() => setUnit("cm"));
    expect(document.documentElement.dataset.unit).toBe("cm");
    expect(readLines(host, "cm").slice(1, 4)).toEqual([
      "15.2 × 10.2 cm",
      "1800 × 1200 px at 300 DPI",
      "4x6 cuts 11% of this photo, from the top and bottom.",
    ]);
  });
});
