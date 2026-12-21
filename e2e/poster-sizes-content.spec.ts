import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const P1 = livePage("P1");
const PATH = "/poster-sizes";
const CANONICAL = "https://framesizes.app/poster-sizes";
const ALT = "18x24 and 24x36 posters compared at the same scale";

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
    const cms = (el: Element | null | undefined) => only(el, ".u-in");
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
          {
            in: [...a.querySelectorAll(":scope > span, :scope > p")].map(inches),
            cm: [...a.querySelectorAll(":scope > span, :scope > p")].map(cms),
          },
        ]),
      );
    const h1 = main?.querySelector("h1");
    let intro = h1?.nextElementSibling;
    while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
    const widget = section("Compare poster sizes at true scale");
    const chart = section("Standard poster sizes chart");
    const wall = section("Poster sizes on a wall");
    const howTo = section("How to choose a poster size");
    const faq = section("Questions about poster sizes");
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
      intro: text(intro),
      widget: {
        chips: [...(widget?.querySelectorAll(".ps-chips button") ?? [])].map((b) => [
          text(b.querySelector(".pf-chip-n")),
          b.getAttribute("aria-pressed"),
        ]),
        count: text(widget?.querySelector(".ps-count")),
        hint: text(widget?.querySelector(".ps-hint")),
        checked: [...(widget?.querySelectorAll('[role="radio"][aria-checked="true"]') ?? [])].map(
          text,
        ),
        label: widget?.querySelector('[role="img"]')?.getAttribute("aria-label"),
        list: [...(widget?.querySelectorAll(".ps-item") ?? [])].map((li) =>
          [...li.children].map(inches).filter(Boolean).join(" | "),
        ),
        comparison: [...(widget?.querySelectorAll(".ps-cmp li") ?? [])].map(inches),
        wall: inches(widget?.querySelector(".ps-wallline")),
        dpi: text(widget?.querySelector(".ps-dpi")),
      },
      tableTitle: text(chart?.querySelector("caption .fs-table-title")),
      columns: [...(chart?.querySelectorAll("thead th") ?? [])].map(text),
      rows: [...(chart?.querySelectorAll("tbody tr") ?? [])].map((tr) =>
        [...tr.children].map(text),
      ),
      source: text(chart?.querySelector(".ps-src")),
      small: cards("Small poster sizes for flyers and events"),
      common: cards("Common poster sizes for walls: 16x20 to 36x48"),
      aSeries: cards("A-series poster sizes in mm"),
      commonLinks: [
        ...(section("Common poster sizes for walls: 16x20 to 36x48")?.querySelectorAll("p a") ??
          []),
      ].map((a) => [text(a), a.getAttribute("href")]),
      wall: {
        label: wall?.querySelector('[role="img"]')?.getAttribute("aria-label"),
        facts: [...(wall?.querySelectorAll(".ps-facts li") ?? [])].map((li) => ({
          in: inches(li),
          cm: cms(li),
        })),
        person: {
          in: inches(wall?.querySelector(".ps-onwall ~ p")),
          cm: cms(wall?.querySelector(".ps-onwall ~ p")),
        },
      },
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
        current: text(crumbs?.querySelector('[aria-current="page"]')),
        home: crumbs?.querySelector("a")?.getAttribute("href"),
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

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the chart outline", async ({ page }) => {
  const { outline, steps } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 Standard Poster Sizes and Dimensions",
    "h2 Compare poster sizes at true scale",
    "h2 Standard poster sizes chart",
    "h2 Small poster sizes for flyers and events",
    "h2 Common poster sizes for walls: 16x20 to 36x48",
    "h2 A-series poster sizes in mm",
    "h2 Poster sizes on a wall",
    "h2 How to choose a poster size",
    "h2 Questions about poster sizes",
    "h2 Related tools",
  ]);
  expect(steps.map((s) => s.t)).toEqual([
    "Where it hangs",
    "How far people stand",
    "What file you have",
  ]);
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph names poster sizes with numbers", async ({ page }) => {
  const { intro } = await serverHtml(page);
  expect(intro?.split(";")[0]).toContain("poster sizes");
  for (const part of [
    "11x17 (small)",
    "18x24 (medium)",
    "24x36 (large)",
    "movie posters are 27x40",
    "A2 (420 × 594 mm)",
    "A1 (594 × 841 mm)",
  ])
    expect(intro).toContain(part);
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on 18x24 and 24x36 above the sofa", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget.chips).toHaveLength(16);
  expect(widget.chips.filter(([, p]) => p === "true").map(([t]) => t)).toEqual(["18×24", "24×36"]);
  expect(widget.count).toBe("2 of 3 picked");
  expect(widget.hint).toBe("Tap up to three sizes. Tap a picked size to take it off.");
  expect(widget.checked).toEqual(["Portrait", "Sofa"]);
  expect(widget.label).toBe("18x24 and 24x36 posters at true scale above a three-seat sofa");
  expect(widget.list).toEqual([
    "18x24 | 18 × 24 in | Pixels at 300 DPI 5400 × 7200 px | Medium wall posters",
    "24x36 | 24 × 36 in | Pixels at 300 DPI 7200 × 10800 px | The standard large poster",
  ]);
  expect(widget.comparison).toEqual([
    "24x36 is 2 times the area of 18x24: 6 in wider, 12 in taller.",
  ]);
  expect(widget.wall).toBe(
    "Above the sofa, every bottom edge is 42 in from the floor. Tops: 24x36 at 78 in, 18x24 at 66 in.",
  );
  expect(widget.dpi).toBe(
    "Large posters seen from a few feet away print well at 150 DPI, half these pixels.",
  );
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-chart-table} */
test("the chart table", async ({ page }) => {
  const { tableTitle, columns, rows, source } = await serverHtml(page);
  expect(tableTitle).toBe("Poster dimensions in inches, cm and pixels");
  expect(columns).toEqual(["Size", "Inches", "Centimetres", "Pixels at 300 DPI", "Common use"]);
  expect(rows).toHaveLength(16);
  expect(rows).toContainEqual([
    "24×36",
    "24 × 36 in",
    "61 × 91.4 cm",
    "7200 × 10800",
    "The standard large poster",
  ]);
  expect(rows.at(-1)).toEqual([
    "A0 (841 × 1189 mm)",
    "33.1 × 46.8 in",
    "84.1 × 118.9 cm",
    "9933 × 14043",
    "Metric research and display posters",
  ]);
  expect(source).toBe(
    "Sizes: common US poster printers; A-series from ISO 216. Last checked November 2026.",
  );
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-chart-table} */
test("the chart shows both inches and centimetres in cm", async ({ page }) => {
  await page.goto(PATH);
  await page.getByRole("radio", { name: "cm" }).click();
  const row = page.locator(".ps-chart tbody tr").filter({ hasText: "24×36" });
  await expect(row.getByRole("cell", { name: "24 × 36 in" })).toBeVisible();
  await expect(row.getByRole("cell", { name: "61 × 91.4 cm" })).toBeVisible();
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-cards} */
test("the small, common and A-series cards", async ({ page }) => {
  const { small, common, aSeries } = await serverHtml(page);
  expect(Object.keys(small)).toEqual(["8.5x11 poster", "11x17 poster", "12x18 poster"]);
  expect(Object.keys(common)).toHaveLength(8);
  expect(Object.keys(aSeries)).toEqual([
    "A4 poster",
    "A3 poster",
    "A2 poster",
    "A1 poster",
    "A0 poster",
  ]);
  const p11 = small["11x17 poster"];
  expect(p11?.in[0]).toBe("11 × 17 in");
  expect(p11?.cm[0]).toBe("27.9 × 43.2 cm");
  expect(p11?.in.at(-1)).toBe("Event posters and tabloid prints");
  const a1 = aSeries["A1 poster"];
  expect(a1?.in.slice(0, 2)).toEqual(["594 × 841 mm", "23.4 × 33.1 in"]);
  expect(a1?.cm[1]).toBe("59.4 × 84.1 cm");
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-wall-section} */
test("the wall section", async ({ page }) => {
  const { wall } = await serverHtml(page);
  expect(wall.label).toBe("11x17, 18x24 and 24x36 posters at true scale above a three-seat sofa");
  const tops = (unit: "in" | "cm") =>
    wall.facts.map((f) => f[unit]?.match(/Top at ([\d.]+ \w+)/)?.[1]);
  expect(tops("in")).toEqual(["59 in", "66 in", "78 in", "90 in"]);
  expect(tops("cm")).toEqual(["149.9 cm", "167.6 cm", "198.1 cm", "228.6 cm"]);
  expect(wall.person.in).toContain("A 24x36 runs from 39 in to 75 in");
  expect(wall.person.cm).toContain("A 24x36 runs from 99.1 cm to 190.5 cm");
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-five-questions} */
test("five questions, each answered in the HTML, the first open", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "What is the standard poster size?",
    "What is the average poster size?",
    "Is there a default poster size?",
    "How big is a 24x36 poster?",
    "What size is a poster in pixels?",
  ]);
  for (const q of questions) expect(q.a?.length ?? 0).toBeGreaterThan(40);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false]);
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-f1-to-f7-p1-p2-g1-and-q2-are-live} */
test("links only to live pages", async ({ page }) => {
  const { related, steps, commonLinks, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/", "/poster-frame-sizes", "/frame-mockup"] },
    { group: "Posters", links: ["/poster-board-sizes"] },
    { group: "Print quality", links: ["/dpi-checker"] },
  ]);
  expect(commonLinks).toEqual([["poster frame sizes", "/poster-frame-sizes"]]);
  expect(steps[0]?.links).toEqual([["poster frame sizes", "/poster-frame-sizes"]]);
  const file = steps.find((s) => s.t === "What file you have");
  expect(file?.in).toMatch(/Check your file in the DPI checker\.$/);
  expect(file?.links).toEqual([["DPI checker", "/dpi-checker"]]);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-head-of-the-page} */
