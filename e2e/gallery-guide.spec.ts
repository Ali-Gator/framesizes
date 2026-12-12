import { expect, type Page, test } from "@playwright/test";

const PATH = "/guides/how-to-make-a-gallery-wall";

const mini = (page: Page) => page.locator(".gg-mini");
const card = (page: Page, name: string) => mini(page).locator(".gg-tpl", { hasText: name });
const option = (page: Page, name: string) => mini(page).getByRole("radio", { name, exact: true });
const box = async (page: Page, selector: string) => {
  const b = await mini(page).locator(selector).first().boundingBox();
  if (!b) throw new Error(`${selector} is not shown`);
  return b;
};
/** The readout as the visitor reads it: `innerText` skips the hidden unit's spans. */
const shown = (page: Page, selector: string) =>
  mini(page)
    .locator(selector)
    .evaluateAll((els) =>
      els.map((el) => (el as HTMLElement).innerText.replace(/\s+/g, " ").trim()),
    );
const rows = (page: Page) =>
  mini(page)
    .locator(".gg-read-l > div")
    .evaluateAll((divs) =>
      divs.map((d) => {
        const dd = d.querySelector("dd");
        const visible = [...(dd?.children ?? [])].find(
          (s) => getComputedStyle(s).display !== "none",
        );
        return `${d.querySelector("dt")?.textContent}: ${visible?.textContent}`;
      }),
    );

/** Picks a layout card, clicking again until hydration takes the click. */
async function pickCard(page: Page, name: string) {
  await expect(async () => {
    await card(page, name).click();
    await expect(card(page, name).locator("input")).toBeChecked({ timeout: 1000 });
  }).toPass();
}

