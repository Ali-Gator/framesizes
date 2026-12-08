import { expect, test } from "@playwright/test";

const PATH = "/how-big-is-8x10";
const PHONE = { width: 412, height: 823 };
const DESKTOP = { width: 1280, height: 800 };

test.describe("before hydration", () => {
  test.use({ javaScriptEnabled: false });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-phone-paint-before-hydration} */
  test("a phone paints only the phone layout", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(PATH);
    await expect(page.locator(".as-phone")).toBeVisible();
    await expect(page.locator(".as-desk")).toHaveCSS("display", "none");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-desktop-paint-before-hydration} */
  test("a desktop paints only the desktop layout", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(PATH);
    await expect(page.locator(".as-desk")).toBeVisible();
    await expect(page.locator(".as-phone")).toHaveCSS("display", "none");
  });
});

test.describe("with JavaScript", () => {
  /** {@link openspec/specs/actual-size/spec.md#scenario-a-plain-load} */
  for (const [viewport, gone] of [
    [PHONE, ".as-desk"],
    [DESKTOP, ".as-phone"],
  ] as const) {
    test(`a plain load shifts at most 0.1 at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        (window as unknown as { __cls: number }).__cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number;
            hadRecentInput: boolean;
          })[]) {
            if (!entry.hadRecentInput)
              (window as unknown as { __cls: number }).__cls += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto(PATH);
      // Hydrated: only the layout `useScreen` picked is still in the DOM.
      await expect(page.locator(gone)).toHaveCount(0);
      await page.waitForTimeout(500);
      expect(
        await page.evaluate(() => (window as unknown as { __cls: number }).__cls),
      ).toBeLessThanOrEqual(0.1);
    });
  }
});
