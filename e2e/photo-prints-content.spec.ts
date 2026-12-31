import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";

import { PHOTO_PRINTS } from "../packages/sizes/src/photo-prints";
import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const PH1 = livePage("PH1");
const PATH = "/photo-print-sizes";
const CANONICAL = "https://framesizes.app/photo-print-sizes";
const ALT = "4x6 and 8x10 photo prints compared at the same scale";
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
      [...(section(title)?.querySelectorAll("article") ?? [])].map((a) =>
        [...a.children].map(inches),
      );
    const table = (el: Element | null | undefined) => ({
      title: text(el?.querySelector("caption .fs-table-title")),
      columns: [...(el?.querySelectorAll("thead th") ?? [])].map(text),
      rows: [...(el?.querySelectorAll("tbody tr") ?? [])].map((tr) => [...tr.children].map(text)),
    });
    const h1 = main?.querySelector("h1");
    let intro = h1?.nextElementSibling;
    while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
    const widget = main?.querySelector('section[aria-label="Photo crop preview"]');
    const chart = section("Photo print sizes in inches, cm and pixels");
    const shapes = section("Photo sizes vs print shapes: why a photo gets cropped");
    const faq = section("Questions");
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
      chartH3: [...(chart?.querySelectorAll("h3") ?? [])].map(text),
      shapeH3: [...(shapes?.querySelectorAll("article h3") ?? [])].map(text),
      steps: [
        ...(section("How to choose a photo print size")?.querySelectorAll("ol > li") ?? []),
      ].map((li) => ({
        t: text(li.querySelector("h3")),
        links: [...li.querySelectorAll("a")].map((a) => [text(a), a.getAttribute("href")]),
      })),
      intro: { in: inches(intro), cm: cms(intro) },
      widget: {
        photo: [
          text(widget?.querySelector(".ph-line .mk-art-t")),
          text(widget?.querySelector(".ph-line .mk-art-s")),
        ],
        tiles: [...(widget?.querySelectorAll(".ph-tile") ?? [])].map((t) => [
          text(t.querySelector(".ph-cap b")),
          text(t.querySelector(".ph-cap > span:last-child")),
          t.getAttribute("aria-pressed"),
        ]),
        chips: [...(widget?.querySelectorAll(".ph-chiprow button") ?? [])].map((b) => [
          text(b.querySelector(".mk-chip-n")),
          b.getAttribute("aria-pressed"),
        ]),
        read: [...(widget?.querySelectorAll(".ph-read p") ?? [])].map(inches),
        all: text(widget),
      },
      chart: table(chart?.querySelector(".ph-chart")),
      chartCm: [...(chart?.querySelectorAll(".ph-chart tbody tr") ?? [])].map((tr) =>
        [...tr.children].map(cms),
      ),
      source: text(chart?.querySelector(".ph-src")),
      drawing: chart?.querySelector('.ph-fig svg[role="img"]')?.getAttribute("aria-label"),
      outlines: chart?.querySelectorAll(".ph-fig rect[data-size]").length,
      caption: text(chart?.querySelector(".ph-fig > figcaption")),
      small: cards("Wallet to 5x7: common photo print sizes"),
      large: cards("8x10 to 20x30: photo enlargements"),
      square: cards("Square photo prints"),
      smallText: text(section("Wallet to 5x7: common photo print sizes")?.querySelector("p")),
      largeLinks: [
        ...(section("8x10 to 20x30: photo enlargements")?.querySelectorAll("p a") ?? []),
      ].map((a) => [text(a), a.getAttribute("href")]),
      cut: table(shapes?.querySelector(".ph-table")),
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
      hrefs: [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""),
      crumbs: [...(crumbs?.querySelectorAll("li") ?? [])].map(text),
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

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the chart outline", async ({ page }) => {
  const { outline, chartH3, shapeH3, steps } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 Standard Photo Print Sizes",
    "h2 Photo print sizes in inches, cm and pixels",
    "h2 Wallet to 5x7: common photo print sizes",
    "h2 8x10 to 20x30: photo enlargements",
    "h2 Square photo prints",
    "h2 Photo sizes vs print shapes: why a photo gets cropped",
    "h2 How to choose a photo print size",
    "h2 Questions",
    "h2 Related tools",
  ]);
  expect(chartH3).toEqual(["Photo sizes comparison"]);
  expect(shapeH3).toEqual([
    "2:3 prints: 4x6, 12x18, 16x24, 20x30",
    "5:7 print sizes: wallet and 5x7",
    "4:5 prints: 8x10 and 16x20",
  ]);
  expect(steps.map((s) => s.t)).toEqual([
    "Where will it go?",
    "What shape is the photo?",
    "How many pixels does it have?",
  ]);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph names the head keyword with numbers", async ({ page }) => {
  const { intro } = await serverHtml(page);
  expect(intro.in?.split(";")[0]).toContain("standard photo print sizes");
  for (const s of ["4x6", "5x7", "8x10", "2.5 × 3.5 in", "20x30"]) expect(intro.in).toContain(s);
  expect(intro.cm).toContain("6.4 × 8.9 cm");
  expect(intro.in).toContain(
    "A 4x6 (2:3) cuts a strip off a phone photo (4:3) and fits a camera photo (3:2) exactly.",
  );
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on the sample with 4x6 large", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget.photo).toEqual([
    "Sample photo",
    "4032 × 3024 px · 4:3, the shape of a phone photo",
  ]);
  expect(widget.tiles).toEqual([
    ["Wallet", "5% cut", "false"],
    ["4×6", "11% cut", "true"],
    ["5×7", "5% cut", "false"],
    ["8×10", "6% cut", "false"],
  ]);
  expect(widget.chips).toHaveLength(15);
  expect(widget.chips.filter(([, p]) => p === "true")).toEqual([["4×6", "true"]]);
  expect(widget.read.slice(0, 5)).toEqual([
    "4x6 print, landscape",
    "6 × 4 in",
    "1800 × 1200 px at 300 DPI",
    "4x6 cuts 11% of this photo, from the top and bottom.",
    "It prints 4032 × 2688 px of the photo’s 4032 × 3024 px: 168 px off the top, 168 px off the bottom.",
  ]);
  expect(widget.all).not.toContain("Use the sample again");
  expect(widget.all).not.toContain("Centre it again");
});

