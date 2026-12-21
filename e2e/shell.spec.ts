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
      await expect(nav.getByRole("link")).toHaveCount(5);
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
