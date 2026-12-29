import { readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const Q3 = livePage("Q3");
const PATH = "/change-dpi";
const CANONICAL = "https://framesizes.app/change-dpi";
const ALT =
  "A 4032 × 3024 px photo as a print at 72 DPI and at 300 DPI, compared at the same scale";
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
    const links = (el: Element | null | undefined) =>
      [...(el?.querySelectorAll("a") ?? [])].map((a) => [text(a), a.getAttribute("href")]);
    const h1 = main?.querySelector("h1");
    let intro = h1?.nextElementSibling;
    while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
    const widget = main?.querySelector('section[aria-label="Change the DPI of an image"]');
    const firstH2 = main?.querySelector("h2");
    /** A section's cards by heading, their text without the heading. */
    const cards = (el: Element | null | undefined, read: typeof text) =>
      Object.fromEntries(
        [...(el?.querySelectorAll("h3") ?? [])].map((h) => [
          text(h) ?? "",
          (read(h.parentElement) ?? "").slice((text(h) ?? "").length).trim(),
        ]),
      );
    const howTo = section("How to change the DPI of an image");
    const increase = section("How to increase the DPI of an image");
    const helps = section("When a DPI change helps");
    const table = section("Image DPI converter: one photo at four DPIs");
    const faq = section("Questions");
    const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
    const rows = (read: typeof text) =>
      [...(table?.querySelectorAll("tbody tr") ?? [])].map((tr) => [...tr.children].map(read));
    return {
      title: doc.title,
      description: meta("description"),
      canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
        l.getAttribute("href"),
      ),
      outline: [...(main?.querySelectorAll("h1, h2") ?? [])].map(
        (h) => `${h.tagName.toLowerCase()} ${text(h)}`,
      ),
      widgetFirst: Boolean(
        widget &&
        firstH2 &&
        widget.compareDocumentPosition(firstH2) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
      intro: [inches(intro), cms(intro)],
      widget: {
        thumb: widget?.querySelector(".q2-thumb img")?.getAttribute("src"),
        file: [inches(widget?.querySelector(".q2-file")), cms(widget?.querySelector(".q2-file"))],
        dpi: inches(widget?.querySelector(".q1-dpi")),
        cmp: [inches(widget?.querySelector(".q3-cmp")), cms(widget?.querySelector(".q3-cmp"))],
      },
      howTo: {
        steps: [...(howTo?.querySelectorAll("ol > li") ?? [])].map(text),
        cards: cards(howTo, inches),
      },
      increase: {
        cards: cards(increase, inches),
        cm: cards(increase, cms),
        list: [...(increase?.querySelectorAll("li") ?? [])].map(text),
        links: links(increase),
      },
      helps: { cards: cards(helps, inches), cm: cards(helps, cms) },
      table: {
        title: text(table?.querySelector(".fs-table-title")),
        columns: [...(table?.querySelectorAll("thead th") ?? [])].map(text),
        rows: rows(inches),
        cm: rows(cms),
        links: links(table),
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
      crumbs: [...(crumbs?.querySelectorAll("li") ?? [])].map((li) => [
        text(li),
        li.querySelector("a")?.getAttribute("href") ?? null,
      ]),
      header: [...doc.querySelectorAll("header a[aria-current]")].map((a) => [
        text(a),
        a.getAttribute("aria-current"),
      ]),
      jsonLd: [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => s.textContent ?? "",
      ),
      imageAlt: meta("og:image:alt"),
      image: meta("og:image"),
    };
  }, source);
}

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the tool outline", async ({ page }) => {
  const { outline, widgetFirst } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 Change the DPI of an Image",
    "h2 How to change the DPI of an image",
    "h2 How to increase the DPI of an image",
    "h2 When a DPI change helps",
    "h2 Image DPI converter: one photo at four DPIs",
    "h2 Questions",
    "h2 Related tools",
  ]);
  expect(widgetFirst).toBe(true);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph says how, with numbers in both units", async ({ page }) => {
  const { intro } = await serverHtml(page);
  const answer = (at72: string, at300: string) =>
    `To change the DPI of an image, pick it, set the number and download it. The pixels stay the same: a 4032 × 3024 px photo goes from ${at72} at 72 DPI to ${at300} at 300 DPI and is no sharper.`;
  expect(intro).toEqual([
    answer("56 × 42 in", "13.44 × 10.08 in"),
    answer("142.24 × 106.68 cm", "34.14 × 25.6 cm"),
  ]);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget opens on the sample in both units", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget.thumb).toBe("/photo-print-sizes/sample.svg");
  expect(widget.file).toEqual([
    "Sample photo 4032 × 3024 px The file says 72 DPI. That prints at 56 × 42 in.",
    "Sample photo 4032 × 3024 px The file says 72 DPI. That prints at 142.24 × 106.68 cm.",
  ]);
  expect(widget.dpi).toBe("New DPI 72 96 150 300 dpi 300 DPI: What photo labs ask for.");
  expect(widget.cmp).toEqual([
    "Print size in the file Drawn at one scale Before 72 DPI 56 × 42 in After 300 DPI 13.44 × 10.08 in 4032 × 3024 px before and after",
    "Print size in the file Drawn at one scale Before 72 DPI 142.24 × 106.68 cm After 300 DPI 34.14 × 25.6 cm 4032 × 3024 px before and after",
  ]);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-how-to-in-the-server-html} */
