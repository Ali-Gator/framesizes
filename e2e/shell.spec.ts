import { expect, test } from "@playwright/test";

/** {@link openspec/specs/site-shell/spec.md#scenario-the-home-page-is-opened} */
test("the home page renders inside the shell", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByRole("banner");
  await expect(banner).toHaveCount(1);
  await expect(banner.getByRole("link", { name: "framesizes.app home" })).toHaveAttribute(
    "href",
    "/",
  );
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
});

/** {@link openspec/specs/site-shell/spec.md#scenario-every-hub-link-shows-beside-the-language-button} */
for (const path of [
  "/extensions/gallery-wall-layout-generator",
  "/de/extensions/gallery-wall-layout-generator",
]) {
  for (const width of [900, 960, 1024]) {
    test(`every hub link shows in the header of ${path} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "Hubs" });
      await expect(nav.getByRole("link")).toHaveCount(6);
      expect(await nav.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      const outer = await nav.boundingBox();
      for (const link of await nav.getByRole("link").all()) {
        const b = await link.boundingBox();
        expect(b, await link.innerText()).not.toBeNull();
        expect(b?.x ?? 0).toBeGreaterThanOrEqual(outer?.x ?? 0);
        expect((b?.x ?? 0) + (b?.width ?? 0)).toBeLessThanOrEqual(
          (outer?.x ?? 0) + (outer?.width ?? 0) + 0.5,
        );
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBe(0);
    });
  }
}

const LANGUAGE_PAGES = ["", "/de", "/pt-br", "/pt-pt"].map(
  (prefix) => `${prefix}/extensions/gallery-wall-layout-generator`,
);

/**
 * {@link openspec/specs/site-shell/spec.md#scenario-six-hub-links-beside-the-language-button}
 * {@link openspec/specs/site-shell/spec.md#scenario-six-hub-links-on-a-page-without-the-language-button}
 */
for (const { path, widths, oneRow } of [
  ...LANGUAGE_PAGES.map((path) => ({
    path,
    widths: [600, 900, 1024, 1119, 1120, 1280],
    oneRow: 1120,
  })),
  { path: "/", widths: [600, 1023, 1024, 1280], oneRow: 1024 },
]) {
  test(`six hub links on one line of ${path}, on the logo's row from ${oneRow}`, async ({
    page,
  }) => {
    await page.goto(path);
    const nav = page.getByRole("navigation", { name: "Hubs" });
    const logo = page.getByRole("banner").getByRole("link", { name: "framesizes.app home" });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => document.fonts.ready);
      const outer = await nav.boundingBox();
      const mark = await logo.boundingBox();
      const boxes = await nav.getByRole("link").evaluateAll((links) =>
        links.map((l) => {
          const b = l.getBoundingClientRect();
          return { top: b.top, left: b.left, right: b.right };
        }),
      );
      expect(boxes, `links at ${width}`).toHaveLength(6);
      expect(new Set(boxes.map((b) => b.top)).size, `lines at ${width}`).toBe(1);
      for (const b of boxes) {
        expect(b.left, `left at ${width}`).toBeGreaterThanOrEqual(outer?.x ?? 0);
        expect(b.right, `right at ${width}`).toBeLessThanOrEqual(
          (outer?.x ?? 0) + (outer?.width ?? 0) + 0.5,
        );
      }
      const below = (outer?.y ?? 0) >= (mark?.y ?? 0) + (mark?.height ?? 0);
      expect(below, `below the logo at ${width}`).toBe(width < oneRow);
      expect(await nav.evaluate((el) => el.scrollWidth - el.clientWidth), `nav at ${width}`).toBe(
        0,
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
        `page at ${width}`,
      ).toBe(0);
    }
    // A scrollbar that takes room (Windows): the media query still sees the full width.
    await page.setViewportSize({ width: oneRow, height: 800 });
    await page.addStyleTag({ content: "html { padding-right: 15px }" });
    expect(await nav.evaluate((el) => el.scrollWidth - el.clientWidth), "with a scrollbar").toBe(0);
  });
}
