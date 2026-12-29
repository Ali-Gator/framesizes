import { readFileSync } from "node:fs";
import { join } from "node:path";
import { crc32 } from "node:zlib";

import { expect, type Locator, type Page, type Request, test } from "@playwright/test";

import { storedDpi } from "../packages/sizes/src/dpi";

const PATH = "/change-dpi";

const widget = (page: Page) => page.getByRole("region", { name: "Change the DPI of an image" });
const other = (page: Page) => widget(page).getByLabel("Other DPI");
const chip = (page: Page, dpi: number) =>
  widget(page).getByRole("button", { name: String(dpi), exact: true });
const box = async (l: Locator) => {
  const b = await l.boundingBox();
  if (!b) throw new Error("not laid out");
  return b;
};
const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const pick = (page: Page, name: string, mimeType: string, buffer: Buffer) =>
  widget(page).locator('input[type="file"]').setInputFiles({ name, mimeType, buffer });
/** Presses the download button and reads the file the browser saves. */
async function download(page: Page, label: string) {
  const [saved] = await Promise.all([
    page.waitForEvent("download"),
    widget(page).getByRole("button", { name: label }).click(),
  ]);
  return { name: saved.suggestedFilename(), bytes: readFileSync(await saved.path()) };
}

/** A 6000 × 4000 px PNG that stores no DPI. */
const LARGE = join(import.meta.dirname, "fixtures", "photo-6000x4000.png");
/** The 6000 × 4000 px fixture with a pHYs chunk of 2835 pixels per metre (72 DPI) after IHDR. */
function png72() {
  const src = readFileSync(LARGE);
  const afterIhdr = 8 + 12 + src.readUInt32BE(8);
  const body = Buffer.concat([Buffer.from("pHYs"), Buffer.alloc(9)]);
  body.writeUInt32BE(2835, 4);
  body.writeUInt32BE(2835, 8);
  body.writeUInt8(1, 12);
  const [length, crc] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(9);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([src.subarray(0, afterIhdr), length, body, crc, src.subarray(afterIhdr)]);
}
/** Every IDAT chunk's bytes, joined. */
function imageData(png: Buffer) {
  const out: Buffer[] = [];
  for (let at = 8; at + 12 <= png.length; at += 12 + png.readUInt32BE(at))
    if (png.toString("latin1", at + 4, at + 8) === "IDAT")
      out.push(png.subarray(at, at + 12 + png.readUInt32BE(at)));
  return Buffer.concat(out);
}

