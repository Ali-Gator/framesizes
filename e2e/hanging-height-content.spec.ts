import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const G3 = livePage("G3");
const PATH = "/how-high-to-hang-pictures";
const CANONICAL = "https://framesizes.app/how-high-to-hang-pictures";
const ALT = "16x20 frame at true scale on a wall, its centre 57 inches from the floor";
const WIDGET = "How high to hang a picture on the wall";

/** What a crawler gets: the raw server HTML, no JavaScript run. */
async function serverHtml(page: Page) {
  const response = await page.request.get(PATH);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate(
    ({ html, title }) => {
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
      const section = (t: string) =>
        [...(main?.querySelectorAll("h2") ?? [])].find((h) => text(h) === t)?.closest("section");
      const links = (el: Element | null | undefined) =>
        [...(el?.querySelectorAll("a") ?? [])].map((a) => [text(a), a.getAttribute("href")]);
      const h1 = main?.querySelector("h1");
      let intro = h1?.nextElementSibling;
      while (intro && intro.tagName !== "P") intro = intro.nextElementSibling;
      const widget = section(title);
      const field = (name: string) => {
        const l = [...(widget?.querySelectorAll("label") ?? [])].find((x) => text(x) === name);
        return l ? (doc.getElementById(l.getAttribute("for") ?? "") as HTMLInputElement) : null;
      };
      const steps = section("How to use the hanging height calculator");
      const formula = section("The formula for how high to hang a picture");
      const cases = section("How high to hang pictures on a wall: common cases");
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
        casesH3: [...(cases?.querySelectorAll(":scope > h3") ?? [])].map(text),
        intro: inches(intro),
        introCm: cm(intro),
        widget: {
          checked: [...(widget?.querySelectorAll('[role="radio"][aria-checked="true"]') ?? [])].map(
            text,
          ),
          height: field("Height")?.getAttribute("value"),
          heightWrapped: field("Height")?.parentElement?.classList.contains("wf-num"),
          width: field("Width")?.getAttribute("value"),
          widthPlaceholder: field("Width")?.getAttribute("placeholder"),
          drop: field("Drop")?.getAttribute("value"),
          answer: text(widget?.querySelector(".hg-result")),
          prompt: text(widget?.querySelector(".hg-prompt")),
          rows: [...(widget?.querySelectorAll(".hg-rows > div") ?? [])].map(
            (d) => `${text(d.querySelector("dt"))}: ${inches(d.querySelector("dd"))}`,
          ),
          label: widget?.querySelector('svg[role="img"]')?.getAttribute("aria-label"),
          live: !!widget?.querySelector('[aria-live="polite"] .hg-result'),
        },
        steps: [...(steps?.querySelectorAll("ol > li") ?? [])].map(text),
        stepsList: steps?.querySelector("ol")?.children.length,
        stepsLinks: links(steps),
        rules: [...(formula?.querySelectorAll(".hg-rule p") ?? [])].map((p) => [inches(p), cm(p)]),
        formulaText: inches(formula),
        cases: [...(cases?.querySelectorAll(":scope > p") ?? [])].map(inches),
        casesLinks: links(cases),
        figure: {
          label: cases?.querySelector("figure [role='img']")?.getAttribute("aria-label"),
          caption: inches(cases?.querySelector("figure figcaption")),
        },
        labels: [...doc.querySelectorAll('[role="img"]')].map((e) => e.getAttribute("aria-label")),
        questions: [...(faq?.querySelectorAll("details") ?? [])].map((d) => ({
          q: text(d.querySelector("summary h3")),
          a: inches(d.querySelector(".fs-faq-a")),
          open: d.hasAttribute("open"),
        })),
        source: inches(faq?.querySelector(".hg-src")),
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
    },
    { html: source, title: WIDGET },
  );
}

