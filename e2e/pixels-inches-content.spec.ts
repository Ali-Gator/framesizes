import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const Q1 = livePage("Q1");
const PATH = "/pixels-to-inches";
const CANONICAL = "https://framesizes.app/pixels-to-inches";
const ALT = "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale";
const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

/** What a crawler gets: the raw server HTML, no JavaScript run. */
async function serverHtml(page: Page) {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const main = doc.querySelector("main");
    const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim();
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
    const h1 = main?.querySelector("h1");
    let intro = h1?.nextElementSibling;
    while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
    const widget = main?.querySelector("section.q1");
    const formula = section("How to convert pixels to inches");
    const chart = section("Pixels to inches at 72, 150 and 300 DPI");
    const toPx = section("Inches to pixels for print sizes");
    const printing = section("Pixels to inches for printing");
    const faq = section("Questions");
    const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
    const rows = (el: Element | null | undefined, read: typeof text) =>
      [...(el?.querySelectorAll("tbody tr") ?? [])].map((tr) => [...tr.children].map(read));
    return {
      title: doc.title,
      description: meta("description"),
      canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
        l.getAttribute("href"),
      ),
      outline: [...(main?.querySelectorAll("h1, h2") ?? [])]
        .filter((h) => !h.closest("section.q1"))
        .map((h) => `${h.tagName.toLowerCase()} ${text(h)}`),
      widgetH2: [inches(widget?.querySelector("h2")), cms(widget?.querySelector("h2"))],
      h3: [...(toPx?.querySelectorAll("h3") ?? [])].map(text),
      intro: [inches(intro), cms(intro)],
      widget: {
        named: widget?.getAttribute("aria-labelledby") === widget?.querySelector("h2")?.id,
        swap: [
          text(widget?.querySelector(".q1-swap")),
          widget?.querySelector(".q1-swap")?.getAttribute("aria-label"),
        ],
        labels: [...(widget?.querySelectorAll(".q1-f label") ?? [])].map(text),
        fields: [...(widget?.querySelectorAll<HTMLInputElement>(".q1-f input") ?? [])].map((i) =>
          i.getAttribute("value"),
        ),
        suffix: text(widget?.querySelector(".q1-f .mc-suf")),
        chips: [...(widget?.querySelectorAll(".q1-chip") ?? [])].map((b) => [
          text(b),
          b.getAttribute("aria-pressed"),
        ]),
        other: widget?.querySelector('[aria-label="Other DPI"]')?.getAttribute("value"),
        use: text(widget?.querySelector(".q1-use")),
        label: text(widget?.querySelector(".q1-k")),
        value: [inches(widget?.querySelector(".q1-v")), cms(widget?.querySelector(".q1-v"))],
        sum: [inches(widget?.querySelector(".q1-how")), cms(widget?.querySelector(".q1-how"))],
        live: widget?.querySelector(".q1-res")?.getAttribute("aria-live"),
        clear: text(widget?.querySelector(".q1-clear")),
      },
      formula: { in: inches(formula), cm: cms(formula) },
      chart: {
        caption: text(chart?.querySelector("caption")),
        columns: [...(chart?.querySelectorAll("thead th") ?? [])].map(text),
        rows: rows(chart, inches),
        cm: rows(chart, cms),
        sentence: text(chart?.querySelector("p")),
      },
      toPx: {
        in: inches(toPx),
        examples: [...(toPx?.querySelectorAll(".q1-ex li") ?? [])].map((li) =>
          [...li.children].map(inches),
        ),
        cm: [...(toPx?.querySelectorAll(".q1-ex li .v") ?? [])].map(cms),
        links: [...(toPx?.querySelectorAll("a") ?? [])].map((a) => [
          text(a),
          a.getAttribute("href"),
        ]),
      },
      printing: {
        in: inches(printing),
        cm: cms(printing),
        uses: [...(printing?.querySelectorAll(".f5-rule") ?? [])].map((r) =>
          [...r.children].map(text),
        ),
        last: text(printing?.lastElementChild),
        links: [...(printing?.querySelectorAll("a") ?? [])].map((a) => a.getAttribute("href")),
      },
      questions: [...(faq?.querySelectorAll("details") ?? [])].map((d) => ({
        q: text(d.querySelector("summary h3")),
        a: inches(d.querySelector(".fs-faq-a")),
        cm: cms(d.querySelector(".fs-faq-a")),
        open: d.hasAttribute("open"),
      })),
      related: [...(section("Related tools")?.querySelectorAll("h3") ?? [])].map((h) => ({
        group: text(h),
        links: [...(h.parentElement?.querySelectorAll("a[href]") ?? [])].map((a) =>
          a.getAttribute("href"),
        ),
      })),
      mainText: text(main),
      // The page's own copy: Related tools' card questions come from the site map and give no verdict.
      ownText: (() => {
        const copy = main?.cloneNode(true) as Element | undefined;
        [...(copy?.querySelectorAll("h2") ?? [])]
          .find((h) => text(h) === "Related tools")
          ?.closest("section")
          ?.remove();
        return text(copy);
      })(),
      hrefs: [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""),
      crumbs: [...(crumbs?.querySelectorAll("li") ?? [])].map((li) => [
        text(li),
        li.querySelector("a")?.getAttribute("href") ?? null,
      ]),
      header: [...doc.querySelectorAll("header a[aria-current='page']")].map((a) => text(a)),
      jsonLd: [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => s.textContent ?? "",
      ),
      imageAlt: meta("og:image:alt"),
      image: meta("og:image"),
    };
  }, source);
}

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the tool outline", async ({ page }) => {
  const { outline, widgetH2, h3 } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 Pixels to Inches Converter",
    "h2 How to convert pixels to inches",
    "h2 Pixels to inches at 72, 150 and 300 DPI",
    "h2 Inches to pixels for print sizes",
    "h2 Pixels to inches for printing",
    "h2 Questions",
    "h2 Related tools",
  ]);
  expect(widgetH2).toEqual(["Pixels to inches", "Pixels to centimetres"]);
  expect(h3).toEqual(["Use the swap button as an inches to pixels converter"]);
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph names the head keyword with numbers", async ({ page }) => {
  const { intro } = await serverHtml(page);
  expect(intro[0]).toMatch(/^Pixels to inches/);
  expect(intro[0]).toContain("inches = pixels ÷ DPI");
  expect(intro[0]).toContain("1800 × 600 pixels prints 6 × 2 in");
  expect(intro[0]).toContain("at 72 DPI, 25 × 8.33 in");
  expect(intro[1]).toContain("15.24 × 5.08 cm");
  expect(intro[1]).toContain("63.5 × 21.17 cm");
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on 1800 × 600 px at 300 DPI", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget).toEqual({
    named: true,
    swap: ["Swap", "Swap: convert inches to pixels"],
    labels: ["Width", "Height"],
    fields: ["1800", "600"],
    suffix: "px",
    chips: [
      ["72", "false"],
      ["96", "false"],
      ["150", "false"],
      ["300", "true"],
    ],
    other: "",
    use: "300 DPI: Photo and art prints seen up close.",
    label: "Print size at 300 DPI",
    value: ["6 × 2 in", "15.24 × 5.08 cm"],
    sum: [
      "1800 ÷ 300 = 6 in · 600 ÷ 300 = 2 in",
      "1800 ÷ 300 × 2.54 = 15.24 cm · 600 ÷ 300 × 2.54 = 5.08 cm",
    ],
    live: "polite",
    clear: "Clear",
  });
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-formula-section-in-the-server-html} */
test("the formula section works one example each way", async ({ page }) => {
  const { formula } = await serverHtml(page);
  for (const s of [
    "inches = pixels ÷ DPI",
    "1920 ÷ 300 = 6.4 in",
    "pixels = inches × DPI",
    "8 × 300 = 2400 px",
    "Round to the nearest whole pixel",
    "multiply the inches by 2.54: 6.4 in is 16.26 cm",
    "divide by 2.54 first",
  ])
    expect(formula.in).toContain(s);
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-chart-in-the-server-html} */
test("the chart lists twelve pixel lengths at three DPIs", async ({ page }) => {
  const { chart } = await serverHtml(page);
  expect(chart.caption).toContain("Pixels to inches calculator chart");
  expect(chart.caption).toContain("Print length at 72, 150 and 300 DPI");
  expect(chart.columns).toEqual(["Pixels", "72 DPI", "150 DPI", "300 DPI"]);
  expect(chart.rows.map((r) => r[0])).toEqual([
    "600",
    "800",
    "1024",
    "1080",
    "1200",
    "1500",
    "1920",
    "2400",
    "3000",
    "3840",
    "4000",
    "6000",
  ]);
  const row = (rows: (string | undefined)[][], px: string) => rows.find((r) => r[0] === px);
  expect(row(chart.rows, "600")).toEqual(["600", "8.33 in", "4 in", "2 in"]);
  expect(row(chart.cm, "600")).toEqual(["600", "21.17 cm", "10.16 cm", "5.08 cm"]);
  expect(row(chart.rows, "1920")).toEqual(["1920", "26.67 in", "12.8 in", "6.4 in"]);
  expect(row(chart.cm, "1920")).toEqual(["1920", "67.73 cm", "32.51 cm", "16.26 cm"]);
  expect(row(chart.rows, "6000")).toEqual(["6000", "83.33 in", "40 in", "20 in"]);
  expect(row(chart.cm, "6000")).toEqual(["6000", "211.67 cm", "101.6 cm", "50.8 cm"]);
  expect(chart.sentence).toContain("a 1920 × 1080 image is the 1920 row and the 1080 row");
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-inches-to-pixels-section-in-the-server-html} */
test("the inches-to-pixels section names print sizes", async ({ page }) => {
  const { toPx } = await serverHtml(page);
  expect(toPx.in).toContain(
    "A 4x6 print at 300 DPI needs 4 × 300 by 6 × 300, which is 1200 × 1800 px",
  );
  expect(toPx.in).toContain("8 × 10 in at 300 DPI gives 2400 × 3000 px");
  expect(toPx.examples).toEqual([
    ["4x6", "4 × 6 in", "1200 × 1800 px", "150 DPI: 600 × 900 · 72 DPI: 288 × 432"],
    ["5x7", "5 × 7 in", "1500 × 2100 px", "150 DPI: 750 × 1050 · 72 DPI: 360 × 504"],
    ["8x10", "8 × 10 in", "2400 × 3000 px", "150 DPI: 1200 × 1500 · 72 DPI: 576 × 720"],
    ["A4", "8.27 × 11.69 in", "2480 × 3508 px", "at 300 DPI"],
  ]);
  expect(toPx.cm).toEqual([
    "10.16 × 15.24 cm",
    "12.7 × 17.78 cm",
    "20.32 × 25.4 cm",
    "21 × 29.7 cm",
  ]);
  expect(toPx.links).toEqual([
    ["Standard photo print sizes", "/photo-print-sizes"],
    ["Poster sizes", "/poster-sizes"],
  ]);
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-printing-section-with-q2-and-q3-live} */
test("the printing section explains DPI without a verdict", async ({ page }) => {
  const { printing, ownText } = await serverHtml(page);
  expect(printing.in).toContain("1800 × 600 px is 6 × 2 in at 300 DPI and 12 × 4 in at 150 DPI");
  expect(printing.cm).toContain("15.24 × 5.08 cm at 300 DPI and 30.48 × 10.16 cm at 150 DPI");
  expect(printing.uses).toEqual([
    ["300 DPI", "Photo and art prints seen up close."],
    ["150 DPI", "Large prints seen from a few feet away."],
    ["72 DPI", "The old screen default, still in many web images."],
  ]);
  expect(printing.in).toContain("Printers say DPI");
  expect(printing.in).toContain("Screens say PPI");
  expect(printing.in).toContain(
    "For this sum they mean the same thing: pixels in one inch.To check a file, use the DPI checker.To change the DPI written in a file, use Change DPI.DPI uses",
  );
  expect(printing.links).toEqual(["/dpi-checker", "/change-dpi"]);
  expect(printing.last).toBe(
    "DPI uses from photo labs’ and print shops’ file guides and screen standards, checked December 2026.",
  );
  for (const verdict of ["sharp enough", "too small"])
    expect(ownText?.toLowerCase()).not.toContain(verdict);
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-questions-in-the-server-html} */
test("the questions answer with numbers", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "How many pixels is an inch?",
    "How many inches is 1920 pixels?",
    "How many pixels is 8x10 at 300 DPI?",
    "What DPI should I use for printing?",
    "Is DPI the same as PPI?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false]);
  for (const s of ["72 pixels", "150 pixels", "300 pixels"]) expect(questions[0]?.a).toContain(s);
  for (const s of ["26.67 in at 72 DPI", "6.4 in at 300 DPI", "12.8 in"])
    expect(questions[1]?.a).toContain(s);
  for (const s of ["67.73 cm", "16.26 cm", "32.51 cm"]) expect(questions[1]?.cm).toContain(s);
  expect(questions[2]?.a).toContain("2400 × 3000 px");
  expect(questions[3]?.a).toContain(
    "300 DPI is the usual figure for photo and art prints seen up close",
  );
  expect(questions[3]?.a).toContain("150 DPI is used for large prints seen from a few feet away");
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-q1-q2-and-q3-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/"] },
    { group: "Posters", links: ["/poster-sizes"] },
    { group: "Photo prints", links: ["/photo-print-sizes", "/art-print-sizes"] },
    { group: "Print quality", links: ["/dpi-checker", "/change-dpi"] },
  ]);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/**
 * {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-breadcrumbs-and-header-with-q2-live}
 */
test("the head, the breadcrumbs and the header", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image, crumbs, jsonLd, header } =
    await serverHtml(page);
  expect(title).toBe(fullTitle(Q1.seo.title));
  expect(title).toBe("Pixels to Inches Converter & Calculator | Frame Sizes");
  expect(description).toEqual([
    "Convert pixels to inches and inches to pixels at any DPI. Type a size, choose 72, 150 or 300 DPI, and swap the direction with one button.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  expect(crumbs).toEqual([
    ["Home", "/"],
    ["Print quality", "/dpi-checker"],
    ["Pixels to inches", null],
  ]);
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as { "@type": string; itemListElement: unknown[] };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement).toHaveLength(3);
  expect(list.itemListElement.slice(1).map((i) => (i as { item: string }).item)).toEqual([
    "https://framesizes.app/dpi-checker",
    CANONICAL,
  ]);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo|WebApplication/);
  expect(header).toEqual(["Print quality"]);
  /** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-social-image} */
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/pixels-to-inches\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  const body = await response.body();
  expect(body.length).toBeLessThan(300 * 1024);
  // PNG IHDR: width and height, big-endian, at bytes 16 and 20.
  expect([body.readUInt32BE(16), body.readUInt32BE(20)]).toEqual([1200, 630]);
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-first-screen-on-a-phone} */
test("the first screen on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(PATH);
  const widget = page.locator("section.q1");
  for (const el of [
    page.locator("h1"),
    page.locator("h1 ~ p").first(),
    widget.locator(".q1-swap"),
    widget.getByLabel("Width"),
    widget.getByLabel("Height"),
    widget.locator(".q1-row"),
    widget.locator(".q1-use"),
    widget.locator(".q1-res"),
  ]) {
    const b = await el.boundingBox();
    expect(b).not.toBeNull();
    expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(664);
  }
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-chart-on-a-phone} */
test("the chart fits a phone in both units", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PATH);
  const wrap = page.locator(".q1-table .fs-table-wrap");
  for (const unit of ["in", "cm"]) {
    await page.getByRole("radio", { name: unit, exact: true }).click();
    expect(await wrap.evaluate((el) => el.scrollWidth - el.clientWidth), unit).toBe(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
      unit,
    ).toBe(0);
  }
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-no-violations} */
for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]) {
  test(`no WCAG 2.2 AA violations at ${viewport.width}: default, swapped in cm, 1200.5`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(PATH);
    const widget = page.locator("section.q1");
    const check = async (state: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        state,
      ).toEqual([]);
    };
    await check("default");
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await widget.locator(".q1-swap").click();
    await expect(widget.getByLabel("Width")).toHaveValue("15.24");
    await check("swapped in cm");
    await widget.locator(".q1-swap").click();
    await widget.getByLabel("Width").fill("1200.5");
    await expect(widget.locator(".mc-error")).toHaveText(
      "Pixels are whole numbers. Use 1200 or 1201.",
    );
    await check("1200.5");
  });
}
