import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const P2 = livePage("P2");
const PATH = "/poster-board-sizes";
const CANONICAL = "https://framesizes.app/poster-board-sizes";
const ALT = "Poster board sizes chart from 14x22 to 48x36 inches";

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
    const meta = (key: string) =>
      [...doc.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map(
        (m) => m.getAttribute("content") ?? "",
      );
    const section = (title: string) =>
      [...(main?.querySelectorAll("h2") ?? [])].find((h) => text(h) === title)?.closest("section");
    const cards = (title: string) =>
      Object.fromEntries(
        [...(section(title)?.querySelectorAll("article") ?? [])].map((a) => [
          text(a.querySelector("h3")),
          [...a.querySelectorAll(":scope > span, :scope > p")].map(inches),
        ]),
      );
    const h1 = main?.querySelector("h1");
    let intro = h1?.nextElementSibling;
    while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
    const widget = section("Poster board layout grid");
    const chart = section("Poster board sizes chart");
    const tri = section("Tri-fold poster board sizes");
    const howTo = section("How to choose a poster board");
    const faq = section("Questions about poster boards");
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
      steps: [...(howTo?.querySelectorAll("ol > li") ?? [])].map((li) => ({
        t: text(li.querySelector("h3")),
        in: inches(li.querySelector("p")),
        links: [...li.querySelectorAll("a")].map((a) => [text(a), a.getAttribute("href")]),
      })),
      intro: inches(intro),
      widget: {
        chips: [...(widget?.querySelectorAll(".ps-chips button") ?? [])].map((b) => [
          text(b.querySelector(".pf-chip-n")),
          b.getAttribute("aria-pressed"),
        ]),
        label: widget?.querySelector(".pb-stage svg")?.getAttribute("aria-label"),
        name: text(widget?.querySelector(".pb-name")),
        size: inches(widget?.querySelector(".pb-size")),
        pages: only(
          [...(widget?.querySelectorAll(".pb-facts > div") ?? [])]
            .find((d) => text(d.querySelector("dt")) === "Letter pages")
            ?.querySelector("dd"),
          "small",
        ),
        print: text(widget?.querySelector(".pb-print button")),
        preview: widget?.querySelectorAll(".pb-preview").length,
      },
      tableTitle: text(chart?.querySelector("caption .fs-table-title")),
      tableMeta: text(chart?.querySelector("caption .fs-table-meta")),
      columns: [...(chart?.querySelectorAll("thead th") ?? [])].map(text),
      rows: [...(chart?.querySelectorAll("tbody tr") ?? [])].map((tr) =>
        [...tr.children].map(inches),
      ),
      source: text(chart?.querySelector(".ps-src")),
      standard: cards("Standard poster board sizes: 22x28 and 14x22"),
      foam: cards("Foam board sizes: 16x20 to 30x40"),
      trifold: cards("Tri-fold poster board sizes"),
      triNotes: [...(tri?.querySelectorAll(":scope > p") ?? [])].map(inches),
      questions: [...(faq?.querySelectorAll("details") ?? [])].map((d) => ({
        q: text(d.querySelector("summary h3")),
        a: inches(d.querySelector(".fs-faq-a")),
        open: d.hasAttribute("open"),
      })),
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

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the chart outline", async ({ page }) => {
  const { outline, steps } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 Poster Board Sizes and Dimensions",
    "h2 Poster board layout grid",
    "h2 Poster board sizes chart",
    "h2 Standard poster board sizes: 22x28 and 14x22",
    "h2 Foam board sizes: 16x20 to 30x40",
    "h2 Tri-fold poster board sizes",
    "h2 How to choose a poster board",
    "h2 Questions about poster boards",
    "h2 Related tools",
  ]);
  expect(steps.map((s) => s.t)).toEqual([
    "Where it stands or hangs",
    "What goes on it",
    "How many pages you print",
  ]);
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph names poster board dimensions with numbers", async ({ page }) => {
  const { intro } = await serverHtml(page);
  const first = intro?.split(". ")[0] ?? "";
  expect(first).toContain("poster board dimensions");
  expect(first).toContain("22x28");
  expect(intro).toContain("half poster board is 14x22");
  expect(intro).toContain("48x36: 48 in wide and 36 in tall open");
  expect(intro).toContain("panels of 12, 24 and 12 in");
  expect(intro).toContain("folds to 24x36");
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on 22x28", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget.chips).toEqual([
    ["22×28", "true"],
    ["14×22", "false"],
    ["16×20", "false"],
    ["20×30", "false"],
    ["24×36", "false"],
    ["30×40", "false"],
    ["48×36 tri-fold", "false"],
    ["40×28 tri-fold", "false"],
  ]);
  expect(widget.label).toBe("22x28 poster board layout with 4 Letter pages, drawn to scale");
  expect(widget.name).toBe("22x28 poster board");
  expect(widget.size).toBe("22 × 28 in");
  expect(widget.pages).toBe("4 upright");
  expect(widget.print).toBe("Print layout");
  expect(widget.preview).toBe(0);
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-chart-in-the-server-html} */
test("the chart table", async ({ page }) => {
  const { tableTitle, tableMeta, columns, rows, source } = await serverHtml(page);
  expect(tableTitle).toBe("Poster board dimensions in inches and cm");
  expect(tableMeta).toBe("Tri-folds measured open");
  expect(columns).toEqual([
    "Board",
    "Kind",
    "Inches",
    "Centimetres",
    "Panels",
    "Folded",
    "Letter pages",
  ]);
  expect(rows).toHaveLength(8);
  expect(rows[0]).toEqual([
    "22×28",
    "Poster board",
    "22 × 28 in",
    "55.9 × 71.1 cm",
    "One",
    "—",
    "4 upright",
  ]);
  expect(rows.at(-1)?.[0]).toBe("40×28 tri-fold");
  expect(rows).toContainEqual([
    "48×36 tri-fold",
    "Tri-fold board",
    "48 × 36 in open",
    "121.9 × 91.4 cm open",
    "12 · 24 · 12 in",
    "24 × 36 in",
    "3 · 6 · 3 = 12",
  ]);
  expect(source).toBe("Sizes: US office and craft retailers. Last checked December 2026.");
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-chart-in-centimetres} */
test("the chart in cm keeps inches and switches panels and folded size", async ({ page }) => {
  await page.goto(PATH);
  await page.getByRole("radio", { name: "cm", exact: true }).click();
  const row = page.locator(".pb-chart tbody tr").filter({ hasText: "48×36 tri-fold" });
  await expect(row.getByRole("cell", { name: "48 × 36 in open" })).toBeVisible();
  await expect(row.getByRole("cell", { name: "30.5 · 61 · 30.5 cm" })).toBeVisible();
  await expect(row.getByRole("cell", { name: "61 × 91.4 cm", exact: true })).toBeVisible();
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-cards} */
/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-tri-fold-group} */
test("the board groups", async ({ page }) => {
  const { standard, foam, trifold, triNotes } = await serverHtml(page);
  expect(Object.keys(standard)).toEqual(["22x28 poster board", "14x22 poster board"]);
  expect(Object.keys(foam)).toEqual([
    "16x20 foam board",
    "20x30 foam board",
    "24x36 foam board",
    "30x40 foam board",
  ]);
  expect(Object.keys(trifold)).toEqual(["48x36 tri-fold", "40x28 tri-fold"]);
  expect(standard["22x28 poster board"]?.join(" ")).toContain(
    "It holds four Letter pages in two rows under the title strip.",
  );
  expect(foam["24x36 foam board"]?.join(" ")).toContain(
    "It holds six Letter pages, turned sideways, in three rows of two.",
  );
  const tri = triNotes.join(" ");
  expect(tri).toContain("The side panels fold in over the centre panel");
  expect(tri).toContain("folds to half its width");
  expect(tri).toContain("36 x 48");
  expect(tri).toContain("24 x 36, its folded size");
  expect(tri).toContain("12¾ · 22½ · 12¾ in");
  const card = trifold["48x36 tri-fold"]?.join(" ") ?? "";
  expect(card).toContain("Panels 12 · 24 · 12 in");
  expect(card).toContain("Folded 24 × 36 in");
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-step-3-with-pixels-to-inches-live} */
test("step 3 gives page counts and pixel sizes", async ({ page }) => {
  const { steps, hrefs } = await serverHtml(page);
  const step = steps[2];
  expect(step?.in).toContain(
    "Letter pages that fit: 1 on 14x22 or 16x20, 4 on 22x28 or 20x30, 6 on 24x36, 9 on 30x40, 8 on the 40x28 tri-fold and 12 on the 48x36.",
  );
  expect(step?.links).toEqual([
    ["poster sizes", "/poster-sizes"],
    ["Pixels to inches", "/pixels-to-inches"],
  ]);
  expect(step?.in).toContain("6600 × 8400 px");
  expect(step?.in).toContain("14400 × 10800 px");
  expect(step?.in).toMatch(/Convert other sizes with Pixels to inches\.$/);
  expect(hrefs).toContain("/pixels-to-inches");
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-five-questions} */
test("five questions, each answered in the HTML, the first open", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "What size is a standard poster board?",
    "What are the dimensions of a tri-fold poster board?",
    "How big is half a poster board?",
    "What size is a science fair board?",
    "How many pages fit on a tri-fold board?",
  ]);
  for (const q of questions) expect(q.a?.length ?? 0).toBeGreaterThan(40);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false]);
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-f1-to-f7-p1-p2-g1-and-q1-are-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/", "/poster-frame-sizes"] },
    { group: "Posters", links: ["/poster-sizes"] },
    { group: "Print quality", links: ["/pixels-to-inches"] },
  ]);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-head-of-the-page} */
