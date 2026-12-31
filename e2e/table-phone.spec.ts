import { expect, test, type Page } from "@playwright/test";

const WIDTHS = [320, 390, 768];

/** What `find` reports on the page at each width in both units, labelled with unit and width. */
async function atEveryWidth(page: Page, path: string, find: () => string[]) {
  const out: string[] = [];
  for (const unit of ["in", "cm"] as const) {
    await page.goto(path);
    await page.evaluate((stored) => localStorage.setItem("unit", stored), unit);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-unit", unit);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.locator(".fs-table").count(), "a size table").toBeGreaterThan(0);
      out.push(...(await page.evaluate(find)).map((s) => `${unit} ${width}: ${s}`));
    }
  }
  return out;
}

/**
 * Every `.fs-table` cell, headers included, whose drawn text crosses the text of the next filled
 * cell in its row. Drawn text, not `scrollWidth`: a group row may span empty cells, and text may
 * run into the next cell's padding. The tables are not scrolled.
 */
const overlaps = () => {
  /** The box around a cell's drawn text, or null when it draws none. */
  const textBox = (cell: Element) => {
    const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    const words: string[] = [];
    const nodes = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) {
      const node = nodes.currentNode;
      // For screen readers only: `.fs-sr`, and F1's column headers on a phone.
      let el = node.parentElement;
      while (el && el.tagName !== "TABLE" && getComputedStyle(el).clipPath === "none")
        el = el.parentElement;
      if (!node.nodeValue?.trim() || el?.tagName !== "TABLE") continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()];
      if (rects.length) words.push(node.nodeValue);
      for (const r of rects) {
        box.left = Math.min(box.left, r.left);
        box.top = Math.min(box.top, r.top);
        box.right = Math.max(box.right, r.right);
        box.bottom = Math.max(box.bottom, r.bottom);
      }
    }
    if (!words.length) return null;
    // F1 on a phone cuts a long cell with an ellipsis.
    if (getComputedStyle(cell).overflowX !== "visible") {
      const c = cell.getBoundingClientRect();
      box.left = Math.max(box.left, c.left);
      box.right = Math.min(box.right, c.right);
    }
    return { ...box, text: words.join("").replace(/\s+/g, " ").trim() };
  };
  return [...document.querySelectorAll<HTMLTableRowElement>(".fs-table tr")].flatMap((row) => {
    const filled = [...row.cells].map(textBox).filter((b) => b !== null);
    return filled.flatMap((a, i) => {
      const b = filled[i + 1];
      // Both ways: F1 stacks its cells on a phone.
      const crosses =
        b &&
        Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
      return crosses ? [`"${a.text}" over "${b.text}" by ${(a.right - b.left).toFixed(1)} px`] : [];
    });
  });
};

/** Every row of an `.fs-table` whose last cell's text ends past the table. */
const pastTheEdge = () =>
  [...document.querySelectorAll<HTMLTableRowElement>(".fs-table tr")].flatMap((row) => {
    const cell = row.cells[row.cells.length - 1] as HTMLTableCellElement;
    const text = document.createRange();
    text.selectNodeContents(cell);
    const over =
      text.getBoundingClientRect().right -
      (row.closest("table") as Element).getBoundingClientRect().right;
    return over > 0 ? [`"${cell.innerText}" past the table by ${over.toFixed(1)} px`] : [];
  });

/** The document, when it scrolls sideways. */
const sideways = () => {
  const { scrollWidth, clientWidth } = document.documentElement;
  return scrollWidth > clientWidth ? [`the document is ${scrollWidth} px wide`] : [];
};

/** {@link openspec/specs/measure-frame/spec.md#scenario-the-dimensions-table-on-a-phone} */
test("no text of F4's dimensions table covers the next cell on a phone", async ({ page }) => {
  const path = "/measure-picture-frame";
  expect(await atEveryWidth(page, path, overlaps)).toEqual([]);
  expect(await atEveryWidth(page, path, sideways)).toEqual([]);
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-bed-table-on-a-phone} */
test("no text of G2's bed table covers the next cell on a phone", async ({ page }) => {
  const path = "/gallery-wall-ideas";
  expect(await atEveryWidth(page, path, overlaps)).toEqual([]);
  expect(await atEveryWidth(page, path, sideways)).toEqual([]);
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-cut-table-on-a-phone} */
test("no text of PH1's cut table covers the next cell on a phone", async ({ page }) => {
  expect(await atEveryWidth(page, "/photo-print-sizes", overlaps)).toEqual([]);
  const size = page.getByRole("rowheader", { name: "4×6, 12×18, 16×24, 20×30", exact: true });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const whole = await size.evaluate((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      const text = range.getBoundingClientRect();
      return [cell, cell.closest(".fs-table-wrap") as Element].every((el) => {
        const box = el.getBoundingClientRect();
        return text.left >= box.left && text.right <= box.right;
      });
    });
    expect(whole, `the first column at ${width}`).toBe(true);
  }
});

/** {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-cut-table-scrolled-to-its-end} */
test("the last column of PH1's cut table is clear of the pinned one at its end", async ({
  page,
}) => {
  await page.goto("/photo-print-sizes");
  await page.evaluate(() => document.fonts.ready);
  const wrap = page.getByRole("region", { name: "How much each print size cuts" });
  const out: string[] = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const found = await wrap.evaluate((box) => {
      box.scrollLeft = box.scrollWidth;
      const edge = box.getBoundingClientRect().right;
      return [...box.querySelectorAll("tr")].flatMap((row) => {
        const last = row.cells[row.cells.length - 1] as HTMLTableCellElement;
        const range = document.createRange();
        range.selectNodeContents(last);
        const text = range.getBoundingClientRect();
        const under = (row.cells[0] as Element).getBoundingClientRect().right - text.left;
        return [
          ...(under > 0 ? [`"${last.innerText}" is ${under.toFixed(1)} px under the first`] : []),
          ...(text.right > edge ? [`"${last.innerText}" is cut at the edge`] : []),
        ];
      });
    });
    out.push(...found.map((s) => `${width}: ${s}`));
  }
  expect(out).toEqual([]);
});

