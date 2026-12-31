import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const C1 = livePage("C1");
const PATH = "/canvas-sizes";
const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

/** What a crawler gets: the raw server HTML, no JavaScript run. */
async function serverHtml(page: Page) {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const main = doc.querySelector("main");
    /** Text nodes joined by spaces, so block children read as words. */
    const text = (el: Element | null | undefined) => {
      if (!el) return "";
      const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const parts: string[] = [];
      while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? "");
      return parts
        .join(" ")
        .replace(/\s+/g, " ")
        .replace(/ ([.,;:)%])/g, "$1")
        .replace(/\( /g, "(")
        .trim();
    };
    const only = (el: Element | null | undefined, hide: string) => {
      const copy = el?.cloneNode(true) as Element | undefined;
      copy?.querySelectorAll(hide).forEach((n) => n.remove());
      return text(copy);
    };
    const inches = (el: Element | null | undefined) => only(el, ".u-cm, .cs-ph");
    const cms = (el: Element | null | undefined) => only(el, ".u-in, .cs-ph");
    const meta = (key: string) =>
      [...doc.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map(
        (m) => m.getAttribute("content") ?? "",
      );
    const all = (root: Element | null | undefined, selector: string) => [
      ...(root?.querySelectorAll(selector) ?? []),
    ];
    const section = (title: string) =>
      all(main, "h2")
        .find((h) => text(h) === title)
        ?.closest("section");
    const both = (el: Element | null | undefined) => ({ in: inches(el), cm: cms(el) });
    const links = (el: Element | null | undefined) =>
      all(el, "a").map((a) => [text(a), a.getAttribute("href")]);
    const table = (el: Element | null | undefined) => ({
      caption: text(el?.querySelector("caption")),
      columns: all(el, "thead th").map(inches),
      rows: all(el, "tbody tr").map((tr) => [...tr.children].map(inches)),
      cm: all(el, "tbody tr").map((tr) => [...tr.children].map(cms)),
    });
    const widget = main?.querySelector("section.cs");
    const chart = section("Canvas sizes chart");
    const common = section("Common canvas sizes");
    const depth = section("Canvas depth: 0.75 or 1.5 inch");
    const painting = section("Painting canvas sizes");
    const french = section("Artist canvas sizes: the French formats");
    const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
    return {
      title: doc.title,
      description: meta("description"),
      canonicals: all(doc.documentElement, 'link[rel="canonical"]').map((l) =>
        l.getAttribute("href"),
      ),
      headings: all(main, "h1, h2").map((h) => `${h.tagName.toLowerCase()} ${text(h)}`),
      h3: { common: all(common, "h3").map(text), depth: all(depth, "h3").map(text) },
      intro: text(main?.querySelector("h1 ~ p")),
      widget: {
        checked: all(widget, '[role="radio"][aria-checked="true"]').map(inches),
        pressed: all(widget, '.cs-chip[aria-pressed="true"] .cs-chip-n').map(text),
        drawing: widget?.querySelector(".cs-wall svg")?.getAttribute("aria-label"),
        result: both(widget?.querySelector(".cs-read")),
      },
      chart: { ...table(chart), source: text(chart?.querySelector(".cs-src")) },
      common: {
        ...both(common),
        cards: all(common, "article h3").map(text),
        lists: all(common, ".cs-li").map((ul) => all(ul, "li").map(both)),
      },
      depth: {
        ...both(depth),
        figures: all(depth, 'svg[role="img"]').map((s) => s.getAttribute("aria-label")),
      },
      painting: { text: text(painting), sizes: all(painting, "dd").map(text) },
      french: { ...table(french), text: text(french) },
      questions: all(section("Questions about canvas sizes"), "details").map((d) => ({
        q: text(d.querySelector("summary h3")),
        a: both(d.querySelector(".fs-faq-a")),
        open: d.hasAttribute("open"),
      })),
      related: all(section("Related tools"), "h3").map((h) => ({
        group: text(h),
        links: all(h.parentElement, "a[href]").map((a) => a.getAttribute("href")),
      })),
      copyLinks: [common, depth, painting].flatMap(links),
      sponsored: all(doc.documentElement, 'a[rel~="sponsored"]').length,
      mainText: text(main),
      hrefs: all(doc.documentElement, "a[href]").map((a) => a.getAttribute("href") ?? ""),
      crumbs: all(crumbs, "li").map((li) => [
        text(li),
        li.querySelector("a")?.getAttribute("href") ?? null,
      ]),
      header: all(doc.documentElement, "header a[aria-current='page']").map(text),
      jsonLd: all(doc.documentElement, 'script[type="application/ld+json"]').map(
        (s) => s.textContent ?? "",
      ),
      imageAlt: meta("og:image:alt"),
      image: meta("og:image"),
    };
  }, source);
}

