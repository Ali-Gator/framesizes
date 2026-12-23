import { expect, type Page, test } from "@playwright/test";

import { fullTitle, livePage } from "../apps/web/src/lib/site-map";

const G4 = livePage("G4");
const PATH = "/guides/how-to-make-a-gallery-wall";
const CANONICAL = "https://framesizes.app/guides/how-to-make-a-gallery-wall";
const ALT = "One 18x24 and four 8x10 frames at true scale above a sofa";
const MINI = "Try a layout before you buy";

/** What a crawler gets: the raw server HTML, no JavaScript run. */
async function serverHtml(page: Page, path = PATH) {
  const response = await page.request.get(path);
  expect(response.status()).toBe(200);
  const source = await response.text();
  return page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const main = doc.querySelector("main");
    const jsonLd = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
      (s) => s.textContent ?? "",
    );
    main?.querySelectorAll("script").forEach((s) => s.remove());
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
    const links = (el: Element | null | undefined) =>
      [...(el?.querySelectorAll("a") ?? [])].map((a) => [text(a), a.getAttribute("href")]);
    const section = (t: string) =>
      [...(main?.querySelectorAll("h2") ?? [])].find((h) => text(h) === t)?.closest("section");
    const h1 = main?.querySelector("h1");
    const by = h1?.nextElementSibling;
    const answer = by?.nextElementSibling;
    const steps = [1, 2, 3, 4, 5, 6, 7].map((n) => doc.getElementById(`step-${n}`));
    const mini = steps[2]?.querySelector(".gg-mini");
    const faq = section("Questions about how to create a gallery wall");
    const crumbs = doc.querySelector('nav[aria-label="Breadcrumb"]');
    return {
      title: doc.title,
      description: meta("description"),
      canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
        l.getAttribute("href"),
      ),
      outline: [...(main?.querySelectorAll("h1, h2") ?? [])].map(
        (h) => `${h.tagName.toLowerCase()} ${only(h, "[aria-hidden]")}`,
      ),
      stepNumbers: steps.map((s) => s?.querySelector("h2 .gg-n")?.getAttribute("aria-hidden")),
      stepNumberText: steps.map((s) => text(s?.querySelector("h2 .gg-n"))),
      glance: !!main?.querySelector(".gg-glance"),
      by: {
        text: text(by),
        links: links(by),
        time: by?.querySelector("time")?.getAttribute("datetime"),
        updated: text(by?.querySelector("time")?.parentElement),
        times: main?.querySelectorAll("time").length,
      },
      answer: inches(answer),
      answerCm: cm(answer),
      steps: steps.map((s) => ({
        in: inches(s),
        cm: cm(s),
        links: links(s?.querySelector(".gg-text > p")),
      })),
      captions: steps.map((s) => inches(s?.querySelector("figcaption"))),
      stepLabels: steps.map(
        (s) => s?.querySelector(".gg-fig [role='img']")?.getAttribute("aria-label") ?? null,
      ),
      labels: [...doc.querySelectorAll('[role="img"]')].map((e) => e.getAttribute("aria-label")),
      mini: {
        title: `${mini?.querySelector("h3")?.tagName} ${text(mini?.querySelector("h3"))}`,
        checked: (mini?.querySelector("input[type=radio]:checked") as HTMLInputElement | null)
          ?.value,
        cards: [...(mini?.querySelectorAll(".gg-tpl") ?? [])].map((l) => ({
          name: text(l),
          hidden: l.querySelector(".gg-thumb")?.getAttribute("aria-hidden"),
        })),
        picked: [...(mini?.querySelectorAll('[role="radio"][aria-checked="true"]') ?? [])].map(
          inches,
        ),
        options: [...(mini?.querySelectorAll('[role="radio"]') ?? [])].map(inches),
        label: mini?.querySelector(".gg-main [role='img']")?.getAttribute("aria-label"),
        heading: inches(mini?.querySelector(".gg-read-t")),
        fit: inches(mini?.querySelector(".gg-fit")),
        rows: [...(mini?.querySelectorAll(".gg-read-l > div") ?? [])].map(
          (d) => `${text(d.querySelector("dt"))}: ${inches(d.querySelector("dd"))}`,
        ),
        note: inches(mini?.querySelector(".gg-note")),
        live: mini?.querySelector(".gg-read")?.getAttribute("aria-live"),
        go: links(mini?.querySelector(".gg-go")),
        hint: text(mini?.querySelector(".gg-go span")),
        marks: [...(mini?.querySelectorAll(".gg-pill") ?? [])].map(inches),
        foot: inches(mini?.querySelector(".fs-widget-foot")),
      },
      questions: [...(faq?.querySelectorAll("details") ?? [])].map((d) => ({
        q: text(d.querySelector("summary h3")),
        open: d.hasAttribute("open"),
        links: links(d.querySelector(".fs-faq-a")),
      })),
      followUp: links(faq?.querySelector(".gg-src")),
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
      },
      header: [...doc.querySelectorAll("header a[aria-current='page']")].map((a) => [
        text(a),
        a.getAttribute("href"),
      ]),
      jsonLd,
      ogType: meta("og:type"),
      published: meta("article:published_time"),
      modified: meta("article:modified_time"),
      imageAlt: meta("og:image:alt"),
      image: meta("og:image"),
    };
  }, source);
}

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-heading-outline-of-the-server-html} */
test("the server HTML follows the guide outline", async ({ page }) => {
  const html = await serverHtml(page);
  expect(html.outline).toEqual([
    "h1 How to Make a Gallery Wall",
    "h2 Pick the wall and measure it",
    "h2 Choose the frames",
    "h2 Plan the layout",
    "h2 Set the spacing",
    "h2 Make paper templates",
    "h2 Find the height",
    "h2 Hang it straight",
    "h2 Questions about how to create a gallery wall",
    "h2 Related tools",
  ]);
  expect(html.stepNumbers).toEqual(Array(7).fill("true"));
  expect(html.stepNumberText).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
  expect(html.mini.title).toBe(`H3 ${MINI}`);
  expect(html.glance).toBe(false);
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-byline-in-the-server-html} */
test("the byline names the site and the page's date", async ({ page }) => {
  const { by } = await serverHtml(page);
  expect(by.text).toBe("By Frame Sizes · Updated December 12, 2026");
  expect(by.links).toEqual([["Frame Sizes", "/about"]]);
  expect(by.time).toBe(G4.seo.lastModified);
  expect(by.updated).toBe("Updated December 12, 2026");
  expect(by.times).toBe(1);
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-answer-in-the-server-html} */
test("the answer paragraph", async ({ page }) => {
  const { answer, answerCm } = await serverHtml(page);
  expect(answer).toMatch(
    /^A gallery wall is a group of framed pictures hung together as one piece\./,
  );
  expect(answer).toContain("how to make a gallery wall");
  for (const s of [
    "56 in over an 84 in sofa",
    "2 to 3 in between frames",
    "57 in from the floor on an open wall",
    "8 to 10 in above the furniture",
  ]) {
    expect(answer).toContain(s);
  }
  for (const s of ["142.2 cm", "213.4 cm", "5.1 to 7.6 cm", "144.8 cm", "20.3 to 25.4 cm"]) {
    expect(answerCm).toContain(s);
  }
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-steps-numbers} */
test("each step's numbers in both units", async ({ page }) => {
  const { steps } = await serverHtml(page);
  const want: [number, string[], string[]][] = [
    [0, ["56 in", "42 in", "63 in", "84 in"], ["142.2 cm", "106.7 cm", "160 cm", "213.4 cm"]],
    [
      1,
      ["1 in moulding", "10 × 12 in", "20 × 26 in"],
      ["2.5 cm moulding", "25.4 × 30.5 cm", "50.8 × 66 cm"],
    ],
    [3, ["44 in wide with a 2 in gap", "46 in with a 3 in gap"], ["111.8 cm", "116.8 cm"]],
    [
      5,
      ["57 in", "8 to 10 in", "34 in sofa back", "42 in"],
      ["144.8 cm", "20.3 to 25.4 cm", "86.4 cm", "106.7 cm"],
    ],
  ];
  for (const [i, inches, cm] of want) {
    for (const s of inches) expect(steps[i]?.in, `step ${i + 1}`).toContain(s);
    for (const s of cm) expect(steps[i]?.cm, `step ${i + 1}`).toContain(s);
  }
  expect(steps[0]?.cm).not.toContain("160.0 cm");
  expect(steps[4]?.in).toContain("Cut paper to each frame’s outside size and mark where the hook");
  expect(steps[6]?.in).toContain("starting with the biggest frame or the one in the middle");
  expect(steps[6]?.in).toContain("check it with a level");
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-links-from-the-steps} */
test("links from the steps", async ({ page }) => {
  const { steps } = await serverHtml(page);
  const all = steps.flatMap((s) => s.links);
  for (const [name, href] of all) {
    if (/^(8x10s?|18x24|frame size chart)$/.test(name ?? "")) expect(href, name ?? "").toBe("/");
  }
  expect(steps[1]?.links).toContainEqual(["frame size chart", "/"]);
  expect(steps[2]?.links).toEqual([
    ["gallery wall planner", "/gallery-wall-planner"],
    ["gallery wall ideas", "/gallery-wall-ideas"],
  ]);
  expect(steps[5]?.links).toEqual([["how high to hang pictures", "/how-high-to-hang-pictures"]]);
  expect(steps[6]?.links).toEqual([["planner", "/gallery-wall-planner"]]);
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-step-pictures-labels} */
test("each step's picture says what the hands do", async ({ page }) => {
  const { stepLabels, labels, captions } = await serverHtml(page);
  expect(stepLabels).toEqual([
    "Measuring the sofa and the wall with a tape measure",
    "Holding an 8x10 and an 18x24 frame side by side to compare their outside sizes",
    null,
    "Checking the gaps between the frames with a ruler",
    "Taping paper templates to the wall above the sofa",
    "Measuring up from the floor to the bottom of the group",
    "Checking the big frame with a level while the paper templates stay up around it",
  ]);
  expect(new Set(labels).size).toBe(labels.length);
  expect(labels.length).toBeGreaterThanOrEqual(7);
  expect(captions[0]).toContain("How to build a gallery wall");
  expect(captions[6]).toContain("How to hang a gallery wall");
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-mini-planner-in-the-server-html} */
/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-picks-labels} */
/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-planner-link} */
test("the mini planner's server render", async ({ page }) => {
  const { mini } = await serverHtml(page);
  expect(mini.checked).toBe("one-big-two-each-side");
  expect(mini.cards).toEqual(
    ["Row of three", "Grid of four", "Grid of nine", "One big, two on each side", "Two rows"].map(
      (name) => ({ name, hidden: "true" }),
    ),
  );
  expect(mini.options).toEqual(["Above an 84 in sofa", "Open wall", "2 in", "3 in"]);
  expect(mini.picked).toEqual(["Above an 84 in sofa", "3 in"]);
  expect(mini.label).toBe(
    "One big, two on each side, 46 in wide and 27 in high, 8 in above an 84 in sofa",
  );
  expect(mini.heading).toBe("One big, two on each side, 3 in gaps");
  expect(mini.fit).toBe("46 in wide, about 55% of the sofa");
  expect(mini.rows).toEqual([
    "Frames: 18x24 + 4 × 8x10",
    "Group: 46 × 27 in",
    "Above the sofa: 8 in",
    "Bottom edge: 42 in from the floor",
    "Top edge: 69 in from the floor",
  ]);
  expect(mini.note).toBe(
    "Two-thirds of this sofa is 56 in. For a wider group, use bigger frames in the planner.",
  );
  expect(mini.live).toBe("polite");
  expect(mini.go).toEqual([["Open in the planner", "/gallery-wall-planner"]]);
  expect(mini.hint).toBe(
    "Move frames, change sizes, try a photo of your own wall and get the nail marks.",
  );
  expect(mini.marks).toEqual(expect.arrayContaining(["46 in", "27 in", "8 in", "42 in"]));
  expect(mini.foot).toBe(
    "Frames drawn at their outside size, with a 1 in moulding, on a 144 × 96 in (12 × 8 ft) wall.",
  );
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-questions-and-the-follow-up-line} */
test("four questions, the first open, and the follow-up line", async ({ page }) => {
  const { questions, followUp } = await serverHtml(page);
  expect(questions.map((q) => q.q)).toEqual([
    "What is a gallery wall?",
    "How many frames do I need for a gallery wall?",
    "Where do I start hanging a gallery wall?",
    "Can I make a DIY gallery wall without nails?",
  ]);
  expect(questions.map((q) => q.open)).toEqual([true, false, false, false]);
  expect(questions[1]?.links).toEqual([
    ["planner", "/gallery-wall-planner"],
    ["8x10s", "/"],
  ]);
  expect(followUp).toEqual([
    ["gallery wall planner", "/gallery-wall-planner"],
    ["gallery wall ideas", "/gallery-wall-ideas"],
  ]);
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-f1-to-f7-p1-p2-and-g1-to-g4-are-live} */
test("links only to live pages", async ({ page }) => {
  const { related, hrefs } = await serverHtml(page);
  expect(related).toEqual([
    { group: "Frames", links: ["/"] },
    {
      group: "Gallery wall",
      links: [
        "/gallery-wall-planner",
        "/gallery-wall-ideas",
        "/how-high-to-hang-pictures",
        "/extensions/gallery-wall-layout-generator",
      ],
    },
  ]);
  expect(hrefs.filter((h) => h.startsWith("#"))).toEqual([]);
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-head-values-in-the-server-html} */
test("title, description, canonical, article tags and the social image", async ({ page }) => {
  const html = await serverHtml(page);
  expect(html.title).toBe(fullTitle(G4.seo.title));
  expect(html.title).toBe("How to Make a Gallery Wall, Step by Step | Frame Sizes");
  expect(html.description).toEqual([
    "How to make and hang a gallery wall, step by step: choose the frames, plan the layout, set the spacing and hang it straight. Try it in the planner.",
  ]);
  expect(html.canonicals).toEqual([CANONICAL]);
  expect(html.ogType).toEqual(["article"]);
  expect(html.published).toEqual([`${G4.seo.published}T12:00:00Z`]);
  expect(html.modified).toEqual([`${G4.seo.lastModified}T12:00:00Z`]);
  expect(html.imageAlt).toEqual([ALT]);
  const url = new URL(html.image[0] ?? "");
  expect(url.pathname).toBe(`${PATH}/opengraph-image`);
  const response = await page.request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  const png = await response.body();
  expect(png.length).toBeLessThan(300 * 1024);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-canonical-with-picks-in-the-query} */
test("the canonical drops the picks' query", async ({ page }) => {
  const { canonicals } = await serverHtml(page, `${PATH}?layout=two-rows&spot=open&gap=2`);
  expect(canonicals).toEqual([CANONICAL]);
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-breadcrumbs-and-structured-data} */
test("breadcrumbs, one BreadcrumbList and one Article", async ({ page }) => {
  const { crumbs, jsonLd, header } = await serverHtml(page);
  expect(crumbs.items).toEqual(["Home", "Gallery wall", "How to make a gallery wall"]);
  expect(crumbs.links).toEqual(["/", "/gallery-wall-planner"]);
  const data = jsonLd.map((s) => JSON.parse(s) as Record<string, unknown>);
  expect(data.map((d) => d["@type"])).toEqual(["BreadcrumbList", "Article"]);
  const list = data[0] as { itemListElement: { name: string; item: string }[] };
  expect(list.itemListElement.map((i) => [i.name, i.item])).toEqual([
    ["Home", "https://framesizes.app"],
    ["Gallery wall", "https://framesizes.app/gallery-wall-planner"],
    ["How to make a gallery wall", CANONICAL],
  ]);
  const org = { "@type": "Organization", name: "Frame Sizes", url: "https://framesizes.app" };
  expect(data[1]).toEqual({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "How to Make a Gallery Wall",
    image: `${CANONICAL}/opengraph-image`,
    datePublished: `${G4.seo.published}T12:00:00Z`,
    dateModified: `${G4.seo.lastModified}T12:00:00Z`,
    author: org,
    publisher: org,
  });
  const image = await page.request.get(`${PATH}/opengraph-image`);
  expect(image.status()).toBe(200);
  expect(jsonLd.join()).not.toMatch(/FAQPage|HowTo/);
  expect(header).toContainEqual(["Gallery wall", "/gallery-wall-planner"]);
});

test.describe("on a 390 px phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-the-first-screen-on-a-phone} */
  test("the breadcrumbs, h1, byline and answer are in the first screen", async ({ page }) => {
    await page.goto(PATH);
    const h1 = page.locator("main h1");
    for (const el of [
      page.getByRole("navigation", { name: "Breadcrumb" }),
      h1,
      page.locator("main h1 + p"),
      page.locator("main h1 + p + p"),
    ]) {
      const b = await el.boundingBox();
      expect(b).not.toBeNull();
      expect((b?.y ?? 0) + (b?.height ?? 0)).toBeLessThanOrEqual(844);
    }
  });
});
