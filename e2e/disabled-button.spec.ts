import { join } from "node:path";

import { expect, type Locator, type Page, test } from "@playwright/test";

const PNG = join(import.meta.dirname, "fixtures", "photo-6000x4000.png");
const pick = (page: Page) => page.locator('main input[type="file"]').setInputFiles(PNG);

/** Runs in the page: a picked file never finishes opening. */
const holdDecode = () => {
  HTMLImageElement.prototype.decode = () => new Promise<void>(() => {});
};

const fill = (button: Locator) => button.evaluate((el) => getComputedStyle(el).backgroundColor);
/** The fill with the pointer over it. Reduced motion (below) turns its transition off. */
async function hoveredFill(button: Locator) {
  await button.hover();
  await expect.poll(() => button.evaluate((el) => el.matches(":hover"))).toBe(true);
  return fill(button);
}

// Soft checks, so a failing opacity does not hide the fill.
async function looksDisabled(button: Locator) {
  await expect(button).toBeDisabled();
  await expect.soft(button).toHaveCSS("opacity", "0.45");
  await expect.soft(button).toHaveCSS("cursor", "not-allowed");
}
async function keepsItsFill(button: Locator) {
  const rest = await fill(button);
  expect.soft(await hoveredFill(button), "fill under the pointer").toBe(rest);
}

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

/** {@link openspec/specs/site-shell/spec.md#scenario-choosing-a-photo-while-a-file-opens} */
for (const [path, name] of [
  ["/dpi-checker", "Choose a photo"],
  ["/photo-print-sizes", "Choose a photo"],
  ["/frame-mockup", "Choose a JPEG or PNG"],
  ["/change-dpi", "Choose a photo"],
] as const) {
  test(`${path}: "${name}" looks disabled while a file opens`, async ({ page }) => {
    await page.addInitScript(holdDecode);
    await page.goto(path);
    await pick(page);
    const button = page.getByRole("button", { name });
    await looksDisabled(button);
    await keepsItsFill(button);
    /** {@link openspec/specs/site-shell/spec.md#requirement-a-disabled-button-looks-disabled} */
    await page.mouse.down();
    await expect.soft(button).toHaveCSS("transform", "none");
  });
}

/**
 * The sample's button is primary, with no hover fill to lose; after a pick it is secondary.
 * {@link openspec/specs/site-shell/spec.md#scenario-choosing-a-photo-while-a-file-opens}
 */
test("/change-dpi: a second file opens", async ({ page }) => {
  await page.goto("/change-dpi");
  await pick(page);
  const button = page.getByRole("button", { name: "Choose another photo" });
  await expect(button).toBeEnabled();
  await page.evaluate(holdDecode);
  await pick(page);
  await looksDisabled(button);
  await keepsItsFill(button);
});

/** {@link openspec/specs/site-shell/spec.md#scenario-the-mockup-while-its-png-is-made} */
test('/frame-mockup: "Making your PNG…" looks disabled', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.toBlob = () => {};
  });
  await page.goto("/frame-mockup");
  await page.getByRole("button", { name: "Download PNG" }).click();
  await looksDisabled(page.getByRole("button", { name: "Making your PNG…" }));
});

/** {@link openspec/specs/site-shell/spec.md#scenario-a-download-that-waits-for-a-valid-dpi} */
test("/change-dpi: the download looks disabled at 0 DPI", async ({ page }) => {
  await page.goto("/change-dpi");
  await pick(page);
  const button = page.locator(".q3-get");
  await expect(button).toBeEnabled();
  await page.getByLabel("Other DPI").fill("0");
  await looksDisabled(button);
});

/** {@link openspec/specs/site-shell/spec.md#requirement-a-disabled-button-looks-disabled} */
test("a link in the button style keeps its hover fill", async ({ page }) => {
  await page.goto("/gallery-wall-ideas");
  const link = page.locator("a.fs-btn-secondary").first();
  const rest = await fill(link);
  expect(await hoveredFill(link)).not.toBe(rest);
});

/**
 * Only the extension marks a button this way; the rule is shared.
 * {@link openspec/specs/site-shell/spec.md#requirement-a-disabled-button-looks-disabled}
 */
test('a button marked aria-disabled="true" looks disabled and does not press in', async ({
  page,
}) => {
  await page.goto("/dpi-checker");
  const button = page.getByRole("button", { name: "Choose a photo" });
  await button.evaluate((el) => el.setAttribute("aria-disabled", "true"));
  await looksDisabled(button);
  await keepsItsFill(button);
  await page.mouse.down();
  await expect(button).toHaveCSS("transform", "none");
});