/** {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-chart-at-320-px} */
test("no text of Q1's chart covers the next cell or leaves the table on a phone", async ({
  page,
}) => {
  const path = "/pixels-to-inches";
  expect([
    ...(await atEveryWidth(page, path, overlaps)),
    ...(await atEveryWidth(page, path, pastTheEdge)),
  ]).toEqual([]);
});

/** {@link openspec/specs/change-dpi/spec.md#scenario-the-table-at-every-width} */
test("no text of Q3's table covers the next cell or leaves the table on a phone", async ({
  page,
}) => {
  const path = "/change-dpi";
  expect([
    ...(await atEveryWidth(page, path, overlaps)),
    ...(await atEveryWidth(page, path, pastTheEdge)),
  ]).toEqual([]);
});

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-chart-on-a-phone} */
test("no text of C1's tables covers the next cell or leaves the table, and nothing scrolls", async ({
  page,
}) => {
  const path = "/canvas-sizes";
  const sideScroll = () =>
    [...document.querySelectorAll(".fs-table-wrap"), document.documentElement]
      .filter((el) => el.scrollWidth > el.clientWidth)
      .map((el) => `${el.className || el.tagName}: ${el.scrollWidth} > ${el.clientWidth}`);
  expect([
    ...(await atEveryWidth(page, path, overlaps)),
    ...(await atEveryWidth(page, path, pastTheEdge)),
    ...(await atEveryWidth(page, path, sideScroll)),
  ]).toEqual([]);
});

/** Scrolls every size table to its end: last cells whose text is cut there or lies under the first. */
const hiddenAtTheEnd = () =>
  [...document.querySelectorAll(".fs-table-wrap")].flatMap((box) => {
    box.scrollLeft = box.scrollWidth;
    const edge = box.getBoundingClientRect().right;
    return [...box.querySelectorAll("tr")].flatMap((row) => {
      const last = row.cells[row.cells.length - 1] as HTMLTableCellElement;
      // A group row's last cell is empty.
      if (!last.innerText.trim()) return [];
      const range = document.createRange();
      range.selectNodeContents(last);
      const text = range.getBoundingClientRect();
      const under = (row.cells[0] as Element).getBoundingClientRect().right - text.left;
      return [
        ...(under > 0 ? [`"${last.innerText}" is ${under.toFixed(1)} px under the first`] : []),
        ...(text.right > edge ? [`"${last.innerText}" is cut at the edge`] : []),
      ];
    });
  });

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-charts-last-column-on-a-phone} */
test("the last column of PH2's chart is whole and clear of the pinned one on a phone", async ({
  page,
}) => {
  const path = "/art-print-sizes";
  expect([
    ...(await atEveryWidth(page, path, pastTheEdge)),
    ...(await atEveryWidth(page, path, hiddenAtTheEnd)),
  ]).toEqual([]);
});

/** Every PH2 group line that reaches the box's 56 px fade or leaves its row, at rest and at the scroll's end. */
const cutGroupLines = () => {
  // From 48 rem nothing is pinned: the lines scroll with the table.
  if (innerWidth >= 768) return [];
  const box = document.querySelector(".ap-table .fs-table-wrap") as Element;
  const lines = [...box.querySelectorAll(".ap-gl")];
  if (lines.length !== 8) return [`${lines.length} group lines, not 8`];
  return [0, box.scrollWidth].flatMap((left) => {
    box.scrollLeft = left;
    const edge = box.getBoundingClientRect();
    return lines.flatMap((line) => {
      const range = document.createRange();
      range.selectNodeContents(line);
      const text = range.getBoundingClientRect();
      const row = (line.closest("tr") as Element).getBoundingClientRect();
      const inside =
        text.left >= edge.left &&
        text.right <= edge.right - 56 &&
        text.top >= row.top &&
        text.bottom <= row.bottom;
      return inside
        ? []
        : [
            `"${line.textContent}" ends ${(text.right - edge.right).toFixed(1)} px past the box, scrolled by ${left}`,
          ];
    });
  });
};

/** {@link openspec/specs/art-print-sizes/spec.md#scenario-the-group-lines-on-a-phone} */
test("PH2's group lines wrap inside the screen on a phone", async ({ page }) => {
  expect(await atEveryWidth(page, "/art-print-sizes", cutGroupLines)).toEqual([]);
});

// The other pages with a size table hold no scenario for it; the shared CSS can break any of them.
for (const path of [
  "/",
  "/art-print-sizes",
  "/dpi-checker",
  "/frame-mat-calculator",
  "/frame-mockup",
  "/frame-sizes-on-wall",
  "/gallery-wall-planner",
  "/poster-board-sizes",
  "/poster-frame-sizes",
  "/poster-sizes",
])
  test(`no size table text covers the next cell on a phone: ${path}`, async ({ page }) => {
    expect(await atEveryWidth(page, path, overlaps)).toEqual([]);
  });