test("title, description, canonical and the social image's alt", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image } = await serverHtml(page);
  expect(title).toBe(fullTitle(P2.seo.title));
  expect(title).toBe("Poster Board Sizes & Dimensions Chart | Frame Sizes");
  expect(description).toEqual([
    "Standard poster board is 22 x 28 inches. See every poster board size, tri-fold panel dimensions and a printable layout grid for your project.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/poster-board-sizes\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-p2s-breadcrumbs} */
test("breadcrumbs Home › Posters › Poster board sizes, one BreadcrumbList", async ({ page }) => {
  const { crumbs, jsonLd } = await serverHtml(page);
  expect(crumbs.items).toEqual(["Home", "Posters", "Poster board sizes"]);
  expect(crumbs.links).toEqual(["/", "/poster-sizes"]);
  expect(crumbs.current).toBe("Poster board sizes");
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as {
    "@type": string;
    itemListElement: { name: string; item: string }[];
  };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement.map((i) => [i.name, i.item])).toEqual([
    ["Home", "https://framesizes.app"],
    ["Posters", "https://framesizes.app/poster-sizes"],
    ["Poster board sizes", "https://framesizes.app/poster-board-sizes"],
  ]);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
});

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-header-marks-the-posters-hub} */
test("the header marks the Posters hub", async ({ page }) => {
  const { header } = await serverHtml(page);
  expect(header).toContainEqual(["Posters", "/poster-sizes"]);
});

