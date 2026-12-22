import { expect, test, type Locator } from "@playwright/test";

const PHONE = { width: 390, height: 844 };
const FADED = { more: "56px", masked: true };

/** The box's fade: `--fs-more` is its width, and the mask that draws it. */
const fade = (box: Locator) =>
  box.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      more: style.getPropertyValue("--fs-more"),
      masked: style.maskImage.startsWith("linear-gradient(to left"),
    };
  });

/** How far the table scrolls in its box. */
const overflow = (box: Locator) => box.evaluate((el) => el.scrollWidth - el.clientWidth);

/** Scrolls the box to a share of its way (1 is the right end) and waits for the fade to follow. */
const scrollTo = (box: Locator, share: number) =>
  box.evaluate(async (el, s) => {
    el.scrollLeft = (el.scrollWidth - el.clientWidth) * s;
    // The style follows the scroll on a later frame.
    for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
  }, share);

test.describe("at 390", () => {
  test.use({ viewport: PHONE });

  /** {@link openspec/specs/site-shell/spec.md#scenario-a-wide-table-before-and-during-the-scroll} */
  test("P1's chart fades at rest and half way", async ({ page }) => {
    await page.goto("/poster-sizes");
    const box = page.locator(".fs-table-wrap");
    // More than two fades of scroll, so half way is still clear of the last 56 px.
    expect(await overflow(box)).toBeGreaterThan(112);
    await expect.poll(() => fade(box)).toEqual(FADED);
    await scrollTo(box, 0.5);
    await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect.poll(() => fade(box)).toEqual(FADED);
  });

  /** {@link openspec/specs/site-shell/spec.md#scenario-a-wide-table-at-its-end} */
  test("P1's chart shows no fade at its end, and its last column whole", async ({ page }) => {
    await page.goto("/poster-sizes");
    const box = page.locator(".fs-table-wrap");
    await scrollTo(box, 1);
    await expect.poll(async () => (await fade(box)).more).toBe("0px");
    const cut = await box.evaluate((el) =>
      [...el.querySelectorAll("tr")].flatMap((row) => {
        const last = row.cells[row.cells.length - 1] as HTMLTableCellElement;
        const text = document.createRange();
        text.selectNodeContents(last);
        const over = text.getBoundingClientRect().right - el.getBoundingClientRect().right;
        return over > 0 ? [`"${last.innerText}" is cut by ${over.toFixed(1)} px`] : [];
      }),
    );
    expect(cut).toEqual([]);
  });

  /** {@link openspec/specs/site-shell/spec.md#scenario-a-wide-table-with-keyboard-focus} */
  test("P1's chart drops the fade for its focus ring", async ({ page }) => {
    await page.goto("/poster-sizes");
    const box = page.locator(".fs-table-wrap");
    await expect.poll(() => fade(box)).toEqual(FADED);
    const focused = () => box.evaluate((el) => el === document.activeElement);
    for (let i = 0; i < 100 && !(await focused()); i++) await page.keyboard.press("Tab");
    expect(await focused(), "the box has focus").toBe(true);
    await expect(box).toHaveCSS("mask-image", "none");
    await expect(box).toHaveCSS("outline-style", "solid");
    await expect(box).toHaveCSS("outline-width", "2px");
    // The ring is drawn 2 px outside the box: its sides stay on the screen.
    const at = await box.boundingBox();
    expect(at?.x).toBeGreaterThanOrEqual(4);
    expect((at?.x ?? 0) + (at?.width ?? 0)).toBeLessThanOrEqual(PHONE.width - 4);
  });

  /** {@link openspec/specs/site-shell/spec.md#scenario-the-privacy-policys-table} */
  test("the Privacy Policy's table fades until its end", async ({ page }) => {
    await page.goto("/privacy-policy");
    const box = page.getByRole("region", { name: "Data table, scrolls sideways" });
    await expect.poll(() => fade(box)).toEqual(FADED);
    await scrollTo(box, 1);
    await expect.poll(async () => (await fade(box)).more).toBe("0px");
  });
});

/** {@link openspec/specs/site-shell/spec.md#scenario-a-table-that-fits} */
for (const [path, viewport] of [
  ["/poster-sizes", { width: 1280, height: 800 }],
  ["/", PHONE],
  ["/pixels-to-inches", PHONE],
] as const)
  test(`a table that fits shows no fade: ${path} at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(path);
    const box = page.locator(".fs-table-wrap");
    expect(await overflow(box)).toBe(0);
    await expect.poll(async () => (await fade(box)).more).toBe("0px");
  });
