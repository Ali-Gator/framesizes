import { expect, type Page, test } from "@playwright/test";

import { livePages } from "../apps/web/src/lib/site-map";

const QUESTIONS = new Map(livePages().map((p) => [p.path, p.card?.question]));

/** Every "Related tools" group: its heading, its cards' box and each card's own. */
async function groups(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    const box = (el: Element) => {
      const { left, right, top, width, height } = el.getBoundingClientRect();
      return { left, right, top, width, height };
    };
    const section = [...document.querySelectorAll("section")].find(
      (s) => s.querySelector(":scope > h2")?.textContent === "Related tools",
    );
    return [...(section?.querySelectorAll("h3") ?? [])].map((h) => ({
      hub: h.textContent,
      ...box(h.nextElementSibling as Element),
      cards: [...(h.nextElementSibling?.querySelectorAll("a") ?? [])].map((a) => {
        const style = getComputedStyle(a);
        const card = a.getBoundingClientRect();
        // The text itself, not its box: a word too long for its box spills out of it.
        const text = document.createRange();
        text.selectNodeContents(a);
        const ink = text.getBoundingClientRect();
        return {
          ...box(a),
          path: a.getAttribute("href") ?? "",
          /** The text on screen, without what CSS hides. */
          shown: a.innerText.trim().split(/\s*\n\s*/),
          thumb: box(a.firstElementChild as Element),
          whole:
            ink.right <= card.right - parseFloat(style.paddingRight) + 0.5 &&
            ink.bottom <= card.bottom - parseFloat(style.paddingBottom) + 0.5 &&
            [a, ...a.querySelectorAll("span")].every((el) => el.scrollWidth <= el.clientWidth),
        };
      }),
    }));
  });
}

type Group = Awaited<ReturnType<typeof groups>>[number];
type Card = Group["cards"][number];

/** Two equal columns; the last of an odd number, a lone card included, takes the full width. */
function expectTwoColumns({ hub, cards, left, right, width }: Group) {
  cards.forEach((card, i) => {
    const name = `${hub}: ${card.path}`;
    if (i % 2 === 0 && i === cards.length - 1) {
      expect(Math.abs(card.width - width), name).toBeLessThanOrEqual(1);
      return;
    }
    expect(card.width, name).toBeLessThan(width / 2);
    const edge = i % 2 === 0 ? card.left - left : right - card.right;
    expect(Math.abs(edge), name).toBeLessThanOrEqual(1);
    const pair = cards[i % 2 === 0 ? i + 1 : i - 1] as Card;
    expect(Math.abs(card.top - pair.top), name).toBeLessThanOrEqual(1);
    expect(Math.abs(card.width - pair.width), name).toBeLessThanOrEqual(1);
  });
}

test.describe("at 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** {@link openspec/specs/frame-size-chart/spec.md#scenario-the-home-page-at-390-px} */
  test("the home page's cards take two columns, a lone one the full width", async ({ page }) => {
    const found = await groups(page, "/");
    const frames = found.find((g) => g.hub === "Frames") as Group;
    expect(frames.cards).toHaveLength(6);
    expect(new Set(frames.cards.map((c) => c.top)).size).toBe(3);
    expect(found.find((g) => g.hub === "Photo prints")?.cards).toHaveLength(1);
    for (const group of found) {
      expectTwoColumns(group);
      for (const { path, shown, thumb, height } of group.cards) {
        expect(shown, path).toHaveLength(1);
        expect(thumb.width, path).toBeGreaterThan(0);
        expect(height, path).toBeGreaterThanOrEqual(44);
      }
    }
  });

  /** {@link openspec/specs/frame-size-chart/spec.md#scenario-an-odd-group-at-390-px} */
  test("the third card of three takes the full width", async ({ page }) => {
    const found = await groups(page, "/frame-sizes-on-wall");
    const wall = found.find((g) => g.hub === "Gallery wall") as Group;
    expect(wall.cards).toHaveLength(3);
    expectTwoColumns(wall);
    const [first, , third] = wall.cards as [Card, Card, Card];
    expect(third.top).toBeGreaterThan(first.top + first.height);
  });
});

test.describe("at 320 px", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  /** {@link openspec/specs/frame-size-chart/spec.md#scenario-related-tools-on-the-narrowest-phone} */
  test("two columns hold every name whole, and nothing scrolls sideways", async ({ page }) => {
    const found = await groups(page, "/");
    expect(found.length).toBeGreaterThan(0);
    for (const group of found) {
      expectTwoColumns(group);
      for (const { path, whole } of group.cards) expect(whole, path).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});

test.describe("at 528 px", () => {
  test.use({ viewport: { width: 528, height: 844 } });

  /** {@link openspec/specs/frame-size-chart/spec.md#scenario-from-528-px-up} */
  test("each card keeps its question, in columns of 240 px or more", async ({ page }) => {
    const cards = (await groups(page, "/")).flatMap((g) => g.cards);
    expect(cards.length).toBeGreaterThan(0);
    for (const { path, shown, width } of cards) {
      expect(shown[1], path).toBe(QUESTIONS.get(path));
      expect(width, path).toBeGreaterThanOrEqual(240);
    }
  });
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-the-question-stays-in-the-html} */
test("the response HTML holds each card's name and question", async ({ page }) => {
  const html = await (await page.request.get("/")).text();
  const cards = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const section = [...doc.querySelectorAll("section")].find(
      (s) => s.querySelector(":scope > h2")?.textContent === "Related tools",
    );
    return [...(section?.querySelectorAll("a[href]") ?? [])].map((a) => ({
      path: a.getAttribute("href") ?? "",
      text: a.textContent,
    }));
  }, html);
  expect(cards.length).toBeGreaterThan(0);
  for (const { path, text } of cards) {
    const live = livePages().find((p) => p.path === path);
    expect(live?.card?.question, path).toBeTruthy();
    expect(text, path).toBe(`${live?.name}${live?.card?.question}`);
  }
});
