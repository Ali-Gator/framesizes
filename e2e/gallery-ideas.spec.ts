import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PATH = "/gallery-wall-ideas";

const widget = (page: Page) =>
  page.getByRole("region", { name: "Gallery wall layout ideas that fit" });
const chip = (page: Page, name: string) =>
  widget(page).getByRole("button", { name: new RegExp(`^${name}\\b`) });
const box = async (page: Page, selector: string) => {
  const b = await widget(page).locator(selector).first().boundingBox();
  if (!b) throw new Error(`${selector} is not shown`);
  return b;
};
const rows = (page: Page) =>
  widget(page)
    .locator(".gi-read-l > div")
    .evaluateAll((divs) =>
      divs.map((d) => {
        const dd = d.querySelector("dd");
        const visible = [...(dd?.children ?? [])].find(
          (s) => getComputedStyle(s).display !== "none",
        );
        return `${d.querySelector("dt")?.textContent}: ${visible?.textContent}`;
      }),
    );

/** Opens the page and picks a room, clicking again until hydration takes the click. */
async function open(page: Page, room: string) {
  await page.goto(PATH);
  await expect(async () => {
    await chip(page, room).click();
    await expect(chip(page, room)).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
  }).toPass();
}

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-desktop} */
  test("the sizes are right of the rooms, the cards right of the drawing", async ({ page }) => {
    await page.goto(PATH);
    const rooms = await box(page, ".gi-rooms");
    const sizes = await box(page, ".gi-sizes");
    const scene = await box(page, ".gi-main .gi-scene");
    const cards = await box(page, ".gi-cards");
    expect(sizes.x).toBeGreaterThanOrEqual(rooms.x + rooms.width);
    expect(cards.x).toBeGreaterThanOrEqual(scene.x + scene.width);
  });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-beside-a-tv} */
  test("picking the 65 in TV shows its readout", async ({ page }) => {
    await open(page, "TV wall");
    await expect(chip(page, "65 in")).toHaveAttribute("aria-pressed", "true");
    await expect(widget(page).locator(".gi-read-t")).toHaveText("Two on each side in 11x14");
    expect(await rows(page)).toEqual([
      "Frames: 4 × 11x14",
      "Each column: 13 × 35 in",
      "Column centres: 42 in from the floor",
      "TV screen: 56.7 × 31.9 in",
    ]);
    await widget(page).getByRole("radio", { name: "Row of three above, 8x10" }).check();
    await expect(widget(page).locator(".gi-fit .u-in")).toHaveText(
      "36 in wide, about 64% of the TV",
    );
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-a-16-step-flight-on-a-phone} */
  test("16 steps and a row of five: the flight inside the card, no sideways scroll", async ({
    page,
  }) => {
    await open(page, "Staircase");
    await chip(page, "16 steps").click();
    await widget(page)
      .getByRole("radio", { name: /^Climbing row of five,/ })
      .check();
    await expect(widget(page).locator(".gi-main .gi-scene")).toHaveAttribute(
      "aria-label",
      "Gallery wall layout: Climbing row of five in 18x24 frames on a 16-step staircase",
    );
    const card = await widget(page).boundingBox();
    const read = await box(page, ".gi-read");
    const cards = await box(page, ".gi-cards");
    expect(cards.y).toBeGreaterThanOrEqual(read.y + read.height);
    const scene = await box(page, ".gi-main .gi-scene");
    expect(scene.x).toBeGreaterThanOrEqual(card?.x ?? 0);
    expect(scene.x + scene.width).toBeLessThanOrEqual((card?.x ?? 0) + (card?.width ?? 0));
    // Every frame and the whole flight are inside the drawing.
    const inside = await widget(page)
      .locator(".gi-main .gi-scene")
      .evaluate((el) => {
        const s = el.getBoundingClientRect();
        return [...el.querySelectorAll(".gi-frame, .gi-flight")].every((f) => {
          const b = f.getBoundingClientRect();
          return b.left >= s.left - 1 && b.right <= s.right + 1 && b.top >= s.top - 1;
        });
      });
    expect(inside).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });

  test("no WCAG 2.2 AA violations on a phone", async ({ page }) => {
    await page.goto(PATH);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-default-state-in-centimetres} */
test("in cm the readout, the marks and the foot line switch", async ({ page }) => {
  await page.goto(PATH);
  await expect(async () => {
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await expect(widget(page).locator(".gi-fit .u-cm")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(widget(page).locator(".gi-fit .u-cm")).toHaveText(
    "152.4 cm wide, about 71% of the sofa",
  );
  expect(await rows(page)).toEqual([
    "Frames: 3 × 16x20",
    "Group: 152.4 × 55.9 cm",
    "Top edge: 162.6 cm from the floor",
    "Above the sofa: 20.3 cm",
  ]);
  await expect(widget(page).locator(".gi-main .gi-pill .u-cm")).toHaveText(["152.4 cm", "20.3 cm"]);
  await expect(widget(page).locator(".fs-widget-foot .u-cm")).toHaveText(
    "Frames drawn at their outside size, with a 2.5 cm moulding and 7.6 cm apart, on a 243.8 cm (8 ft) wall.",
  );
  await expect(chip(page, "213.4 cm")).toHaveAttribute("aria-pressed", "true");
  await chip(page, "TV wall").click();
  await expect(chip(page, "165.1 cm")).toHaveAttribute("aria-pressed", "true");
});
