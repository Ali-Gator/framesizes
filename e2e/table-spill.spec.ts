import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 800 } });

/** Every `.fs-table` cell, headers included, and every `.fs-table-wrap` that is wider than its box. */
async function spills(page: Page, path: string) {
  const out: string[] = [];
  for (const unit of ["in", "cm"] as const) {
    await page.goto(path);
    await page.evaluate((stored) => localStorage.setItem("unit", stored), unit);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-unit", unit);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.locator(".fs-table").count(), "a size table").toBeGreaterThan(0);
    const found = await page.evaluate(() => {
      const wide = (el: Element) => el.scrollWidth > el.clientWidth;
      const say = (el: Element, what: string, text: string) =>
        `${what} "${text.replace(/\s+/g, " ").trim()}" ${el.scrollWidth} > ${el.clientWidth}`;
      return [
        ...[...document.querySelectorAll(".fs-table th, .fs-table td")]
          .filter(wide)
          .map((c) => say(c, c.tagName.toLowerCase(), (c as HTMLElement).innerText)),
        ...[...document.querySelectorAll(".fs-table-wrap")]
          .filter(wide)
          .map((w) => say(w, "wrap of", w.querySelector("caption")?.textContent ?? "")),
      ];
    });
    out.push(...found.map((s) => `${unit}: ${s}`));
  }
  return out;
}

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-the-size-table-at-1280} */
test("no cell of F1's size table spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/")).toEqual([]);
});

/** {@link openspec/specs/frames-on-wall/spec.md#scenario-the-wall-table-at-1280} */
test("no cell of F2's wall table spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/frame-sizes-on-wall")).toEqual([]);
});

/** {@link openspec/specs/measure-frame/spec.md#scenario-the-dimensions-table-at-1280} */
test("no cell of F4's dimensions table spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/measure-picture-frame")).toEqual([]);
});

/** {@link openspec/specs/frame-mat-calculator/spec.md#scenario-the-mat-board-table-at-1280} */
test("no cell of F5's mat board table spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/frame-mat-calculator")).toEqual([]);
});

/** {@link openspec/specs/poster-frame-sizes/spec.md#scenario-the-chart-table-at-1280} */
test("no cell of F6's chart table spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/poster-frame-sizes")).toEqual([]);
});

/** {@link openspec/specs/gallery-wall-planner/spec.md#scenario-the-template-table-on-a-desktop-screen} */
test("no cell of G1's template table spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/gallery-wall-planner")).toEqual([]);
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-no-cell-spills-at-1280} */
test("no cell of Q1's pixels to inches chart spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/pixels-to-inches")).toEqual([]);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-table-on-desktop} */
test("no cell of Q2's checker or resolution table spills at 1280, in inches or cm", async ({
  page,
}) => {
  expect(await spills(page, "/dpi-checker")).toEqual([]);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-table-at-every-width} */
test("no cell of Q3's four DPIs table spills at 1280, in inches or cm", async ({ page }) => {
  expect(await spills(page, "/change-dpi")).toEqual([]);
});

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-chart-lists-every-canvas-size} */
test("no cell of C1's chart or French table spills at 1280, in inches or cm", async ({ page }) => {
  // A group's row header runs over the empty cells beside it on purpose.
  const group = /: th "(Small|Medium|Large|Square|Panoramic)\. /;
  expect((await spills(page, "/canvas-sizes")).filter((s) => !group.test(s))).toEqual([]);
});
