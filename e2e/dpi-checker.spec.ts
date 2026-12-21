import { readFileSync } from "node:fs";
import { join } from "node:path";
import { crc32 } from "node:zlib";

import { expect, type Locator, type Page, type Request, test } from "@playwright/test";

const PATH = "/dpi-checker";

const widget = (page: Page) => page.getByRole("region", { name: "DPI checker" });
const box = async (l: Locator) => {
  const b = await l.boundingBox();
  if (!b) throw new Error("not laid out");
  return b;
};
const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const row = (page: Page, name: string) =>
  widget(page)
    .locator(".q2-tbl tbody tr")
    .filter({ has: page.locator(".q2-nm > b", { hasText: new RegExp(`^${name}$`) }) });

/**
 * The 6000 × 4000 px fixture with a pHYs chunk of 2835 pixels per metre (72 DPI) after IHDR. A
 * real PNG, so the browser decodes it.
 */
function png72() {
  const src = readFileSync(join(import.meta.dirname, "fixtures", "photo-6000x4000.png"));
  const afterIhdr = 8 + 12 + src.readUInt32BE(8);
  const data = Buffer.alloc(9);
  data.writeUInt32BE(2835, 0);
  data.writeUInt32BE(2835, 4);
  data.writeUInt8(1, 8);
  const type = Buffer.from("pHYs");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(9);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([type, data])));
  const chunk = Buffer.concat([length, type, data, crc]);
  return Buffer.concat([src.subarray(0, afterIhdr), chunk, src.subarray(afterIhdr)]);
}

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-desktop} */
  test("the upload box beside the file row, the pixel fields above the summary", async ({
    page,
  }) => {
    await page.goto(PATH);
    const w = widget(page);
    await expect(w.getByText("Drop an image here")).toBeVisible();
    await expect(w.getByRole("button", { name: "Choose a photo" })).toBeVisible();
    const drop = await box(w.locator(".q2-drop"));
    const file = await box(w.locator(".q2-file"));
    expect(file.x).toBeGreaterThanOrEqual(drop.x + drop.width);
    const px = await box(w.locator(".q2-px"));
    const sum = await box(w.locator(".q2-sum"));
    expect(px.y).toBeGreaterThanOrEqual(drop.y + drop.height);
    expect(sum.y).toBeGreaterThanOrEqual(px.y + px.height);
  });

  /**
   * {@link openspec/specs/dpi-checker/spec.md#scenario-no-request-carries-the-file}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-a-jpeg-that-says-72-dpi}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-writing-the-address}
   */
  test("a picked PNG stays on the device; a typed print size survives a reload", async ({
    page,
  }) => {
    await page.goto(PATH);
    const w = widget(page);
    const sent: Request[] = [];
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) sent.push(r);
    });
    await w.locator('input[type="file"]').setInputFiles({
      name: "DSC_0815.png",
      mimeType: "image/png",
      buffer: png72(),
    });
    await expect(w.locator(".q2-file")).toContainText("Your image · DSC_0815.png");
    await expect(w.locator(".q2-stored")).toHaveText(
      "The file says 72 DPI. That number does not change the print; the pixels do.",
    );
    await expect(row(page, "12x18").locator("td").nth(1)).toHaveText("333");
    for (const r of sent) {
      expect(r.postDataBuffer()?.length ?? 0, r.url()).toBe(0);
      expect(r.url()).not.toContain("DSC_0815");
    }

    await w.getByLabel("Print width").fill("10");
    await w.getByLabel("Print height").fill("11");
    await expect(page).toHaveURL(`${PATH}?print=10x11`);
    await page.reload();
    await expect(w.getByLabel("Print width")).toHaveValue("10");
    await expect(w.locator(".q2-own-res")).toContainText("Your 10 × 11 in print");
    await expect(w.locator(".q2-file")).toContainText("Sample photo");
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /**
   * {@link openspec/specs/dpi-checker/spec.md#scenario-phone}
   * {@link openspec/specs/dpi-checker/spec.md#scenario-the-table-on-a-phone}
   */
  test("a shared link: the button spans, the summary first, two table columns", async ({
    page,
  }) => {
    await page.goto(`${PATH}?px=1200x1800&print=10x11`);
    const w = widget(page);
    await expect(w.locator(".q2-file")).toContainText("Typed size");
    await expect(w.locator(".q2-drop .ph-drop-t")).toBeHidden();
    const choose = await box(w.getByRole("button", { name: "Choose a photo" }));
    const inner = await box(w.locator(".q2-in"));
    expect(choose.width).toBeGreaterThan(inner.width - 40);
    await expect(w.locator(".ph-priv")).toBeVisible();
    const sum = await box(w.locator(".q2-sum"));
    const px = await box(w.locator(".q2-px"));
    expect(px.y).toBeGreaterThanOrEqual(sum.y + sum.height);
    const heads = await w
      .locator(".q2-tbl thead th:visible")
      .evaluateAll((ths) => ths.map((th) => (th as HTMLElement).innerText.trim()));
    expect(heads.map((h) => h.toLowerCase())).toEqual(["size, px at 300 dpi", "dpi, quality"]);
    await expect(row(page, "8x10").locator(".q2-need")).toHaveText("2400 × 3000 px");
    await expect(row(page, "8x10").locator(".q2-ql")).toContainText("150 DPI");
    expect(await sideways(page)).toBe(0);
  });
});

test.describe("at 320", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  /** {@link openspec/specs/dpi-checker/spec.md#scenario-narrow-phone} */
  test("a typed print size in cm does not scroll the page sideways", async ({ page }) => {
    await page.goto(`${PATH}?print=25.4x27.94cm`);
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await expect(widget(page).getByLabel("Print width")).toHaveValue("25.4");
    expect(await sideways(page)).toBe(0);
  });
});
