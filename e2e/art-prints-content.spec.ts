import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const PH2 = livePage("PH2");
const PATH = "/art-print-sizes";
const CANONICAL = "https://framesizes.app/art-print-sizes";
const ALT = "8x12 and 24x36 art prints compared at the same scale";
const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];
const WIDGET = "Art print sizes that fit your artwork";

/** What a crawler gets: the raw server HTML, no JavaScript run. */
async function serverHtml(page: Page) {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate(
    ({ html, label }) => {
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
        [...(main?.querySelectorAll("h2") ?? [])]
          .find((h) => text(h) === title)
          ?.closest("section");
      const h1 = main?.querySelector("h1");
      let intro = h1?.nextElementSibling;
      while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
      const widget = main?.querySelector(`section[aria-label="${label}"]`);
      const chart = section("Standard art print sizes in inches, cm and pixels");
      const cut = section("What “without cropping” means");
      const faq = section("Questions");
      const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
      const SHAPES = [
        "2:3 prints: 4x6 to 24x36",
        "3:4 prints: 6x8 to 30x40",
        "4:5 prints: 4x5 to 24x30",
        "11x14 and prints in the 5:7 shape",
        "A sizes: A5 to A1",
        "Square art prints",
        "US letter and tabloid prints",
      ];
      return {
        title: doc.title,
        description: meta("description"),
        canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
          l.getAttribute("href"),
        ),
        outline: [...(main?.querySelectorAll("h1, h2") ?? [])].map(
          (h) => `${h.tagName.toLowerCase()} ${text(h)}`,
        ),
        widgetH2: [...(widget?.querySelectorAll("h2") ?? [])].map(text),
        steps: [
          ...(section("How to choose a print size for your art")?.querySelectorAll("ol > li h3") ??
            []),
        ].map(text),
        intro: text(intro),
        widget: {
          chips: [...(widget?.querySelectorAll(".ap-chips button") ?? [])].map((b) => [
            text(b.querySelector(".mk-chip-n")),
            text(b.querySelector(".mk-chip-s")),
            b.getAttribute("aria-pressed"),
          ]),
          fields: [...(widget?.querySelectorAll<HTMLInputElement>(".ap-fields input") ?? [])].map(
            (i) => [i.value, i.placeholder],
          ),
          clear: !!widget?.querySelector(".ap-clear"),
          shape: [...(widget?.querySelectorAll(".ap-shape > span") ?? [])].map(text),
          live: widget?.querySelector(".ap-shape")?.getAttribute("aria-live"),
          rows: [...(widget?.querySelectorAll(".ap-row") ?? [])].map((r) => [
            text(r.querySelector(".ap-n")),
            inches(r.querySelector(".ap-d")),
            text(r.querySelector(".ap-p")),
            text(r.querySelector(".ap-f")),
            r.getAttribute("aria-expanded"),
          ]),
          drawing: widget?.querySelector('.ap-draw svg[role="img"]')?.getAttribute("aria-label"),
          caption: text(widget?.querySelector(".ap-draw > figcaption")),
        },
        chart: {
          title: text(chart?.querySelector("caption .fs-table-title")),
          columns: [...(chart?.querySelectorAll("thead th") ?? [])].map(text),
          rows: [...(chart?.querySelectorAll("tbody tr") ?? [])].map((tr) =>
            [...tr.children].map(text),
          ),
          cm: [...(chart?.querySelectorAll("tbody tr") ?? [])].map((tr) =>
            [...tr.children].map(cms),
          ),
          sentence: text(chart?.querySelector("p")),
          source: text(chart?.querySelector(".ap-src")),
        },
        shapes: SHAPES.map((t) => {
          const s = section(t);
          return {
            p: text(s?.querySelector("p")),
            sizes: [...(s?.querySelectorAll(".ap-sz li") ?? [])].map((li) =>
              [...li.children].map(inches),
            ),
            cm: [...(s?.querySelectorAll(".ap-sz li") ?? [])].map((li) =>
              [...li.children].map(cms),
            ),
          };
        }),
        cut: {
          in: inches(cut),
          cm: cms(cut),
          facts: [...(cut?.querySelectorAll(".ap-facts .k") ?? [])].map(text),
          links: [...(cut?.querySelectorAll("a") ?? [])].map((a) => [
            text(a),
            a.getAttribute("href"),
          ]),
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
        hrefs: [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""),
        crumbs: [...(crumbs?.querySelectorAll("li") ?? [])].map((li) => [
          text(li),
          li.querySelector("a")?.getAttribute("href") ?? null,
        ]),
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
    },
    { html: source, label: WIDGET },
  );
}

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the tool outline", async ({ page }) => {
  const { outline, widgetH2, steps, mainText } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 Art Print Sizes",
    "h2 Your artwork’s shape",
    "h2 Standard art print sizes in inches, cm and pixels",
    "h2 2:3 prints: 4x6 to 24x36",
    "h2 3:4 prints: 6x8 to 30x40",
    "h2 4:5 prints: 4x5 to 24x30",
    "h2 11x14 and prints in the 5:7 shape",
    "h2 A sizes: A5 to A1",
    "h2 Square art prints",
    "h2 US letter and tabloid prints",
    "h2 What “without cropping” means",
    "h2 How to choose a print size for your art",
    "h2 Questions",
    "h2 Related tools",
  ]);
  expect(widgetH2).toEqual(["Your artwork’s shape"]);
  expect(steps).toEqual([
    "Find your file’s shape",
    "Pick from the standard print sizes for art in that shape",
    "Check the pixels at 300 DPI",
    "Pick the frame",
  ]);
  expect(mainText).not.toContain("5:7 print sizes");
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph names the head keyword with numbers", async ({ page }) => {
  const { intro } = await serverHtml(page);
  const first = intro?.split(". ")[0]?.toLowerCase() ?? "";
  expect(first).toContain("art print sizes");
  expect(first).toContain("every size in one shape fits the same file without cropping");
  for (const s of [
    "2:3 (4x6 to 24x36)",
    "3:4 (6x8 to 30x40)",
    "4:5 (4x5 to 24x30)",
    "11:14",
    "5:7",
    "the A sizes",
    "squares",
    "standard art print sizes",
  ])
    expect(intro).toContain(s);
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on 2:3 portrait", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget.chips).toEqual([
    ["2:3", "6 sizes", "true"],
    ["3:4", "5 sizes", "false"],
    ["4:5", "4 sizes", "false"],
    ["11:14", "2 sizes", "false"],
    ["5:7", "3 sizes", "false"],
    ["A sizes", "A5–A1", "false"],
    ["1:1", "5 sizes", "false"],
  ]);
  expect(widget.fields).toEqual([
    ["", "2"],
    ["", "3"],
  ]);
  expect(widget.clear).toBe(false);
  expect(widget.shape).toEqual(["Shape", "2:3", "Portrait", "6 sizes fit without cropping"]);
  expect(widget.live).toBe("polite");
  expect(widget.rows).toEqual([
    ["4x6", "4 × 6 in", "1200 × 1800 px", "4x6 frame", "false"],
    ["8x12", "8 × 12 in", "2400 × 3600 px", "No ready-made frame", "false"],
    ["12x18", "12 × 18 in", "3600 × 5400 px", "12x18 frame", "false"],
    ["16x24", "16 × 24 in", "4800 × 7200 px", "No ready-made frame", "false"],
    ["20x30", "20 × 30 in", "6000 × 9000 px", "20x30 frame", "false"],
    ["24x36", "24 × 36 in", "7200 × 10800 px", "24x36 frame", "false"],
    ["11x17cuts 2.9%", "11 × 17 in", "3300 × 5100 px", "11x17 frame", "false"],
  ]);
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-default-drawing} */
  expect(widget.drawing).toBe(
    "Art print sizes that fit 2:3, drawn from one corner, 4x6 highlighted",
  );
  expect(widget.caption).toBe(
    "Every size that fits 2:3 shares one corner and one diagonal: one file prints at all of them.",
  );
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-chart-in-the-server-html} */
test("the chart in inches and cm, with its source line", async ({ page }) => {
  const { chart } = await serverHtml(page);
  expect(chart.title).toBe("Art print size chart");
  expect(chart.columns).toEqual([
    "Size",
    "Inches",
    "Centimetres",
    "Pixels at 300 DPI",
    "Frame of its own size",
  ]);
  const groups = chart.rows.filter((r) => r.slice(1).every((c) => !c));
  expect(groups.map((r) => r[0])).toEqual([
    "2:3 · camera photos and most printable art",
    "3:4 · phone photos and digital paintings",
    "4:5 · portraits and the classic 8x10",
    "11:14 · mid-size portrait and art prints",
    "5:7 · cards and small art prints",
    "ISO A · metric paper sizes, A5 to A1",
    "Square · square art and square photos",
    "US paper · letter and tabloid from a home or office printer",
  ]);
  const sizes = chart.rows.filter((r) => r.slice(1).some(Boolean));
  expect(sizes).toHaveLength(32);
  const row = (name: string) => sizes.find((r) => r[0] === name)?.slice(1);
  expect(row("8×12")).toEqual([
    "8 × 12 in",
    "20.3 × 30.5 cm",
    "2400 × 3600",
    "No ready-made frame",
  ]);
  expect(row("A4")).toEqual(["8.3 × 11.7 in", "21 × 29.7 cm", "2480 × 3508", "A4 frame"]);
  expect(row("30×40")).toEqual([
    "30 × 40 in",
    "76.2 × 101.6 cm",
    "9000 × 12000",
    "No ready-made frame",
  ]);
  expect(row("11×17")).toEqual(["11 × 17 in", "27.9 × 43.2 cm", "3300 × 5100", "11x17 frame"]);
  expect(chart.sentence).toContain("All 32 sizes, grouped by shape.");
  expect(chart.source).toBe("Sizes from US art print sellers, checked December 2026.");
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-shape-sections-in-the-server-html} */
test("the shape sections list their sizes", async ({ page }) => {
  const { shapes } = await serverHtml(page);
  expect(shapes.map((s) => s.sizes.length)).toEqual([6, 5, 4, 5, 5, 5, 2]);
  expect(shapes[0]?.p).toContain("One 2:3 file of 7200 × 10800 px covers all six.");
  const a4 = shapes[4]?.sizes.find((s) => s[0] === "A4");
  expect(a4).toEqual(["A4", "8.3 × 11.7 in", "2480 × 3508 px"]);
  expect(shapes[4]?.cm.find((s) => s[0] === "A4")?.[1]).toBe("21 × 29.7 cm");
  expect(shapes[4]?.p).toContain(
    "An A4 print also sits in an 11x17 frame sold with a mat cut for 8x12.",
  );
  expect(shapes[6]?.p).toContain("cuts 2.9% of a 2:3 file");
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-cut-section-in-the-server-html} */
test("the cut section's rule, facts, lip and links", async ({ page }) => {
  const { cut } = await serverHtml(page);
  expect(cut.in).toContain(
    "The share it cuts is 1 minus the smaller width-to-height ratio divided by the larger.",
  );
  expect(cut.facts).toEqual([
    "11x14 on a 4:5 file: cuts 1.8%",
    "8.5x11 on a 3:4 file, 11x17 on a 2:3 file: cut 2.9%",
    "A5 on an A4 file: cuts 0.3%",
  ]);
  expect(cut.in).toContain("A mat or a frame’s lip covers about ¼ in at each edge");
  expect(cut.cm).toContain("A mat or a frame’s lip covers about 6 mm at each edge");
  expect(cut.in).toContain("so a cut of 0.5% or less hides under it");
  expect(cut.links).toEqual([
    ["Poster frame sizes", "/poster-frame-sizes"],
    ["Frame and mat calculator", "/frame-mat-calculator"],
    ["Standard photo print sizes", "/photo-print-sizes"],
  ]);
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-questions-in-the-server-html} */
test("six questions, the first open, with their numbers", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "What are standard art print sizes?",
    "What size should I make my art for prints?",
    "What ratio is 8x10?",
    "Does 8x10 fit a 2:3 file?",
    "What size frame for an 8x12 print?",
    "What sizes does an A4 file print at?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false, false]);
  expect(questions[1]?.a).toContain("7200 × 10800 px at 300 DPI");
  expect(questions[3]?.a).toContain("16.7% of a 2:3 file");
  for (const s of ["11x14", "12x16", "12x18", "11x17 frame sold with a mat cut for 8x12"])
    expect(questions[4]?.a).toContain(s);
  expect(questions[5]?.a).toContain("2480 × 3508 px");
  expect(questions[5]?.a).toContain("A5 is 5.8 × 8.3 in");
  expect(questions[5]?.cm).toContain("A5 is 14.8 × 21 cm");
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-ph2-q1-and-q2-live-with-c1-not-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs, mainText } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/frame-mat-calculator", "/poster-frame-sizes", "/frame-mockup"] },
    { group: "Photo prints", links: ["/photo-print-sizes"] },
    { group: "Print quality", links: ["/pixels-to-inches", "/dpi-checker"] },
  ]);
  expect(mainText).toContain("The DPI checker checks a file.");
  expect(hrefs).not.toContain("/canvas-sizes");
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-head-of-the-page} */
test("the head, the breadcrumbs and the header", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image, crumbs, jsonLd, header } =
    await serverHtml(page);
  expect(title).toBe(fullTitle(PH2.seo.title));
  expect(title).toBe("Art Print Sizes: Find the Fit for Your Ratio | Frame Sizes");
  expect(description).toEqual([
    "Enter your artwork's aspect ratio or pixel size and get the standard art print sizes that fit without cropping, with frame sizes to match.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  expect(crumbs).toEqual([
    ["Home", "/"],
    ["Photo prints", "/photo-print-sizes"],
    ["Art print sizes", null],
  ]);
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as { "@type": string; itemListElement: unknown[] };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement).toHaveLength(3);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
  expect(header).toContainEqual(["Photo prints", "/photo-print-sizes"]);
  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-social-image} */
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/art-print-sizes\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  const body = await response.body();
  expect(body.length).toBeLessThan(300 * 1024);
  // PNG IHDR: width and height, big-endian, at bytes 16 and 20.
  expect([body.readUInt32BE(16), body.readUInt32BE(20)]).toEqual([1200, 630]);
});

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-first-screen-on-a-phone} */
test("the first screen on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(PATH);
  const widget = page.getByRole("region", { name: WIDGET });
  for (const el of [
    page.locator("h1"),
    page.locator("h1 ~ p").first(),
    widget.locator(".ap-chips"),
    widget.getByLabel("Width"),
    widget.getByLabel("Height"),
  ]) {
    const b = await el.boundingBox();
    expect(b).not.toBeNull();
    expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(664);
  }
});

