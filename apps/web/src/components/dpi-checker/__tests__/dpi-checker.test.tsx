// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setUnit } from "@/lib/unit";

import { DpiChecker } from "../dpi-checker";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Unit = "in" | "cm";

/** Text with only one half of each `<U>`, and only one of each desktop and phone copy. */
const textOf = (el: Element | null | undefined, unit: Unit = "in", width: "dk" | "ph" = "dk") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  copy?.querySelectorAll(width === "dk" ? ".q2-ph" : ".q2-dk").forEach((n) => n.remove());
  if (!copy) return "";
  // Text nodes joined by spaces, so block children read as words ("print 302 DPI").
  const walker = copy.ownerDocument.createTreeWalker(copy, 4);
  const parts: string[] = [];
  while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? "");
  return parts
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/ ([.,])/g, "$1")
    .trim();
};

// Byte headers for the fixtures: just enough for `storedDpi`, the size comes from the stubbed decode.
const jfif = (dpi: number) =>
  new Uint8Array([
    0xff,
    0xd8,
    0xff,
    0xe0,
    0,
    16,
    0x4a,
    0x46,
    0x49,
    0x46,
    0,
    1,
    1,
    1,
    dpi >> 8,
    dpi & 255,
    dpi >> 8,
    dpi & 255,
    0,
    0,
    0xff,
    0xda,
  ]);
/** A big-endian EXIF APP1 with XResolution 300, YResolution 150, inches. */
function exif(x: number, y: number) {
  const tiff = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8];
  const entry = (tag: number, type: number, value: number[]) => [
    tag >> 8,
    tag & 255,
    0,
    type,
    0,
    0,
    0,
    1,
    ...value,
  ];
  const ifd = [
    0,
    3,
    ...entry(0x011a, 5, [0, 0, 0, 50]),
    ...entry(0x011b, 5, [0, 0, 0, 58]),
    ...entry(0x0128, 3, [0, 2, 0, 0]),
    0,
    0,
    0,
    0,
  ];
  const rational = (n: number) => [0, 0, n >> 8, n & 255, 0, 0, 0, 1];
  const payload = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff, ...ifd, ...rational(x), ...rational(y)];
  const length = payload.length + 2;
  return new Uint8Array([
    0xff,
    0xd8,
    0xff,
    0xe1,
    length >> 8,
    length & 255,
    ...payload,
    0xff,
    0xda,
  ]);
}
const pngBare = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44,
]);
const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
const file = (bytes: Uint8Array<ArrayBuffer>, name: string, type: string) =>
  new File([bytes], name, { type });

let host: HTMLDivElement;
let root: Root;
const q = (sel: string) => host.querySelector(sel);
const qa = (sel: string) => [...host.querySelectorAll(sel)];
const byLabel = (label: string) => {
  const l = qa("label").find((x) => x.textContent === label);
  return host.querySelector<HTMLInputElement>(`[id="${l?.getAttribute("for") ?? ""}"]`);
};
const setValue = (field: HTMLInputElement | null, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, value);
    field?.dispatchEvent(new Event("input", { bubbles: true }));
  });
const type = (label: string, value: string) => setValue(byLabel(label), value);
const click = (el: Element | null | undefined) =>
  act(async () => {
    (el as HTMLElement | null)?.click();
  });
const button = (name: string) => qa("button").find((b) => textOf(b, "in", "dk") === name);
const fileTitle = () => q(".q2-file .mk-art-t")?.textContent;
const fileSub = () => q(".q2-file .mk-art-s")?.textContent;
const stored = () => q(".q2-stored")?.textContent ?? null;
const status = () => q(".q2-status")?.textContent ?? "";
const cards = () => qa(".q2-card").map((c) => textOf(c));
const summary = () => textOf(q(".q2-sum .q2-sum-k"));
const readout = (unit: Unit = "in") => textOf(q(".q2-own-res"), unit);
const rowOf = (name: string) =>
  qa(".q2-tbl tbody tr").find((tr) => tr.querySelector(".q2-nm > b")?.textContent === name);
const cells = (tr: Element | undefined, unit: Unit = "in") =>
  [...(tr?.children ?? [])].map((c) => textOf(c, unit));
