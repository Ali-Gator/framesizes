import { expect, type Locator, type Page, test } from "@playwright/test";

const PATH = "/canvas-sizes";

const widget = (page: Page) => page.locator("section.cs");
const radio = (page: Page, name: string) => widget(page).getByRole("radio", { name, exact: true });
const size = (page: Page, name: string) =>
  widget(page)
    .getByRole("group", { name: "Canvas size" })
    .getByRole("button", { name: new RegExp(`^${name}\\b`) });
const number = (page: Page, id: string) =>
  widget(page).getByRole("button", { name: new RegExp(`^${id}, `) });
const turn = (page: Page) => widget(page).getByRole("button", { name: "Turn the canvas" });
const result = (page: Page) => widget(page).locator(".cs-read");
const file = (page: Page) => widget(page).locator(".cs-file");
const drawing = (page: Page) => widget(page).locator(".cs-wall svg");
const query = (page: Page) => new URL(page.url()).search.slice(1);

/** Opens the page and waits until the widget answers. */
async function open(page: Page, search = "", unit?: "cm") {
  await page.goto(PATH + search);
  if (unit) {
    await page.evaluate((u) => localStorage.setItem("unit", u), unit);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-unit", unit);
  }
  // Hydrated once React has put its props on a control.
  await page.waitForFunction(() =>
    Object.keys(document.querySelector("section.cs [role=radio]") ?? {}).some((k) =>
      k.startsWith("__reactProps"),
    ),
  );
  await page.evaluate(() => document.fonts.ready);
}

const sideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Sides of `inner` that lie outside `outer`, in px. */
async function outside(inner: Locator, outer: Locator) {
  const [a, b] = [await inner.boundingBox(), await outer.boundingBox()];
  if (!a || !b) return ["not drawn"];
  return [
    b.x - a.x,
    b.y - a.y,
    a.x + a.width - b.x - b.width,
    a.y + a.height - b.y - b.height,
  ].filter((d) => d > 0.5);
}

