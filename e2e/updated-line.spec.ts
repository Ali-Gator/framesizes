import { expect, type Page, test } from "@playwright/test";

import { sitemapEntries } from "../apps/web/src/lib/seo";
import { builtPage } from "../apps/web/src/lib/site-map";

const X1 = "/extensions/gallery-wall-layout-generator";

/** Every "updated" `time` in the server HTML's `main` (no JavaScript run), scripts dropped. */
async function updatedLine(page: Page, path: string) {
  const response = await page.request.get(path);
  expect(response.status(), path).toBe(200);
  return page.evaluate(
    (source) => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      const main = doc.querySelector("main");
      main?.querySelectorAll("script").forEach((s) => s.remove());
      const text = (el: Element | null | undefined) =>
        el?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const times = [...(main?.querySelectorAll("time") ?? [])];
      const related = [...(main?.querySelectorAll("h2") ?? [])].find(
        (h) => text(h) === "Related tools",
      );
      const time = times[0];
      return {
        times: times.map((t) => ({
          datetime: t.getAttribute("datetime"),
          line: text(t.parentElement),
        })),
        date: text(time),
        lang: time?.closest("[lang]")?.getAttribute("lang"),
        mainEnd: text(main).slice(-60),
        afterRelated:
          !!related &&
          !!time &&
          !!(related.compareDocumentPosition(time) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    },
    await response.text(),
  );
}

/** {@link openspec/specs/seo-base/spec.md#scenario-every-live-page-carries-the-line} */
for (const entry of sitemapEntries()) {
  const path = new URL(entry.url).pathname;
  test(`${path} holds one "Updated" time with its site map date`, async ({ page }) => {
    const html = await updatedLine(page, path);
    expect(html.times).toHaveLength(1);
    expect(html.times[0]?.datetime).toBe(entry.lastModified);
    const line = html.times[0]?.line ?? "";
    // A translated X1 writes the line in its language, with the year in digits 0–9.
    if (/^\/[a-z-]+\/extensions\//.test(path)) {
      expect(line).not.toMatch(/^Updated /);
      expect(line).toContain(String(entry.lastModified).slice(0, 4));
    } else expect(line).toMatch(/^Updated /);
  });
}

/** {@link openspec/specs/seo-base/spec.md#scenario-a-tool-pages-date} */
test("on F5 the line is the last text in main, after Related tools", async ({ page }) => {
  const html = await updatedLine(page, "/frame-mat-calculator");
  expect(html.times[0]?.datetime).toBe(builtPage("F5").seo.lastModified);
  expect(html.date).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
  expect(html.mainEnd.endsWith(`Updated ${html.date}`)).toBe(true);
  expect(html.afterRelated).toBe(true);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-a-translated-versions-date} */
test("the Russian and Arabic lines are in their language, Gregorian, digits 0–9", async ({
  page,
}) => {
  const date = builtPage("X1").seo.lastModified;
  for (const [code, prefix] of [
    ["ru", "Обновлено "],
    ["ar", "آخر تحديث: "],
  ] as const) {
    const html = await updatedLine(page, `/${code}${X1}`);
    expect(html.times, code).toHaveLength(1);
    expect(html.times[0]?.datetime, code).toBe(date);
    expect(html.lang, code).toBe(code);
    expect(html.times[0]?.line.startsWith(prefix), code).toBe(true);
    expect(html.date, code).toContain(date.slice(0, 4));
    expect(html.date, code).not.toMatch(/[^\P{Nd}0-9]/u);
  }
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-line-shows-in-both-modes-of-x1} */
test("X1 in pin mode shows the line", async ({ page }) => {
  await page.goto(`${X1}?pinned=0`);
  await expect(page.getByRole("heading", { name: "Pin it to your toolbar" })).toBeVisible();
  await expect(page.locator("main time")).toBeVisible();
  await expect(page.locator("main time")).toHaveAttribute(
    "datetime",
    builtPage("X1").seo.lastModified,
  );
});