async function pickTwoRowsOpenTwo(page: Page) {
  await pickCard(page, "Two rows");
  await option(page, "Open wall").click();
  await option(page, "2 in").click();
  await expect(option(page, "2 in")).toHaveAttribute("aria-checked", "true");
}

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-at-1280--800} */
  test("the readout is right of the drawing, the options side by side", async ({ page }) => {
    await page.goto(PATH);
    const scene = await box(page, ".gg-main [role='img']");
    const read = await box(page, ".gg-side");
    expect(read.x).toBeGreaterThanOrEqual(scene.x + scene.width);
    const [where, gap] = await mini(page).locator(".gg-step").all();
    const w = await where?.boundingBox();
    const g = await gap?.boundingBox();
    expect(g?.x ?? 0).toBeGreaterThanOrEqual((w?.x ?? 0) + (w?.width ?? 0));
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-two-rows-on-an-open-wall-with-a-2-in-gap} */
  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-pick-writes-the-query} */
  test("Two rows, Open wall, 2 in: the readout and the address", async ({ page }) => {
    await page.goto(PATH);
    const before = await page.evaluate(() => history.length);
    await pickTwoRowsOpenTwo(page);
    expect(await shown(page, ".gg-read-t")).toEqual(["Two rows, 2 in gaps"]);
    expect(await shown(page, ".gg-fit")).toEqual(["Centre 57 in from the floor"]);
    expect(await rows(page)).toEqual([
      "Frames: 11x14, 16x20, 11x14 over 3 × 10x8",
      "Group: 48 × 34 in",
      "Bottom edge: 40 in from the floor",
      "Top edge: 74 in from the floor",
    ]);
    expect(await shown(page, ".gg-note")).toEqual([
      "On an open wall the group is centred across the wall.",
    ]);
    await expect(mini(page).locator(".gg-main [data-part='sofa']")).toHaveCount(0);
    await expect(mini(page).locator(".gg-main [data-part='centre-line']")).toHaveCount(1);
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe(
      `${PATH}?layout=two-rows&spot=open&gap=2`,
    );
    expect(await page.evaluate(() => history.length)).toBe(before);
    await expect(mini(page).getByRole("link", { name: "Open in the planner" })).toHaveAttribute(
      "href",
      "/gallery-wall-planner",
    );
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-grid-of-four-over-the-sofa} */
  test("Grid of four over the sofa says it looks small", async ({ page }) => {
    await page.goto(PATH);
    await pickCard(page, "Grid of four");
    expect(await shown(page, ".gg-fit")).toEqual([
      "29 in wide, about 35% of the sofa: under half, so it looks small here.",
    ]);
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-back-from-the-planner} */
  test("back from the planner keeps the picks", async ({ page }) => {
    await page.goto(PATH);
    await pickTwoRowsOpenTwo(page);
    await mini(page).getByRole("link", { name: "Open in the planner" }).click();
    await expect(page).toHaveURL(/\/gallery-wall-planner$/);
    await page.goBack();
    await expect(card(page, "Two rows").locator("input")).toBeChecked();
    await expect(option(page, "Open wall")).toHaveAttribute("aria-checked", "true");
    await expect(option(page, "2 in")).toHaveAttribute("aria-checked", "true");
    expect(await shown(page, ".gg-read-t")).toEqual(["Two rows, 2 in gaps"]);
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-an-unknown-value} */
  test("an unknown layout falls back on its own", async ({ page }) => {
    await page.goto(`${PATH}?layout=spiral&spot=open&gap=2`);
    await expect(card(page, "One big, two on each side").locator("input")).toBeChecked();
    await expect(option(page, "Open wall")).toHaveAttribute("aria-checked", "true");
    await expect(option(page, "2 in")).toHaveAttribute("aria-checked", "true");
  });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-default-in-cm} */
  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-a-whole-number-of-cm} */
  test("in cm the mini planner and the steps switch", async ({ page }) => {
    await page.goto(PATH);
    await expect(async () => {
      await page.getByRole("radio", { name: "cm", exact: true }).click();
      await expect(mini(page).locator(".gg-fit .u-cm")).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(option(page, "Above a 213.4 cm sofa")).toHaveAttribute("aria-checked", "true");
    await expect(option(page, "5.1 cm")).toBeVisible();
    await expect(option(page, "7.6 cm")).toHaveAttribute("aria-checked", "true");
    expect(await shown(page, ".gg-fit")).toEqual(["116.8 cm wide, about 55% of the sofa"]);
    expect(await rows(page)).toEqual([
      "Frames: 18x24 + 4 × 8x10",
      "Group: 116.8 × 68.6 cm",
      "Above the sofa: 20.3 cm",
      "Bottom edge: 106.7 cm from the floor",
      "Top edge: 175.3 cm from the floor",
    ]);
    expect((await shown(page, ".gg-note"))[0]).toContain("142.2 cm");
    await expect(mini(page).locator(".gg-main [role='img']")).toHaveAttribute(
      "aria-label",
      "One big, two on each side, 116.8 cm wide and 68.6 cm high, 20.3 cm above a 213.4 cm sofa",
    );
    expect(await shown(page, ".fs-widget-foot")).toEqual([
      "Frames drawn at their outside size, with a 2.5 cm moulding, on a 365.8 × 243.8 cm (12 × 8 ft) wall.",
    ]);
    const step1 = page.locator("#step-1 .gg-text");
    await expect(step1).toContainText("160 cm");
    await expect(step1).not.toContainText("160.0 cm");
  });
});

test.describe("at 390 × 844", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-at-390--844} */
  test("cards wrap, options and readout stack, no sideways scroll", async ({ page }) => {
    await page.goto(PATH);
    const tops = new Set<number>();
    for (const c of await mini(page).locator(".gg-tpl").all()) {
      tops.add(Math.round((await c.boundingBox())?.y ?? 0));
    }
    expect(tops.size).toBe(2);
    const [where, gap] = await mini(page).locator(".gg-step").all();
    const w = await where?.boundingBox();
    const g = await gap?.boundingBox();
    expect(g?.y ?? 0).toBeGreaterThanOrEqual((w?.y ?? 0) + (w?.height ?? 0));
    const scene = await box(page, ".gg-main [role='img']");
    const read = await box(page, ".gg-side");
    expect(read.y).toBeGreaterThanOrEqual(scene.y + scene.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });
});
