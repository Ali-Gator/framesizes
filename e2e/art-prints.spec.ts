import { expect, type Page, test } from "@playwright/test";

const PATH = "/art-print-sizes";

const widget = (page: Page) =>
  page.getByRole("region", { name: "Art print sizes that fit your artwork" });
const row = (page: Page, name: string) =>
  widget(page).locator(".ap-row", {
    has: page.locator(".ap-n", { hasText: new RegExp(`^${name}`) }),
  });
const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-desktop} */
  test("chips on one line, the drawing beside the lists", async ({ page }) => {
    await page.goto(PATH);
    const w = widget(page);
    const chips = w.locator(".ap-chips button");
    await expect(chips).toHaveCount(7);
    const tops = await Promise.all(
      (await chips.all()).map(async (c) => (await c.boundingBox())?.y),
    );
    expect(new Set(tops).size).toBe(1);
    const lists = await w.locator(".ap-lists").boundingBox();
    const draw = await w.locator(".ap-draw").boundingBox();
    expect(draw?.x).toBeGreaterThan((lists?.x ?? 0) + (lists?.width ?? 0) - 1);
    const head = w.locator(".ap-gh").first();
    await expect(head.locator("h3")).toHaveText("Fits without cropping", { useInnerText: true });
    await expect(head.locator(".ap-cnt")).toHaveText("Tap a size for its frames", {
      useInnerText: true,
    });
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-8x12-opened} */
  test("8x12 opens its frames, and 6000 × 4000 turns it", async ({ page }) => {
    await page.goto(PATH);
    const w = widget(page);
    await row(page, "8x12").click();
    await expect(row(page, "8x12")).toHaveAttribute("aria-expanded", "true");
    const panel = w.locator(".ap-open");
    await expect(panel.locator(".ap-fr").first()).toContainText("No ready-made frame");
    await expect(panel.locator(".ap-mats li .ap-frc")).toHaveText([
      "11x14",
      "11x17",
      "12x16",
      "12x18",
    ]);
    await expect(panel.locator(".ap-mats li").nth(1)).toContainText("Pre-cut mat");
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-landscape-artwork-turns-the-sizes} */
    await w.getByLabel("Width").fill("6000");
    await w.getByLabel("Height").fill("4000");
    await expect(row(page, "8x12")).toHaveAttribute("aria-expanded", "false");
    await expect(row(page, "8x12").locator(".ap-n small")).toHaveText("landscape");
    await expect(row(page, "8x12").locator(".ap-p")).toHaveText("3600 × 2400 px");
  });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-picking-a-chip-and-opening-a-size} */
  test("the address keeps 4:5 with 16x20 open through a reload", async ({ page }) => {
    await page.goto(PATH);
    const length = await page.evaluate(() => history.length);
    const w = widget(page);
    await w.locator(".ap-chips button", { hasText: "4:5" }).click();
    await row(page, "16x20").click();
    await expect(page).toHaveURL(`${PATH}?ratio=4:5&size=16x20`);
    expect(await page.evaluate(() => history.length)).toBe(length);
    /** {@link openspec/specs/art-print-sizes/spec.md#scenario-opening-a-shared-link} */
    await page.reload();
    await expect(w.locator('.ap-chips [aria-pressed="true"] .mk-chip-n')).toHaveText("4:5");
    await expect(w.getByLabel("Width")).toHaveValue("4");
    await expect(w.getByLabel("Height")).toHaveValue("5");
    await expect(row(page, "16x20")).toHaveAttribute("aria-expanded", "true");
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-a-phone} */
  test("chips scroll inside the widget, the drawing under the lists", async ({ page }) => {
    await page.goto(PATH);
    const w = widget(page);
    const chips = w.locator(".ap-chips");
    expect(await chips.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    const lists = await w.locator(".ap-lists").boundingBox();
    const draw = await w.locator(".ap-draw").boundingBox();
    expect(draw?.y).toBeGreaterThan((lists?.y ?? 0) + (lists?.height ?? 0) - 1);
    const head = w.locator(".ap-gh").first();
    await expect(head.locator("h3")).toHaveText("Fits 2:3 without cropping", {
      useInnerText: true,
    });
    await expect(head.locator(".ap-cnt")).toHaveText("6 sizes", { useInnerText: true });
    await expect(
      w.getByText(
        "Portrait artwork, upright sizes. Tap a size for its frames. The fields take pixels, inches, cm or ratio numbers: only the shape counts.",
      ),
    ).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
  });
});

test.describe("at 320", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-narrowest-screen} */
  test("8x12 open does not scroll the page sideways", async ({ page }) => {
    await page.goto(PATH);
    await row(page, "8x12").click();
    await expect(widget(page).locator(".ap-open")).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
  });
});