/** Text wider than its box, in the chart's cells and the widget's row parts; and a sideways scroll. */
const spills = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const parts = document.querySelectorAll(
      ".ap-table thead th, .ap-table tbody tr:not(:has(.ap-gl)) > *, .ap-row > span, .ap-open .ap-bdr, .ap-open .ap-frc",
    );
    for (const el of parts) {
      if (getComputedStyle(el).display === "none") continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const content = range.getBoundingClientRect().width;
      const style = getComputedStyle(el);
      const room =
        el.getBoundingClientRect().width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      if (content > room + 0.5 || el.scrollWidth > el.clientWidth) out.push(el.textContent ?? "");
    }
    const wrap = document.querySelector(".ap-table .fs-table-wrap");
    if (wrap && wrap.scrollWidth > wrap.clientWidth) out.push("chart scrolls sideways");
    return out;
  });

test.describe("at 1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-no-cell-spills-at-1280} */
  test("no chart cell or widget row part spills, in inches or in cm", async ({ page }) => {
    await page.goto(`${PATH}?ratio=2:3&size=8x12`);
    await expect(page.locator(".ap-open")).toBeVisible();
    for (const unit of ["in", "cm"]) {
      await page.getByRole("radio", { name: unit, exact: true }).click();
      expect(await spills(page), unit).toEqual([]);
    }
  });
});

test.describe("at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-chart-on-a-phone} */
  test("the chart's Size column stays put while it scrolls", async ({ page }) => {
    await page.goto(PATH);
    const wrap = page.locator(".ap-table .fs-table-wrap");
    const size = page.locator(".ap-table tbody th").nth(1);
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

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-no-violations} */
for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]) {
  test(`no WCAG 2.2 AA violations at ${viewport.width}: default, 8x12 open in cm, 1 × 50`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(PATH);
    const widget = page.getByRole("region", { name: WIDGET });
    const check = async (state: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        state,
      ).toEqual([]);
    };
    await check("default");
    await widget.locator(".ap-row", { hasText: /^8x12/ }).click();
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await expect(widget.locator(".ap-open")).toBeVisible();
    await check("8x12 in cm");
    await widget.getByLabel("Width").fill("1");
    await widget.getByLabel("Height").fill("50");
    await expect(widget.locator(".mc-error")).toHaveText(
      "Too long and thin: keep the long side within 10 times the short side.",
    );
    await check("1 × 50");
  });
}