/** A JPEG the browser drew and compressed, its JFIF header saying `x` by `y` DPI. */
async function jpeg(page: Page, width: number, height: number, x: number, y = x) {
  const data = await page.evaluate(
    async ([w, h]) => {
      const canvas = document.createElement("canvas");
      canvas.width = w as number;
      canvas.height = h as number;
      const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
      ctx.fillStyle = "#7a9";
      ctx.fillRect(0, 0, canvas.width / 2, canvas.height);
      return canvas.toDataURL("image/jpeg").split(",")[1] as string;
    },
    [width, height],
  );
  const bytes = Buffer.from(data, "base64");
  expect(bytes.toString("latin1", 6, 10)).toBe("JFIF");
  bytes.writeUInt8(1, 13);
  bytes.writeUInt16BE(x, 14);
  bytes.writeUInt16BE(y, 16);
  return bytes;
}
/** The bytes from the start-of-scan marker on: the compressed image. */
function scan(jpg: Buffer) {
  let at = 2;
  while (jpg[at + 1] !== 0xda) at += 2 + jpg.readUInt16BE(at + 2);
  return jpg.subarray(at);
}

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-desktop} */
  test("the upload box beside the file row, the comparison right of the DPI", async ({ page }) => {
    await page.goto(PATH);
    const w = widget(page);
    await expect(w.getByText("Drop an image here")).toBeVisible();
    await expect(chip(page, 96)).toBeVisible();
    const drop = await box(w.locator(".q2-drop"));
    const file = await box(w.locator(".q2-file"));
    expect(file.x).toBeGreaterThanOrEqual(drop.x + drop.width);
    const dpi = await box(w.locator(".q1-dpi"));
    const line = await box(w.locator(".q3-line"));
    const cmp = await box(w.locator(".q3-cmp"));
    expect(dpi.y).toBeGreaterThanOrEqual(drop.y + drop.height);
    expect(line.y).toBeGreaterThanOrEqual(dpi.y + dpi.height);
    expect(cmp.x).toBeGreaterThanOrEqual(dpi.x + dpi.width);
    expect(cmp.x).toBeGreaterThanOrEqual(line.x + line.width);
    await w.locator(".q2-drop").dispatchEvent("dragenter");
    await expect(w.getByText("Drop to use this file")).toBeVisible();
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-from-72-to-150-dpi}
   */
  test("draws both prints at one scale", async ({ page }) => {
    await page.goto(PATH);
    await chip(page, 150).click();
    const prints = widget(page).locator(".q3-print");
    const [before, after] = [await box(prints.nth(0)), await box(prints.nth(1))];
    expect(Math.abs(after.width - (before.width * 26.88) / 56)).toBeLessThanOrEqual(1);
    await expect(widget(page).getByText("Drawn at one scale")).toBeVisible();
  });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-each-drawing-stays-in-its-column} */
  test("keeps each drawing in its column at every width", async ({ page }) => {
    const prints = widget(page).locator(".q3-print");
    const column = widget(page).locator(".q3-draw").last();
    for (const width of [1280, 840, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(PATH);
      // Room for the field's "Other" beside its "dpi".
      expect((await box(other(page))).width, `field at ${width}`).toBeGreaterThan(110);
      const [before, after] = [await box(prints.nth(0)), await box(prints.nth(1))];
      expect(before.width, `sample at ${width}`).toBeLessThanOrEqual((await box(column)).width);
      expect(Math.abs(after.width - (before.width * 13.44) / 56)).toBeLessThanOrEqual(1);
      expect(Math.abs(before.height - (before.width * 3) / 4)).toBeLessThanOrEqual(1);
      await pick(page, "none.png", "image/png", readFileSync(LARGE));
      await expect(widget(page).getByText("No size to draw")).toBeVisible();
      const only = await box(prints);
      expect(only.width, `no DPI at ${width}`).toBeLessThanOrEqual((await box(column)).width);
    }
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-png-saved-at-300-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-no-request-carries-the-file}
   */
  test("a PNG saved at 300 DPI stays on the device and keeps its image data", async ({ page }) => {
    await page.goto(PATH);
    const sent: Request[] = [];
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) sent.push(r);
    });
    const png = png72();
    await pick(page, "DSC_0815.png", "image/png", png);
    await expect(widget(page).locator(".q2-stored")).toContainText("The file says 72 DPI.");
    const saved = await download(page, "Download at 300 DPI");
    expect(saved.name).toBe("DSC_0815-300dpi.png");
    expect(storedDpi(saved.bytes)).toEqual({ x: 300, y: 300 });
    expect(imageData(saved.bytes).equals(imageData(png))).toBe(true);
    await expect(widget(page).getByText("Saved DSC_0815-300dpi.png")).toBeVisible();
    for (const r of sent) {
      expect(r.postDataBuffer()?.length ?? 0, r.url()).toBe(0);
      expect(r.url()).not.toContain("DSC_0815");
    }
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-jpeg-saved-at-a-typed-dpi}
   * {@link openspec/specs/change-dpi/spec.md#scenario-a-jpeg-that-cannot-be-changed}
   */
  test("a JPEG saved at 240 DPI, then one that cannot be changed", async ({ page }) => {
    await page.goto(PATH);
    const jpg = await jpeg(page, 800, 600, 72);
    await pick(page, "IMG_2041.jpg", "image/jpeg", jpg);
    await expect(widget(page).locator(".q2-file")).toContainText("IMG_2041.jpg");
    await other(page).fill("240");
    const saved = await download(page, "Download at 240 DPI");
    expect(saved.name).toBe("IMG_2041-240dpi.jpg");
    expect(storedDpi(saved.bytes)).toEqual({ x: 240, y: 240 });
    expect(scan(saved.bytes).equals(scan(jpg))).toBe(true);

    // EXIF that stops inside its first directory: the browser opens the image all the same.
    const cut = Buffer.from([
      0xff,
      0xe1,
      0,
      20,
      ...Buffer.from("Exif\0\0MM\0*\0\0\0\x08\0\x03\x01\x1a", "latin1"),
    ]);
    await pick(
      page,
      "cut.jpg",
      "image/jpeg",
      Buffer.concat([jpg.subarray(0, 2), cut, jpg.subarray(2)]),
    );
    await expect(widget(page).locator(".q2-status")).toHaveText(
      "The DPI in this file cannot be changed. Save a new copy from a photo app, then choose that. The last image stays.",
    );
    await expect(widget(page).locator(".q2-file")).toContainText("IMG_2041.jpg");
    await expect(widget(page).getByRole("button", { name: "Download at 240 DPI" })).toBeEnabled();
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-writing-the-address}
   * {@link openspec/specs/change-dpi/spec.md#scenario-opening-a-shared-link}
   */
  test("the address holds the DPI, survives a reload, and back leaves the page", async ({
    page,
  }) => {
    await page.goto("/dpi-checker");
    await page.goto(`${PATH}?dpi=150`);
    await expect(chip(page, 150)).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(chip(page, 150)).toHaveAttribute("aria-pressed", "true");
    await chip(page, 72).click();
    await expect(page).toHaveURL(`${PATH}?dpi=72`);
    await other(page).fill("240");
    await expect(page).toHaveURL(`${PATH}?dpi=240`);
    await other(page).fill("0");
    await expect(widget(page).getByText("Enter a DPI above 0.")).toBeVisible();
    await expect(page).toHaveURL(`${PATH}?dpi=240`);
    await chip(page, 300).click();
    await expect(page).toHaveURL(PATH);
    await page.goBack();
    await expect(page).toHaveURL("/dpi-checker");
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 664 } });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-phone} */
  test("one column in order, New DPI to the download on one screen", async ({ page }) => {
    await page.goto(PATH);
    const w = widget(page);
    await pick(page, "IMG_2041.jpg", "image/jpeg", await jpeg(page, 4032, 3024, 72));
    await expect(w.locator(".q2-file")).toContainText("IMG_2041.jpg");
    await expect(w.getByText("Drop an image here")).toBeHidden();
    await expect(chip(page, 96)).toBeHidden();
    await expect(w.getByText("To one scale")).toBeVisible();
    // The print size in the file row is never split over two lines.
    expect((await box(w.locator(".q2-stored .q1-mono"))).height).toBeLessThan(24);
    const inner = await box(w.locator(".q2-in"));
    const button = w.getByRole("button", { name: "Choose another photo" });
    expect((await box(button)).width).toBeGreaterThan(inner.width - 40);
    const parts = [
      button,
      w.locator(".ph-priv"),
      w.locator(".q2-file"),
      w.locator(".q1-dpi"),
      w.locator(".q3-cmp"),
      w.locator(".q3-line"),
      w.locator(".q3-get"),
    ];
    let end = 0;
    for (const part of parts) {
      const b = await box(part);
      expect(b.y).toBeGreaterThanOrEqual(end);
      end = b.y + b.height;
    }
    expect(end - (await box(w.locator(".q1-dpi"))).y).toBeLessThanOrEqual(664);
    // The field's four digits fit beside the chips.
    await other(page).fill("9999");
    expect(await other(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  });

  /**
   * {@link openspec/specs/change-dpi/spec.md#scenario-opening-a-shared-link}
   * {@link openspec/specs/change-dpi/spec.md#requirement-lengths-follow-the-unit-and-pixels-and-dpi-do-not}
   */
  test("a visitor with a stored cm sees the DPI typed in a link before the widget loads", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("unit", "cm"));
    await page.goto(`${PATH}?dpi=240`);
    await expect(other(page)).toHaveValue("240");
    await page.evaluate(() => document.documentElement.setAttribute("data-unit-pending", ""));
    expect(await other(page).evaluate((el) => getComputedStyle(el).color)).not.toBe(
      "rgba(0, 0, 0, 0)",
    );
    await expect(widget(page).locator(".q3-size").first()).toContainText("142.24 × 106.68 cm");
  });
});

