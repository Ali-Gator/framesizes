import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const F3 = livePage("F3");
const PATH = "/how-big-is-8x10";
const CANONICAL = "https://framesizes.app/how-big-is-8x10";

/** What a crawler gets: the raw server HTML, no JavaScript run. */
async function serverHtml(page: Page) {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const main = doc.querySelector("main");
    const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim();
    const meta = (key: string) =>
      [...doc.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map(
        (m) => m.getAttribute("content") ?? "",
      );
    const section = (title: string) =>
      [...(main?.querySelectorAll("h2") ?? [])].find((h) => text(h) === title)?.closest("section");
    const h1 = main?.querySelector("h1");
    let answer = h1?.nextElementSibling;
    while (answer && answer.tagName !== "P") answer = answer.nextElementSibling;
    const table = section("8x10 picture frame sizes compared")?.querySelector("table");
    const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
    return {
      title: doc.title,
      canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
        l.getAttribute("href"),
      ),
      headings: [...(main?.querySelectorAll("h1, h2, h3") ?? [])].map(
        (h) => `${h.tagName.toLowerCase()} ${text(h)}`,
      ),
      steps: section("How to see a frame size at actual size")?.querySelector("ol")?.children
        .length,
      answer: text(answer),
      rows: [...(table?.querySelectorAll("tbody tr") ?? [])].map((tr) => [
        text(tr.children[0]),
        ...[...(tr.children[1]?.querySelectorAll(".u-in, .u-cm") ?? [])].map(text),
        text(tr.children[2]),
      ]),
      sponsored: [...doc.querySelectorAll("a[rel]")].filter((a) =>
        (a.getAttribute("rel") ?? "").includes("sponsored"),
      ).length,
      related: [...(section("Related tools")?.querySelectorAll("a[href]") ?? [])].map((a) =>
        a.getAttribute("href"),
      ),
      hrefs: [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""),
      crumbs: {
        items: [...(crumbs?.querySelectorAll("li") ?? [])].map(text),
        current: text(crumbs?.querySelector('[aria-current="page"]')),
      },
      jsonLd: [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => s.textContent ?? "",
      ),
      imageAlt: meta("og:image:alt"),
      image: meta("og:image"),
    };
  }, source);
}

/** {@link openspec/specs/actual-size/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the approved outline", async ({ page }) => {
  const { headings, steps } = await serverHtml(page);
  expect(headings.filter((h) => !h.startsWith("h3"))).toEqual([
    "h1 How Big Is 8x10?",
    "h2 8x10 at actual size",
    "h2 How to see a frame size at actual size",
    "h2 How big is 8x10 next to things you know",
    "h2 8x10 picture frame sizes compared",
    "h2 Questions about frame sizes",
    "h2 Related tools",
  ]);
  expect(steps).toBe(3);
  const questions = headings.slice(
    headings.indexOf("h2 Questions about frame sizes") + 1,
    headings.indexOf("h2 Related tools"),
  );
  expect(questions).toHaveLength(6);
  for (const q of questions) expect(q).toMatch(/^h3 .+\?$/);
});

/** {@link openspec/specs/actual-size/spec.md#scenario-the-answer-in-the-server-html} */
test("the first paragraph answers in inches and centimetres", async ({ page }) => {
  const { answer } = await serverHtml(page);
  for (const part of ["8 by 10 inches", "20.3 × 25.4 cm", "Letter"]) {
    expect(answer).toContain(part);
  }
});

