import { readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const Q2 = livePage("Q2");
const PATH = "/dpi-checker";
const CANONICAL = "https://framesizes.app/dpi-checker";
const ALT = "A 4032 × 3024 px photo at 8x10, 16x20 and 24x36: 378, 189 and 112 DPI";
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
      if (!el) return undefined;
      const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const parts: string[] = [];
      while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? "");
      return parts
        .join(" ")
        .replace(/\s+/g, " ")
        .replace(/ ([.,;:])/g, "$1")
        .trim();
    };
    const only = (el: Element | null | undefined, hide: string) => {
      const copy = el?.cloneNode(true) as Element | undefined;
      copy?.querySelectorAll(hide).forEach((n) => n.remove());
      return text(copy);
    };
    const inches = (el: Element | null | undefined) => only(el, ".u-cm, .q2-ph");
    const cms = (el: Element | null | undefined) => only(el, ".u-in, .q2-ph");
    const meta = (key: string) =>
      [...doc.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map(
        (m) => m.getAttribute("content") ?? "",
      );
    const section = (title: string) =>
      [...(main?.querySelectorAll("h2") ?? [])].find((h) => text(h) === title)?.closest("section");
    const h1 = main?.querySelector("h1");
    let intro = h1?.nextElementSibling;
    while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
    const widget = main?.querySelector('section[aria-label="DPI checker"]');
    const rows = (el: Element | null | undefined, read: typeof text) =>
      [...(el?.querySelectorAll("tbody tr") ?? [])].map((tr) => [...tr.children].map(read));
    const howTo = section("How to check DPI");
    const find = section("How to find the DPI of an image");
    const at300 = section("300 DPI: why labs ask for it");
    const res = section("Photo resolution for printing");
    const faq = section("Questions");
    const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
    const links = (el: Element | null | undefined) =>
      [...(el?.querySelectorAll("a") ?? [])].map((a) => [text(a), a.getAttribute("href")]);
    return {
      title: doc.title,
      description: meta("description"),
      canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
        l.getAttribute("href"),
      ),
      outline: [...(main?.querySelectorAll("h1, h2") ?? [])].map(
        (h) => `${h.tagName.toLowerCase()} ${text(h)}`,
      ),
      widgetH3: [...(widget?.querySelectorAll("h3") ?? [])].map(text),
      intro: text(intro),
      widget: {
        file: [
          text(widget?.querySelector(".q2-file .mk-art-t")),
          text(widget?.querySelector(".q2-file .mk-art-s")),
        ],
        thumb: widget?.querySelector(".q2-thumb img")?.getAttribute("src"),
        summary: [inches(widget?.querySelector(".q2-sum")), cms(widget?.querySelector(".q2-sum"))],
        rows: rows(widget, inches),
        cm: rows(widget, cms),
      },
      after: text(widget?.parentElement?.querySelector(".q2-src")),
      howTo: {
        all: text(howTo),
        steps: [...(howTo?.querySelectorAll("ol > li") ?? [])].map(text),
        levels: [...(howTo?.querySelectorAll(".q2-level") ?? [])].map((l) =>
          [...l.children].slice(0, 2).map(text),
        ),
        links: links(howTo),
      },
      find: { all: text(find), links: links(find) },
      at300: {
        all: text(at300),
        rows: [...(at300?.querySelectorAll(".q1-ex li") ?? [])].map((li) =>
          [...li.children].map(inches),
        ),
        links: links(at300),
      },
      res: {
        caption: text(res?.querySelector("caption")),
        columns: [...(res?.querySelectorAll("thead th") ?? [])].map(text),
        rows: rows(res, text),
        all: text(res),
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
      mainText: main?.textContent ?? "",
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

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the tool outline", async ({ page }) => {
  const { outline, widgetH3 } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 DPI Checker and Calculator",
    "h2 How to check DPI",
    "h2 How to find the DPI of an image",
    "h2 300 DPI: why labs ask for it",
    "h2 Photo resolution for printing",
    "h2 Questions",
    "h2 Related tools",
  ]);
  expect(widgetH3).toEqual(["No file? Type the pixel size", "Check a print size"]);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph names the head keyword with numbers", async ({ page }) => {
  const { intro } = await serverHtml(page);
  expect(intro).toBe(
    "A DPI checker divides your image’s pixels by the print’s inches. 300 DPI is sharp up close: a 4032 × 3024 px phone photo is 378 DPI at 8x10 and 189 DPI at 16x20.",
  );
});

/**
 * {@link openspec/specs/dpi-checker/spec.md#scenario-the-widget-in-the-server-html}
 * {@link openspec/specs/dpi-checker/spec.md#scenario-the-source-line}
 * {@link openspec/specs/dpi-checker/spec.md#scenario-the-unit-switch}
 */
