// @vitest-environment jsdom
import { crc32 } from "node:zlib";

import { storedDpi } from "@framesizes/sizes";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setUnit } from "@/lib/unit";

import { ChangeDpi } from "../change-dpi";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Unit = "in" | "cm";

/** Text with only one half of each `<U>`, and only one of each desktop and phone copy. */
const textOf = (el: Element | null | undefined, unit: Unit = "in", width: "dk" | "ph" = "dk") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  if (!copy) return "";
  copy.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  copy.querySelectorAll(width === "dk" ? ".q2-ph" : ".q2-dk").forEach((n) => n.remove());
  const walker = copy.ownerDocument.createTreeWalker(copy, 4);
  const parts: string[] = [];
  while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? "");
  return parts
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/ ([.,])/g, "$1")
    .trim();
};

// Whole files as bytes, so the engine can change them; the pixel size comes from the stubbed decode.
type Bytes = Uint8Array<ArrayBuffer>;
const u16 = (n: number) => [n >> 8, n & 255];
const u32 = (n: number) => [...u16(n >>> 16), ...u16(n & 0xffff)];
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
const segment = (marker: number, data: number[]) => [
  0xff,
  marker,
  ...u16(data.length + 2),
  ...data,
];
const SCAN = [0xff, 0xda, 0, 4, 1, 2, 0x55, 0xff, 0, 0xaa, 0xff, 0xd9];
const jpeg = (x: number, y = x): Bytes =>
  new Uint8Array([
    ...[0xff, 0xd8],
    ...segment(0xe0, [...ascii("JFIF\0"), 1, 1, 1, ...u16(x), ...u16(y), 0, 0]),
    ...SCAN,
  ]);
/** EXIF that stops inside its first directory. */
const cutExif: Bytes = new Uint8Array([
  ...[0xff, 0xd8],
  ...segment(0xe1, [...ascii("Exif\0\0MM"), 0, 42, ...u32(8), 0, 3, 1, 0x1a]),
  ...SCAN,
]);
const chunk = (name: string, data: number[]) => {
  const body = [...ascii(name), ...data];
  return [...u32(data.length), ...body, ...u32(crc32(new Uint8Array(body)))];
};
const png = (perMetre?: number): Bytes =>
  new Uint8Array([
    ...[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    ...chunk("IHDR", [...u32(40), ...u32(30), 8, 2, 0, 0, 0]),
    ...(perMetre ? chunk("pHYs", [...u32(perMetre), ...u32(perMetre), 1]) : []),
    ...chunk("IDAT", [1, 2, 3, 4, 5]),
    ...chunk("IEND", []),
  ]);
const webp: Bytes = new Uint8Array([...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBPVP8 ")]);
const file = (bytes: Bytes, name: string, type = "image/jpeg") => new File([bytes], name, { type });
/** A file whose whole read waits for `release`. */
function slowFile(bytes: Bytes, name: string) {
  const f = file(bytes, name);
  let release = () => {};
  const waits = new Promise<ArrayBuffer>((r) => (release = () => r(bytes.buffer)));
  f.arrayBuffer = () => waits;
  return {
    f,
    release: async () => {
      await act(async () => release());
      await settle();
    },
  };
}

let host: HTMLDivElement;
let root: Root | undefined;
const q = (sel: string) => host.querySelector(sel);
const qa = (sel: string) => [...host.querySelectorAll(sel)];
const click = (el: Element | null | undefined) =>
  act(async () => {
    (el as HTMLElement | null)?.click();
  });
const button = (name: string) =>
  qa("button").find((b) => b.textContent === name) as HTMLButtonElement | undefined;
const other = () => q('input[aria-label="Other DPI"]') as HTMLInputElement;
const typeDpi = (value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(other(), value);
    other().dispatchEvent(new Event("input", { bubbles: true }));
  });
const chip = (dpi: number) => click(button(String(dpi)));
const pressed = () => qa('.q1-chip[aria-pressed="true"]').map((b) => b.textContent);
const title = () => q(".q2-file .mk-art-t")?.textContent;
const pixels = () => q(".q2-file .mk-art-s")?.textContent;
const stored = (unit: Unit = "in") => textOf(q(".q2-stored"), unit);
const status = () => textOf(q(".q2-status"));
const ends = (unit: Unit = "in") => qa(".q3-end").map((e) => textOf(e, unit));
const line = () => textOf(q(".q3-line"));
const download = () => q(".q3-dl button") as HTMLButtonElement | null;
const under = () => textOf(q(".q3-dl [aria-live]"));
const describedBy = () =>
  textOf(host.querySelector(`[id="${other().getAttribute("aria-describedby") ?? ""}"]`));

/** Image decoding in jsdom: a picked file decodes to the size set for its URL, or fails. */
function stubImages() {
  let n = 0;
  const blobs: Blob[] = [];
  vi.spyOn(URL, "createObjectURL").mockImplementation((b) => {
    blobs.push(b as Blob);
    return `blob:test/${++n}`;
  });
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
  /** What a click on a temporary link saves. */
  const saved: { name: string; blob: Blob }[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    saved.push({
      name: this.download,
      blob: blobs[Number(this.href.split("/").pop()) - 1] as Blob,
    });
  });
  return {
    revoke,
    saved,
    /** The size the next object URL decodes to. */
    next: (width: number, height: number) => sizes.set(`blob:test/${n + 1}`, [width, height]),
    /** The URL made last. */
    last: () => `blob:test/${n}`,
  };
}
const settle = () =>
  act(async () => {
    for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0));
  });
