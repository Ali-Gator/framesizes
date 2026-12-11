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
      // Read once the fonts are in and two frames have painted, then a short settle, so the
      // observer has been handed every late shift.
      const cls = await page.evaluate(async () => {
        await document.fonts.ready;
        for (let i = 0; i < 2; i++) await new Promise((done) => requestAnimationFrame(done));
        await new Promise((done) => setTimeout(done, 100));
        return (window as unknown as { __cls: number }).__cls;
      });
      expect(cls).toBeLessThanOrEqual(0.1);
    });
  }
});

test.describe("on a 375 × 812 phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, screen: { width: 375, height: 812 } });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-the-screen-cannot-have} */
  test("the screen-size note appears without moving the button under it", async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole("button", { name: "See 8x10 at actual size" }).click();
    await page.getByRole("button", { name: "No card? Pick your screen size" }).click();
    const use = page.getByRole("button", { name: /^Use .+ in$/ });
    // The button's top inside the viewer, so a late scroll of the step doesn't count as a move.
    const top = () =>
      use.evaluate(
        (el) =>
          el.getBoundingClientRect().top -
          (el.closest("section.as")?.getBoundingClientRect().top ?? Number.NaN),
      );
    const before = await top();
    expect(before).toBeGreaterThan(0);
    await page.getByRole("spinbutton").fill("50");
    await page.getByRole("spinbutton").press("Enter");
    await expect(page.locator(".as-diag-note")).toHaveText(/^This screen can't be 50 in\./);
    expect(await top()).toBe(before);
  });
});
