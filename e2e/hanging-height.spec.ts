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
    // On a phone the drawing's world can be wider than the stage (the approved crop); the stage clips it.
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .filter((e) => !e.closest(".hg-world") && e.getBoundingClientRect().width > 390)
        .map((e) => e.className),
    );
    expect(wide).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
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

/* BL-180, BL-182: the drawing's pills stay whole, inside the stage and apart. */

/** Opens a group on a phone, again until hydration takes the click. */
async function openTab(page: Page, name: string) {
  await expect(async () => {
    await tab(page, name).click();
    await expect(tab(page, name)).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
}
/** The frame's pills in inches. */
const framePills = (page: Page) => widget(page).locator(".hg-world .hg-pill .u-in");
/** On a desktop: types the frame's height, again until hydration takes it. */
async function typeHeight(page: Page, height: string, top: string) {
  await expect(async () => {
    await field(page, "Height").fill(height);
    await expect(framePills(page).nth(1)).toHaveText(top, { timeout: 1000 });
  }).toPass();
}
/** Switches the header to cm. */
const toCm = (page: Page) => page.getByRole("radio", { name: "cm", exact: true }).click();

interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}
/**
 * The stage's size and what is displayed on it, in px from its top left: each pill with its shown
 * unit's text and that text's lines, the measuring and nail marks, the frame, the lamp and plant.
 */
const scene = (page: Page) =>
  widget(page)
    .locator(".hg-stage")
    .evaluate((stage) => {
      const s = stage.getBoundingClientRect();
      const at = (e: Element): Box => {
        const b = e.getBoundingClientRect();
        return { l: b.left - s.left, t: b.top - s.top, r: b.right - s.left, b: b.bottom - s.top };
      };
      const shown = (e: Element) =>
        getComputedStyle(e).display !== "none" && e.getClientRects().length > 0;
      const pills = [...stage.querySelectorAll(".hg-pill")].filter(shown).map((p) => {
        const unit = [...p.querySelectorAll(".u-in, .u-cm")].find(shown) ?? p;
        // The text's lines: its text nodes grouped by where they sit.
        const rows: { top: number; text: string }[] = [];
        const walk = document.createTreeWalker(unit, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const t = n.textContent?.trim();
          if (!t) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          const top = range.getBoundingClientRect().top;
          const row = rows.find((x) => Math.abs(x.top - top) < 3);
          if (row) row.text = `${row.text} ${t}`;
          else rows.push({ top, text: t });
        }
        return {
          text: unit.textContent?.replace(/\s+/g, " ").trim() ?? "",
          lines: rows.sort((a, b) => a.top - b.top).map((x) => x.text),
          edge: p.matches(".is-line"),
          box: at(p),
        };
      });
      const one = (sel: string) => {
        const e = stage.querySelector(sel);
        return e && shown(e) ? at(e) : null;
      };
      return {
        w: s.width,
        h: s.height,
        pills,
        marks: [...stage.querySelectorAll(".hg-dim, .hg-nail")].map((e) => ({
          what: e.outerHTML,
          box: at(e),
        })),
        frame: one('[data-part="frame"] .hg-moulding'),
        floor: one(".hg-floor"),
        lamp: one(".hg-lamp"),
        plant: one(".hg-plant"),
      };
    });
type Scene = Awaited<ReturnType<typeof scene>>;
const pill = (sc: Scene, text: string) => sc.pills.find((p) => p.text === text);

/**
 * What breaks the rules: a pill, measuring line or nail not wholly inside the stage, or two pills
 * that overlap; the "57 in centre line" label, pinned to the stage's edge, may meet a pill.
 */
async function misfits(page: Page) {
  const sc = await scene(page);
  const out: string[] = [];
  const outside = (b: Box) => b.l < -0.5 || b.t < -0.5 || b.r > sc.w + 0.5 || b.b > sc.h + 0.5;
  for (const p of sc.pills) if (outside(p.box)) out.push(`cut: ${p.text}`);
  for (const m of sc.marks) if (outside(m.box)) out.push(`cut: ${m.what}`);
  const apart = sc.pills.filter((p) => !p.edge);
  apart.forEach((a, i) =>
    apart.slice(i + 1).forEach((b) => {
      const meet =
        a.box.l < b.box.r - 0.5 &&
        b.box.l < a.box.r - 0.5 &&
        a.box.t < b.box.b - 0.5 &&
        b.box.t < a.box.b - 0.5;
      if (meet) out.push(`overlap: ${a.text} / ${b.text}`);
    }),
  );
  return out;
}
/** The drawing's px per inch, from the frame's drawn width. */
const pxPerIn = (sc: Scene, inches: number) => ((sc.frame?.r ?? 0) - (sc.frame?.l ?? 0)) / inches;

test.describe("the pills at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-default-frame-in-cm-on-a-phone} */
  test("in cm the default frame's pills wrap, fit, sit left of the line and keep 100 in", async ({
    page,
  }) => {
    await page.goto(PATH);
    await openTab(page, "Frame");
    await toCm(page);
    await expect(field(page, "Height")).toHaveValue("55.9");
    await expect
      .poll(async () => (await scene(page)).pills.filter((p) => !p.edge).map((p) => p.lines))
      .toEqual([
        ["Centre", "144.8 cm"],
        ["Top", "172.7 cm"],
        ["Bottom", "116.8 cm"],
        ["8 ft ceiling"],
      ]);
    await expect.poll(() => misfits(page)).toEqual([]);
    const sc = await scene(page);
    const line = sc.marks[0]?.box;
    expect(pill(sc, "Centre 144.8 cm")?.box.r ?? Infinity).toBeLessThanOrEqual(
      (line?.l ?? 0) + 0.5,
    );
    expect(sc.w / pxPerIn(sc, 18)).toBeCloseTo(100, 0);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-centre-line-label-on-a-phone} */
  test("the dashed line is drawn without its label, and the caption names it", async ({ page }) => {
    await page.goto(PATH);
    // A flat line has no height, so Playwright calls it hidden: check its drawn width instead.
    const dashed = await box(page, '[data-part="centre-line"]');
    expect(dashed.width).toBeGreaterThan(0);
    await expect(widget(page).locator(".hg-pill.is-line")).toBeHidden();
    await expect(widget(page).locator(".hg-cap .u-in")).toContainText(
      "The dashed line is 57 in from the floor.",
    );
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-24x36-landscape-frame-on-a-phone} */
  for (const unit of ["in", "cm"] as const) {
    test(`a 24x36 landscape frame's pills fit and stay apart, in ${unit}`, async ({ page }) => {
      await page.goto(PATH);
      await openTab(page, "Frame");
      await field(page, "Height").fill("24");
      await field(page, "Width").fill("36");
      await expect(framePills(page)).toHaveText(["Centre 57 in", "Top 69 in", "Bottom 45 in"]);
      if (unit === "cm") {
        await toCm(page);
        await expect(widget(page).locator(".hg-world .hg-pill .u-cm")).toHaveText([
          "Centre 144.8 cm",
          "Top 175.3 cm",
          "Bottom 114.3 cm",
        ]);
      }
      await expect.poll(() => misfits(page)).toEqual([]);
    });
  }

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-96-in-wide-frame-on-two-d-rings-on-a-phone} */
  test("a 96 in frame on two D-rings shows more wall on the same stage, no lamp or plant", async ({
    page,
  }) => {
    await page.goto(PATH);
    await openTab(page, "Hanger");
    const before = await box(page, ".hg-stage");
    await widget(page).getByRole("radio", { name: "Two D-rings" }).click();
    await field(page, "Drop").fill("2");
    await field(page, "Inset").fill("4");
    await openTab(page, "Frame");
    await field(page, "Height").fill("24");
    await field(page, "Width").fill("96");
    await expect(framePills(page)).toHaveText([
      "67 in",
      "Top 69 in",
      "Bottom 45 in",
      "88 in apart",
    ]);
    await expect.poll(() => misfits(page)).toEqual([]);
    const sc = await scene(page);
    expect(sc.w / pxPerIn(sc, 96)).toBeGreaterThan(100);
    expect(sc.h).toBeCloseTo(before.height, 0);
    expect(sc.floor?.b ?? 0).toBeCloseTo(sc.h, 0);
    expect(sc.lamp).toBeNull();
    expect(sc.plant).toBeNull();
    await expect(widget(page).locator('[data-part="nail"]')).toHaveCount(2);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-frame-near-the-ceiling} */
  test("a 76 in frame under 8 ft keeps Top inside the stage", async ({ page }) => {
    await page.goto(PATH);
    await openTab(page, "Frame");
    await field(page, "Height").fill("76");
    await expect(framePills(page)).toHaveText(["Centre 57 in", "Top 95 in", "Bottom 19 in"]);
    await expect.poll(() => misfits(page)).toEqual([]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-small-frame-above-the-sofa-on-a-phone} */
  test("a 6 in frame above the sofa keeps Centre and 8 in apart", async ({ page }) => {
    await page.goto(PATH);
    await openTab(page, "Where");
    await widget(page).getByRole("radio", { name: "Above furniture" }).click();
    await widget(page).getByRole("button", { name: /^Sofa/ }).click();
    await openTab(page, "Frame");
    await field(page, "Height").fill("6");
    await field(page, "Width").fill("4");
    await expect(framePills(page)).toHaveText([
      "Centre 45 in",
      "Top 48 in",
      "Bottom 42 in",
      "8 in",
    ]);
    await expect.poll(() => misfits(page)).toEqual([]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-short-frame-right-under-the-ceiling} */
  test("an 8 in frame over 80 in furniture under 8 ft keeps Top below the stage's top", async ({
    page,
  }) => {
    await page.goto(PATH);
    await openTab(page, "Where");
    await widget(page).getByRole("radio", { name: "Above furniture" }).click();
    await field(page, "Furniture height").fill("80");
    await openTab(page, "Frame");
    await field(page, "Height").fill("8");
    await expect(framePills(page)).toHaveText([
      "Centre 92 in",
      "Top 96 in",
      "Bottom 88 in",
      "8 in",
    ]);
    await expect.poll(() => misfits(page)).toEqual([]);
  });
});

test.describe("the pills at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-160-in-wide-frame-on-the-desktop} */
  test("a 160 in frame shows more wall, its pills on one line each, inside and apart", async ({
    page,
  }) => {
    await page.goto(PATH);
    await typeHeight(page, "24", "Top 69 in");
    await field(page, "Width").fill("160");
    await expect(framePills(page)).toHaveText(["Centre 57 in", "Top 69 in", "Bottom 45 in"]);
    await expect.poll(() => misfits(page)).toEqual([]);
    const sc = await scene(page);
    expect(sc.w / pxPerIn(sc, 160)).toBeGreaterThan(168);
    for (const text of ["Centre 57 in", "Top 69 in", "Bottom 45 in", "57 in centre line"]) {
      expect(pill(sc, text)?.lines, text).toEqual([text]);
    }
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-lamp-and-plant-on-a-widened-desktop-wall} */
  test("on a widened wall the lamp and plant stand 16 in in from its edges", async ({ page }) => {
    await page.goto(PATH);
    await typeHeight(page, "24", "Top 69 in");
    await field(page, "Width").fill("160");
    await expect
      .poll(async () => {
        const sc = await scene(page);
        return sc.w / pxPerIn(sc, 160);
      })
      .toBeGreaterThan(168);
    const sc = await scene(page);
    const s = pxPerIn(sc, 160);
    const mid = (b: Box | null) => ((b?.l ?? NaN) + (b?.r ?? NaN)) / 2;
    expect(Math.abs(mid(sc.lamp) / s - 16)).toBeLessThan(0.5);
    expect(Math.abs((sc.w - mid(sc.plant)) / s - 16)).toBeLessThan(0.5);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-frame-near-the-ceiling} */
  test("a 76 in frame under 8 ft keeps Top inside the stage", async ({ page }) => {
    await page.goto(PATH);
    await typeHeight(page, "76", "Top 95 in");
    await expect(framePills(page)).toHaveText(["Centre 57 in", "Top 95 in", "Bottom 19 in"]);
    await expect.poll(() => misfits(page)).toEqual([]);
  });
});

/* BL-188: the "N in apart" pill of two D-rings hangs under its line and keeps clear of the others. */

/** On a phone: two D-rings with this drop and inset, then the frame's height and width. */
async function dRings(page: Page, drop: string, inset: string, height: string, width: string) {
  await openTab(page, "Hanger");
  await widget(page).getByRole("radio", { name: "Two D-rings" }).click();
  await field(page, "Drop").fill(drop);
  await field(page, "Inset").fill(inset);
  await openTab(page, "Frame");
  await field(page, "Height").fill(height);
  await field(page, "Width").fill(width);
}
/** The shown pill whose text starts with `start`. */
const starts = (sc: Scene, start: string) => {
  const p = sc.pills.find((x) => x.text.startsWith(start));
  if (!p) throw new Error(`no pill "${start}…"`);
  return p;
};

test.describe("the apart pill at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-an-11x14-frame-on-two-d-rings-on-a-phone} */
  for (const unit of ["in", "cm"] as const) {
    test(`an 11x14 frame on two D-rings: "7 in apart" lies below Bottom, in ${unit}`, async ({
      page,
    }) => {
      await page.goto(PATH);
      await dRings(page, "2", "2", "14", "11");
      await expect(framePills(page)).toHaveText([
        "62 in",
        "Top 64 in",
        "Bottom 50 in",
        "7 in apart",
      ]);
      if (unit === "cm") {
        await toCm(page);
        await expect(widget(page).locator(".hg-world .hg-pill .u-cm").last()).toHaveText(
          "17.8 cm apart",
        );
      }
      await expect.poll(() => misfits(page)).toEqual([]);
      const sc = await scene(page);
      expect(
        starts(sc, unit === "cm" ? "17.8 cm apart" : "7 in apart").box.t,
      ).toBeGreaterThanOrEqual(starts(sc, "Bottom").box.b);
    });
  }

  /** {@link openspec/specs/hanging-height/spec.md#scenario-an-8x10-frame-on-two-d-rings} */
  test("an 8x10 frame on two D-rings keeps its pills inside and apart", async ({ page }) => {
    await page.goto(PATH);
    await dRings(page, "1", "1", "10", "8");
    await expect(framePills(page)).toHaveText(["61 in", "Top 62 in", "Bottom 52 in", "6 in apart"]);
    await expect.poll(() => misfits(page)).toEqual([]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-small-frame-on-two-d-rings-above-the-sofa} */
  test('a 6x4 frame on two D-rings above the sofa: "4 in apart" lies below "8 in"', async ({
    page,
  }) => {
    await page.goto(PATH);
    await openTab(page, "Where");
    await widget(page).getByRole("radio", { name: "Above furniture" }).click();
    await widget(page).getByRole("button", { name: /^Sofa/ }).click();
    await dRings(page, "1", "1", "4", "6");
    await expect(framePills(page)).toHaveText([
      "45 in",
      "Top 46 in",
      "Bottom 42 in",
      "8 in",
      "4 in apart",
    ]);
    await expect.poll(() => misfits(page)).toEqual([]);
    const sc = await scene(page);
    expect(starts(sc, "4 in apart").box.t).toBeGreaterThanOrEqual(starts(sc, "8 in").box.b);
  });
});

test.describe("the apart pill at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-an-8x10-frame-on-two-d-rings} */
  test("an 8x10 frame on two D-rings keeps its pills inside and apart", async ({ page }) => {
    await page.goto(PATH);
    await typeHeight(page, "10", "Top 62 in");
    await widget(page).getByRole("radio", { name: "Two D-rings" }).click();
    await field(page, "Drop").fill("1");
    await field(page, "Inset").fill("1");
    await field(page, "Width").fill("8");
    await expect(framePills(page)).toHaveText(["61 in", "Top 62 in", "Bottom 52 in", "6 in apart"]);
    await expect.poll(() => misfits(page)).toEqual([]);
  });
});

/* BL-187: below 60 rem the drawing's column is narrow, so it is drawn as on a phone. */

/** The "57 in centre line" label; `misfits` skips it, and `scene` counts it even while it is hidden. */
const lineLabel = (page: Page) => widget(page).locator(".hg-pill.is-line");

for (const viewport of [
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
]) {
  test.describe(`the pills at ${viewport.width}`, () => {
    test.use({ viewport });

    /** {@link openspec/specs/hanging-height/spec.md#scenario-the-default-frame-on-a-tablet} */
    for (const unit of ["in", "cm"] as const) {
      test(`the default frame's pills wrap, fit and keep 100 in, in ${unit}`, async ({ page }) => {
        await page.goto(PATH);
        if (unit === "cm") {
          await expect(async () => {
            await toCm(page);
            await expect(field(page, "Height")).toHaveValue("55.9", { timeout: 1000 });
          }).toPass();
        }
        await expect
          .poll(async () => (await scene(page)).pills.filter((p) => !p.edge).map((p) => p.lines))
          .toEqual([
            ["Centre", unit === "cm" ? "144.8 cm" : "57 in"],
            ["Top", unit === "cm" ? "172.7 cm" : "68 in"],
            ["Bottom", unit === "cm" ? "116.8 cm" : "46 in"],
            ["8 ft ceiling"],
          ]);
        await expect.poll(() => misfits(page)).toEqual([]);
        const sc = await scene(page);
        expect(sc.w / pxPerIn(sc, 18)).toBeCloseTo(100, 0);
        expect(sc.lamp).toBeNull();
        expect(sc.plant).toBeNull();
        await expect(lineLabel(page)).toBeHidden();
        const height = await field(page, "Height").boundingBox();
        const drawing = await box(page, ".hg-stage");
        expect((height?.x ?? Infinity) + (height?.width ?? 0)).toBeLessThan(drawing.x);
      });
    }
  });
}

test.describe("the apart pill at 820", () => {
  test.use({ viewport: { width: 820, height: 1180 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-two-d-rings-above-the-sofa-on-a-tablet} */
  test("a 16x20 frame on two D-rings above the sofa keeps its pills inside and apart", async ({
    page,
  }) => {
    await page.goto(PATH);
    await typeHeight(page, "20", "Top 67 in");
    await field(page, "Width").fill("16");
    await widget(page).getByRole("radio", { name: "Above furniture" }).click();
    await widget(page).getByRole("button", { name: /^Sofa/ }).click();
    await widget(page).getByRole("radio", { name: "Two D-rings" }).click();
    await field(page, "Drop").fill("2");
    await field(page, "Inset").fill("2");
    await expect(framePills(page)).toHaveText([
      "60 in",
      "Top 62 in",
      "Bottom 42 in",
      "8 in",
      "12 in apart",
    ]);
    await expect.poll(() => misfits(page)).toEqual([]);
    const sc = await scene(page);
    expect(sc.w / pxPerIn(sc, 16)).toBeCloseTo(100, 0);
  });
});

test.describe("the groups at 940", () => {
  test.use({ viewport: { width: 940, height: 1000 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-groups-beside-a-tall-drawing} */
  test("the groups stay evenly spaced, the spare room is under The ceiling", async ({ page }) => {
    await page.goto(PATH);
    await typeDrop(page);
    const frame = await box(page, ".hg-g-frame");
    const hanger = await box(page, ".hg-g-hanger");
    const ceiling = await box(page, ".hg-g-ceiling");
    const above = (a: typeof frame, b: typeof frame) => b.y - (a.y + a.height);
    expect(Math.abs(above(hanger, ceiling) - above(frame, hanger))).toBeLessThan(1);
    // The group's box may stretch with its grid row: its last line is where it ends.
    const last = await box(page, ".hg-g-ceiling > .hg-hint");
    const drawing = await box(page, ".hg-pic");
    expect(drawing.y + drawing.height - (last.y + last.height)).toBeGreaterThan(24);
    // The drawing still follows the answer.
    expect(above(await box(page, ".hg-ans"), drawing)).toBeCloseTo(24, 0);
  });
});

test.describe("the centre-line label at 1024", () => {
  test.use({ viewport: { width: 1024, height: 800 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-top-on-the-centre-line-label} */
  test("an 11x14 landscape frame in cm hides the label under Top", async ({ page }) => {
    await page.goto(PATH);
    await expect(async () => {
      await toCm(page);
      await expect(field(page, "Height")).toHaveValue("55.9", { timeout: 1000 });
    }).toPass();
    await expect(lineLabel(page)).toBeVisible();
    await field(page, "Height").fill("27.9");
    await field(page, "Width").fill("35.6");
    await expect(widget(page).locator(".hg-world .hg-pill .u-cm").nth(1)).toHaveText(
      "Top 158.7 cm",
    );
    await expect(widget(page).locator(".hg-world .hg-pill").nth(1)).toBeVisible();
    await expect(lineLabel(page)).toBeHidden();
    expect((await box(page, '[data-part="centre-line"]')).width).toBeGreaterThan(0);
    await expect(widget(page).locator(".hg-cap .u-cm")).toContainText(
      "The dashed line is 144.8 cm from the floor.",
    );
  });
});

test.describe("the centre-line label at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-top-clear-of-the-centre-line-label} */
  test("the label shows beside the default frame and a 160 in one", async ({ page }) => {
    await page.goto(PATH);
    await expect(lineLabel(page)).toBeVisible();
    await typeHeight(page, "24", "Top 69 in");
    await field(page, "Width").fill("160");
    await expect
      .poll(async () => {
        const sc = await scene(page);
        return sc.w / pxPerIn(sc, 160);
      })
      .toBeGreaterThan(168);
    await expect(lineLabel(page)).toBeVisible();
  });
});
