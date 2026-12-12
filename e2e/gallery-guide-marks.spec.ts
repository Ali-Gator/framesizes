import { expect, type Page, test } from "@playwright/test";

const PATH = "/guides/how-to-make-a-gallery-wall";
const LAYOUTS = [
  "row-of-three",
  "grid-of-four",
  "grid-of-nine",
  "one-big-two-each-side",
  "two-rows",
];

const mini = (page: Page) => page.locator(".gg-mini");

async function toCm(page: Page) {
  await expect(async () => {
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await expect(mini(page).locator(".gg-fit .u-cm")).toBeVisible({ timeout: 1000 });
  }).toPass();
}

/**
 * What breaks the rule, over every drawing on the page: a shown pill or label that meets another,
 * leaves its drawing, or covers a frame's moulding, a paper's edge, a hook mark or the level; and an
 * option whose text spills out of its button. A pill may sit inside a frame's picture.
 */
function misfits(page: Page) {
  return page.evaluate(() => {
    type Box = { l: number; r: number; t: number; b: number };
    const of = (e: Element): Box => {
      const b = e.getBoundingClientRect();
      return { l: b.left, r: b.right, t: b.top, b: b.bottom };
    };
    const meet = (a: Box, b: Box) =>
      a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
    const out: string[] = [];
    for (const scene of document.querySelectorAll(".gg-scene")) {
      const name = scene.getAttribute("aria-label") ?? "";
      const s = of(scene);
      const px = (s.r - s.l) / (scene.querySelector("svg")?.viewBox.baseVal.width ?? 1);
      const pills = [...scene.querySelectorAll<HTMLElement>(".gg-pill, .gg-lbl")]
        .filter((p) => getComputedStyle(p).display !== "none")
        .map((p) => ({ text: p.innerText.trim(), box: of(p) }));
      const solids: { what: string; box: Box }[] = [];
      for (const f of scene.querySelectorAll(".gg-frame, .gg-paper")) {
        // Its four edges: the 1 in moulding, or a paper's dashed outline.
        const k = f.classList.contains("gg-frame") ? px : 1.5;
        const b = of(f);
        solids.push(
          { what: "frame edge", box: { ...b, b: b.t + k } },
          { what: "frame edge", box: { ...b, t: b.b - k } },
          { what: "frame edge", box: { ...b, r: b.l + k } },
          { what: "frame edge", box: { ...b, l: b.r - k } },
        );
      }
      for (const d of scene.querySelectorAll(".gg-dot, .gg-level"))
        solids.push({ what: "hook or level", box: of(d) });
      pills.forEach((p, i) => {
        if (
          p.box.l < s.l - 0.5 ||
          p.box.r > s.r + 0.5 ||
          p.box.t < s.t - 0.5 ||
          p.box.b > s.b + 0.5
        )
          out.push(`${name}: "${p.text}" is cut`);
        for (const q of pills.slice(i + 1))
          if (meet(p.box, q.box)) out.push(`${name}: "${p.text}" meets "${q.text}"`);
        for (const f of solids)
          if (meet(p.box, f.box)) out.push(`${name}: "${p.text}" covers a ${f.what}`);
      });
    }
    for (const b of document.querySelectorAll<HTMLElement>(".gg-mini [role='radio']"))
      if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)
        out.push(`option "${b.innerText}" spills`);
    return out;
  });
}

/** Waits until the mini planner answers a pick: a click before hydration is lost. */
async function hydrated(page: Page) {
  await expect(async () => {
    await mini(page).locator(`[aria-label="Gap between frames"] [data-value="2"]`).click();
    await expect(page).toHaveURL(/gap=2/, { timeout: 1000 });
  }).toPass();
}

/** Every layout, spot and gap in the mini planner, with what breaks the rule in each. */
async function everyPick(page: Page) {
  const found: string[] = [];
  for (const layout of LAYOUTS)
    for (const spot of ["sofa", "open"])
      for (const gap of ["2", "3"]) {
        await mini(page).locator(`.gg-tpl:has(input[value="${layout}"])`).click();
        await mini(page).locator(`[aria-label="Where"] [data-value="${spot}"]`).click();
        await mini(page).locator(`[aria-label="Gap between frames"] [data-value="${gap}"]`).click();
        await expect(mini(page).locator(`.gg-tpl input[value="${layout}"]`)).toBeChecked();
        for (const [group, value] of [
          ["Where", spot],
          ["Gap between frames", gap],
        ])
          await expect(
            mini(page).locator(`[aria-label="${group}"] [data-value="${value}"]`),
          ).toHaveAttribute("aria-checked", "true");
        for (const m of await misfits(page)) found.push(`${layout}/${spot}/${gap}: ${m}`);
      }
  return [...new Set(found)];
}

test.describe("at 358 × 725", () => {
  test.use({ viewport: { width: 358, height: 725 } });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-every-pick-in-cm-on-a-358-px-phone} */
  test("in cm no mark meets another, leaves its drawing or covers a frame", async ({ page }) => {
    await page.goto(PATH);
    await toCm(page);
    expect(await everyPick(page)).toEqual([]);
    await mini(page).locator(`[aria-label="Where"] [data-value="open"]`).click();
    await expect(mini(page).locator(".gg-lbl", { hasText: "centre line" })).toBeHidden();
  });
});

for (const [width, height] of [
  [390, 844],
  [1280, 800],
] as const) {
  test.describe(`at ${width} × ${height}`, () => {
    test.use({ viewport: { width, height } });

    /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-every-pick-at-390-and-1280-px} */
    test("in inches and in cm no mark meets another, leaves its drawing or covers a frame", async ({
      page,
    }) => {
      await page.goto(PATH);
      await hydrated(page);
      expect(await everyPick(page)).toEqual([]);
      await toCm(page);
      expect(await everyPick(page)).toEqual([]);
      if (width === 1280) {
        await mini(page).locator(`[aria-label="Where"] [data-value="open"]`).click();
        await expect(mini(page).locator(".gg-lbl", { hasText: "centre line" })).toBeVisible();
      }
    });
  });
}
