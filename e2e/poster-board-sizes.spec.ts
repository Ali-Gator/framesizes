import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PATH = "/poster-board-sizes";

const widget = (page: Page) => page.getByRole("region", { name: "Poster board layout grid" });
const chip = (page: Page, name: string) =>
  widget(page)
    .getByRole("group", { name: "Board" })
    .getByRole("button", { name: new RegExp(`^${name}\\b`) });
const box = async (page: Page, selector: string) => {
  const b = await widget(page).locator(selector).first().boundingBox();
  if (!b) throw new Error(`${selector} is not shown`);
  return b;
};

/** Opens the page and picks 48x36 once hydrated. */
async function open48(page: Page) {
  await page.goto(PATH);
  await chip(page, "48×36 tri-fold").click();
  await expect(widget(page).locator(".pb-name")).toHaveText("48x36 tri-fold board");
}
/** `window.print` stubbed: counts calls instead of opening the dialog. */
const stubPrint = (page: Page) =>
  page.evaluate(() => {
    const w = window as Window & { printed?: number };
    w.printed = 0;
    w.print = () => {
      w.printed = (w.printed ?? 0) + 1;
    };
  });
const printed = (page: Page) =>
  page.evaluate(() => (window as Window & { printed?: number }).printed ?? 0);

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-desktop} */
  test("Your board is right of the chips, the drawing under the chips", async ({ page }) => {
    await open48(page);
    const chips = await box(page, ".ps-chips");
    const side = await box(page, ".mc-side");
    const draw = await box(page, ".pb-fig");
    expect(side.x).toBeGreaterThanOrEqual(chips.x + chips.width);
    expect(draw.y).toBeGreaterThanOrEqual(chips.y + chips.height);
    expect(draw.x + draw.width).toBeLessThanOrEqual(side.x);
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-tri-folds-readout} */
  test("picking 48x36 updates the readout", async ({ page }) => {
    await open48(page);
    const res = widget(page).locator(".pb-res");
    await expect(res.locator(".pb-size .u-in")).toHaveText("48 × 36 in open");
    await expect(res).toContainText("3 · 6 · 3 = 12");
    await expect(res).toContainText("Upright on the side panels, sideways in the centre");
    await expect(res.getByRole("img")).toHaveAttribute(
      "aria-label",
      "48x36 tri-fold board folded, drawn to scale",
    );
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-phone} */
  test("the chips scroll in one row, Your board is under the drawing", async ({ page }) => {
    await open48(page);
    const row = widget(page).locator(".ps-chips");
    const tops = await row
      .locator("button")
      .evaluateAll((bs) => [...new Set(bs.map((b) => Math.round(b.getBoundingClientRect().top)))]);
    expect(tops).toHaveLength(1);
    const scroll = await row.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
    expect(scroll.sw).toBeGreaterThan(scroll.cw);
    const draw = await box(page, ".pb-fig");
    const side = await box(page, ".mc-side");
    expect(side.y).toBeGreaterThanOrEqual(draw.y + draw.height);
    const svg = await box(page, ".pb-stage svg");
    const card = await widget(page).boundingBox();
    expect(svg.x + svg.width).toBeLessThanOrEqual((card?.x ?? 0) + (card?.width ?? 0));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });
});

test.describe("printing", () => {
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-print-without-print-layout} */
  test("a print from the browser's menu prints the page as usual", async ({ page }) => {
    await page.goto(PATH);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
    await expect(page.locator(".pb-printcopy")).toHaveCount(0);
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-only-the-letter-page-prints} */
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-48x36-tri-fold-printout} */
  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-printing-again} */
  test("Print layout prints only the Letter page, one page, on every press", async ({
    page,
    browserName,
  }) => {
    await open48(page);
    await stubPrint(page);
    const button = widget(page).getByRole("button", { name: "Print layout" });
    await button.click();
    expect(await printed(page)).toBe(1);
    const preview = widget(page).locator(".pb-preview");
    await expect(preview.getByRole("img")).toHaveAttribute(
      "aria-label",
      "Print layout: 48x36 tri-fold board on a sideways Letter page at 1:5",
    );
    await expect(preview.locator("figcaption .u-in")).toHaveText(
      "Sideways Letter page at 1:5. The board prints 9.6 × 7.2 in inside the ½ in margin.",
    );
    await expect(preview).toContainText("framesizes.app · 48x36 tri-fold board, open");
    await expect(preview).toContainText("1 in on this page = 5 in on the board");

    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".pb-printcopy svg")).toBeVisible();
    for (const hidden of ["header", "h1", "footer", ".pb-preview"])
      await expect(page.locator(hidden).first()).toBeHidden();

    if (browserName === "chromium") {
      const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true });
      const pages = pdf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) ?? [];
      expect(pages).toHaveLength(1);
    }

    await page.emulateMedia({ media: "screen" });
    await button.click();
    expect(await printed(page)).toBe(2);
    await expect(preview).toBeVisible();
  });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-printout-in-centimetres} */
  test("the preview in cm", async ({ page }) => {
    await open48(page);
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await stubPrint(page);
    await widget(page).getByRole("button", { name: "Print layout" }).click();
    const preview = widget(page).locator(".pb-preview");
    await expect(preview).toContainText("1 cm on this page = 5 cm on the board");
    await expect(preview.locator(".pb-bar.u-cm .pb-tk")).toHaveText(["0", "10 cm", "20 cm"]);
    await expect(preview.locator(".pb-pn.u-cm")).toHaveText(
      "Pages 21.6 × 27.9 cm · 1.3 cm gaps and edges · title in the top 10.2 cm",
    );
    await expect(preview.locator("figcaption .u-cm")).toHaveText(
      "Sideways Letter page at 1:5. The board prints 24.4 × 18.3 cm inside the 1.3 cm margin.",
    );
    // The widget's own lengths follow too; the chips and the scale do not.
    await expect(widget(page).locator(".pb-size .u-cm")).toHaveText("121.9 × 91.4 cm open");
    await expect(widget(page).locator(".pb-res")).toContainText("1:5");
    await expect(chip(page, "48×36 tri-fold")).toBeVisible();
  });
});

const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]) {
  /** {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-widget-lays-out-for-desktop-and-phone} */
  test(`no WCAG 2.2 AA violations at ${viewport.width}px, the preview open`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open48(page);
    await stubPrint(page);
    await widget(page).getByRole("button", { name: "Print layout" }).click();
    await expect(widget(page).locator(".pb-preview")).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual(
      [],
    );
  });
}

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-phone} */
test("no horizontal overflow at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open48(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
