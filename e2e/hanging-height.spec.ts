import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PATH = "/how-high-to-hang-pictures";
const MARKER = "data-unit-pending";

const widget = (page: Page) =>
  page.getByRole("region", { name: "How high to hang a picture on the wall" });
const field = (page: Page, name: string) => widget(page).getByLabel(name, { exact: true });
const tab = (page: Page, name: string) =>
  widget(page).locator(".hg-tab", { has: page.locator(".hg-tab-k", { hasText: name }) });
const nail = (page: Page) => widget(page).locator(".hg-value");
const box = async (page: Page, selector: string) => {
  const b = await widget(page).locator(selector).first().boundingBox();
  if (!b) throw new Error(`${selector} is not shown`);
  return b;
};
/** The rows in the unit shown. */
const rows = (page: Page) =>
  widget(page)
    .locator(".hg-rows > div")
    .evaluateAll((divs) =>
      divs.map((d) => {
        const dd = d.querySelector("dd");
        const visible = [...(dd?.children ?? [])].find(
          (s) => getComputedStyle(s).display !== "none",
        );
        return `${d.querySelector("dt")?.textContent}: ${visible?.textContent}`;
      }),
    );

/** Opens a group on a phone, again until hydration takes the click. */
async function openTab(page: Page, name: string) {
  await expect(async () => {
    await tab(page, name).click();
    await expect(tab(page, name)).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
}
/** The drawing's pills (in inches) and dimension lines that are not wholly inside the stage. */
const cut = (page: Page) =>
  widget(page)
    .locator(".hg-stage")
    .evaluate((stage) => {
      const s = stage.getBoundingClientRect();
      return [...stage.querySelectorAll(".hg-pill, .hg-dim")]
        .filter((e) => {
          const b = e.getBoundingClientRect();
          return (
            b.left < s.left - 0.5 ||
            b.right > s.right + 0.5 ||
            b.top < s.top - 0.5 ||
            b.bottom > s.bottom + 0.5
          );
        })
        .map((e) =>
          e.matches(".hg-pill")
            ? (e.querySelector(".u-in")?.textContent ?? e.textContent)
            : e.outerHTML,
        );
    });
const pills = (page: Page) => widget(page).locator(".hg-world .hg-pill .u-in");

/** Types a 2 in drop, again until hydration takes it. */
async function typeDrop(page: Page) {
  await expect(async () => {
    await field(page, "Drop").fill("2");
    await expect(nail(page).locator(".u-in")).toHaveText("66 in", { timeout: 1000 });
  }).toPass();
}

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-desktop} */
  test("the fields are left of the drawing, every group shows, no group buttons", async ({
    page,
  }) => {
    await page.goto(PATH);
    const height = await field(page, "Height").boundingBox();
    const drawing = await box(page, ".hg-stage");
    expect(height?.x ?? Infinity).toBeLessThan(drawing.x);
    for (const legend of ["Where it hangs", "The frame", "The hanger", "The ceiling"]) {
      await expect(widget(page).locator("legend", { hasText: legend })).toBeVisible();
    }
    await expect(widget(page).locator(".hg-tab").first()).toBeHidden();
    await typeDrop(page);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-frame-wider-than-the-desktop-wall} */
  test("a 160 in frame keeps its measuring line and pills on the stage", async ({ page }) => {
    await page.goto(PATH);
    await expect(async () => {
      await field(page, "Height").fill("24");
      await expect(pills(page).nth(1)).toHaveText("Top 69 in", { timeout: 1000 });
    }).toPass();
    await field(page, "Width").fill("160");
    await expect(pills(page)).toHaveText(["Centre 57 in", "Top 69 in", "Bottom 45 in"]);
    await expect.poll(() => cut(page)).toEqual([]);
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-phone} */
  test("the drawing, the group buttons, the open Hanger group, then the answer", async ({
    page,
  }) => {
    await page.goto(PATH);
    await typeDrop(page);
    const drawing = await box(page, ".hg-stage");
    const tabs = await box(page, ".hg-tabs");
    expect(tabs.y).toBeGreaterThanOrEqual(drawing.y + drawing.height);
    await expect(tab(page, "Hanger")).toHaveAttribute("aria-expanded", "true");
    await expect(tab(page, "Hanger").locator(".hg-tab-v .u-in")).toHaveText("2 in drop");
    await expect(tab(page, "Frame").locator(".hg-tab-v .u-in")).toHaveText("22 in");
    await expect(tab(page, "Where").locator(".hg-tab-v .u-in")).toHaveText("Open wall");
    await expect(tab(page, "Ceiling").locator(".hg-tab-v .u-in")).toHaveText("8 ft");
    await expect(field(page, "Drop")).toBeVisible();
    await expect(field(page, "Height")).toBeHidden();
    const drop = await field(page, "Drop").boundingBox();
    const answer = await box(page, ".hg-ans");
    expect(answer.y).toBeGreaterThanOrEqual((drop?.y ?? 0) + (drop?.height ?? 0));
    // The drawing's world is wider than the stage by design (design decision 3); the stage clips it.
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .filter((e) => !e.closest(".hg-world") && e.getBoundingClientRect().width > 390)
        .map((e) => e.className),
    );
    expect(wide).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-24x36-landscape-frame-on-a-phone} */
  test("a 24x36 landscape frame keeps its measuring line and pills on the stage", async ({
    page,
  }) => {
    await page.goto(PATH);
    await openTab(page, "Frame");
    await field(page, "Height").fill("24");
    await field(page, "Width").fill("36");
    await expect(pills(page)).toHaveText(["Centre 57 in", "Top 69 in", "Bottom 45 in"]);
    await expect.poll(() => cut(page)).toEqual([]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-96-in-frame-on-a-phone} */
  test("a 96 in frame on two D-rings keeps its measuring line and pills on the stage", async ({
    page,
  }) => {
    await page.goto(PATH);
    await openTab(page, "Hanger");
    await widget(page).getByRole("radio", { name: "Two D-rings" }).click();
    await field(page, "Drop").fill("2");
    await field(page, "Inset").fill("4");
    await openTab(page, "Frame");
    await field(page, "Height").fill("24");
    await field(page, "Width").fill("96");
    await expect(pills(page)).toHaveText(["67 in", "Top 69 in", "Bottom 45 in", "88 in apart"]);
    await expect.poll(() => cut(page)).toEqual([]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-stage-keeps-its-height} */
  test("the stage keeps its height and the Width field stays put as the width grows", async ({
    page,
  }) => {
    await page.goto(PATH);
    await openTab(page, "Hanger");
    await widget(page).getByRole("radio", { name: "Two D-rings" }).click();
    await field(page, "Drop").fill("2");
    await field(page, "Inset").fill("4");
    await openTab(page, "Frame");
    await field(page, "Height").fill("24");
    await field(page, "Width").fill("36");
    await expect(pills(page).first()).toHaveText("67 in");
    await expect.poll(() => cut(page)).toEqual([]);
    const stage = await box(page, ".hg-stage");
    const width = await field(page, "Width").boundingBox();
    await field(page, "Width").fill("96");
    await expect(pills(page).last()).toHaveText("88 in apart");
    await expect.poll(() => cut(page)).toEqual([]);
    expect((await box(page, ".hg-stage")).height).toBe(stage.height);
    expect((await field(page, "Width").boundingBox())?.y).toBe(width?.y);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-phone-another-group} */
  test("Where opens the place switch", async ({ page }) => {
    await page.goto(PATH);
    await expect(async () => {
      await tab(page, "Where").click();
      await expect(tab(page, "Where")).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
    }).toPass();
    await expect(tab(page, "Hanger")).toHaveAttribute("aria-expanded", "false");
    await expect(widget(page).getByRole("radio", { name: "On an open wall" })).toBeVisible();
    await expect(field(page, "Drop")).toBeHidden();
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-first-screen-on-a-phone} */
  test("the h1, the answer, the widget's title and the top of the drawing are in the first screen", async ({
    page,
  }) => {
    await page.goto(PATH);
    const els = [
      page.locator("h1"),
      page.locator("h1 ~ p").first(),
      widget(page).getByRole("heading", { name: "How high to hang a picture on the wall" }),
    ];
    for (const el of els) {
      const b = await el.boundingBox();
      expect((b?.y ?? Infinity) + (b?.height ?? 0)).toBeLessThanOrEqual(844);
    }
    expect((await box(page, ".hg-stage")).y).toBeLessThan(844);
  });

  test("no WCAG 2.2 AA violations on a phone", async ({ page }) => {
    await page.goto(PATH);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-to-centimetres-and-back} */
/** {@link openspec/specs/hanging-height/spec.md#scenario-the-answer-in-centimetres} */
test("in cm the fields, the answer, the rows and the pills switch, and back", async ({ page }) => {
  await page.goto(PATH);
  await typeDrop(page);
  await page.getByRole("radio", { name: "cm", exact: true }).click();
  await expect(field(page, "Height")).toHaveValue("55.9");
  await expect(field(page, "Drop")).toHaveValue("5.1");
  await expect(nail(page).locator(".u-cm")).toHaveText("167.6 cm");
  expect(await rows(page)).toEqual([
    "Top of the frame: 172.7 cm",
    "Centre: 144.8 cm",
    "Bottom: 116.8 cm",
    "Room under the ceiling: 71.1 cm",
  ]);
  await expect(widget(page).locator(".hg-world .hg-pill .u-cm")).toHaveText([
    "167.6 cm",
    "Top 172.7 cm",
    "Bottom 116.8 cm",
  ]);
  await expect(widget(page).getByRole("radio", { name: "8 ft" })).toBeVisible();
  await page.getByRole("radio", { name: "in", exact: true }).click();
  await expect(field(page, "Height")).toHaveValue("22");
  await expect(field(page, "Drop")).toHaveValue("2");
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-centimetres-stored} */
test("a stored cm keeps the root pending until Height reads 55.9", async ({ page }) => {
  let blocked = 0;
  await page.route("**/_next/static/**/*.js", (route) => {
    blocked++;
    return route.abort();
  });
  await page.addInitScript(() => localStorage.setItem("unit", "cm"));
  await page.goto(PATH);
  expect(blocked).toBeGreaterThan(0);
  await expect(page.locator("html")).toHaveAttribute(MARKER, "");
  expect(await field(page, "Height").evaluate((el) => getComputedStyle(el).color)).toBe(
    "rgba(0, 0, 0, 0)",
  );
  await page.unrouteAll();
  await page.goto(PATH);
  await expect(field(page, "Height")).toHaveValue("55.9");
  await expect(page.locator("html")).not.toHaveAttribute(MARKER);
});