test.describe("at 320", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  /** {@link openspec/specs/change-dpi/spec.md#scenario-narrow-phone} */
  test("a file with two numbers in cm does not scroll the page sideways", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("unit", "cm"));
    await page.goto(PATH);
    await pick(page, "fax-page.jpg", "image/jpeg", await jpeg(page, 1728, 1100, 200, 100));
    await expect(widget(page).locator(".q2-stored")).toContainText("The file says 200 × 100 DPI.");
    expect(await sideways(page)).toBe(0);
    // The card clips what runs past it, so the page's width alone would not show a cut line.
    const column = await box(widget(page).locator(".q3-body"));
    for (const part of [".q2-stored .q1-mono", ".q3-size", ".q3-dpi", ".q3-get"])
      for (const el of await widget(page).locator(part).all()) {
        const b = await box(el);
        expect(b.x + b.width, part).toBeLessThanOrEqual(column.x + column.width);
      }
    // A wide panorama: each drawing stays in its own column.
    await pick(page, "wide.jpg", "image/jpeg", await jpeg(page, 4000, 500, 300));
    await expect(widget(page).locator(".q2-file")).toContainText("wide.jpg");
    const draw = await box(widget(page).locator(".q3-draw").first());
    const print = await box(widget(page).locator(".q3-print").first());
    expect(print.width).toBeLessThanOrEqual(draw.width);
    expect(await sideways(page)).toBe(0);
  });
});
