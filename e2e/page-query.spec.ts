import { expect, type Page, test } from "@playwright/test";

const Q1 = "/pixels-to-inches";
const Q2 = "/dpi-checker";
const Q3 = "/change-dpi";
const PH2 = "/art-print-sizes";

const q1 = (page: Page) => page.locator("section.q1");
const q1Chip = (page: Page, dpi: number) =>
  q1(page).getByRole("button", { name: String(dpi), exact: true });
const q3 = (page: Page) => page.getByRole("region", { name: "Change the DPI of an image" });
const PRESSED = ["aria-pressed", "true"] as const;

type Marked = { __marked?: boolean };
/** Follows a link on the page. The mark on `window` is gone after a full load. */
async function follow(page: Page, path: string) {
  await page.evaluate(() => void ((window as Marked).__marked = true));
  await page.locator(`a[href="${path}"]:visible`).first().click();
}
const noFullLoad = async (page: Page) =>
  expect(await page.evaluate(() => (window as Marked).__marked)).toBe(true);
/** Lets the opened widget's effects run: before them, field and address can both be right. */
const settle = (page: Page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 200))));

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-link-to-another-tool} */
test("Q3 at 150 DPI, then a link to Q1: Q1 opens at 300 DPI, no query", async ({ page }) => {
  await page.goto(`${Q3}?dpi=150`);
  await expect(q3(page).getByRole("button", { name: "150", exact: true })).toHaveAttribute(
    ...PRESSED,
  );
  await follow(page, Q1);
  await expect(q1(page)).toBeVisible();
  await settle(page);
  await expect(q1Chip(page, 300)).toHaveAttribute(...PRESSED);
  await expect(page).toHaveURL(Q1);
  await noFullLoad(page);
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-link-to-another-tool} */
test("Q2 with typed pixels, then a link to Q1: Q1 opens on its defaults", async ({ page }) => {
  await page.goto(`${Q2}?px=1200x1800`);
  await expect(page.locator("main").getByLabel("Width", { exact: true }).first()).toHaveValue(
    "1200",
  );
  await follow(page, Q1);
  await expect(q1(page)).toBeVisible();
  await settle(page);
  await expect(q1(page).getByLabel("Width")).toHaveValue("1800");
  await expect(q1(page).getByLabel("Height")).toHaveValue("600");
  await expect(page).toHaveURL(Q1);
  await noFullLoad(page);
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-back-to-a-page-with-a-query} */
test("Q1 at 72.5 DPI, a link to Q3, then Back: address and field as left", async ({ page }) => {
  await page.goto(`${Q1}?px=1800x600&dpi=72.5`);
  await expect(q1(page).getByLabel("Other DPI")).toHaveValue("72.5");
  await follow(page, Q3);
  await expect(q3(page)).toBeVisible();
  await settle(page);
  await page.goBack();
  await expect(q1(page)).toBeVisible();
  await settle(page);
  await expect(q1(page).getByLabel("Other DPI")).toHaveValue("72.5");
  await expect(page).toHaveURL(`${Q1}?px=1800x600&dpi=72.5`);
  await noFullLoad(page);
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-back-to-the-chart-from-the-art-prints} */
test("the chart at 11x14, a link to the art prints, then Back: 11x14 checked", async ({ page }) => {
  const size = page.locator("tbody").getByRole("radio", { name: "11 × 14 in", exact: true });
  await page.goto("/?size=11x14");
  await expect(size).toBeChecked();
  await follow(page, PH2);
  await expect(page).toHaveURL(new RegExp(PH2));
  await expect(size).toHaveCount(0);
  await settle(page);
  await page.goBack();
  await expect(size).toBeVisible();
  await settle(page);
  await expect(size).toBeChecked();
  await expect(page).toHaveURL("/?size=11x14");
  await noFullLoad(page);
});
