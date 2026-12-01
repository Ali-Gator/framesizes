import { expect, type Page, test } from "@playwright/test";

const PATH = "/poster-sizes";

const widget = (page: Page) =>
  page.getByRole("region", { name: "Compare poster sizes at true scale" });
const chip = (page: Page, name: string) =>
  widget(page)
    .getByRole("group", { name: "Poster sizes" })
    .getByRole("button", { name: new RegExp(`^${name.replace(".", "\\.")}\\b`) });
const box = async (page: Page, selector: string) => {
  const b = await widget(page).locator(selector).first().boundingBox();
  if (!b) throw new Error(`${selector} is not shown`);
  return b;
};

async function open(page: Page) {
  await page.goto(PATH);
  // Hydrated once a chip reacts.
  await chip(page, "A4").click();
  await expect(widget(page).locator(".ps-count")).toHaveText("3 of 3 picked");
  await chip(page, "A4").click();
  await expect(widget(page).locator(".ps-count")).toHaveText("2 of 3 picked");
}

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-desktop} */
  test("Your sizes is right of the chips, the drawing under the controls", async ({ page }) => {
    await open(page);
    const chips = await box(page, ".ps-chips");
    const side = await box(page, ".mc-side");
    const segs = await box(page, ".pf-segs");
    const draw = await box(page, ".ps-draw");
    expect(side.x).toBeGreaterThanOrEqual(chips.x + chips.width);
    expect(draw.y).toBeGreaterThanOrEqual(segs.y + segs.height);
    expect(draw.x + draw.width).toBeLessThanOrEqual(side.x);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-a-fourth-tap} */
  test("a fourth tap takes off the oldest pick and says so", async ({ page }) => {
    await open(page);
    await chip(page, "11×17").click();
    await chip(page, "36×48").click();
    await expect(widget(page).locator('[aria-live="polite"]')).toHaveText(
      "Compare up to three sizes. 18x24 came off to make room for 36x48.",
    );
    await expect(chip(page, "18×24")).toHaveAttribute("aria-pressed", "false");
    for (const name of ["11×17", "24×36", "36×48"])
      await expect(chip(page, name)).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-phone} */
  test("the chips scroll in one row, Your sizes is under the drawing", async ({ page }) => {
    await open(page);
    const row = widget(page).locator(".ps-chips");
    const tops = await row
      .locator("button")
      .evaluateAll((bs) => [...new Set(bs.map((b) => Math.round(b.getBoundingClientRect().top)))]);
    expect(tops).toHaveLength(1);
    const scroll = await row.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
    expect(scroll.sw).toBeGreaterThan(scroll.cw);
    const draw = await box(page, ".ps-draw");
    const side = await box(page, ".mc-side");
    expect(side.y).toBeGreaterThanOrEqual(draw.y + draw.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });
});