/**
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-heading-outline-of-the-server-html}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-no-shop-block-yet}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-answer-in-the-server-html}
 */
test("the server HTML follows the outline, answers first and has no shop block", async ({
  page,
}) => {
  const { headings, h3, intro, mainText, sponsored } = await serverHtml(page);
  expect(headings).toEqual([
    "h1 Standard Canvas Sizes",
    "h2 Preview a canvas size at true scale",
    "h2 Canvas sizes chart",
    "h2 Common canvas sizes",
    "h2 Canvas depth: 0.75 or 1.5 inch",
    "h2 Painting canvas sizes",
    "h2 Artist canvas sizes: the French formats",
    "h2 Questions about canvas sizes",
    "h2 Related tools",
  ]);
  expect(h3.common.slice(6)).toEqual([
    "Large canvas sizes",
    "Square canvas sizes",
    "Panoramic canvas sizes",
  ]);
  expect(h3.depth.at(-1)).toBe("How big the print file must be");
  expect(intro).toBe(
    "The most common canvas sizes are 8x10, 11x14, 16x20, 18x24, 24x36 and 30x40 inches. Most canvases are 0.75 or 1.5 inches deep.",
  );
  expect(mainText).not.toContain("Where to buy");
  expect(sponsored).toBe(0);
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on 24x36 above the sofa, in both units", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget.checked).toEqual(["Standard sizes", "Large", "Portrait", "Sofa", "1½ in"]);
  expect(widget.pressed).toEqual(["24×36"]);
  expect(widget.drawing).toBe("24x36 canvas at true scale above a three-seat sofa");
  const rest =
    "Sold for Canvas prints and blank canvas Suits One canvas above a sofa or a bed Hangs";
  expect(widget.result.in).toBe(
    `24x36 canvas Common size 24 × 36 in ${rest} Bottom 42 in from the floor, top 78 in`,
  );
  expect(widget.result.cm).toBe(
    `24x36 canvas Common size 61 × 91.4 cm ${rest} Bottom 106.7 cm from the floor, top 198.1 cm`,
  );
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-rows-of-the-chart} */
test("the chart lists 26 sizes in five groups with their print files", async ({ page }) => {
  const { chart } = await serverHtml(page);
  expect(chart.caption).toBe("Every canvas size, what it is sold for and the print file it needs");
  expect(chart.rows.filter((r) => r[1] === "").map((r) => r[0])).toEqual([
    "Small. Studies, gifts and groups of canvases",
    "Medium. Portraits and one canvas on a small wall",
    "Large. One canvas above a sofa or a bed",
    "Square. Square photos, abstracts and sets",
    "Panoramic. Skylines, beaches and long narrow walls",
  ]);
  const sizes = chart.rows.filter((r) => r[1] !== "");
  expect(sizes).toHaveLength(26);
  expect(sizes.find((r) => r[0]?.startsWith("24x36"))).toEqual([
    "24x36 Common",
    "24 × 36 in",
    "Prints and painting",
    "26 × 38 in",
    "28 × 40 in",
    "8400 × 12000 px",
  ]);
  const cm = chart.cm.find((r) => r[0]?.startsWith("24x36"));
  expect([cm?.[1], cm?.[3], cm?.[4]]).toEqual(["61 × 91.4 cm", "66 × 96.5 cm", "71.1 × 101.6 cm"]);
  expect(sizes.filter((r) => r[0]?.endsWith("Common"))).toHaveLength(6);
  expect(sizes.filter((r) => r[2] === "Prints only").map((r) => r[0])).toEqual(["16x24"]);
  expect(chart.source).toBe(
    "Sizes: US sellers of canvas prints and blank canvas. Last checked December 2026.",
  );
});

/**
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-rows-of-the-french-table}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-centimetres-on}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-text-above-the-table}
 */
test("the French table lists 20 numbers in three series, cm first", async ({ page }) => {
  const { french } = await serverHtml(page);
  expect(french.caption).toBe("French canvas formats: 20 numbers in three series");
  expect(french.columns).toEqual([
    "No.",
    "Figure (F), upright",
    "Landscape (Paysage, P), sideways",
    "Marine (M), sideways",
  ]);
  expect(french.rows).toHaveLength(20);
  expect(french.rows.find((r) => r[0] === "10")).toEqual([
    "10",
    "46 × 55 cm 18.1 × 21.7 in",
    "55 × 38 cm 21.7 × 15 in",
    "55 × 33 cm 21.7 × 13 in",
  ]);
  expect(french.cm.find((r) => r[0] === "10")).toEqual([
    "10",
    "46 × 55 cm",
    "55 × 38 cm",
    "55 × 33 cm",
  ]);
  for (const part of [
    "The number sets the long side",
    "F is Figure, P is Landscape (Paysage) and M is Marine",
    "10F is number 10, Figure: 46 × 55 cm, or 18.1 × 21.7 in.",
    "Figure is the widest and Marine the narrowest",
  ])
    expect(french.text).toContain(part);
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-cards-and-lists} */
test("six cards and the large, square and panoramic lists", async ({ page }) => {
  const { common } = await serverHtml(page);
  expect(common.cards).toEqual(
    ["8x10", "11x14", "16x20", "18x24", "24x36", "30x40"].map((s) => `${s} canvas`),
  );
  expect(common.lists.map((l) => l.length)).toEqual([6, 8, 3]);
  expect(common.lists[0]?.at(-1)).toEqual({
    in: "40x60 40 × 60 in",
    cm: "40x60 101.6 × 152.4 cm",
  });
  expect(common.in).toContain(
    "Under a ceiling 8 ft high, a 40x60 fits above a sofa only on its side.",
  );
  expect(common.cm).toContain("Under a ceiling 244 cm high,");
});

/**
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-rule-and-the-example}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-picture-of-the-file}
 */
test("the depth section gives the rule, one example and its picture", async ({ page }) => {
  const { depth, mainText } = await serverHtml(page);
  for (const part of [
    "Many printers ask for 1 in (2.5 cm) more on every side at ¾ in deep, and 2 in (5.1 cm) at 1½ in.",
    "Some ask for more or less, so check your printer’s template",
    "16x20 canvas, 1½ in deep 20 × 24 in 6000 × 7200 px at 300 DPI",
    "16x20 canvas, ¾ in deep 18 × 22 in 5400 × 6600 px at 300 DPI",
  ])
    expect(depth.in).toContain(part);
  expect(depth.cm).toContain("50.8 × 61 cm");
  expect(depth.cm).toContain("45.7 × 55.9 cm");
  expect(mainText).not.toContain("add the depth");
  expect(depth.figures).toEqual([
    "Corner of a canvas with an edge ¾ in (1.9 cm) deep. The picture runs around the edge.",
    "Corner of a canvas with an edge 1½ in (3.8 cm) deep. The picture runs around the edge.",
    "The print file for a 16x20 canvas 1½ in deep: the front in the middle, a band for the edge around it, and a narrow band for the back.",
  ]);
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-depth-drawing} */
test("no two pictures on the page share a name", async ({ page }) => {
  await page.goto("/canvas-sizes");
  const names = await page
    .locator('main [role="img"]')
    .evaluateAll((all) => all.map((e) => e.getAttribute("aria-label")));
  expect(names).toContain(
    "Corner of the 24x36 canvas with an edge 1½ in (3.8 cm) deep. The picture runs around the edge.",
  );
  expect(new Set(names).size).toBe(names.length);
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-painting-sizes} */
test("the painting section lists 25 blank canvas sizes", async ({ page }) => {
  const { painting } = await serverHtml(page);
  const sizes = painting.sizes.join(", ").split(", ");
  expect(sizes).toHaveLength(25);
  expect(sizes).toEqual(expect.arrayContaining(["9x12", "40x60"]));
  expect(sizes).not.toContain("16x24");
  expect(painting.text).toContain("Blank canvas for painting comes in 25 of the 26 sizes");
  expect(painting.text).toContain("16x24 is the exception: it is a print size.");
  expect(painting.text).toContain("a 16x20 canvas goes in a 16x20 frame");
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-six-questions} */
test("six questions with their numbers, the first open", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "What is the most common canvas size?",
    "What size canvas goes above a sofa?",
    "Is a 0.75 or 1.5 inch canvas better?",
    "What does 10F mean on a canvas?",
    "Does an 8x10 canvas fit an 8x10 frame?",
    "Which canvas sizes for painting can I buy?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false, false]);
  expect(questions[0]?.a.in).toContain("some guides name 16x20");
  expect(questions[0]?.a.in).toContain("popular canvas sizes");
  expect(questions[1]?.a.in).toContain("For a sofa 84 in wide that is 56 in.");
  expect(questions[1]?.a.cm).toContain("For a sofa 213 cm wide that is 142 cm.");
  expect(questions[1]?.a.in).toContain(
    "A 40x60 canvas on its side is 60 in wide, 71% of that sofa.",
  );
  expect(questions[3]?.a.in).toContain("46 × 55 cm, or 18.1 × 21.7 in");
  expect(questions[5]?.a.in).toContain("25 of the sizes in the chart, from 5x7 to 40x60");
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-every-launch-page-is-live} */
test("links only to live pages", async ({ page }) => {
  const { related, copyLinks, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/frame-sizes-on-wall", "/frame-mockup"] },
    { group: "Posters", links: ["/poster-sizes"] },
    { group: "Photo prints", links: ["/art-print-sizes"] },
    { group: "Print quality", links: ["/dpi-checker"] },
    { group: "Gallery wall", links: ["/gallery-wall-planner"] },
  ]);
  expect(copyLinks).toEqual([
    ["Frame sizes on your wall", "/frame-sizes-on-wall"],
    ["Poster sizes", "/poster-sizes"],
    ["DPI checker", "/dpi-checker"],
    ["Poster frame sizes", "/poster-frame-sizes"],
  ]);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/**
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-social-image}
 */
test("the head, the breadcrumbs, the header and the social image", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image, crumbs, jsonLd, header } =
    await serverHtml(page);
  expect(title).toBe(fullTitle(C1.seo.title));
  expect(title).toBe("Canvas Sizes Chart: Prints & Painting | Frame Sizes");
  expect(description).toEqual([
    "Standard canvas sizes for prints and painting, in inches and cm, with 0.75 and 1.5 inch depths. Preview any size on a wall or browse artist formats.",
  ]);
  expect(canonicals).toEqual(["https://framesizes.app/canvas-sizes"]);
  expect(imageAlt).toEqual(["16x20 and 24x36 canvases compared at the same scale"]);
  expect(crumbs).toEqual([
    ["Home", "/"],
    ["Canvas sizes", null],
  ]);
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as { "@type": string; itemListElement: unknown[] };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement).toHaveLength(2);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
  expect(header).toEqual(["Canvas"]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/canvas-sizes\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  const body = await response.body();
  expect(body.length).toBeLessThan(300 * 1024);
  expect([body.readUInt32BE(16), body.readUInt32BE(20)]).toEqual([1200, 630]);
});

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-page-works-at-every-width-and-by-keyboard} */
for (const width of [390, 1280]) {
  test(`no WCAG 2.2 AA violations at ${width}: default, too tall, a square, artist formats`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const query of ["", "?size=40x60", "?size=20x20", "?size=10F"]) {
      await page.goto(PATH + query);
      if (query === "?size=10F")
        await expect(page.getByRole("heading", { name: "10F canvas" })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        query,
      ).toEqual([]);
    }
  });
}