/** {@link openspec/specs/hanging-height/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the tool outline", async ({ page }) => {
  const { outline, casesH3 } = await serverHtml(page);
  expect(outline).toEqual([
    "h1 How High to Hang Pictures",
    `h2 ${WIDGET}`,
    "h2 How to use the hanging height calculator",
    "h2 The formula for how high to hang a picture",
    "h2 How high to hang pictures on a wall: common cases",
    "h2 Questions",
    "h2 Related tools",
  ]);
  expect(casesH3).toEqual([
    "How high above the couch to hang pictures",
    "Above a bed",
    "A mirror",
    "How high to hang artwork and paintings",
  ]);
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph opens with the head keyword", async ({ page }) => {
  const { intro, introCm } = await serverHtml(page);
  expect(intro).toMatch(/^How high to hang pictures /);
  expect(intro).toContain("57 in");
  expect(introCm).toContain("144.8 cm");
  for (const words of ["frame's height", "hook drop", "nail height", "open wall", "couch"]) {
    expect(intro).toContain(words);
  }
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-the-widget-in-the-server-html} */
test("the widget's server render", async ({ page }) => {
  const { widget } = await serverHtml(page);
  expect(widget.checked).toEqual(["On an open wall", "One hook or wire", "8 ft"]);
  expect(widget.height).toBe("22");
  expect(widget.heightWrapped).toBe(true);
  expect(widget.width).toBe("");
  expect(widget.widthPlaceholder).toBe("Optional");
  expect(widget.drop).toBe("");
  expect(widget.answer).toBe("Nail height –");
  expect(widget.prompt).toBe("Type the drop to get the nail height");
  expect(widget.rows).toEqual([
    "Top of the frame: 68 in",
    "Centre: 57 in",
    "Bottom: 46 in",
    "Room under the ceiling: 28 in",
  ]);
  expect(widget.label).toBe("A 22 in frame on the wall, from 46 in to 68 in");
  expect(widget.live).toBe(true);
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-the-steps-in-the-server-html} */
/** {@link openspec/specs/hanging-height/spec.md#scenario-the-formula-in-the-server-html} */
test("the steps and the formula", async ({ page }) => {
  const { steps, stepsList, stepsLinks, rules, formulaText } = await serverHtml(page);
  expect(stepsList).toBe(4);
  expect(steps[2]).toContain("How high over a couch to hang a picture");
  expect(stepsLinks).toEqual([["Frames on your wall", "/frame-sizes-on-wall"]]);
  expect(rules[0]?.[0]).toContain("57 + 11 − 2 = 66 in");
  expect(rules[0]?.[1]).toContain("144.8 + 27.9 − 5.1 = 167.6 cm");
  expect(rules[1]?.[0]).toContain("34 + 8 + 22 − 2 = 62 in");
  expect(rules[1]?.[1]).toContain("86.4 + 20.3 + 55.9 − 5.1 = 157.5 cm");
  expect(formulaText).toContain("60 in");
  expect(formulaText).toContain("8 to 10 in");
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-the-common-cases-in-the-server-html} */
test("the common cases", async ({ page }) => {
  const { cases, casesLinks, figure } = await serverHtml(page);
  const [sofa, bed, mirror, art, group] = cases;
  expect(sofa).toContain("a 22 in frame runs from 42 to 64 in");
  expect(sofa).toContain("the nail goes at 62 in");
  expect(bed).toContain("56 to 78 in");
  expect(bed).toContain("76 in");
  expect(bed).toContain("A 26 × 38 in frame (a 24x36) tops out at 94 in, only 2 in under an 8 ft");
  expect(bed).toContain("Under a 9 ft ceiling it has 14 in to spare");
  expect(mirror).toContain("centre at 57 in");
  expect(mirror).toContain("8 in above a dresser or sofa");
  expect(art).toContain("A 20 × 26 in frame (an 18x24)");
  expect(art).toContain("both nails at 67 in, 12 in apart");
  expect(group).toContain("Gallery wall planner");
  expect(figure).toEqual({
    label: "16x20 frame at true scale above a three-seat sofa",
    caption: "How high to hang pictures over a sofa: the frame's bottom edge 8 in above the back.",
  });
  expect(casesLinks).toEqual([["Gallery wall planner", "/gallery-wall-planner"]]);
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-head-values-in-the-server-html} */
test("every picture has its own label", async ({ page }) => {
  const { labels } = await serverHtml(page);
  expect(labels.length).toBeGreaterThanOrEqual(2);
  expect(new Set(labels).size).toBe(labels.length);
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-the-questions-and-the-source-line} */
test("five questions, the first open, and the source line", async ({ page }) => {
  const { questions, source } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "How high to hang art?",
    "How high to hang a picture above a couch?",
    "How high to hang a mirror?",
    "How high to hang a painting?",
    "What does eye level mean here?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false, false]);
  expect(questions[2]?.a).toContain("A 30 in tall mirror on an open wall runs from 42 to 72 in");
  for (const name of [
    "Framebridge",
    "Apartment Therapy",
    "Abrams Artists",
    "DG Floors",
    "Bob Vila",
  ]) {
    expect(source).toContain(name);
  }
  expect(source).toMatch(/Last checked December 2026\.$/);
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-f1-to-f7-p1-p2-g1-g2-and-g3-are-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/frame-sizes-on-wall"] },
    {
      group: "Gallery wall",
      links: [
        "/gallery-wall-planner",
        "/gallery-wall-ideas",
        "/extensions/gallery-wall-layout-generator",
      ],
    },
  ]);
  expect(hrefs).not.toContain("/guides/how-to-make-a-gallery-wall");
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-head-values-in-the-server-html} */
test("title, description, canonical and the social image's alt", async ({ page }) => {
  const { title, description, canonicals, imageAlt, image } = await serverHtml(page);
  expect(title).toBe(fullTitle(G3.seo.title));
  expect(title).toBe("How High to Hang Pictures: Height Calculator | Frame Sizes");
  expect(description).toEqual([
    "Hang pictures with the center 57 inches from the floor. Enter the frame height and hook drop to get the exact nail height, also above a couch.",
  ]);
  expect(canonicals).toEqual([CANONICAL]);
  expect(imageAlt).toEqual([ALT]);
  const url = new URL(image[0] ?? "");
  expect(url.pathname).toMatch(/\/how-high-to-hang-pictures\/opengraph-image/);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-breadcrumbs-and-structured-data} */
test("breadcrumbs Home › Gallery wall › How high to hang pictures, one BreadcrumbList", async ({
  page,
}) => {
  const { crumbs, jsonLd, header } = await serverHtml(page);
  expect(crumbs.items).toEqual(["Home", "Gallery wall", "How high to hang pictures"]);
  expect(crumbs.links).toEqual(["/", "/gallery-wall-planner"]);
  expect(crumbs.current).toBe("How high to hang pictures");
  expect(jsonLd).toHaveLength(1);
  const list = JSON.parse(jsonLd[0] ?? "{}") as {
    "@type": string;
    itemListElement: { name: string; item: string }[];
  };
  expect(list["@type"]).toBe("BreadcrumbList");
  expect(list.itemListElement.map((i) => [i.name, i.item])).toEqual([
    ["Home", "https://framesizes.app"],
    ["Gallery wall", "https://framesizes.app/gallery-wall-planner"],
    ["How high to hang pictures", CANONICAL],
  ]);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
  expect(header).toContainEqual(["Gallery wall", "/gallery-wall-planner"]);
});