test("how to change the DPI: three steps, what changes and what stays", async ({ page }) => {
  const { howTo } = await serverHtml(page);
  expect(howTo.steps).toHaveLength(3);
  expect(howTo.steps[0]).toContain("Pick a JPEG or PNG");
  expect(howTo.steps[1]).toContain("any DPI from 1 to 9999");
  expect(howTo.steps[2]).toContain("photo-300dpi.jpg");
  expect(howTo.cards).toEqual({
    "What changes":
      "The DPI number stored in the file, and with it the print size that other programs show.",
    "What stays": "Every pixel, the colours and the camera data. A JPEG is not compressed again.",
  });
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-increase-section-in-the-server-html} */
test("how to increase the DPI sets the number apart from detail", async ({ page }) => {
  const { increase } = await serverHtml(page);
  const raise = increase.cards["Raise the number"];
  expect(raise).toContain("the detail stays the same");
  expect(raise).toContain(
    "At 300 DPI instead of 72, a 4032 × 3024 px photo goes from 56 in wide to 13.44 in.",
  );
  expect(increase.cm["Raise the number"]).toContain("from 142.24 cm wide to 34.14 cm.");
  const detail = increase.cards["Get more detail"];
  for (const s of [
    "the full-size file",
    "scan again at a higher DPI",
    "print smaller",
    "Software that enlarges a photo guesses the new pixels.",
  ])
    expect(detail).toContain(s);
  expect(increase.list).toEqual(["At 8x10 378 DPI", "At 16x20 189 DPI"]);
  expect(increase.links).toEqual([["DPI checker", "/dpi-checker"]]);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-two-lists-in-the-server-html} */
test("when a DPI change helps, and when it does not", async ({ page }) => {
  const { helps } = await serverHtml(page);
  const yes = helps.cards["It helps when"];
  expect(yes).toContain("A lab or a form refuses a file that does not say 300 DPI.");
  expect(yes).toContain("At 72 DPI a phone photo lands 56 in wide.");
  expect(yes).toContain("A scan or a screenshot says the wrong size.");
  expect(helps.cm["It helps when"]).toContain("lands 142.24 cm wide.");
  const no = helps.cards["It does not help when"];
  expect(no).toContain("A print looks soft or blocky.");
  expect(no).toContain("A photo has too few pixels for the size.");
  expect(no).toContain("An image is for a website.");
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-table-in-the-server-html} */
test("one photo at four DPIs, in both units", async ({ page }) => {
  const { table } = await serverHtml(page);
  expect(table.title).toBe("A 4032 × 3024 px photo at four DPIs");
  expect(table.columns).toEqual(["DPI", "Print size in the file", "Pixels"]);
  const px = "4032 × 3024";
  expect(table.rows).toEqual([
    ["72", "56 × 42 in", px],
    ["96", "42 × 31.5 in", px],
    ["150", "26.88 × 20.16 in", px],
    ["300", "13.44 × 10.08 in", px],
  ]);
  expect(table.cm.map((r) => r[1])).toEqual([
    "142.24 × 106.68 cm",
    "106.68 × 80.01 cm",
    "68.28 × 51.21 cm",
    "34.14 × 25.6 cm",
  ]);
  expect(table.links).toEqual([["Pixels to inches", "/pixels-to-inches"]]);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-questions-in-the-server-html} */
test("the five questions, the first open", async ({ page }) => {
  const { questions } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "Does changing the DPI lose quality?",
    "How do I make a 72 DPI image 300 DPI?",
    "Does a higher DPI make a photo sharper?",
    "Why does my photo say 72 DPI?",
    "Can I change the DPI of a HEIC or WebP image?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false]);
  expect(questions[0]?.a).toMatch(/^No\. .*Only the number stored in the file changes\.$/);
  expect(questions[2]?.a).toMatch(/^No\. /);
  expect(questions[4]?.a).toMatch(/^Not on this page/);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-links-of-the-page} */
test("Related tools lists Photo prints, then Print quality", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Photo prints", links: ["/photo-print-sizes", "/art-print-sizes"] },
    { group: "Print quality", links: ["/pixels-to-inches", "/dpi-checker"] },
  ]);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/**
 * {@link openspec/specs/change-dpi/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/change-dpi/spec.md#scenario-the-social-image}
 */
test("the head, the breadcrumbs, the header and the social image", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image, crumbs, jsonLd, header } =
    await serverHtml(page);
  expect(title).toBe(fullTitle(Q3.seo.title));
  expect(title).toBe("Change or Increase Image DPI Online | Frame Sizes");
  expect(description).toEqual([
    "Upload an image, set 300 DPI or any other value, and download it with the new DPI. Learn when a DPI change helps print quality and when it does not.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  expect(crumbs).toEqual([
    ["Home", "/"],
    ["Print quality", "/dpi-checker"],
    ["Change DPI", null],
  ]);
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as { "@type": string; itemListElement: unknown[] };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement).toHaveLength(3);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo|WebApplication/);
  expect(header).toEqual([["Print quality", "page"]]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/change-dpi\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  const body = await response.body();
  expect(body.length).toBeLessThan(300 * 1024);
  expect([body.readUInt32BE(16), body.readUInt32BE(20)]).toEqual([1200, 630]);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-first-screen-on-a-phone} */
test("the first screen on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto(PATH);
  for (const el of [
    page.locator("h1"),
    page.locator("h1 ~ p").first(),
    page.getByRole("button", { name: "Choose a photo" }),
  ]) {
    const b = await el.boundingBox();
    expect(b).not.toBeNull();
    expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(664);
  }
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-accessibility-checks} */
for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]) {
  test(`no WCAG 2.2 AA violations at ${viewport.width}: default, a pick, a refusal, 72.5`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    // Settled colours only: after a pick the button fades from primary to secondary.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(PATH);
    const widget = page.getByRole("region", { name: "Change the DPI of an image" });
    const check = async (state: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        state,
      ).toEqual([]);
    };
    await check("default");
    const input = widget.locator('input[type="file"]');
    await input.setInputFiles({
      name: "photo.png",
      mimeType: "image/png",
      buffer: readFileSync(join(import.meta.dirname, "fixtures", "photo-6000x4000.png")),
    });
    await expect(widget.locator(".q2-file")).toContainText("photo.png");
    await check("a pick");
    await input.setInputFiles({
      name: "doc.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF"),
    });
    await expect(widget.locator(".q2-status")).toContainText("This file is not an image.");
    await check("a refusal");
    await widget.getByLabel("Other DPI").fill("72.5");
    await expect(widget.locator(".mc-error")).toHaveText(
      "DPI is a whole number here. Use 72 or 73.",
    );
    await check("72.5");
  });
}