/** {@link openspec/specs/actual-size/spec.md#scenario-the-table-in-the-server-html} */
test("the comparison table lists the seven sizes by area", async ({ page }) => {
  const { rows } = await serverHtml(page);
  expect(rows).toEqual([
    ["4x6", "4 × 6 in", "10.2 × 15.2 cm", "0.3×"],
    ["5x7", "5 × 7 in", "12.7 × 17.8 cm", "0.4×"],
    ["8x10", "8 × 10 in", "20.3 × 25.4 cm", "1×"],
    ["A4", "8.3 × 11.7 in", "21.0 × 29.7 cm", "1.2×"],
    ["11x14", "11 × 14 in", "27.9 × 35.6 cm", "1.9×"],
    ["A3", "11.7 × 16.5 in", "29.7 × 42.0 cm", "2.4×"],
    ["16x20", "16 × 20 in", "40.6 × 50.8 cm", "4×"],
  ]);
});

const THINGS = "How big is 8x10 next to things you know";

/**
 * The section "How big is 8x10 next to things you know" in the server HTML, as a visitor reads it
 * on a computer in `unit`: the other unit's text and the phone-only words dropped.
 */
async function sheetSection(page: Page, unit: "in" | "cm") {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const html = await response.text();
  return page.evaluate(
    ({ html, unit, title }) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const section = [...doc.querySelectorAll("main h2")]
        .find((h) => h.textContent?.replace(/\s+/g, " ").trim() === title)
        ?.closest("section");
      const read = (el: Element | null | undefined) => {
        const copy = el?.cloneNode(true) as Element | undefined;
        copy
          ?.querySelectorAll(`${unit === "in" ? ".u-cm" : ".u-in"}, .f3-phone`)
          .forEach((n) => n.remove());
        return copy?.textContent?.replace(/\s+/g, " ").trim();
      };
      const paragraphs = [...(section?.querySelectorAll(":scope > p") ?? [])];
      const table = section?.querySelector("table");
      return {
        line: read(paragraphs[0]),
        under: read(paragraphs.at(-1)),
        paragraphs: paragraphs.length,
        caption: read(table?.querySelector("caption .fs-table-title")),
        columns: [...(table?.querySelectorAll("thead th") ?? [])].map(read),
        rows: Object.fromEntries(
          [...(table?.querySelectorAll("tbody tr") ?? [])].map((tr) => [
            read(tr.querySelector("th")),
            [...tr.querySelectorAll("td")].map(read),
          ]),
        ),
      };
    },
    { html, unit, title: THINGS },
  );
}

const SHEET_LINE =
  "Letter and A4 paper are both bigger than 8x10 each way, so neither fits an 8x10 frame.";
const SHEET_COLUMNS = ["8x10", "Letter sheet", "A4 sheet"];

/** {@link openspec/specs/actual-size/spec.md#scenario-the-sheet-table-in-the-server-html} */
test("8x10 next to Letter and A4 paper, in one table", async ({ page }) => {
  const sheet = await sheetSection(page, "in");
  expect(sheet).toEqual({
    line: SHEET_LINE,
    under: "A credit card is 3.4 × 2.1 in. About 11 cards laid flat cover one 8x10.",
    paragraphs: 2,
    caption: "8x10 next to Letter and A4 paper",
    columns: SHEET_COLUMNS,
    rows: {
      Size: ["8 × 10 in", "8.5 × 11 in", "8.3 × 11.7 in"],
      "Width next to 8x10": ["Same", "0.5 in wider", "0.3 in wider"],
      "Height next to 8x10": ["Same", "1 in longer", "1.7 in longer"],
      "Fits an 8x10 frame": ["Yes", "No", "No"],
      "Frame it takes": ["8x10", "8.5x11", "A4"],
    },
  });
});

/** {@link openspec/specs/actual-size/spec.md#scenario-the-sheet-table-in-centimetres} */
test("the Letter and A4 table in centimetres", async ({ page }) => {
  const sheet = await sheetSection(page, "cm");
  expect(sheet).toEqual({
    line: SHEET_LINE,
    under: "A credit card is 8.6 × 5.4 cm. About 11 cards laid flat cover one 8x10.",
    paragraphs: 2,
    caption: "8x10 next to Letter and A4 paper",
    columns: SHEET_COLUMNS,
    rows: {
      Size: ["20.3 × 25.4 cm", "21.6 × 27.9 cm", "21.0 × 29.7 cm"],
      "Width next to 8x10": ["Same", "1.3 cm wider", "0.7 cm wider"],
      "Height next to 8x10": ["Same", "2.5 cm longer", "4.3 cm longer"],
      "Fits an 8x10 frame": ["Yes", "No", "No"],
      "Frame it takes": ["8x10", "8.5x11", "A4"],
    },
  });
});