test.describe("on a small phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-first-screen-on-a-small-phone} */
  test("the h1, the answer and the widget's title are in the first screen", async ({ page }) => {
    await page.goto(PATH);
    for (const el of [
      page.locator("h1"),
      page.locator("h1 ~ p").first(),
      page.getByRole("heading", { name: "Poster board layout grid" }),
    ]) {
      const b = await el.boundingBox();
      expect(b).not.toBeNull();
      expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(740);
    }
  });
});

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/poster-board-sizes/spec.md#scenario-no-cell-spills-at-1280} */
  test("no chart cell spills into the next column, in inches or in cm", async ({ page }) => {
    await page.goto(PATH);
    for (const unit of ["in", "cm"]) {
      await page.getByRole("radio", { name: unit, exact: true }).click();
      const spills = await page.locator(".pb-chart").evaluate((box) => {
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

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-no-4-in-title-strip} */
test("the copy keeps the top 4 in for the title, never a 4 in title strip", async ({ page }) => {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const copy = await page.evaluate(
    async (html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const main = doc.querySelector("main");
      /** The text one unit's visitor reads: the other unit's spans removed. */
      const read = (el: Element | null | undefined, hide: string) => {
        const c = el?.cloneNode(true) as Element | undefined;
        c?.querySelectorAll(hide).forEach((n) => n.remove());
        return c?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      };
      const both = (el: Element | null | undefined) => ({
        in: read(el, ".u-cm"),
        cm: read(el, ".u-in"),
      });
      const chart = [...(main?.querySelectorAll("h2") ?? [])]
        .find((h) => h.textContent?.trim() === "Poster board sizes chart")
        ?.closest("section");
      const answer = (q: string) =>
        [...(main?.querySelectorAll("details") ?? [])]
          .find((d) => d.querySelector("summary h3")?.textContent?.trim() === q)
          ?.querySelector(".fs-faq-a");
      return {
        main: both(main),
        sentences: [
          chart?.querySelector("p"),
          answer("How big is half a poster board?"),
          answer("How many pages fit on a tri-fold board?"),
        ].map(both),
      };
    },
    await response.text(),
  );
  expect(copy.main.in).not.toContain("4 in title strip");
  expect(copy.main.cm).not.toContain("10.2 cm title strip");
  expect(copy.sentences).toHaveLength(3);
  for (const s of copy.sentences) {
    expect(s.in).toContain("the top 4 in");
    expect(s.in).toContain("for the title");
    expect(s.cm).toContain("the top 10.2 cm");
  }
});