test.describe("on a desktop", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-groups-on-a-desktop} */
  test("all five groups show, the six common sizes marked", async ({ page }) => {
    await open(page);
    const groups = widget(page).locator(".cs-grp");
    await expect(groups).toHaveCount(5);
    const names = ["Small", "Medium", "Large", "Square", "Panoramic"];
    for (const [i, count] of [5, 4, 6, 8, 3].entries()) {
      const group = widget(page).getByRole("group", { name: names[i], exact: true });
      await expect(group).toBeVisible();
      await expect(group.getByRole("button")).toHaveCount(count);
    }
    await expect(size(page, "24×36").locator(".cs-chip-s")).toHaveText("61×91 cm");
    await expect(size(page, "24×36").locator(".cs-chip-s")).toBeVisible();
    const common = widget(page).getByRole("button", { name: /common size$/ });
    await expect(common.locator(".cs-chip-n")).toHaveText([
      "8×10",
      "11×14",
      "16×20",
      "18×24",
      "24×36",
      "30×40",
    ]);
    await expect(widget(page).locator(".cs-key")).toBeVisible();
    await expect(widget(page).getByRole("radiogroup", { name: "Group of sizes" })).toBeHidden();
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-another-size-is-picked} */
  test("picking 16×20 changes the drawing, the result and the file", async ({ page }) => {
    await open(page);
    await size(page, "16×20").click();
    await expect(widget(page).locator('.cs-chip[aria-pressed="true"]')).toHaveCount(1);
    await expect(size(page, "16×20")).toHaveAttribute("aria-pressed", "true");
    await expect(drawing(page)).toHaveAccessibleName(
      "16x20 canvas at true scale above a three-seat sofa",
    );
    await expect(result(page)).toContainText("16x20 canvas");
    await expect(file(page)).toContainText("20 × 24 in");
  });

  /**
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-tapping-the-canvas}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-both-depths-of-24x36}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-what-stands-next-to-the-canvas}
   */
  test("turning, the depth and what stands beside it", async ({ page }) => {
    await open(page);
    await radio(page, "¾ in").click();
    await expect(file(page)).toContainText("Print file, ¾ in");
    await expect(file(page)).toContainText("7800 × 11400 px at 300 DPI");
    await radio(page, "1½ in").click();
    await turn(page).click();
    await expect(radio(page, "Landscape")).toBeChecked();
    await expect(result(page)).toContainText("24x36 canvas");
    await expect(result(page)).toContainText("36 × 24 in");
    await expect(result(page)).toContainText("top 66 in");
    await expect(file(page)).toContainText("40 × 28 in");
    await expect(file(page)).toContainText("12000 × 8400 px at 300 DPI");
    await turn(page).click();
    await radio(page, "Person").click();
    await expect(drawing(page)).toHaveAccessibleName("24x36 canvas at true scale next to a person");
    await expect(result(page)).toContainText("Centre 57 in from the floor, top 75 in");
    await radio(page, "Door").click();
    await expect(drawing(page)).toHaveAccessibleName("24x36 canvas at true scale next to a door");
  });

  /**
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-40x60-above-the-sofa}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-it-stands-up-again}
   */
  test("40×60 lies on its side above the sofa and stands up beside the door", async ({ page }) => {
    await open(page);
    await size(page, "40×60").click();
    const line = widget(page).getByText(
      "40 × 60 in is too tall above a sofa upright, so it is shown on its side.",
    );
    await expect(line).toBeVisible();
    await expect(radio(page, "Portrait")).toBeDisabled();
    await expect(radio(page, "Landscape")).toBeChecked();
    await expect(turn(page)).toHaveCount(0);
    await radio(page, "Door").click();
    await expect(radio(page, "Portrait")).toBeChecked();
    await expect(result(page)).toContainText("top 87 in");
    await expect(line).toHaveCount(0);
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-square-between-two-others} */
  test("a square has no orientation and keeps the wanted one", async ({ page }) => {
    await open(page);
    await radio(page, "Landscape").click();
    await size(page, "20×20").click();
    const control = widget(page).getByRole("radiogroup", { name: "Orientation" });
    for (const name of ["Portrait", "Landscape"]) {
      await expect(radio(page, name)).toBeDisabled();
      await expect(radio(page, name)).not.toBeChecked();
    }
    await expect(control).toBeVisible();
    await expect(widget(page).getByText("A square looks the same either way.")).toBeVisible();
    await expect(turn(page)).toHaveCount(0);
    await size(page, "16×20").click();
    await expect(radio(page, "Landscape")).toBeChecked();
  });

  /**
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-another-series}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-another-number}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-number-10-in-the-three-series}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-artist-formats-have-no-print-file}
   */
  test("artist formats: series, number and the three series", async ({ page }) => {
    await open(page);
    await radio(page, "Artist formats").click();
    await expect(result(page)).toContainText("10F canvas");
    await expect(result(page)).toContainText("18.1 × 21.7 in");
    await expect(file(page)).toHaveCount(0);
    await expect(widget(page).getByRole("radiogroup", { name: "Depth" })).toHaveCount(0);
    await radio(page, "Landscape (Paysage)").click();
    await expect(result(page)).toContainText("55 × 38 cm");
    await expect(result(page)).toContainText("Bottom 42 in from the floor, top 57 in");
    await radio(page, "Portrait").click();
    await number(page, "20P").click();
    await expect(result(page)).toContainText("20P canvas");
    await expect(radio(page, "Portrait")).toBeChecked();
    await expect(widget(page).getByText("No. 20 in the three series")).toBeVisible();
    await number(page, "10P").click();
    const rows = widget(page).locator(".cs-row");
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(1)).toHaveAttribute("aria-pressed", "true");
    await rows.nth(2).click();
    await expect(result(page)).toContainText("10M canvas");
    await expect(radio(page, "Landscape")).toBeChecked();
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-to-the-artist-formats-and-back} */
  test("each tab keeps its pick", async ({ page }) => {
    await open(page);
    await size(page, "30×40").click();
    await radio(page, "¾ in").click();
    await radio(page, "Landscape").click();
    await radio(page, "Door").click();
    await radio(page, "Artist formats").click();
    await number(page, "20F").click();
    await radio(page, "Standard sizes").click();
    await expect(result(page)).toContainText("40 × 30 in");
    await expect(radio(page, "¾ in")).toBeChecked();
    await expect(radio(page, "Door")).toBeChecked();
    await radio(page, "Artist formats").click();
    await expect(result(page)).toContainText("20F canvas");
    await expect(radio(page, "Portrait")).toBeChecked();
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-address-follows-the-picks} */
  test("the address follows the picks without history entries", async ({ page }) => {
    await open(page);
    const before = await page.evaluate(() => history.length);
    for (const [pick, expected] of [
      [size(page, "30×40"), "size=30x40&depth=1.5"],
      [radio(page, "¾ in"), "size=30x40&depth=0.75"],
      [radio(page, "Artist formats"), "size=10F"],
      [radio(page, "Landscape (Paysage)"), "size=10P"],
      [radio(page, "Standard sizes"), "size=30x40&depth=0.75"],
    ] as const) {
      await pick.click();
      await expect.poll(() => query(page)).toBe(expected);
    }
    expect(await page.evaluate(() => history.length)).toBe(before);
  });

  /**
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-a-pick-from-the-address}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-that-does-not-exist}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-without-a-usable-depth}
   */
  test("a shared address opens its pick, a bad one the default", async ({ page }) => {
    await open(page, "?size=30x40&depth=0.75");
    await expect(result(page)).toContainText("30x40 canvas");
    await expect(radio(page, "¾ in")).toBeChecked();
    await expect(radio(page, "Portrait")).toBeChecked();
    await open(page, "?size=10P");
    await expect(radio(page, "Artist formats")).toBeChecked();
    await expect(radio(page, "Landscape")).toBeChecked();
    for (const search of ["?size=30x40", "?size=30x40&depth=2"]) {
      await open(page, search);
      await expect(result(page)).toContainText("30x40 canvas");
      await expect(radio(page, "1½ in")).toBeChecked();
      expect(`?${query(page)}`).toBe(search);
    }
    await open(page, "?size=99x99");
    await expect(result(page)).toContainText("24x36 canvas");
    expect(query(page)).toBe("size=99x99");
    await size(page, "16×20").click();
    await expect.poll(() => query(page)).toBe("size=16x20&depth=1.5");
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-back-from-another-page} */
  test("Back returns to the pick", async ({ page }) => {
    await open(page);
    await size(page, "30×40").click();
    await radio(page, "¾ in").click();
    await expect.poll(() => query(page)).toBe("size=30x40&depth=0.75");
    await page.getByRole("main").getByRole("link", { name: "Poster frame sizes" }).first().click();
    await page.waitForURL("**/poster-frame-sizes");
    await page.goBack();
    await page.waitForURL("**/canvas-sizes?*");
    await expect(result(page)).toContainText("30x40 canvas");
    await expect(radio(page, "¾ in")).toBeChecked();
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-with-the-keyboard} */
  test("every control works with the keyboard and shows its focus", async ({ page }) => {
    await open(page);
    const focusShows = async (what: string) =>
      expect(
        await page.evaluate(() => {
          const s = getComputedStyle(document.activeElement as Element);
          return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
        }),
        `focus on ${what}`,
      ).toBe(true);
    await radio(page, "Standard sizes").focus();
    await page.keyboard.press("Tab");
    await expect(size(page, "5×7")).toBeFocused();
    await focusShows("a size");
    await page.keyboard.press("Enter");
    await expect(result(page)).toContainText("5x7 canvas");
    // Past the other 25 sizes to the button on the drawing.
    for (let i = 0; i < 26; i++) await page.keyboard.press("Tab");
    await expect(turn(page)).toBeFocused();
    await focusShows("Turn the canvas");
    await page.keyboard.press("Space");
    await expect(radio(page, "Landscape")).toBeChecked();
    for (const [next, name] of [
      ["ArrowLeft", "Portrait"],
      ["ArrowRight", "Person"],
      ["ArrowLeft", "¾ in"],
    ] as const) {
      await page.keyboard.press("Tab");
      await focusShows(name);
      await page.keyboard.press(next);
      await expect(radio(page, name)).toBeChecked();
    }
    await radio(page, "Standard sizes").focus();
    await page.keyboard.press("ArrowRight");
    await expect(result(page)).toContainText("10F canvas");
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 664 } });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-first-screen-on-a-phone} */
  test("the first screen holds the answer, 24×36 and most of the canvas", async ({ page }) => {
    await open(page);
    for (const el of [page.locator("h1"), page.locator("h1 ~ p").first(), size(page, "24×36")]) {
      const b = await el.boundingBox();
      expect((b?.y ?? 999) + (b?.height ?? 0)).toBeLessThanOrEqual(664);
    }
    const canvas = await widget(page).locator(".cs-canvas-line").boundingBox();
    expect(canvas).not.toBeNull();
    expect((canvas?.y ?? 999) + 0.75 * (canvas?.height ?? 0)).toBeLessThanOrEqual(664);
  });

  /**
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-visitor-looks-through-the-groups}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-choices-that-are-not-in-the-address}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-a-size-from-the-address}
   */
  test("one group at a time, and looking picks nothing", async ({ page }) => {
    await open(page);
    await radio(page, "Square").click();
    const shown = widget(page).locator(".cs-chip:visible");
    await expect(shown).toHaveCount(8);
    await expect(widget(page).locator('.cs-chip[aria-pressed="true"]:visible')).toHaveCount(0);
    await expect(result(page)).toContainText("24x36 canvas");
    const tops = await shown.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
    expect(tops.filter((t) => t === tops[0])).toHaveLength(4);
    await radio(page, "Door").click();
    await radio(page, "Landscape").click();
    await expect(result(page)).toContainText("36 × 24 in");
    expect(query(page)).toBe("");
    await open(page, "?size=12x36");
    await expect(radio(page, "Panoramic")).toBeChecked();
    await expect(size(page, "12×36")).toHaveAttribute("aria-pressed", "true");
  });

  /**
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-numbers-on-a-phone}
   * {@link openspec/specs/canvas-sizes/spec.md#scenario-on-a-phone-the-comparison-comes-last}
   */
  test("20 numbers seven to a row, the comparison last", async ({ page }) => {
    await open(page, "?size=10F");
    const ten = widget(page).getByRole("button", { name: "10F, 46 × 55 cm", exact: true });
    await expect(ten).toBeVisible();
    expect(await ten.locator(".cs-chip-n").innerText()).toBe("10");
    const tops = await widget(page)
      .locator(".cs-numbers button")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
    expect(tops).toHaveLength(20);
    expect(tops.filter((t) => t === tops[0])).toHaveLength(7);
    const three = await widget(page).locator(".cs-three").boundingBox();
    const read = await result(page).boundingBox();
    expect(three?.y ?? 0).toBeGreaterThanOrEqual((read?.y ?? 0) + (read?.height ?? 0));
  });

  /** {@link openspec/specs/canvas-sizes/spec.md#scenario-a-small-canvas-is-still-easy-to-press} */
  test("the turn button covers at least 44 × 44 px, centred on a 5x7", async ({ page }) => {
    await open(page, "?size=5x7");
    await expect(result(page)).toContainText("5x7 canvas");
    const [b, c] = [
      await turn(page).boundingBox(),
      await widget(page).locator(".cs-canvas-line").boundingBox(),
    ];
    if (!b || !c) throw new Error("not drawn");
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
    expect(Math.abs(b.x + b.width / 2 - c.x - c.width / 2)).toBeLessThan(1);
    expect(Math.abs(b.y + b.height / 2 - c.y - c.height / 2)).toBeLessThan(1);
  });
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-largest-canvas-stays-inside-the-drawing} */
for (const width of [320, 390, 1280]) {
  test(`120F and its labels stay inside the drawing at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const unit of [undefined, "cm"] as const) {
      await open(page, "?size=120F", unit);
      await expect(result(page)).toContainText("120F canvas");
      const stage = widget(page).locator(".fs-scale-stage");
      const check = async (state: string) => {
        for (const part of [".cs-canvas-line", ".cs-lb >> nth=0", ".cs-lb >> nth=1"])
          expect(
            await outside(widget(page).locator(part), stage),
            `${part} ${state} ${unit ?? "in"}`,
          ).toEqual([]);
      };
      await check("above the sofa");
      await expect(radio(page, "Landscape")).toBeChecked();
      await radio(page, "Person").click();
      await expect(radio(page, "Portrait")).toBeChecked();
      await check("beside the person");
    }
  });
}

/**
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-narrowest-phone}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-on-a-tablet}
 */
for (const width of [320, 390, 768, 1024, 1280]) {
  test(`nothing is cut off and the page never scrolls sideways at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const unit of [undefined, "cm"] as const) {
      // Every group and series on the narrowest phone; one of each tab at the other widths.
      const more = ["5x7", "20x24", "36x36", "12x36", "120F", "120M"].map((id) => `?size=${id}`);
      for (const search of ["?size=40x60", "?size=120P", ...(width === 320 ? more : [])]) {
        await open(page, search, unit);
        await expect(widget(page).locator(".cs-name")).toContainText(search.slice(6));
        const where = `${search} ${unit ?? "in"}`;
        expect(await sideScroll(page), where).toBe(0);
        if (width === 768 || width === 1024) {
          const wall = await widget(page).locator(".cs-wall").boundingBox();
          expect(wall?.width ?? 0, where).toBeGreaterThanOrEqual(400);
        }
        // Text drawn past its own control or block, or two controls over each other.
        const wrong = await widget(page).evaluate((root) => {
          const textBox = (el: Element) => {
            // Drawn text only: the parts for screen readers are 1 px boxes.
            const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            const box = { left: Infinity, right: -Infinity };
            while (nodes.nextNode()) {
              if (nodes.currentNode.parentElement?.closest(".sr-only")) continue;
              const range = document.createRange();
              range.selectNodeContents(nodes.currentNode);
              for (const r of range.getClientRects()) {
                box.left = Math.min(box.left, r.left);
                box.right = Math.max(box.right, r.right);
              }
            }
            return box;
          };
          const visible = [
            ...root.querySelectorAll(
              '[role="radio"], .cs-chip, .cs-row, .cs-size, .cs-dl dd, .cs-file > span, .cs-use',
            ),
          ].filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 1);
          const cut = visible.filter((el) => {
            const [t, b] = [textBox(el), el.getBoundingClientRect()];
            return t.left < b.left - 0.5 || t.right > b.right + 0.5;
          });
          const parts = [".cs-read", ".cs-depth", ".cs-file"]
            .map((s) => root.querySelector(s)?.getBoundingClientRect())
            .filter((b) => b !== undefined);
          const over = parts.flatMap((a, i) =>
            parts
              .slice(i + 1)
              .filter(
                (b) =>
                  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
                  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5,
              ),
          );
          return [...cut.map((el) => el.textContent), ...over.map(() => "two blocks overlap")];
        });
        expect(wrong, where).toEqual([]);
      }
    }
  });
}