const noteOf = (field: HTMLInputElement | null) => {
  const id = field?.getAttribute("aria-describedby");
  return [
    field?.getAttribute("aria-invalid"),
    id ? host.querySelector(`[id="${id}"]`)?.textContent : null,
  ];
};

/** Image decoding in jsdom: a picked file decodes to the size set for its URL, or fails. */
function stubImages() {
  let n = 0;
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:test/${++n}`);
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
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
    revoke,
    next(width: number, height: number) {
      sizes.set(`blob:test/${n + 1}`, [width, height]);
    },
  };
}
const settle = () =>
  act(async () => {
    for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
  });
async function choose(f: File) {
  const input = q('input[type="file"]') as HTMLInputElement;
  Object.defineProperty(input, "files", { configurable: true, value: [f] });
  await act(async () => {
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await settle();
}

async function mount(path = "/dpi-checker") {
  window.history.replaceState(null, "", path);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<DpiChecker />));
}
afterEach(async () => {
  if (!root) return;
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  await act(async () => setUnit("in"));
});

describe("the widget in the server HTML", () => {
  const server = new DOMParser().parseFromString(renderToStaticMarkup(<DpiChecker />), "text/html");
  const s = (sel: string) => server.querySelector(sel);

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on the sample with its summary and table", () => {
    expect(s("section")?.getAttribute("aria-label")).toBe("DPI checker");
    expect(s(".mk-drop-title")?.textContent).toBe("Drop an image here");
    expect(textOf(s(".ph-choose"))).toBe("Choose a photo");
    expect(s(".mk-drop-sub")?.textContent).toBe("JPEG or PNG. Your file stays on your device.");
    expect(s(".ph-priv")?.textContent).toBe("JPEG or PNG. Your file stays on your device.");
    const input = s('input[type="file"]');
    expect([input?.hasAttribute("hidden"), input?.getAttribute("accept")]).toEqual([
      true,
      "image/*",
    ]);
    expect(s(".q2-thumb img")?.getAttribute("src")).toBe("/photo-print-sizes/sample.svg");
    expect(s(".q2-thumb img")?.getAttribute("alt")).toBe("");
    expect(s(".q2-file .mk-art-t")?.textContent).toBe("Sample photo");
    expect(s(".q2-file .mk-art-s")?.textContent).toBe("4032 × 3024 px, the size of a phone photo");
    expect(s(".q2-file .mk-art-s .q2-dk")?.textContent).toBe(", the size of a phone photo");
    expect(s(".q2-stored")).toBeNull();
    expect(server.body.textContent).not.toContain("Use the sample again");
    expect([...server.querySelectorAll("h3")].map((h) => h.textContent)).toEqual([
      "No file? Type the pixel size",
      "Check a print size",
    ]);
    const labels = [...server.querySelectorAll("label")].map((l) => l.textContent);
    expect(labels).toEqual(["Width", "Height", "Print width", "Print height"]);
    const holders = [...server.querySelectorAll("input.mc-input")].map((i) =>
      i.getAttribute("placeholder"),
    );
    expect(holders).toEqual(["4032", "3024", "10", "11"]);

    const sum = s(".q2-sum");
    expect(sum?.getAttribute("aria-live")).toBe("polite");
    expect(textOf(s(".q2-sum-k"))).toBe("Largest print sizes for this photo");
    expect([...server.querySelectorAll(".q2-card")].map((c) => textOf(c))).toEqual([
      "Sharp up close Up to A4 344 DPI",
      "Sharp from a few feet away Up to 18x24 168 DPI",
    ]);
    expect(textOf(s(".q2-whole"))).toBe(
      "Uncropped, the whole photo is 13.44 × 10.08 in at 300 DPI and 26.88 × 20.16 in at 150 DPI.",
    );
    expect(textOf(s(".q2-whole"), "cm")).toBe(
      "Uncropped, the whole photo is 34.14 × 25.6 cm at 300 DPI and 68.28 × 51.21 cm at 150 DPI.",
    );

    expect(s(".fs-table-title")?.textContent).toBe(
      "DPI calculator: this image at every print size",
    );
    expect(s(".fs-table-meta")?.textContent).toBe("Prints turned landscape, like the photo");
    const heads = [...server.querySelectorAll("thead th")];
    expect(heads.map((h) => textOf(h, "in", "dk"))).toEqual([
      "Size",
      "Print size",
      "DPI",
      "Print quality",
      "Needs at 300 DPI",
    ]);
    expect([textOf(heads[0], "in", "ph"), textOf(heads[3], "in", "ph")]).toEqual([
      "Size, px at 300 DPI",
      "DPI, quality",
    ]);
    expect([...server.querySelectorAll(".ph-grp")].map((g) => g.textContent)).toEqual([
      "Photo prints",
      "Large prints and posters",
      "Square prints",
      "A sizes",
    ]);
    expect(server.querySelectorAll(".q2-nm")).toHaveLength(18);
    expect([...server.querySelectorAll(".q2-tag")].map((t) => t.textContent)).toEqual([
      "Largest from a few feet away",
      "Largest sharp up close",
    ]);
    expect(textOf(s(".q2-own-res"))).toBe("Type a print size, like 10 × 11, to see its DPI.");
  });
});

describe("picking images", () => {
  let img: ReturnType<typeof stubImages>;
  beforeEach(async () => {
    img = stubImages();
    await mount();
  });

  /**
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-jpeg-that-says-72-dpi}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-second-image-is-picked}
   */
  it("shows a JPEG's stored 72 DPI, then a second image's 300", async () => {
    img.next(4032, 3024);
    await choose(file(jfif(72), "IMG_2041.jpg", "image/jpeg"));
    expect(status()).toBe("Your photo is in. Every size shows its DPI.");
    expect([fileTitle(), fileSub()]).toEqual(["Your image · IMG_2041.jpg", "4032 × 3024 px"]);
    expect(stored()).toBe(
      "The file says 72 DPI. That number does not change the print; the pixels do.",
    );
    expect(summary()).toBe("Largest print sizes for this image");
    expect(cells(rowOf("8x10"))[2]).toBe("378");
    expect(button("Use the sample again")).toBeDefined();

    await type("Print width", "10");
    await type("Print height", "11");
    img.next(6000, 4000);
    await choose(file(jfif(300), "DSC_0815.jpg", "image/jpeg"));
    expect(status()).toBe("New photo. Every size shows its new DPI.");
    expect(stored()).toBe(
      "The file says 300 DPI. That number does not change the print; the pixels do.",
    );
    expect(cards()).toEqual([
      "Sharp up close Up to 12x18 333 DPI",
      "Sharp from a few feet away Up to 24x36 166 DPI",
    ]);
    expect(readout()).toContain("Your 10 × 11 in print");
  });

  /**
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-png-that-stores-no-dpi}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-an-upright-image}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-file-that-stores-two-densities}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-format-the-reader-does-not-read}
   */
  it("says a PNG stores no DPI, reads two densities, and skips a WebP", async () => {
    img.next(1170, 2532);
    await choose(file(pngBare, "Screenshot.png", "image/png"));
    expect(stored()).toBe(
      "The file stores no DPI. That changes nothing: the pixels set the print.",
    );
    expect(cards()).toEqual([
      "Sharp up close Up to Wallet 468 DPI",
      "Sharp from a few feet away Up to 5x7 234 DPI",
    ]);
    expect(q(".fs-table-meta")?.textContent).toBe("Prints upright, like the image");
    expect(cells(rowOf("8x10"))[4]).toBe("2400 × 3000");

    img.next(4032, 3024);
    await choose(file(exif(300, 150), "two.jpg", "image/jpeg"));
    expect(stored()).toBe(
      "The file says 300 × 150 DPI. That number does not change the print; the pixels do.",
    );

    img.next(4032, 3024);
    await choose(file(webp, "photo.webp", "image/webp"));
    expect(fileTitle()).toBe("Your image · photo.webp");
    expect(stored()).toBeNull();
    expect(qa(".q2-nm")).toHaveLength(18);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-header-longer-than-the-part-read} */
  it("holds no stored line when a PNG's profile outruns the part read", async () => {
    // A 300,000-byte iCCP chunk, then pHYs at 11,811 pixels per metre (300 DPI).
    const iccp = [0, 0x04, 0x93, 0xe0, 0x69, 0x43, 0x43, 0x50, ...Array<number>(300_004).fill(0)];
    const phys = [0, 0, 0, 9, 0x70, 0x48, 0x59, 0x73, 0, 0, 0x2e, 0x23, 0, 0, 0x2e, 0x23, 1];
    const long = new Uint8Array([...pngBare.slice(0, 8), ...iccp, ...phys, 0, 0, 0, 0]);
    img.next(4032, 3024);
    await choose(file(long, "profile.png", "image/png"));
    expect(fileTitle()).toBe("Your image · profile.png");
    expect(qa(".q2-nm")).toHaveLength(18);
    expect(stored()).toBeNull();
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-newer-pick-wins-over-a-read-still-running} */
  it("drops a header read that finishes after a newer pick", async () => {
    let release: (b: ArrayBuffer) => void = () => {};
    const slow = file(jfif(72), "big.jpg", "image/jpeg");
    slow.slice = () =>
      ({ arrayBuffer: () => new Promise<ArrayBuffer>((r) => (release = r)) }) as unknown as Blob;
    img.next(5000, 5000);
    await choose(slow);
    img.next(6000, 4000);
    await choose(file(jfif(300), "DSC_0815.jpg", "image/jpeg"));
    await act(async () => release(jfif(72).buffer));
    await settle();
    expect(fileTitle()).toBe("Your image · DSC_0815.jpg");
    expect(fileSub()).toBe("6000 × 4000 px");
    expect(stored()).toBe(
      "The file says 300 DPI. That number does not change the print; the pixels do.",
    );
    expect(img.revoke).toHaveBeenCalledWith("blob:test/1");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-reading-a-large-file} */
  it("disables the button while a file is read", async () => {
    Object.defineProperty(HTMLImageElement.prototype, "decode", {
      configurable: true,
      value: () => new Promise(() => {}),
    });
    const big = file(jfif(72), "big.jpg", "image/jpeg");
    Object.defineProperty(big, "size", { value: 24_000_000 });
    await choose(big);
    expect(status()).toBe("Opening your photo… (24 MB)");
    expect((q(".ph-choose") as HTMLButtonElement).disabled).toBe(true);
    expect(fileTitle()).toBe("Sample photo");
  });

  /**
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-file-that-is-not-an-image}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-file-the-browser-cannot-open}
   */
  it("keeps the last image for a PDF and an undecodable file", async () => {
    img.next(6000, 4000);
    await choose(file(jfif(72), "a.jpg", "image/jpeg"));
    await choose(new File(["%PDF"], "doc.pdf", { type: "application/pdf" }));
    expect(status()).toBe(
      "This file is not an image. Choose a JPEG or a PNG. The last image stays.",
    );
    expect(fileSub()).toBe("6000 × 4000 px");
    await choose(file(jfif(72), "IMG.heic", "image/heic"));
    expect(status()).toBe(
      "Your browser cannot open this file. Try a JPEG or a PNG. The last image stays.",
    );
    expect(fileSub()).toBe("6000 × 4000 px");
    expect(qa(".q2-nm")).toHaveLength(18);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-back-to-the-sample} */
  it("brings the sample back and keeps a typed print size", async () => {
    img.next(6000, 4000);
    await choose(file(jfif(72), "a.jpg", "image/jpeg"));
    await type("Print width", "10");
    await type("Print height", "11");
    await click(button("Use the sample again"));
    expect(status()).toBe("The sample photo is back.");
    expect(fileTitle()).toBe("Sample photo");
    expect(readout()).toContain("302 DPI");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-picked-image-replaces-typed-pixels} */
  it("a pick empties typed pixels and drops px= from the address", async () => {
    await type("Width", "1200");
    await type("Height", "1800");
    expect(window.location.search).toBe("?px=1200x1800");
    img.next(4032, 3024);
    await choose(file(jfif(72), "a.jpg", "image/jpeg"));
    expect([byLabel("Width")?.value, byLabel("Height")?.value]).toEqual(["", ""]);
    expect(fileTitle()).toBe("Your image · a.jpg");
    expect(window.location.search).toBe("");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-newer-pick-wins-over-a-read-still-running} */
  it("typing pixels drops a pick still being decoded", async () => {
    let finish: () => void = () => {};
    Object.defineProperty(HTMLImageElement.prototype, "decode", {
      configurable: true,
      value(this: HTMLImageElement) {
        Object.defineProperty(this, "naturalWidth", { configurable: true, value: 4032 });
        Object.defineProperty(this, "naturalHeight", { configurable: true, value: 3024 });
        return new Promise<void>((r) => (finish = r));
      },
    });
    await type("Width", "1200");
    await type("Height", "1800");
    await choose(file(jfif(72), "big.jpg", "image/jpeg"));
    await type("Width", "1300");
    await act(async () => finish());
    await settle();
    expect([fileTitle(), fileSub()]).toEqual(["Typed size", "1300 × 1800 px"]);
    expect(window.location.search).toBe("?px=1300x1800");
    expect(img.revoke).toHaveBeenCalledWith("blob:test/1");
  });
});

describe("typed pixels", () => {
  beforeEach(async () => mount());

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-typing-1200--1800} */
  it("replaces the image and fills the other field", async () => {
    await type("Width", "5");
    expect([byLabel("Width")?.value, byLabel("Height")?.value]).toEqual(["5", "3024"]);
    await type("Width", "1200");
    await type("Height", "1800");
    expect(q(".q2-thumb.is-typed")?.textContent).toBe("px");
    expect([fileTitle(), fileSub()]).toEqual(["Typed size", "1200 × 1800 px"]);
    expect(summary()).toBe("Largest print sizes for this image");
    expect(cards()).toEqual([
      "Sharp up close Up to 4x6 300 DPI",
      "Sharp from a few feet away Up to 8x10 150 DPI",
    ]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-clearing-typed-pixels} */
  it("Clear brings the sample back", async () => {
    await type("Width", "1200");
    await type("Height", "1800");
    const clear = q(".q2-px .q2-clear");
    expect([textOf(clear, "in", "dk"), textOf(clear, "in", "ph")]).toEqual([
      "Clear",
      "Clear the pixel size",
    ]);
    await click(clear);
    expect([byLabel("Width")?.value, byLabel("Height")?.value]).toEqual(["", ""]);
    expect(fileTitle()).toBe("Sample photo");
    expect(window.location.search).toBe("");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-the-pixel-errors} */
  it("names each error and hides the sizes", async () => {
    await type("Height", "1080");
    const cases = [
      ["", "Enter the width in pixels."],
      ["0", "Enter a width of 1 px or more."],
      ["1200.5", "Pixels are whole numbers. Use 1200 or 1201."],
      ["abc", "Use a whole number of pixels, like 1920."],
    ];
    for (const [value, error] of cases) {
      await type("Width", value as string);
      expect(noteOf(byLabel("Width"))).toEqual(["true", error]);
      expect(fileSub()).toBe("Type a width and a height");
      expect(textOf(q(".q2-sum"))).toBe(
        "Largest print sizes The sizes show once the marked field is fixed.",
      );
      expect(q(".q2-tbl")).toBeNull();
      expect(q(".q2-own")).toBeNull();
    }
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-grouped-number} */
  it("reads 1,920 with a hint and keeps the text", async () => {
    await type("Width", "1,920");
    await type("Height", "1080");
    expect(byLabel("Width")?.value).toBe("1,920");
    expect(noteOf(byLabel("Width"))).toEqual([null, "Read as 1920 px."]);
    expect(fileSub()).toBe("1920 × 1080 px");
  });
});

describe("a typed print size", () => {
  beforeEach(async () => mount());

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-10--11-in-on-a-phone-photo} */
  it("gives 10 × 11 in its DPI and a Your size row", async () => {
    await type("Print width", "10");
    await type("Print height", "11");
    expect(readout()).toBe(
      "Your 10 × 11 in print 302 DPI Sharp up close Needs 3300 × 3000 px at 300 DPI Clear",
    );
    const first = qa(".q2-tbl tbody tr")[0];
    expect(cells(first)[0]).toBe("Your size 10 × 11 in");
    expect(cells(first)[2]).toBe("302");
    expect(qa(".q2-nm")).toHaveLength(19);
    expect(window.location.search).toBe("?print=10x11");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-typed-size-across-the-unit-switch} */
  it("follows the header's unit and keeps the exact value", async () => {
    await type("Print width", "10");
    await type("Print height", "11");
    await act(async () => setUnit("cm"));
    expect([byLabel("Print width")?.value, byLabel("Print height")?.value]).toEqual([
      "25.4",
      "27.94",
    ]);
    expect(q(".q2-own .mc-suf")?.textContent).toBe("cm");
    expect(readout("cm")).toContain("Your 25.4 × 27.94 cm print 302 DPI");
    expect(window.location.search).toBe("?print=25.4x27.94cm");
    await act(async () => setUnit("in"));
    expect([byLabel("Print width")?.value, byLabel("Print height")?.value]).toEqual(["10", "11"]);
    expect(readout()).toContain("302 DPI");
  });

  /**
   * {@link openspec/specs/dpi-checker/spec.md#scenario-the-same-in-cm}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-print-size-in-cm}
   */
  it("reads 25.4 × 27.94 typed in cm", async () => {
    await act(async () => setUnit("cm"));
    expect(byLabel("Print width")?.placeholder).toBe("25.4");
    await type("Print width", "25.4");
    await type("Print height", "27.94");
    expect(readout("cm")).toContain("Your 25.4 × 27.94 cm print 302 DPI");
    expect(window.location.search).toBe("?print=25.4x27.94cm");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-empty-half-typed-and-wrong} */
  it("names half typed and wrong sizes", async () => {
    await type("Print width", "10");
    expect(readout()).toBe("Type the other side too. Clear");
    await type("Print width", "ten");
    expect(readout()).toBe("The DPI shows once the marked field is fixed. Clear");
    expect(noteOf(byLabel("Print width"))).toEqual(["true", "Use a number, like 10 or 8 1/2."]);
    await type("Print width", "0");
    expect(noteOf(byLabel("Print width"))).toEqual(["true", "Enter a width above 0 in."]);
    expect(qa(".q2-nm")).toHaveLength(18);
    await type("Print width", "");
    expect(readout()).toBe("Type a print size, like 10 × 11, to see its DPI.");
    await act(async () => setUnit("cm"));
    await type("Print width", "ten");
    expect(noteOf(byLabel("Print width"))).toEqual(["true", "Use a number, like 25.4."]);
    await type("Print width", "0");
    expect(noteOf(byLabel("Print width"))).toEqual(["true", "Enter a width above 0 cm."]);
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-clearing-a-typed-size} */
  it("Clear empties both fields and the row", async () => {
    await type("Print width", "10");
    await type("Print height", "11");
    await click(q(".q2-own .q2-clear"));
    expect([byLabel("Print width")?.value, byLabel("Print height")?.value]).toEqual(["", ""]);
    expect(qa(".q2-nm")).toHaveLength(18);
    expect(window.location.search).toBe("");
  });
});

describe("the address", () => {
  /** {@link openspec/specs/dpi-checker/spec.md#scenario-writing-the-address} */
  it("writes without a history entry and keeps it on an error", async () => {
    await mount();
    const length = window.history.length;
    await type("Width", "1200");
    await type("Height", "1800");
    await type("Print width", "10");
    await type("Print height", "11");
    expect(window.location.search).toBe("?px=1200x1800&print=10x11");
    expect(window.history.length).toBe(length);
    await type("Width", "1200.5");
    expect(window.location.search).toBe("?px=1200x1800&print=10x11");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-opening-a-shared-link} */
  it("opens a shared link", async () => {
    await mount("/dpi-checker?px=1200x1800&print=10x11");
    expect([fileTitle(), fileSub()]).toEqual(["Typed size", "1200 × 1800 px"]);
    expect([byLabel("Print width")?.value, byLabel("Print height")?.value]).toEqual(["10", "11"]);
    expect(readout()).toBe(
      "Your 10 × 11 in print 120 DPI May look soft Needs 3000 × 3300 px at 300 DPI Clear",
    );
  });

  /** {@link openspec/specs/dpi-checker/spec.md#requirement-typed-values-live-in-the-address} */
  it("opens a cm print size", async () => {
    await mount("/dpi-checker?print=25.4x27.94cm");
    expect(byLabel("Print width")?.value).toBe("10");
    expect(readout()).toContain("302 DPI");
  });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-a-link-it-cannot-read} */
  it("opens the sample for a link it cannot read", async () => {
    await mount("/dpi-checker?px=abc&print=0x11");
    expect(fileTitle()).toBe("Sample photo");
    expect([byLabel("Print width")?.value, byLabel("Print height")?.value]).toEqual(["", ""]);
  });
});
