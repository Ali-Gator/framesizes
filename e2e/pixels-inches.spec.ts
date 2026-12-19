import { expect, type Page, test } from "@playwright/test";

const PATH = "/pixels-to-inches";

const widget = (page: Page) => page.locator("section.q1");
const chip = (page: Page, dpi: string) =>
  widget(page).locator(".q1-chip", { hasText: new RegExp(`^${dpi}$`) });
const visibleChips = (page: Page) => widget(page).locator(".q1-chip:visible");
const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-desktop} */
  test("the four chips on one line, the result right of the fields", async ({ page }) => {
    await page.goto(PATH);
    const w = widget(page);
    await expect(visibleChips(page)).toHaveText(["72", "96", "150", "300"]);
    const tops = await Promise.all(
      (await visibleChips(page).all()).map(async (c) => (await c.boundingBox())?.y),
    );
    expect(new Set(tops).size).toBe(1);
    const fields = await w.locator(".q1-fields").boundingBox();
    const res = await w.locator(".q1-res").boundingBox();
    expect(res?.x).toBeGreaterThan((fields?.x ?? 0) + (fields?.width ?? 0));
  });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-96-on-a-desktop} */
  test("96 on 1920 × 1080, then Swap keeps its state through a reload", async ({ page }) => {
    await page.goto(PATH);
    const w = widget(page);
    await w.getByLabel("Width").fill("1920");
    await w.getByLabel("Height").fill("1080");
    await chip(page, "96").click();
    await expect(chip(page, "96")).toHaveAttribute("aria-pressed", "true");
    await expect(w.locator(".q1-v .u-in")).toHaveText("20 × 11.25 in");
    /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-after-a-swap} */
    await w.getByRole("button", { name: "Swap: convert inches to pixels" }).click();
    await expect(page).toHaveURL(`${PATH}?in=20x11.25&dpi=96`);
    /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-opening-a-swapped-link} */
    await page.reload();
    await expect(w.locator("h2 .u-in")).toHaveText("Inches to pixels");
    await expect(w.getByLabel("Width")).toHaveValue("20");
    await expect(w.getByLabel("Height")).toHaveValue("11.25");
    await expect(chip(page, "96")).toHaveAttribute("aria-pressed", "true");
    await expect(w.locator(".q1-v")).toHaveText("1920 × 1080 px");
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-96-on-a-phone} */
  test("a 96 link: no 96 chip, Other reads 96, the result under the DPI row", async ({ page }) => {
    await page.goto(`${PATH}?px=1920x1080&dpi=96`);
    const w = widget(page);
    await expect(visibleChips(page)).toHaveText(["72", "150", "300"]);
    await expect(w.locator('.q1-chip:visible[aria-pressed="true"]')).toHaveCount(0);
    await expect(w.getByLabel("Other DPI")).toHaveValue("96");
    await expect(w.locator(".q1-use")).toHaveText(
      "96 DPI: The CSS pixel and the Windows screen default.",
    );
    await expect(w.locator(".q1-v .u-in")).toHaveText("20 × 11.25 in");
    /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-a-phone} */
    const row = await w.locator(".q1-row").boundingBox();
    const other = await w.locator(".q1-other").boundingBox();
    const first = await visibleChips(page).first().boundingBox();
    expect(other?.y).toBe(first?.y);
    const res = await w.locator(".q1-res").boundingBox();
    expect(res?.y).toBeGreaterThan((row?.y ?? 0) + (row?.height ?? 0));
    expect(await sideways(page)).toBe(0);
  });
});

test.describe("at 320", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-narrowest-screen} */
  test("no sideways scroll after a swap in cm", async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await widget(page).locator(".q1-swap").click();
    await expect(widget(page).getByLabel("Width")).toHaveValue("15.24");
    expect(await sideways(page)).toBe(0);
  });
});