test("the widget opens on the sample in both units, then the source line", async ({ page }) => {
  const { widget, after } = await serverHtml(page);
  expect(widget.file).toEqual(["Sample photo", "4032 × 3024 px, the size of a phone photo"]);
  expect(widget.thumb).toBe("/photo-print-sizes/sample.svg");
  expect(widget.summary[0]).toBe(
    "Largest print sizes for this photo Sharp up close Up to A4 344 DPI Sharp from a few feet away Up to 18x24 168 DPI Uncropped, the whole photo is 13.44 × 10.08 in at 300 DPI and 26.88 × 20.16 in at 150 DPI.",
  );
  expect(widget.summary[1]).toContain("34.14 × 25.6 cm at 300 DPI and 68.28 × 51.21 cm at 150 DPI");
  const sizes = widget.rows.filter((r) => r.length === 5 && r[1] !== "");
  expect(sizes).toHaveLength(18);
  expect(sizes.find((r) => r[0] === "8x10")).toEqual([
    "8x10",
    "10 × 8 in",
    "378",
    "Sharp up close",
    "3000 × 2400",
  ]);
  expect(widget.cm.find((r) => r[0] === "8x10")?.[1]).toBe("25.4 × 20.32 cm");
  expect(sizes.find((r) => r[0] === "A1")).toEqual([
    "A1",
    "33.11 × 23.39 in",
    "121",
    "May look soft",
    "9933 × 7016",
  ]);
  expect(after).toBe(
    "Verdict edges, 300 and 150 DPI, from photo labs’ and print shops’ file guides, checked December 2026.",
  );
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-how-to-in-the-server-html} */
test("how to check DPI: steps, verdicts, formula and the crop", async ({ page }) => {
  const { howTo } = await serverHtml(page);
  expect(howTo.steps).toHaveLength(3);
  expect(howTo.steps[2]).toContain("print to size");
  expect(howTo.steps[2]).toContain("10 × 11");
  expect(howTo.levels).toEqual([
    ["Sharp up close", "300 DPI and up"],
    ["Sharp from a few feet away", "150 to 299 DPI"],
    ["May look soft", "Under 150 DPI"],
  ]);
  expect(howTo.all).toContain("DPI = pixels ÷ inches");
  expect(howTo.all).toContain("3780 px ÷ 10 in = 378 DPI");
  expect(howTo.all).toContain(
    "An 8x10 cuts 6.25% of a 4:3 phone photo: it keeps 3780 × 3024 px of 4032 × 3024.",
  );
  expect(howTo.links).toEqual([["Standard photo print sizes", "/photo-print-sizes"]]);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-section-with-q3-live} */
test("how to find the DPI of an image, with a Change DPI link", async ({ page }) => {
  const { find } = await serverHtml(page);
  expect(find.all).toContain("Windows shows it in the file’s Properties, under Details");
  expect(find.all).toContain("a Mac shows it in Preview’s Inspector");
  expect(find.all).toContain(
    "To tell the DPI of an image on paper, divide its pixels by the print’s inches",
  );
  expect(find.all).toContain(
    "A 4032 × 3024 px photo that says 72 DPI still prints an 8x10 at 378 DPI.",
  );
  expect(find.all).toContain("This page reads the DPI; it never writes one into your file.");
  expect(find.all).toMatch(
    /If a lab asks for a file that says 300 DPI, Change DPI sets the number without touching the pixels\.$/,
  );
  expect(find.links).toEqual([["Change DPI", "/change-dpi"]]);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-300-dpi-section} */
test("300 DPI: six sizes and two links", async ({ page }) => {
  const { at300 } = await serverHtml(page);
  expect(at300.all).toContain("A 3.5 × 5 image at 300 DPI is 1050 × 1500 px.");
  expect(at300.rows).toEqual([
    ["3.5x5", "3.5 × 5 in", "1050 × 1500 px", "150 DPI: 525 × 750"],
    ["4x6", "4 × 6 in", "1200 × 1800 px", "150 DPI: 600 × 900"],
    ["5x7", "5 × 7 in", "1500 × 2100 px", "150 DPI: 750 × 1050"],
    ["8x10", "8 × 10 in", "2400 × 3000 px", "150 DPI: 1200 × 1500"],
    ["16x20", "16 × 20 in", "4800 × 6000 px", "150 DPI: 2400 × 3000"],
    ["24x36", "24 × 36 in", "7200 × 10800 px", "150 DPI: 3600 × 5400"],
  ]);
  expect(at300.links).toEqual([
    ["Poster sizes", "/poster-sizes"],
    ["Pixels to inches", "/pixels-to-inches"],
  ]);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-resolution-table} */
test("the resolution table and its paragraphs", async ({ page }) => {
  const { res } = await serverHtml(page);
  expect(res.caption).toContain("Largest sharp print by file");
  expect(res.columns).toEqual([
    "File",
    "Pixels",
    "Sharp up close (300+)",
    "From a few feet (150+)",
  ]);
  expect(res.rows).toEqual([
    ["24 MP camera", "6000 × 4000", "12x18 · 333 DPI", "24x36 · 166 DPI"],
    ["12 MP phone photo", "4032 × 3024", "A4 · 344 DPI", "18x24 · 168 DPI"],
    ["Phone screenshot", "1170 × 2532", "Wallet · 468 DPI", "5x7 · 234 DPI"],
    ["Small file", "1200 × 1800", "4x6 · 300 DPI", "8x10 · 150 DPI"],
    ["Web image", "800 × 600", "None", "Wallet · 228 DPI"],
  ]);
  expect(res.all).toContain("best resolution for printing photos");
  expect(res.all).toContain("High resolution images for printing");
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-resolution-table} */
test("the resolution table fits 390 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PATH);
  const wrap = page.locator(".q2-res .fs-table-wrap");
  expect(await wrap.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBe(0);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-questions-in-the-server-html} */
test("the five questions with their numbers, the first open", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "What DPI is a 10x11 print?",
    "Is 72 DPI bad for printing?",
    "How many pixels is a 3.5 × 5 image at 300 DPI?",
    "How do I check the DPI of an image?",
    "Is DPI the same as PPI?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false]);
  expect(questions[0]?.a).toContain("302 DPI");
  expect(questions[1]?.a).toContain("378 DPI");
  expect(questions[2]?.a).toContain("1050 × 1500 px");
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-every-verdict-has-a-word} */
test("no colour names a verdict", async ({ page }) => {
  const { mainText } = await serverHtml(page);
  for (const colour of ["green", "yellow", "red"])
    expect(mainText.toLowerCase()).not.toMatch(new RegExp(`\\b${colour}\\b`));
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-q2-and-q3-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Posters", links: ["/poster-sizes"] },
    { group: "Photo prints", links: ["/photo-print-sizes", "/art-print-sizes"] },
    { group: "Print quality", links: ["/pixels-to-inches", "/change-dpi"] },
  ]);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/**
 * {@link openspec/specs/dpi-checker/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/dpi-checker/spec.md#scenario-the-social-image}
 */
test("the head, the breadcrumbs, the header and the social image", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image, crumbs, jsonLd, header } =
    await serverHtml(page);
  expect(title).toBe(fullTitle(Q2.seo.title));
  expect(title).toBe("DPI Checker & Calculator for Photo Prints | Frame Sizes");
  expect(description).toEqual([
    "Upload an image to see its DPI at every print size, marked by how sharp it will print. Find out how large you can print before it looks soft.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  expect(crumbs).toEqual([
    ["Home", "/"],
    ["DPI checker", null],
  ]);
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as { "@type": string; itemListElement: unknown[] };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement).toHaveLength(2);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo|WebApplication/);
  expect(header).toEqual(["Print quality"]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/dpi-checker\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  const body = await response.body();
  expect(body.length).toBeLessThan(300 * 1024);
  expect([body.readUInt32BE(16), body.readUInt32BE(20)]).toEqual([1200, 630]);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-the-first-screen-on-a-phone} */
test("the first screen on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(PATH);
  const widget = page.getByRole("region", { name: "DPI checker" });
  for (const el of [
    page.locator("h1"),
    page.locator("h1 ~ p").first(),
    widget.getByRole("button", { name: "Choose a photo" }),
    ...(await widget.locator(".q2-card").all()),
  ]) {
    const b = await el.boundingBox();
    expect(b).not.toBeNull();
    expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(664);
  }
  await expect(widget.locator(".q2-card")).toHaveCount(2);
});

/** {@link openspec/specs/dpi-checker/spec.md#scenario-accessibility-checks} */
for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]) {
  test(`no WCAG 2.2 AA violations at ${viewport.width}: default, a pick, 1200.5, cm`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(PATH);
    const widget = page.getByRole("region", { name: "DPI checker" });
    const check = async (state: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        state,
      ).toEqual([]);
    };
    await check("default");
    await widget.locator('input[type="file"]').setInputFiles({
      name: "photo.png",
      mimeType: "image/png",
      buffer: readFileSync(join(import.meta.dirname, "fixtures", "photo-6000x4000.png")),
    });
    await expect(widget.locator(".q2-file")).toContainText("Your image · photo.png");
    await check("a pick");
    await widget.getByLabel("Width", { exact: true }).fill("1200.5");
    await expect(widget.locator(".q2-px .mc-error")).toHaveText(
      "Pixels are whole numbers. Use 1200 or 1201.",
    );
    await check("1200.5");
    await widget.getByLabel("Width", { exact: true }).fill("1200");
    await page.getByRole("radio", { name: "cm", exact: true }).click();
    await widget.getByLabel("Print width").fill("25.4");
    await widget.getByLabel("Print height").fill("27.94");
    await expect(widget.locator(".q2-own-res")).toContainText("Your 25.4 × 27.94 cm print");
    await check("a print size in cm");
  });
}