async function choose(f: File) {
  const input = q('input[type="file"]') as HTMLInputElement;
  Object.defineProperty(input, "files", { configurable: true, value: [f] });
  await act(async () => {
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await settle();
}
const savedDpi = async (blob: Blob | undefined) =>
  storedDpi(new Uint8Array(await (blob as Blob).arrayBuffer()));

let img: ReturnType<typeof stubImages>;
async function mount(path = "/change-dpi") {
  window.history.replaceState(null, "", path);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root?.render(<ChangeDpi />));
}
const address = () => window.location.pathname + window.location.search;
/** A soft navigation to another address of the page. */
const go = (path: string) =>
  act(async () => {
    window.history.pushState(null, "", path);
    await Promise.resolve();
  });

beforeEach(() => {
  img = stubImages();
});
afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host?.remove();
  vi.restoreAllMocks();
  await act(async () => setUnit("in"));
});

describe("the widget in the server HTML", () => {
  const server = new DOMParser().parseFromString(renderToStaticMarkup(<ChangeDpi />), "text/html");
  const s = (sel: string) => server.querySelector(sel);
  const all = (sel: string) => [...server.querySelectorAll(sel)];

  /** {@link openspec/specs/change-dpi/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on the sample at 72 DPI with 300 picked", () => {
    expect(s("section")?.getAttribute("aria-label")).toBe("Change the DPI of an image");
    expect(textOf(s(".ph-choose"))).toBe("Choose a photo");
    expect(s(".ph-choose")?.classList.contains("fs-btn-primary")).toBe(true);
    expect(all(".mk-drop-sub, .ph-priv").map((p) => p.textContent)).toEqual([
      "JPEG or PNG. Your file stays on your device.",
      "JPEG or PNG. Your file stays on your device.",
    ]);
    expect(s(".q2-thumb img")?.getAttribute("src")).toBe("/photo-print-sizes/sample.svg");
    expect(s(".mk-art-t")?.textContent).toBe("Sample photo");
    expect(s(".mk-art-s")?.textContent).toBe("4032 × 3024 px");
    const row = (unit: Unit) => textOf(s(".q2-stored"), unit);
    expect(row("in")).toBe("The file says 72 DPI. That prints at 56 × 42 in.");
    expect(row("cm")).toBe("The file says 72 DPI. That prints at 142.24 × 106.68 cm.");
    expect(server.body.textContent).not.toContain("Use the sample again");

    const group = s('[role="group"]');
    const label = group?.getAttribute("aria-labelledby") ?? "";
    expect(server.getElementById(label)?.textContent).toBe("New DPI");
    expect(all(".q1-chip").map((b) => [b.textContent, b.getAttribute("aria-pressed")])).toEqual([
      ["72", "false"],
      ["96", "false"],
      ["150", "false"],
      ["300", "true"],
    ]);
    const field = s("input.mc-input");
    expect([field?.getAttribute("aria-label"), field?.getAttribute("value")]).toEqual([
      "Other DPI",
      "",
    ]);
    const use = server.getElementById(field?.getAttribute("aria-describedby") ?? "");
    expect(textOf(use)).toBe("300 DPI: What photo labs ask for.");

    expect(textOf(s(".q3-cmp-h"))).toBe("Print size in the file Drawn at one scale");
    expect(textOf(s(".q3-cmp-h"), "in", "ph")).toBe("Print size in the file To one scale");
    const both = (unit: Unit) => all(".q3-end").map((e) => textOf(e, unit));
    expect(both("in")).toEqual(["Before 72 DPI 56 × 42 in", "After 300 DPI 13.44 × 10.08 in"]);
    expect(both("cm")).toEqual([
      "Before 72 DPI 142.24 × 106.68 cm",
      "After 300 DPI 34.14 × 25.6 cm",
    ]);
    expect(textOf(s(".q3-px"))).toBe("4032 × 3024 px before and after");
  });

  /** {@link openspec/specs/change-dpi/spec.md#requirement-the-widget-is-accessible} */
  it("announces the notes and the comparison, and hides the drawings", () => {
    expect(s(".q2-status")?.getAttribute("aria-live")).toBe("polite");
    expect(s(".q3-cmp")?.getAttribute("aria-live")).toBe("polite");
    expect(all(".q3-draw").map((d) => d.getAttribute("aria-hidden"))).toEqual(["true", "true"]);
    expect(all("img").map((i) => i.getAttribute("alt"))).toEqual(["", "", ""]);
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-samples-line}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-higher-dpi}
   */
  it("offers the sample no download", () => {
    expect(s(".q3-dl button")).toBeNull();
    expect(textOf(s(".q3-pick"))).toBe(
      "This is the sample. Choose a photo to download it at 300 DPI.",
    );
    expect(textOf(s(".q3-line"))).toBe(
      "Same pixels, so the photo is no sharper. It only prints smaller at this DPI. The DPI checker shows what the pixels are enough for.",
    );
    expect(s(".q3-line a")?.getAttribute("href")).toBe("/dpi-checker");
  });
});

