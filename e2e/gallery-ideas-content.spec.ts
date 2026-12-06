import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const G2 = livePage("G2");
const PATH = "/gallery-wall-ideas";
const CANONICAL = "https://framesizes.app/gallery-wall-ideas";
const ALT = "Three 16x20 frames at true scale above a three-seat sofa";

/** What a crawler gets: the raw server HTML, no JavaScript run. */
async function serverHtml(page: Page) {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const main = doc.querySelector("main");
    const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim();
    /** One half of each two-unit span, as a visitor in that unit reads it. */
    const only = (el: Element | null | undefined, hide: string) => {
      const copy = el?.cloneNode(true) as Element | undefined;
      copy?.querySelectorAll(hide).forEach((n) => n.remove());
      return text(copy);
    };
    const inches = (el: Element | null | undefined) => only(el, ".u-cm");
    const cm = (el: Element | null | undefined) => only(el, ".u-in");
    const meta = (key: string) =>
      [...doc.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map(
        (m) => m.getAttribute("content") ?? "",
      );
    const section = (title: string) =>
      [...(main?.querySelectorAll("h2") ?? [])].find((h) => text(h) === title)?.closest("section");
    const links = (el: Element | null | undefined) =>
      [...(el?.querySelectorAll("a") ?? [])].map((a) => [text(a), a.getAttribute("href")]);
    const figures = (title: string) =>
      [...(section(title)?.querySelectorAll("figure") ?? [])].map((f) => ({
        label: f.querySelector('[role="img"]')?.getAttribute("aria-label"),
        caption: [...(f.querySelector("figcaption")?.children ?? [])].map(inches),
      }));
    const paragraph = (title: string) => inches(section(title)?.querySelector("p"));
    const h1 = main?.querySelector("h1");
    let intro = h1?.nextElementSibling;
    while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
    const widget = section("Gallery wall layout ideas that fit");
    const bed = section("Bedroom gallery wall");
    const faq = section("Questions about gallery wall ideas");
    const more = section("Dining room, hallway and kitchen");
    const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
    return {
      title: doc.title,
      description: meta("description"),
      canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
        l.getAttribute("href"),
      ),
      outline: [...(main?.querySelectorAll("h1, h2") ?? [])].map(
        (h) => `${h.tagName.toLowerCase()} ${text(h)}`,
      ),
      bedH3: [...(bed?.querySelectorAll("h3") ?? [])].map(text),
      moreH3: [...(more?.querySelectorAll("h3") ?? [])].map(text),
      intro: inches(intro),
      introLinks: links(intro),
      widget: {
        pressed: [...(widget?.querySelectorAll('[aria-pressed="true"]') ?? [])].map(inches),
        label: widget?.querySelector(".gi-main .gi-scene")?.getAttribute("aria-label"),
        heading: text(widget?.querySelector(".gi-read-t")),
        fit: inches(widget?.querySelector(".gi-fit")),
        legend: text(widget?.querySelector("legend")),
        checked: widget?.querySelector("input:checked")?.getAttribute("aria-label"),
        none: [...(widget?.querySelectorAll(".gi-none") ?? [])].map(inches),
        planner: widget?.querySelector(".gi-go a")?.getAttribute("href"),
      },
      living: figures("Living room gallery wall"),
      bedroom: figures("Bedroom gallery wall"),
      tv: figures("TV gallery wall"),
      stairs: figures("Staircase gallery wall"),
      family: figures("Family photo gallery wall"),
      livingText: paragraph("Living room gallery wall"),
      stairsText: paragraph("Staircase gallery wall"),
      stairsCm: cm(section("Staircase gallery wall")?.querySelector("p")),
      familyText: paragraph("Family photo gallery wall"),
      familyLinks: links(section("Family photo gallery wall")?.querySelector("p")),
      more: [...(more?.querySelectorAll("h3 + p") ?? [])].map(inches),
      moreLinks: links(more),
      labels: [...doc.querySelectorAll('[role="img"]')].map((e) => e.getAttribute("aria-label")),
      tableTitle: text(bed?.querySelector("caption .fs-table-title")),
      tableMeta: inches(bed?.querySelector("caption .fs-table-meta")),
      columns: [...(bed?.querySelectorAll("thead th") ?? [])].map(text),
      rows: [...(bed?.querySelectorAll("tbody tr") ?? [])].map((tr) =>
        [...tr.children].map(inches),
      ),
      questions: [...(faq?.querySelectorAll("details") ?? [])].map((d) => ({
        q: text(d.querySelector("summary h3")),
        a: inches(d.querySelector(".fs-faq-a")),
        open: d.hasAttribute("open"),
      })),
      source: inches(faq?.querySelector(".gi-src")),
      sourceLinks: links(faq?.querySelector(".gi-src")),
      related: [...(section("Related tools")?.querySelectorAll("h3") ?? [])].map((h) => ({
        group: text(h),
        links: [...(h.parentElement?.querySelectorAll("a[href]") ?? [])].map((a) =>
          a.getAttribute("href"),
        ),
      })),
      hrefs: [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""),
      crumbs: {
        items: [...(crumbs?.querySelectorAll("li") ?? [])].map(text),
        links: [...(crumbs?.querySelectorAll("a") ?? [])].map((a) => a.getAttribute("href")),
        current: text(crumbs?.querySelector('[aria-current="page"]')),
      },
      header: [...doc.querySelectorAll("header a[aria-current='page']")].map((a) => [
        text(a),
        a.getAttribute("href"),
      ]),
      jsonLd: [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => s.textContent ?? "",
      ),
      imageAlt: meta("og:image:alt"),
      image: meta("og:image"),
    };
  }, source);
}

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the ideas outline", async ({ page }) => {
  const { outline, bedH3, moreH3 } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 Gallery Wall Ideas by Room",
    "h2 Gallery wall layout ideas that fit",
    "h2 Living room gallery wall",
    "h2 Bedroom gallery wall",
    "h2 TV gallery wall",
    "h2 Staircase gallery wall",
    "h2 Family photo gallery wall",
    "h2 Dining room, hallway and kitchen",
    "h2 Questions about gallery wall ideas",
    "h2 Related tools",
  ]);
  expect(bedH3).toEqual(["Gallery wall above bed, by bed size"]);
  expect(moreH3).toEqual([
    "Dining room gallery wall",
    "Gallery wall for hallway",
    "Kitchen gallery wall",
  ]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer names gallery wall ideas with numbers", async ({ page }) => {
  const { intro, introLinks } = await serverHtml(page);
  expect(intro).toMatch(/^Gallery wall ideas /);
  expect(intro).toContain("about two-thirds as wide as the sofa or bed below it");
  expect(intro).toContain(
    "over a sofa 84 in wide, that is a row of three 16x20 frames, 60 in wide",
  );
  expect(intro).toContain("centre sits 57 in above the steps");
  expect(introLinks).toEqual([["16x20 frames", "/"]]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on the living room's Row of three", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget).toEqual({
    pressed: ["Living room", "84 in Three-seat sofa"],
    label: "Gallery wall layout: Row of three in 16x20 frames above a three-seat sofa",
    heading: "Row of three in 16x20",
    fit: "60 in wide, about 71% of the sofa",
    legend: "3 · Ideas that fit (3 of 4)",
    checked: "Row of three, 16x20",
    none: [
      "Grid of nine does not fit: in 11x14 it would reach 96 in, above the ceiling's 6 in margin; in 8x10 it is only 43% of the sofa.",
    ],
    planner: "/gallery-wall-planner",
  });
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-living-rooms-pictures} */
test("the living room's pictures and copy", async ({ page }) => {
  const { living, livingText } = await serverHtml(page);
  expect(living.map((f) => f.caption)).toEqual([
    ["Row of three", "3 × 16x20", "60 × 22 in, 71% of the sofa"],
    ["Grid of six", "6 × 16x20", "60 × 47 in, 71% of the sofa"],
    ["One big, two on each side", "24x36 + 4 × 11x14", "58 × 38 in, 69% of the sofa"],
  ]);
  expect(livingText).toContain("The grid of nine doesn’t");
  expect(livingText).toContain("Over a loveseat all four fit");
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-other-rooms-pictures} */
test("the bedroom, TV and staircase pictures", async ({ page }) => {
  const { bedroom, tv, stairs } = await serverHtml(page);
  expect(bedroom.map((f) => f.caption)).toEqual([
    ["Row of three", "3 × 8x10", "36 × 12 in, 60% of the bed"],
    ["Grid of six", "6 × 8x10", "36 × 27 in, 60% of the bed"],
    ["One big, two on each side", "12x16 + 4 × 5x7", "34 × 21 in, 57% of the bed"],
  ]);
  expect(tv.map((f) => f.caption)).toEqual([
    ["Two on each side", "4 × 11x14", "88.7 in wide with the TV"],
    ["Row of three above", "3 × 8x10", "36 × 12 in, 64% of the TV"],
  ]);
  expect(stairs.map((f) => f.caption)).toEqual([
    ["Climbing row of four", "4 × 18x24", "89 in wide, 58% of the run"],
    ["Climbing row of five", "5 × 16x20", "102 in wide, 66% of the run"],
    ["Climbing pairs", "8 × 18x24", "89 × 55 in, 58% of the run"],
  ]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-staircase-paragraph} */
test("the staircase paragraph", async ({ page }) => {
  const { stairsText, stairsCm } = await serverHtml(page);
  expect(stairsText?.split(". ")[0]).toContain("stairway gallery wall");
  expect(stairsText).toContain(
    "On 14 steps, a row of five 16x20 frames starts 26 in from the foot of the stairs, and each frame sits 21 in further along and 13.4 in higher than the one before.",
  );
  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-a-whole-number-of-centimetres} */
  expect(stairsCm).toContain("starts 66 cm from the foot");
  expect(stairsCm).not.toContain("66.0 cm");
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-labels-in-the-server-html} */
test("every picture has its own label", async ({ page }) => {
  const { labels, living, family } = await serverHtml(page);
  expect(living[0]?.label).toBe("Row of three in 16x20 frames above a three-seat sofa");
  expect(family[0]?.label).toBe(
    "Family photo gallery wall: Grid of six in 8x10 frames above a queen bed",
  );
  expect(labels.length).toBeGreaterThanOrEqual(13);
  expect(labels.every(Boolean)).toBe(true);
  expect(new Set(labels).size).toBe(labels.length);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-bed-table} */
test("the bed table", async ({ page }) => {
  const { tableTitle, tableMeta, columns, rows } = await serverHtml(page);
  expect(tableTitle).toBe("Group size by bed");
  expect(tableMeta).toBe("8 in above a 48 in headboard");
  expect(columns).toEqual(["Bed", "Row of three", "One big, two on each side", "Grid of six"]);
  expect(rows).toEqual([
    ["Full bed 54 in", "8x10 · 36 × 12 in", "12x16 + 5x7 · 34 × 21 in", "8x10 · 36 × 27 in"],
    ["Queen bed 60 in", "8x10 · 36 × 12 in", "12x16 + 5x7 · 34 × 21 in", "8x10 · 36 × 27 in"],
    ["King bed 76 in", "11x14 · 45 × 16 in", "18x24 + 8x10 · 46 × 27 in", "Does not fit"],
  ]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-family-photos-and-other-rooms} */
test("family photos and other rooms", async ({ page }) => {
  const { familyText, familyLinks, more, moreLinks } = await serverHtml(page);
  expect(familyText).toContain("A grid of six 8x10 frames is 36 × 27 in");
  expect(familyLinks).toEqual([["8x10", "/"]]);
  expect(more[0]).toContain("8 in above it");
  expect(more[0]).toContain("over a 60 in sideboard, the loveseat’s ideas fit");
  expect(more[1]).toContain("57 in");
  expect(more[2]).toContain("57 in centre line");
  expect(moreLinks).toEqual([["gallery wall planner", "/gallery-wall-planner"]]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-questions-and-the-source-line} */
test("five questions, the first open, and the source line", async ({ page }) => {
  const { questions, source, sourceLinks } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "Which gallery wall layout ideas fit most rooms?",
    "How big should a gallery wall above a bed be?",
    "How do you hang a gallery wall on stairs?",
    "What goes around a TV on a gallery wall?",
    "Can I make a mirror gallery wall?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false]);
  expect(questions[3]?.a).toContain("beside a 65 in TV, two 11x14 frames make a column 35 in tall");
  expect(questions[4]?.a).toContain("about 26 in across where a 24x36 frame would hang");
  expect(questions.map((q) => q.q).join()).not.toMatch(/spac|how high|height/i);
  expect(source).toContain("IRC R311.7.5");
  expect(source).toContain("16:9");
  expect(source).toContain("Last checked December 2026.");
  expect(sourceLinks).toEqual([["gallery wall planner", "/gallery-wall-planner"]]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-f1-to-f7-p1-p2-g1-g2-and-g3-are-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/"] },
    {
      group: "Gallery wall",
      links: [
        "/gallery-wall-planner",
        "/how-high-to-hang-pictures",
        "/extensions/gallery-wall-layout-generator",
      ],
    },
  ]);
  expect(hrefs).not.toContain("/guides/how-to-make-a-gallery-wall");
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-head-values-in-the-server-html} */
test("title, description, canonical and the social image's alt", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image } = await serverHtml(page);
  expect(title).toBe(fullTitle(G2.seo.title));
  expect(title).toBe("Gallery Wall Ideas by Room: Layouts That Fit | Frame Sizes");
  expect(description).toEqual([
    "Gallery wall ideas for the living room, bedroom, staircase and TV wall. Pick a room and a furniture size to get layout templates that fit.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/gallery-wall-ideas\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-breadcrumbs-and-structured-data} */
test("breadcrumbs Home › Gallery wall › Gallery wall ideas, one BreadcrumbList", async ({
  page,
}) => {
  const { crumbs, jsonLd, header } = await serverHtml(page);
  expect(crumbs.items).toEqual(["Home", "Gallery wall", "Gallery wall ideas"]);
  expect(crumbs.links).toEqual(["/", "/gallery-wall-planner"]);
  expect(crumbs.current).toBe("Gallery wall ideas");
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as {
    "@type": string;
    itemListElement: { name: string; item: string }[];
  };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement.map((i) => [i.name, i.item])).toEqual([
    ["Home", "https://framesizes.app"],
    ["Gallery wall", "https://framesizes.app/gallery-wall-planner"],
    ["Gallery wall ideas", CANONICAL],
  ]);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
  expect(header).toContainEqual(["Gallery wall", "/gallery-wall-planner"]);
});

test.describe("on a 390 px phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-first-screen-on-a-phone} */
  test("the h1, the answer, the widget's title and the chips are in the first screen", async ({
    page,
  }) => {
    await page.goto(PATH);
    const widget = page.getByRole("region", { name: "Gallery wall layout ideas that fit" });
    const els = [
      page.locator("h1"),
      page.locator("h1 ~ p").first(),
      widget.getByRole("heading", { name: "Gallery wall layout ideas that fit" }),
      ...(await widget.getByRole("group").getByRole("button").all()),
    ];
    expect(els).toHaveLength(10);
    for (const el of els) {
      const b = await el.boundingBox();
      expect(b).not.toBeNull();
      expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(844);
    }
  });
});

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-bed-table-fits-its-columns} */
  test("no bed table cell spills, in inches or in cm", async ({ page }) => {
    await page.goto(PATH);
    for (const unit of ["in", "cm"]) {
      await page.getByRole("radio", { name: unit, exact: true }).click();
      const spills = await page.locator(".gi-beds").evaluate((box) => {
        const out: string[] = [];
        for (const cell of box.querySelectorAll("tbody th, tbody td")) {
          const range = document.createRange();
          range.selectNodeContents(cell);
          const content = range.getBoundingClientRect().width;
          const style = getComputedStyle(cell);
          const room =
            cell.getBoundingClientRect().width -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight);
          if (content > room + 0.5) out.push(cell.textContent ?? "");
        }
        const wrap = box.querySelector(".fs-table-wrap");
        if (wrap && wrap.scrollWidth > wrap.clientWidth) out.push("scrolls sideways");
        return out;
      });
      expect(spills, unit).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        1280,
      );
    }
  });
});