test("title, description, canonical and the social image's alt", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image } = await serverHtml(page);
  expect(title).toBe(fullTitle(P1.seo.title));
  expect(title).toBe("Poster Sizes: Standard Dimensions Chart | Frame Sizes");
  expect(description).toEqual([
    "Standard poster sizes and dimensions in inches, cm and pixels: 11x17, 18x24, 24x36, 27x40 and A-series. Compare two or three sizes at true scale.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/poster-sizes\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-p1s-breadcrumbs} */
test("breadcrumbs and one BreadcrumbList, no FAQPage or HowTo", async ({ page }) => {
  const { crumbs, jsonLd } = await serverHtml(page);
  expect(crumbs.items).toEqual(["Home", "Poster sizes"]);
  expect(crumbs.current).toBe("Poster sizes");
  expect(crumbs.home).toBe("/");
  expect(jsonLd).toHaveLength(1);
  expect(jsonLd.join()).toContain("BreadcrumbList");
  expect(jsonLd.join()).toContain("Poster sizes");
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
});

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-header-marks-the-posters-hub} */
test("the header marks the Posters hub", async ({ page }) => {
  const { header } = await serverHtml(page);
  expect(header).toContainEqual(["Posters", "/poster-sizes"]);
});

test.describe("on a small phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-first-screen-on-a-small-phone} */
  test("the h1, the answer and the widget's title are in the first screen", async ({ page }) => {
    await page.goto(PATH);
    for (const el of [
      page.locator("h1"),
      page.locator("h1 ~ p").first(),
      page.getByRole("heading", { name: "Compare poster sizes at true scale" }),
    ]) {
      const b = await el.boundingBox();
      expect(b).not.toBeNull();
      expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(740);
    }
  });
});

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-no-cell-spills-into-the-next-column} */
  test("no chart cell spills into the next column, in inches or in cm", async ({ page }) => {
    await page.goto(PATH);
    for (const unit of ["in", "cm"]) {
      await page.getByRole("radio", { name: unit, exact: true }).click();
      const spills = await page.locator(".ps-chart").evaluate((box) => {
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
    }
  });
});