describe("picking images", () => {
  beforeEach(() => mount());

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-phone-photo-is-picked}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-second-image-is-picked}
   * {@link openspec/specs/change-dpi/spec.md#scenario-back-to-the-sample}
   */
  it("shows a pick, a second one, then the sample again", async () => {
    img.next(4032, 3024);
    await choose(file(jpeg(72), "IMG_2041.jpg"));
    expect(status()).toBe("Your image is in. Set a DPI, then download.");
    expect([title(), pixels()]).toEqual(["IMG_2041.jpg", "4032 × 3024 px"]);
    expect(stored()).toBe("The file says 72 DPI. That prints at 56 × 42 in.");
    expect(qa("img").map((i) => i.getAttribute("src"))).toEqual(Array(3).fill("blob:test/1"));
    expect(button("Choose another photo")?.classList.contains("fs-btn-secondary")).toBe(true);
    expect(line()).toContain("Same pixels, so the image is no sharper.");

    await typeDpi("240");
    img.next(6000, 4000);
    await choose(file(jpeg(300), "DSC_0815.jpg"));
    expect(status()).toBe("New image. Your DPI stays at 240.");
    expect(ends()).toEqual(["Before 300 DPI 20 × 13.33 in", "After 240 DPI 25 × 16.67 in"]);
    expect(line()).toContain(
      "Same pixels, so the image loses nothing. It only prints bigger at this DPI.",
    );
    await typeDpi("0");
    img.next(4032, 3024);
    await choose(file(jpeg(72), "c.jpg"));
    expect(status()).toBe("New image.");

    await chip(150);
    await click(button("Use the sample again"));
    expect(status()).toBe("The sample photo is back. Your DPI stays at 150.");
    expect([title(), pressed()]).toEqual(["Sample photo", ["150"]]);
    expect(button("Use the sample again")).toBeUndefined();
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-newer-pick-wins-over-a-read-still-running} */
  it("drops a read that finishes after a newer pick, or after the sample's return", async () => {
    const slow = slowFile(jpeg(72), "big.jpg");
    img.next(5000, 5000);
    await choose(slow.f);
    img.next(6000, 4000);
    await choose(file(jpeg(300), "DSC_0815.jpg"));
    await slow.release();
    expect([title(), pixels()]).toEqual(["DSC_0815.jpg", "6000 × 4000 px"]);
    expect(stored()).toContain("300 DPI");
    expect(img.revoke).toHaveBeenCalledWith("blob:test/1");

    const late = slowFile(jpeg(72), "late.jpg");
    img.next(5000, 5000);
    await choose(late.f);
    await click(button("Use the sample again"));
    await late.release();
    expect(title()).toBe("Sample photo");
    expect(img.revoke).toHaveBeenCalledWith("blob:test/3");
  });

  /** {@link openspec/specs/change-dpi/spec.md#requirement-the-visitors-image-stays-on-the-device} */
  it("lets go of an image still being opened when the visitor leaves", async () => {
    let decoded = () => {};
    const decode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode")
      ?.value as () => Promise<void>;
    Object.defineProperty(HTMLImageElement.prototype, "decode", {
      configurable: true,
      value(this: HTMLImageElement) {
        return new Promise<void>((r) => (decoded = r)).then(() => decode.call(this));
      },
    });
    img.next(5000, 5000);
    await choose(file(jpeg(72), "big.jpg"));
    await act(async () => root?.unmount());
    root = undefined;
    decoded();
    await settle();
    expect(img.revoke).toHaveBeenCalledWith("blob:test/1");
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-newer-pick-wins-over-a-read-still-running} */
  it("takes a drop while another file is being read", async () => {
    const slow = slowFile(jpeg(72), "big.jpg");
    img.next(5000, 5000);
    await choose(slow.f);
    expect(button("Choose another photo") ?? button("Choose a photo")).toHaveProperty(
      "disabled",
      true,
    );
    img.next(6000, 4000);
    const drop = Object.assign(new Event("drop", { bubbles: true, cancelable: true }), {
      dataTransfer: { files: [file(jpeg(300), "DSC_0815.jpg")] },
    });
    await act(async () => void q(".q2-drop")?.dispatchEvent(drop));
    await settle();
    await slow.release();
    expect(drop.defaultPrevented).toBe(true);
    expect([title(), pixels()]).toEqual(["DSC_0815.jpg", "6000 × 4000 px"]);
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-newer-pick-wins-over-a-read-still-running}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-with-no-extension}
   */
  it("never pairs an older image with a newer file that has no type", async () => {
    let decoded = () => {};
    const decode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode")
      ?.value as () => Promise<void>;
    Object.defineProperty(HTMLImageElement.prototype, "decode", {
      configurable: true,
      value(this: HTMLImageElement) {
        if (this.src !== "blob:test/1") return decode.call(this);
        return new Promise<void>((r) => (decoded = r)).then(() => decode.call(this));
      },
    });
    img.next(5000, 5000);
    await choose(file(jpeg(72), "big.jpg"));
    // The older decode ends while the newer file's first bytes are still being read.
    let head = () => {};
    const bare = file(jpeg(300), "scan", "");
    const slice = bare.slice.bind(bare);
    bare.slice = (...args) => {
      const part = slice(...args);
      const read = part.arrayBuffer.bind(part);
      part.arrayBuffer = () => new Promise<void>((r) => (head = r)).then(read);
      return part;
    };
    await choose(bare);
    await act(async () => decoded());
    await settle();
    expect(title()).toBe("Sample photo");
    img.next(6000, 4000);
    await act(async () => head());
    await settle();
    expect([title(), pixels()]).toEqual(["scan", "6000 × 4000 px"]);
    expect(stored()).toContain("300 DPI");
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-reading-a-large-file} */
  it("holds both buttons while a file is read", async () => {
    img.next(4032, 3024);
    await choose(file(jpeg(72), "a.jpg"));
    const slow = slowFile(jpeg(72), "big.jpg");
    Object.defineProperty(slow.f, "size", { value: 24_000_000 });
    img.next(4032, 3024);
    await choose(slow.f);
    expect(status()).toBe("Opening your photo… (24 MB)");
    expect([button("Choose another photo")?.disabled, download()?.disabled]).toEqual([true, true]);
    await slow.release();
    expect([title(), download()?.disabled]).toEqual(["big.jpg", false]);
    const small = slowFile(jpeg(72), "small.jpg");
    img.next(4032, 3024);
    await choose(small.f);
    expect(status()).toBe("Opening your photo…");
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-file-with-no-extension} */
  it("takes a JPEG and a PNG the browser names no type for", async () => {
    img.next(4032, 3024);
    await choose(file(jpeg(72), "scan", ""));
    expect([title(), under()]).toEqual([
      "scan",
      "Saves as scan-300dpi.jpg. Your original stays as it is.",
    ]);
    await click(download());
    await settle();
    expect(img.saved[0]?.blob.type).toBe("image/jpeg");
    img.next(4032, 3024);
    await choose(file(png(2835), "shot", ""));
    expect(under()).toBe("Saves as shot-300dpi.png. Your original stays as it is.");
    await choose(new File(["%PDF"], "doc"));
    expect(status()).toContain("This file is not an image.");
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-is-not-an-image}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-the-browser-cannot-open}
   * {@link openspec/specs/change-dpi/spec.md#scenario-another-image-format}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-jpeg-that-cannot-be-changed}
   */
  it("refuses four kinds of file and keeps the last image and its download", async () => {
    img.next(6000, 4000);
    await choose(file(jpeg(72), "a.jpg"));
    await chip(150);
    const kept = async (text: string) => {
      expect(status()).toBe(`${text} The last image stays.`);
      expect([title(), pixels(), pressed()]).toEqual(["a.jpg", "6000 × 4000 px", ["150"]]);
      expect([download()?.textContent, download()?.disabled]).toEqual([
        "Download at 150 DPI",
        false,
      ]);
    };
    await choose(new File(["%PDF"], "doc.pdf", { type: "application/pdf" }));
    await kept("This file is not an image. Choose a JPEG or a PNG.");

    await choose(file(jpeg(72), "broken.jpg"));
    await kept("Your browser cannot open this file. Try a JPEG or a PNG.");
    expect(img.revoke).toHaveBeenCalledWith(img.last());

    img.next(4032, 3024);
    await choose(file(webp, "photo.webp", "image/webp"));
    await kept("This page changes JPEG and PNG files. Save the image as a JPEG or PNG first.");
    expect(img.revoke).toHaveBeenCalledWith(img.last());

    img.next(4032, 3024);
    await choose(file(cutExif, "cut.jpg"));
    await kept(
      "The DPI in this file cannot be changed. Save a new copy from a photo app, then choose that.",
    );
    expect(img.revoke).toHaveBeenCalledWith(img.last());
    expect(img.revoke).not.toHaveBeenCalledWith("blob:test/1");

    img.next(4032, 3024);
    const gone = file(jpeg(72), "gone.jpg");
    gone.arrayBuffer = () => Promise.reject(new Error("gone"));
    await choose(gone);
    await kept("Your browser cannot open this file. Try a JPEG or a PNG.");
    expect(img.revoke).toHaveBeenCalledWith(img.last());
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-stores-no-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-with-no-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-first-dpi}
   */
  it("shows a file with no DPI as having no print size", async () => {
    img.next(1170, 2532);
    await choose(file(png(), "Screenshot 2026-12-29.png", "image/png"));
    expect(stored()).toBe("The file stores no DPI, so it has no print size yet.");
    expect(ends()).toEqual(["Before None stored No print size", "After 300 DPI 3.9 × 8.44 in"]);
    expect(textOf(q(".q3-draw"))).toBe("No size to draw");
    expect(textOf(q(".q3-cmp-h"))).toBe("Print size in the file");
    expect(line()).toContain("The file only gains a print size.");
    expect(under()).toBe(
      "Saves as Screenshot 2026-12-29-300dpi.png. Your original stays as it is.",
    );
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-stores-two-numbers}
   * {@link openspec/specs/change-dpi/spec.md#scenario-two-numbers-become-one}
   */
  it("notes the new shape of a file with two numbers", async () => {
    img.next(1728, 1100);
    await choose(file(jpeg(200, 100), "fax.jpg"));
    expect(stored()).toBe("The file says 200 × 100 DPI. That prints at 8.64 × 11 in.");
    expect(stored("cm")).toBe("The file says 200 × 100 DPI. That prints at 21.95 × 27.94 cm.");
    expect(ends()[0]).toBe("Before 200 × 100 DPI 8.64 × 11 in");
    expect(textOf(q(".q3-out .mk-note"))).toBe(
      "One DPI for both sides changes this print’s shape: next to before, it prints squashed.",
    );
    expect(line()).toBe(
      "Same pixels, so the image is no sharper. The DPI checker shows what the pixels are enough for.",
    );
  });
});

describe("the new DPI", () => {
  beforeEach(() => mount());

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-chips-lines}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-dpi-of-ones-own}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-grouped-number}
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-ends-of-the-range}
   * {@link openspec/specs/change-dpi/spec.md#scenario-from-72-to-150-dpi}
   */
  it("comes from a chip or the field", async () => {
    await chip(150);
    expect(pressed()).toEqual(["150"]);
    expect(describedBy()).toBe("150 DPI: Large prints seen from a few feet away.");
    expect(ends()[1]).toBe("After 150 DPI 26.88 × 20.16 in");
    const drawn = qa(".q3-print").map((p) => p.getAttribute("style"));
    expect(drawn[0]).toContain("221px");
    expect(drawn[1]).toContain("106px");

    await typeDpi("240");
    expect(pressed()).toEqual([]);
    expect(describedBy()).toBe("240 DPI: your own DPI. Any whole number from 1 to 9999 works.");
    expect(ends()[1]).toBe("After 240 DPI 16.8 × 12.6 in");
    await typeDpi("1,200");
    expect(other().value).toBe("1,200");
    expect(describedBy()).toBe("1200 DPI: read from “1,200”.");
    for (const end of ["1", "9999"]) {
      await typeDpi(end);
      expect(other().hasAttribute("aria-invalid")).toBe(false);
    }
    await typeDpi("300");
    expect(pressed()).toEqual(["300"]);
    await chip(72);
    expect(other().value).toBe("");
    expect(line()).toBe(
      "This file already says 72 DPI. The DPI checker shows what the pixels are enough for.",
    );
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-dpi-errors}
   * {@link openspec/specs/change-dpi/spec.md#scenario-what-waits-for-a-valid-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-samples-line}
   */
  it("names an error at the field, and the rest waits", async () => {
    await typeDpi("72.5");
    expect([other().value, other().getAttribute("aria-invalid")]).toEqual(["72.5", "true"]);
    expect(describedBy()).toBe("DPI is a whole number here. Use 72 or 73.");
    expect(textOf(q(".q3-pick"))).toBe("This is the sample. Fix the DPI, then choose a photo.");

    img.next(4032, 3024);
    await choose(file(jpeg(72), "a.jpg"));
    await typeDpi("0");
    expect(describedBy()).toBe("Enter a DPI above 0.");
    expect(ends()).toEqual(["Before 72 DPI 56 × 42 in", "After – DPI Fix the DPI first"]);
    expect(textOf(qa(".q3-draw")[1])).toBe("Waiting for a DPI");
    expect(q(".q3-line")).toBeNull();
    expect([download()?.textContent, download()?.disabled]).toEqual(["Download", true]);
    expect(under()).toBe("The download is ready once the DPI is fixed.");
  });
});

describe("the download", () => {
  beforeEach(() => mount());
  const press = async () => {
    await click(download());
    await settle();
  };

  /**
   * {@link openspec/specs/change-dpi/spec.md#requirement-the-download-is-the-same-image-with-the-new-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-names}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-change-after-a-download}
   * {@link openspec/specs/change-dpi/spec.md#scenario-the-same-dpi}
   */
  it("saves a JPEG and a PNG with the new DPI", async () => {
    img.next(4032, 3024);
    await choose(file(jpeg(72), "my.photo.JPG"));
    await typeDpi("240");
    await press();
    expect(img.saved[0]?.name).toBe("my.photo-240dpi.JPG");
    expect(img.saved[0]?.blob.type).toBe("image/jpeg");
    expect(await savedDpi(img.saved[0]?.blob)).toEqual({ x: 240, y: 240 });
    expect(under()).toBe("Saved my.photo-240dpi.JPG");
    await chip(300);
    expect(under()).toBe("Saves as my.photo-300dpi.JPG. Your original stays as it is.");

    await press();
    img.next(1170, 2532);
    await choose(file(png(11811), "shot.png", "image/png"));
    expect(under()).toBe("Saves as shot-300dpi.png. Your original stays as it is.");
    expect(line()).toContain(
      "This file already says 300 DPI. The download is the same image at the same print size.",
    );
    await press();
    expect(img.saved[2]?.name).toBe("shot-300dpi.png");
    expect(img.saved[2]?.blob.type).toBe("image/png");
    expect(await savedDpi(img.saved[2]?.blob)).toEqual({ x: 300, y: 300 });
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-making-and-saved}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-change-while-the-file-is-made}
   */
  it("says it is making the file, and a change meanwhile leaves the clicked DPI", async () => {
    const f = file(jpeg(72), "IMG_2041.jpg");
    img.next(4032, 3024);
    await choose(f);
    const release: (() => void)[] = [];
    f.arrayBuffer = () => new Promise<ArrayBuffer>((r) => release.push(() => r(jpeg(72).buffer)));
    const finish = async (i: number) => {
      await act(async () => release[i]?.());
      await settle();
    };
    await press();
    expect([download()?.textContent, download()?.disabled]).toEqual(["Making your file…", true]);
    expect(under()).toBe("Writing the new DPI. Every pixel stays.");
    await finish(0);
    expect(under()).toBe("Saved IMG_2041-300dpi.jpg");

    await press();
    await chip(150);
    expect([download()?.textContent, download()?.disabled]).toEqual(["Download at 150 DPI", false]);
    // A second download starts before the first ends: the first one's end says nothing.
    await press();
    await finish(1);
    expect(img.saved[1]?.name).toBe("IMG_2041-300dpi.jpg");
    expect(await savedDpi(img.saved[1]?.blob)).toEqual({ x: 300, y: 300 });
    expect(under()).toBe("Writing the new DPI. Every pixel stays.");
    await finish(2);
    expect(under()).toBe("Saved IMG_2041-150dpi.jpg");

    await press();
    await chip(72);
    await finish(3);
    expect(under()).toBe("Saves as IMG_2041-72dpi.jpg. Your original stays as it is.");
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-file-that-cannot-be-saved} */
  it("says when the file can no longer be read", async () => {
    const f = file(jpeg(72), "a.jpg");
    img.next(4032, 3024);
    await choose(f);
    f.arrayBuffer = () => Promise.reject(new Error("gone"));
    await press();
    expect(under()).toBe(
      "Your browser could not save the file. Try again. Your image and DPI stay.",
    );
    expect(download()?.disabled).toBe(false);
    expect(img.saved).toEqual([]);
  });
});

describe("the address", () => {
  /** {@link openspec/specs/change-dpi/spec.md#scenario-writing-the-address} */
  it("follows the DPI with no history entry, and an error keeps it", async () => {
    await mount("/change-dpi?utm=a");
    const before = window.history.length;
    await chip(150);
    expect(address()).toBe("/change-dpi?utm=a&dpi=150");
    await typeDpi("240");
    expect(address()).toBe("/change-dpi?utm=a&dpi=240");
    await typeDpi("0");
    expect([address(), other().value]).toEqual(["/change-dpi?utm=a&dpi=240", "0"]);
    await chip(300);
    expect(address()).toBe("/change-dpi?utm=a");
    expect(window.history.length).toBe(before);
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-opening-a-shared-link} */
  it("opens a shared DPI", async () => {
    await mount("/change-dpi?dpi=150");
    expect([title(), pressed(), other().value]).toEqual(["Sample photo", ["150"], ""]);
    await go("/change-dpi?dpi=240");
    expect([pressed(), other().value]).toEqual([[], "240"]);
    await go("/change-dpi?dpi=96");
    expect([pressed(), other().value]).toEqual([["96"], "96"]);
    expect(address()).toBe("/change-dpi?dpi=96");
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-a-link-it-cannot-read} */
  it.each(["0", "72.5", "10000", "abc", "300", "150&dpi=240", ""])(
    "cleans ?dpi=%s",
    async (dpi) => {
      await mount(`/change-dpi?dpi=${dpi}`);
      const first = dpi.startsWith("150") ? "?dpi=150" : "";
      expect(address()).toBe(`/change-dpi${first}`);
      expect(pressed()).toEqual([first ? "150" : "300"]);
    },
  );

  /** {@link openspec/specs/change-dpi/spec.md#requirement-the-dpi-lives-in-the-address} */
  it("keeps a picked file when the address changes, the DPI in error or not", async () => {
    await mount();
    img.next(6000, 4000);
    await choose(file(jpeg(72), "a.jpg"));
    expect(address()).toBe("/change-dpi");
    await go("/change-dpi?dpi=150");
    expect([title(), pressed()]).toEqual(["a.jpg", ["150"]]);
    await typeDpi("0");
    await go("/change-dpi");
    expect([title(), pressed(), other().value]).toEqual(["a.jpg", ["300"], ""]);
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-the-unit-switch} */
  it("does not change with the unit, nor do the pixels and DPIs", async () => {
    await mount("/change-dpi?dpi=240");
    const texts = () => [address(), textOf(q(".q3-px")), qa(".q3-dpi").map((d) => d.textContent)];
    const before = texts();
    await act(async () => setUnit("cm"));
    expect(texts()).toEqual(before);
    expect(ends("cm")[0]).toBe("Before 72 DPI 142.24 × 106.68 cm");
  });
});