/**
 * {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-chart-in-the-server-html}
 * {@link openspec/specs/photo-print-sizes/spec.md#scenario-all-sizes-from-one-corner}
 */
test("the chart, its source line and the drawing", async ({ page }) => {
  await page.goto(PATH);
  await page.getByRole("radio", { name: "cm", exact: true }).click();
  const chart = page.locator(".ph-chart");
  await expect(chart.getByText("6.4 × 8.9 cm")).toBeVisible();
  await expect(chart.getByText("2.5 × 3.5 in")).toBeVisible();
  const { chart: t, chartCm, source, drawing, outlines, caption } = await serverHtml(page);
  expect(t.title).toBe("Photo sizes chart");
  expect(t.columns).toEqual([
    "Size",
    "Inches",
    "Centimetres",
    "Pixels at 300 DPI",
    "Shape",
    "Common use",
  ]);
  const groups = t.rows.filter((r) => r.slice(1).every((c) => !c));
  expect(groups.map((r) => r[0])).toEqual(["Small prints", "Enlargements", "Square prints"]);
  const sizes = chartCm.filter((r) => r.slice(1).some(Boolean));
  expect(sizes).toHaveLength(15);
  const row = (name: string) => sizes.find((r) => r[0] === name);
  expect(row("Wallet")).toEqual([
    "Wallet",
    "2.5 × 3.5 in",
    "6.4 × 8.9 cm",
    "750 × 1050",
    "5:7",
    "Wallets, school photos and keepsakes",
  ]);
  expect(row("8.5×11")?.slice(1, 5)).toEqual([
    "8.5 × 11 in",
    "21.6 × 27.9 cm",
    "2550 × 3300",
    "17:22",
  ]);
  expect(row("20×30")?.slice(1, 5)).toEqual(["20 × 30 in", "50.8 × 76.2 cm", "6000 × 9000", "2:3"]);
  expect(row("4×4")?.[5]).toBe("Small square prints of square photos");
  expect(source).toBe("Sizes from common US photo labs, checked December 2026.");
  expect(drawing).toBe(
    "Standard photo print sizes chart from wallet to 20x30 inches, 4x6 highlighted",
  );
  expect(outlines).toBe(15);
  expect(caption).toBe(
    "All 15 prints drawn from one corner at one scale, from wallet to 20x30. A drawing to compare, not true size.",
  );
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-cards} */
test("the small, enlargement and square cards", async ({ page }) => {
  const { small, large, square, smallText, mainText } = await serverHtml(page);
  expect([small.length, large.length, square.length]).toEqual([4, 7, 4]);
  expect(small[2]).toEqual(["4x6", "4 × 6 in", "1200 × 1800 px", "The everyday snapshot print"]);
  expect(smallText).toContain("4x6 is the standard print size at most labs");
  expect(mainText).not.toMatch(/unless you (ask|pick)/);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-cut-table} */
test("the cut table", async ({ page }) => {
  const { cut } = await serverHtml(page);
  expect(cut.title).toBe("How much each print size cuts");
  expect(cut.columns).toEqual(["Print size", "Phone 4:3", "Camera 3:2", "Wide 16:9", "Square 1:1"]);
  expect(cut.rows).toEqual([
    ["Wallet, 5×7", "4.8%", "6.7%", "21.3%", "28.6%"],
    ["3.5×5", "6.7%", "4.8%", "19.6%", "30%"],
    ["4×6, 12×18, 16×24, 20×30", "11.1%", "0%", "15.6%", "33.3%"],
    ["8×10, 16×20", "6.3%", "16.7%", "29.7%", "20%"],
    ["8.5×11", "2.9%", "13.7%", "27.2%", "22.7%"],
    ["11×14", "4.5%", "15.2%", "28.4%", "21.4%"],
    ["Any square size", "25%", "33.3%", "43.8%", "0%"],
  ]);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-questions-in-the-server-html} */
test("six questions, the first open", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "What are the standard photo sizes?",
    "What are normal picture sizes to print?",
    "What is the wallet print size?",
    "What is the 4x6 print size in pixels?",
    "What are photo paper sizes?",
    "Are 8x10 photo prints the same shape as 4x6?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false, false]);
  const wallet = questions[2];
  for (const s of ["2.5 × 3.5 in", "750 × 1050 px at 300 DPI", "5:7"])
    expect(wallet?.a).toContain(s);
  expect(wallet?.cm).toContain("6.4 × 8.9 cm");
  const px = questions[3]?.a;
  for (const s of ["1200 × 1800 px at 300 DPI", "4032 × 2688 px", "168 px"])
    expect(px).toContain(s);
  for (const q of questions) expect(q.a).not.toMatch(/unless/);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-ph1-ph2-q1-q2-and-q3-live} */
test("links only to live pages", async ({ page }) => {
  const { related, largeLinks, steps, hrefs, mainText } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/", "/how-big-is-8x10", "/frame-mockup"] },
    { group: "Photo prints", links: ["/art-print-sizes"] },
    { group: "Print quality", links: ["/pixels-to-inches", "/dpi-checker", "/change-dpi"] },
  ]);
  expect(largeLinks).toEqual([
    ["DPI checker", "/dpi-checker"],
    ["Frame size chart", "/"],
  ]);
  expect(steps[0]?.links).toEqual([["Frame size chart", "/"]]);
  const pixels = steps.find((s) => s.t === "How many pixels does it have?");
  expect(pixels?.links).toEqual([["DPI checker", "/dpi-checker"]]);
  for (const sentence of [
    "The DPI checker tells you how sharp your file will print.",
    "To check how sharp your file will print, use the DPI checker.",
    "To see how sharp your file will print, use the DPI checker.",
  ])
    expect(mainText).toContain(sentence);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-head-of-the-page} */
test("the head, the breadcrumbs and the header", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image, crumbs, jsonLd, header } =
    await serverHtml(page);
  expect(title).toBe(fullTitle(PH1.seo.title));
  expect(title).toBe("Standard Photo Print Sizes: Inches, cm, Pixels | Frame Sizes");
  expect(description).toEqual([
    "Standard photo print sizes from wallet to 20x30, in inches, cm and pixels at 300 DPI. Upload a photo to preview the crop at 4x6, 5x7 and 8x10.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/photo-print-sizes\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  expect(crumbs).toEqual(["Home", "Photo print sizes"]);
  expect(jsonLd).toHaveLength(1);
  expect(jsonLd.join()).toContain("BreadcrumbList");
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
  expect(header).toContainEqual(["Photo prints", "/photo-print-sizes"]);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-description-against-the-chart} */
test("the description's sizes are the chart's", () => {
  const area = (p: { w: number; h: number }) => p.w * p.h;
  const byArea = [...PHOTO_PRINTS].sort((a, b) => area(a) - area(b));
  expect(byArea[0]?.id).toBe("wallet");
  expect(byArea.at(-1)?.id).toBe("20x30");
  const ids = PHOTO_PRINTS.map((p) => p.id);
  for (const id of ["4x6", "5x7", "8x10"]) expect(ids).toContain(id);
  expect(PH1.seo.description).toContain("from wallet to 20x30");
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-first-screen-on-a-phone} */
test("the first screen on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(PATH);
  const widget = page.getByRole("region", { name: "Photo crop preview" });
  for (const el of [
    page.locator("h1"),
    page.locator("h1 ~ p").first(),
    widget.getByRole("button", { name: "Choose a photo" }),
    widget.locator(".ph-tile").nth(0),
    widget.locator(".ph-tile").nth(1),
  ]) {
    const b = await el.boundingBox();
    expect(b).not.toBeNull();
    expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(664);
  }
});

/** No cell wider than its column, and the box does not scroll. */
const spills = (box: Locator) =>
  box.evaluate((el) => {
    const out: string[] = [];
    for (const cell of el.querySelectorAll("thead th, tbody th, tbody td")) {
      const range = document.createRange();
      range.selectNodeContents(cell);
      const content = range.getBoundingClientRect().width;
      const style = getComputedStyle(cell);
      const room =
        cell.getBoundingClientRect().width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      if (content > room + 0.5 || cell.scrollWidth > cell.clientWidth)
        out.push(cell.textContent ?? "");
    }
    const wrap = el.querySelector(".fs-table-wrap");
    if (wrap && wrap.scrollWidth > wrap.clientWidth) out.push("scrolls sideways");
    return out;
  });

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-desktop-both-units} */
  test("no cell of either table spills, in inches or in cm", async ({ page }) => {
    await page.goto(PATH);
    for (const unit of ["in", "cm"]) {
      await page.getByRole("radio", { name: unit, exact: true }).click();
      for (const table of await page.locator(".ph-table").all())
        expect(await spills(table), unit).toEqual([]);
    }
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-chart-on-a-phone} */
  test("the chart's Size column stays put while it scrolls", async ({ page }) => {
    await page.goto(PATH);
    const wrap = page.locator(".ph-chart .fs-table-wrap");
    const size = page.locator(".ph-chart tbody th").nth(1);
    const before = await size.boundingBox();
    await wrap.evaluate((el) => (el.scrollLeft = 300));
    await expect.poll(() => wrap.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    const after = await size.boundingBox();
    expect(after?.x).toBe(before?.x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-six-hubs-in-the-header-just-above-the-menu-width} */
test("six hub links on one line at 600", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto(PATH);
  const links = page.locator("header nav a");
  await expect(links).toHaveText([
    "Frames",
    "Posters",
    "Photo prints",
    "Canvas",
    "Print quality",
    "Gallery wall",
  ]);
  const tops = await Promise.all((await links.all()).map(async (l) => (await l.boundingBox())?.y));
  expect(new Set(tops).size).toBe(1);
  for (const l of await links.all()) await expect(l).toBeInViewport();
  await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(600);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-widget-states-are-checked} */
for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]) {
  test(`no WCAG 2.2 AA violations at ${viewport.width} on the sample, 8x8 and in cm`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(PATH);
    const widget = page.getByRole("region", { name: "Photo crop preview" });
    const check = async (state: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        state,
      ).toEqual([]);
    };
    await check("sample");
    await widget.locator(".ph-chiprow button", { hasText: "8×8" }).click();
    await expect(widget.locator(".ph-k")).toHaveText("8x8 print, square");
    await check("8x8");
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await check("cm");
  });
}

test.describe("forced colors", () => {
  test.use({ forcedColors: "active", viewport: { width: 1280, height: 800 } });

  /** The outline and border sides an element draws. */
  const marks = (el: Locator) =>
    el.evaluate((node) => {
      const s = getComputedStyle(node);
      const drawn = (style: string, width: string) => style !== "none" && parseFloat(width) > 0;
      const out = drawn(s.outlineStyle, s.outlineWidth) ? ["outline"] : [];
      for (const side of ["top", "right", "bottom", "left"]) {
        const style = s.getPropertyValue(`border-${side}-style`);
        if (drawn(style, s.getPropertyValue(`border-${side}-width`))) out.push(`border-${side}`);
      }
      return out;
    });

  /** {@link openspec/specs/photo-print-sizes/spec.md#scenario-forced-colors} */
  test("the pressed tile and chip stay marked and the kept outline visible", async ({ page }) => {
    await page.goto(PATH);
    expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
    const widget = page.getByRole("region", { name: "Photo crop preview" });
    const stage = (n: number) => widget.locator(".ph-tile .ph-stage").nth(n);
    expect(await marks(stage(1))).toContain("outline");
    expect(await marks(stage(0))).not.toContain("outline");
    const chip = (name: string) => widget.locator(".ph-chiprow button", { hasText: name });
    const pressed = await chip("4×6").evaluate((b) => getComputedStyle(b).borderTopWidth);
    const plain = await chip("5×7").evaluate((b) => getComputedStyle(b).borderTopWidth);
    expect(parseFloat(pressed)).toBeGreaterThan(parseFloat(plain));
    expect(await marks(widget.locator(".ph-big .ph-keep"))).toEqual(
      expect.arrayContaining(["border-top", "border-right", "border-bottom", "border-left"]),
    );
  });
});