/** {@link openspec/specs/actual-size/spec.md#scenario-no-affiliate-links} */
test("no affiliate links", async ({ page }) => {
  const { sponsored, headings } = await serverHtml(page);
  expect(sponsored).toBe(0);
  expect(headings.join()).not.toContain("Where to buy");
});

/** {@link openspec/specs/actual-size/spec.md#scenario-f1-f2-f3-f4-f5-f6-f7-and-g1-are-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    "/",
    "/frame-sizes-on-wall",
    "/measure-picture-frame",
    "/frame-mat-calculator",
    "/poster-frame-sizes",
    "/frame-mockup",
    "/gallery-wall-planner",
  ]);
  expect(hrefs).not.toContain("/photo-print-sizes");
  expect(hrefs).not.toContain("/dpi-checker");
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/actual-size/spec.md#scenario-the-head-of-the-page} */
test("title, canonical and the social image's alt", async ({ page }) => {
  const { title, canonicals, imageAlt, image } = await serverHtml(page);
  expect(title).toBe(fullTitle(F3.seo.title));
  expect(title).toBe("How Big Is 8x10? See It at Actual Size | Frame Sizes");
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([
    "8x10 frame compared with 11x14, 16x20, A4 and A3 frames at the same scale",
  ]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/how-big-is-8x10\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

/** {@link openspec/specs/actual-size/spec.md#scenario-f3s-breadcrumbs} */
test("breadcrumbs and one BreadcrumbList", async ({ page }) => {
  const { crumbs, jsonLd } = await serverHtml(page);
  expect(crumbs.items).toEqual(["Home", "How big is 8x10"]);
  expect(crumbs.current).toBe("How big is 8x10");
  expect(jsonLd).toHaveLength(1);
  const data = JSON.parse(jsonLd[0] ?? "") as {
    "@type": string;
    itemListElement: { item: string }[];
  };
  expect(data["@type"]).toBe("BreadcrumbList");
  expect(data.itemListElement.map((i) => i.item)).toEqual(["https://framesizes.app", CANONICAL]);
});

test.describe("on a small phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-first-screen-on-a-small-phone} */
  test("the h1, the answer and the viewer's title fit the first screen", async ({ page }) => {
    await page.goto(PATH);
    const main = page.getByRole("main");
    for (const el of [
      main.getByRole("heading", { level: 1 }),
      main.locator("h1 ~ p").first(),
      main.getByRole("heading", { name: "8x10 at actual size" }),
    ]) {
      const box = await el.boundingBox();
      expect(box).not.toBeNull();
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(740);
    }
  });
});

test.describe("on a 390 px phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const unit of ["in", "cm"] as const) {
    /** {@link openspec/specs/actual-size/spec.md#requirement-8x10-is-compared-with-letter-and-a4-paper-in-one-table} */
    test(`the Letter and A4 table fits with no sideways scroll, in ${unit}`, async ({ page }) => {
      await page.addInitScript((u) => localStorage.setItem("unit", u), unit);
      await page.goto(PATH);
      await expect(page.locator("html")).toHaveAttribute("data-unit", unit);
      const table = page
        .locator("section", { has: page.getByRole("heading", { name: THINGS, level: 2 }) })
        .locator("table");
      await expect(table).toHaveCount(1);
      const right = await table.evaluate((t) => t.getBoundingClientRect().right);
      expect(right).toBeLessThanOrEqual(390);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        390,
      );
    });
  }
});
