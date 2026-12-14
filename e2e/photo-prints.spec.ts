import { join } from "node:path";

import { expect, type Locator, type Page, type Request, test } from "@playwright/test";

const PATH = "/photo-print-sizes";
const fixture = (name: string) => join(import.meta.dirname, "fixtures", name);

const widget = (page: Page) => page.getByRole("region", { name: "Photo crop preview" });
const tile = (page: Page, name: string) =>
  widget(page)
    .locator(".ph-tiles")
    .getByRole("button", { name: new RegExp(`^${name} `) });
const outline = (page: Page) => widget(page).locator(".ph-big .ph-keep");
const upload = (page: Page, name: string) =>
  widget(page).locator('input[type="file"]').setInputFiles(fixture(name));
const box = async (l: Locator) => {
  const b = await l.boundingBox();
  if (!b) throw new Error("not laid out");
  return b;
};
const docWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-desktop} */
  test("the drop box, four tiles in one row, the readout right of the large view", async ({
    page,
  }) => {
    await page.goto(PATH);
    await expect(widget(page).getByText("Drop a photo here")).toBeVisible();
    await expect(widget(page).locator(".ph-priv")).toBeHidden();
    await expect(tile(page, "4×6")).toHaveAccessibleName("4×6 11% cut");
    const tops = await Promise.all(
      (await widget(page).locator(".ph-tile").all()).map(async (t) => (await box(t)).y),
    );
    expect(tops).toHaveLength(4);
    expect(new Set(tops).size).toBe(1);
    const pic = await box(widget(page).locator(".ph-big-pic"));
    const read = await box(widget(page).locator(".ph-read"));
    expect(read.x).toBeGreaterThanOrEqual(pic.x + pic.width);
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-a-camera-photo} */
  test("a dropped camera photo cuts nothing at 4x6", async ({ page }) => {
    await page.goto(PATH);
    const { readFileSync } = await import("node:fs");
    const bytes = [...readFileSync(fixture("photo-6000x4000.png"))];
    const data = await page.evaluateHandle((b) => {
      const dt = new DataTransfer();
      dt.items.add(new File([new Uint8Array(b)], "DSC_0815.png", { type: "image/png" }));
      return dt;
    }, bytes);
    const drop = widget(page).locator(".ph-drop");
    await drop.dispatchEvent("dragenter", { dataTransfer: data });
    await expect(drop).toContainText("Drop to use this file");
    await drop.dispatchEvent("drop", { dataTransfer: data });
    await expect(tile(page, "4×6")).toHaveAccessibleName("4×6 Nothing cut");
    await expect(widget(page).locator(".ph-line")).toContainText("Your photo · DSC_0815.png");
    await expect(outline(page)).toBeDisabled();
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-4x6-moved-fully-up} */
  test("dragging the 4x6 outline to the top keeps the top of the photo", async ({ page }) => {
    await page.goto(PATH);
    await outline(page).scrollIntoViewIfNeeded();
    const b = await box(outline(page));
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 20, { steps: 4 });
    await expect(outline(page)).toHaveClass(/is-drag/);
    await page.mouse.move(b.x + b.width / 2, b.y - 200, { steps: 4 });
    await page.mouse.up();
    await expect(outline(page)).not.toHaveClass(/is-drag/);
    await expect(widget(page).locator(".ph-kept")).toContainText(
      "0 px off the top, 336 px off the bottom.",
    );
    await expect(widget(page).getByRole("button", { name: "Centre it again" })).toBeVisible();
  });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-choosing-a-photo-sends-nothing} */
  test("no request carries the photo", async ({ page }) => {
    await page.goto(PATH);
    const sent: Request[] = [];
    page.on("request", (request) => {
      if (/^https?:/.test(request.url())) sent.push(request);
    });
    await upload(page, "photo-3024x4032.png");
    await expect(widget(page).locator(".ph-line")).toContainText("3024 × 4032 px");
    await tile(page, "8×10").click();
    await outline(page).press("Home");
    for (const request of sent) {
      const body = request.postDataBuffer();
      const type = (await request.allHeaders())["content-type"] ?? "";
      expect(type, request.url()).not.toMatch(/^image\/|multipart\//);
      expect(body?.length ?? 0, request.url()).toBeLessThanOrEqual(10 * 1024);
      expect(request.url()).not.toMatch(/blob:|data:|photo-3024x4032/);
      expect(body?.toString("latin1") ?? "").not.toContain("photo-3024x4032");
    }
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-phone} */
  test("the button, tiles two by two, a sideways chip row, the readout under the picture", async ({
    page,
  }) => {
    await page.goto(PATH);
    await expect(widget(page).getByText("Drop a photo here")).toBeHidden();
    await expect(widget(page).getByRole("button", { name: "Choose a photo" })).toBeVisible();
    await expect(widget(page).locator(".ph-priv")).toBeVisible();
    const tiles = await Promise.all(
      (await widget(page).locator(".ph-tile").all()).map((t) => box(t)),
    );
    expect(tiles[0]?.y).toBe(tiles[1]?.y);
    expect(tiles[2]?.y).toBeGreaterThan((tiles[0]?.y ?? 0) + (tiles[0]?.height ?? 0));
    const row = widget(page).locator(".ph-chiprow");
    const scroll = await row.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
    expect(scroll.sw).toBeGreaterThan(scroll.cw);
    const pic = await box(widget(page).locator(".ph-big-pic"));
    const read = await box(widget(page).locator(".ph-read"));
    expect(read.y).toBeGreaterThanOrEqual(pic.y + pic.height);
    expect(await docWidth(page)).toBeLessThanOrEqual(390);
  });
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-narrowest-phone} */
test("no sideways scroll at 360 × 640", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(PATH);
  expect(await docWidth(page)).toBeLessThanOrEqual(360);
});
