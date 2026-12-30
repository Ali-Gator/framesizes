// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { findSizes } from "../find-sizes";
import { readPage } from "../read-page";

const LINK = "https://www.shop.example/p/blue-hour";

/** jsdom has no layout: give an element the box the page would. */
function box(el: Element | null, x: number, y: number, w: number, h: number) {
  if (!el) throw new Error("no element");
  el.getBoundingClientRect = () =>
    ({ x, y, width: w, height: h, top: y, left: x, right: x + w, bottom: y + h }) as DOMRect;
}

afterEach(() => {
  document.body.innerHTML = "";
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-right-clicking-an-image-offers-try-on-my-wall} */
describe("reading the page for a clicked link", () => {
  it("takes the image inside the largest link to the URL, with its box", () => {
    document.body.innerHTML = `
      <a href="${LINK}" id="small"><img id="thumb" src="https://cdn.shop.example/thumb.jpg"></a>
      <a href="${LINK}" id="big"><img id="print" src="https://cdn.shop.example/print.jpg"></a>
      <a href="https://www.shop.example/other"><img src="https://cdn.shop.example/other.jpg"></a>`;
    box(document.getElementById("small"), 0, 0, 50, 50);
    box(document.getElementById("thumb"), 0, 0, 50, 50);
    box(document.getElementById("big"), 10, 100, 300, 400);
    box(document.getElementById("print"), 10, 100, 300, 400);
    const page = readPage("", LINK);
    expect(page.url).toBe("https://cdn.shop.example/print.jpg");
    expect(page.rect).toMatchObject({ x: 10, y: 100, w: 300, h: 400 });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-drawn-as-a-links-background} */
  it("takes a background image drawn on an element inside the link, with that element's box", () => {
    document.body.innerHTML = `
      <a href="${LINK}" id="link"><div id="print"
        style="background-image: url('https://cdn.shop.example/print.jpg')"></div><span>Blue Hour</span></a>`;
    box(document.getElementById("link"), 0, 0, 320, 480);
    box(document.getElementById("print"), 10, 20, 300, 400);
    const page = readPage("", LINK);
    expect(page.url).toBe("https://cdn.shop.example/print.jpg");
    expect(page.rect).toMatchObject({ x: 10, y: 20, w: 300, h: 400 });
    expect(page.shape).toBeNull();
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-drawn-as-a-links-background} */
  it("takes a background image drawn on the link itself", () => {
    document.body.innerHTML = `<a href="${LINK}" id="link"
      style="background-image: url(https://cdn.shop.example/print.jpg)">Blue Hour</a>`;
    box(document.getElementById("link"), 5, 6, 200, 300);
    const page = readPage("", LINK);
    expect(page.url).toBe("https://cdn.shop.example/print.jpg");
    expect(page.rect).toMatchObject({ x: 5, y: 6, w: 200, h: 300 });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-drawn-as-a-links-background} */
  it("takes the largest picture in the link, not an icon or badge before it", () => {
    document.body.innerHTML = `
      <a href="${LINK}" id="link" style="background-image: url(https://cdn.shop.example/arrow.svg)">
        <img id="badge" src="https://cdn.shop.example/sale.png">
        <img id="hidden" src="https://cdn.shop.example/hidden.jpg">
        <div id="print" style="background-image: url('https://cdn.shop.example/print.jpg')"></div>
      </a>`;
    box(document.getElementById("link"), 0, 0, 16, 16);
    box(document.getElementById("badge"), 0, 0, 40, 20);
    box(document.getElementById("hidden"), 0, 0, 0, 0);
    box(document.getElementById("print"), 10, 20, 300, 400);
    const page = readPage("", LINK);
    expect(page.url).toBe("https://cdn.shop.example/print.jpg");
    expect(page.rect).toMatchObject({ x: 10, y: 20, w: 300, h: 400 });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-drawn-as-a-links-background} */
  it("finds an SVG link by its resolved address", () => {
    document.body.innerHTML = `
      <a href="http://[broken">x</a>
      <svg><a href="/p/blue-hour" id="svg"><image href="x.png"></image></a></svg>
      <div id="print" style="background-image: url('https://cdn.shop.example/print.jpg')"></div>`;
    const base = document.createElement("base");
    base.href = "https://www.shop.example/";
    document.head.append(base);
    const svgLink = document.getElementById("svg");
    svgLink?.append(document.getElementById("print") as Element);
    box(svgLink, 0, 0, 300, 400);
    box(document.getElementById("print"), 0, 0, 300, 400);
    expect(readPage("", LINK).url).toBe("https://cdn.shop.example/print.jpg");
    base.remove();
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-drawn-as-a-links-background} */
  it("undoes CSS escapes in a background image's address", () => {
    document.body.innerHTML = `<a href="${LINK}" id="link">x</a>`;
    box(document.getElementById("link"), 0, 0, 200, 300);
    const link = document.getElementById("link") as HTMLElement;
    // jsdom does not serialise escapes; set the computed form Chrome returns.
    const real = window.getComputedStyle;
    window.getComputedStyle = ((el: Element) =>
      el === link
        ? ({ backgroundImage: 'url("https://cdn.shop.example/a\\"b.jpg")' } as CSSStyleDeclaration)
        : real(el)) as typeof window.getComputedStyle;
    try {
      expect(readPage("", LINK).url).toBe("https://cdn.shop.example/a%22b.jpg");
    } finally {
      window.getComputedStyle = real;
    }
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-link-with-no-picture} */
  it("finds no picture in a text link, and still reads the title", () => {
    document.body.innerHTML = `<h1>Blue Hour Print</h1><a href="${LINK}" id="link">See the print</a>`;
    box(document.getElementById("link"), 0, 0, 100, 20);
    const page = readPage("", LINK);
    expect(page).toMatchObject({ url: null, rect: null, shape: null, title: "Blue Hour Print" });
  });
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-page-is-read-only-on-the-click} */
describe("the title and sizes of a print in a link to another page", () => {
  const IMG = "https://cdn.shop.example/print.jpg";
  /** Another print, whose words must never reach the try. */
  const OTHER = `<div class="card"><a href="https://www.shop.example/p/red-dune"><img
    src="https://cdn.shop.example/red.jpg" alt="Red Dune"><h3>Red Dune</h3><p>24 x 36 in</p></a></div>`;

  /** jsdom has no `innerText`: give the body its words, so a read of the whole page shows. */
  function shop(html: string) {
    document.body.innerHTML = html;
    Object.defineProperty(document.body, "innerText", {
      configurable: true,
      get: () => document.body.textContent,
    });
  }

  const read = (srcUrl = "", linkUrl = LINK) => {
    const page = readPage(srcUrl, linkUrl);
    return { title: page.title, sizes: findSizes(page.text).map((s) => s.label) };
  };

  afterEach(() => {
    Reflect.deleteProperty(document.body, "innerText");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("takes the clicked print's, by its picture or by its link", () => {
    // No space between the blocks: "$24" and "18" must not run together.
    shop(
      `<h1>Wall Art</h1>${OTHER}<a href="${LINK}"><img src="${IMG}"><h3>Blue Hour</h3><p>From $24</p><p>18 x 24 in</p></a>`,
    );
    expect(read(IMG)).toEqual({ title: "Blue Hour", sizes: ["18 × 24 in"] });
    expect(read()).toEqual({ title: "Blue Hour", sizes: ["18 × 24 in"] });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("reads the link as it shows on the page, where the browser says how", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<a href="${LINK}">Sold out <b>Blue</b> Hour 12 x 16 in</a>`);
    Object.defineProperty(document.querySelector(`a[href="${LINK}"]`), "innerText", {
      value: "From $24.00 USD\nBlue Hour\n18 x 24 in",
    });
    expect(read()).toEqual({ title: "Blue Hour", sizes: ["18 × 24 in"] });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-prints-name-beside-its-link} */
  it("takes the heading beside the link in its card, never a neighbour's or the page's", () => {
    shop(`<h1>Wall Art</h1>${OTHER}
      <div class="card"><div class="media"><a href="${LINK}"><img src="${IMG}"></a></div>
        <h4>$24</h4><h3>Blue <em>Hour</em></h3><p>18 x 24 in</p></div>`);
    // The size beside the link is not in it.
    expect(read(IMG)).toEqual({ title: "Blue Hour", sizes: [] });

    shop(
      `<h1>Wall Art</h1>${OTHER}<div class="card"><a href="${LINK}"><img src="${IMG}"></a></div>`,
    );
    expect(read(IMG).title).toBe("Wall Art");

    // Links to this page or to no page (a heart, "Quick shop") do not end the card.
    shop(`<h1>Wall Art</h1>${OTHER}<div class="card"><a href="${LINK}"><img src="${IMG}"></a>
      <a href="#">Save</a><a href="javascript:void(0)">Shop</a><h3>Blue Hour</h3></div>`);
    expect(read(IMG).title).toBe("Blue Hour");

    // The one print a search found: the page's own heading names the page, not the print.
    shop(`<h1>Search results</h1><a href="${LINK}">Blue Hour</a>`);
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-prints-name-beside-its-link} */
  it("takes the name in the print's second link before another heading in the card", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<div class="card"><a href="${LINK}/"><img src="${IMG}"></a>
      <h4>Ana Gomez</h4><h3><a href="${LINK}">Blue Hour</a></h3></div>`);
    expect(read(IMG, `${LINK}/`).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-prints-name-beside-its-link} */
  it.each([
    '<h3>Filter by</h3><a href="?color=blue">Blue</a>',
    '<h3>Red Dune</h3><a href="/?id=2"><img></a>',
  ])("takes no heading from a box that also links to this page with another query: %s", (more) => {
    shop(`<h1>Wall Art</h1><div>${more}
      <div class="card"><a href="${LINK}"><img src="${IMG}"><p>Blue Hour</p></a></div></div>`);
    expect(read(IMG).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("takes a page whose address ends in .jpg/ for a page", () => {
    const page = "https://www.shop.example/photo/blue-hour.jpg/";
    shop(`<h1>Wall Art</h1>${OTHER}<a href="${page}">Blue Hour</a>`);
    expect(read("", page)).toEqual({ title: "Blue Hour", sizes: [] });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-prints-name-beside-its-link} */
  it("takes no heading from the section around the card", () => {
    shop(`<h1>Shop</h1><section><h2>Print of the week</h2>
      <a href="${LINK}"><img src="${IMG}"><p>Blue Hour</p></a></section>`);
    expect(read(IMG).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-prints-name-beside-its-link} */
  it("takes no hidden heading", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<div class="card"><h4 id="popup">Select a size</h4>
      <a href="${LINK}"><img src="${IMG}"></a><h3>Blue Hour</h3></div>`);
    // jsdom has no `checkVisibility`.
    Object.assign(document.getElementById("popup") as Element, { checkVisibility: () => false });
    expect(read(IMG).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("takes the clicked card's name before a banner's to the same address", () => {
    shop(`<h1>Wall Art</h1><a href="${LINK}"><h2>New this week</h2></a>${OTHER}
      <div class="card"><a href="${LINK}" id="print"><img src="${IMG}"></a><h3>Blue Hour</h3></div>`);
    expect(read(IMG).title).toBe("Blue Hour");
    // Clicked as a link, the largest one is the print's.
    box(document.getElementById("print"), 0, 0, 300, 400);
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-prints-name-beside-its-link} */
  it("takes a heading that wraps the link", () => {
    shop(`<h1>Wall Art</h1><div class="card"><h3>Blue Hour <a href="${LINK}"><img src="${IMG}"></a></h3>
      <a href="https://www.shop.example/artists/ana">Ana</a></div>`);
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-links-that-differ-only-in-their-query} */
  it("tells two prints on one path apart by their query", () => {
    shop(`<h1>Wall Art</h1>
      <a href="https://www.shop.example/product?id=1">Blue Hour, 18 x 24 in</a>
      <a href="https://www.shop.example/product?id=2">Red Dune, 24 x 36 in</a>`);
    expect(read("", "https://www.shop.example/product?id=1")).toEqual({
      title: "Blue Hour, 18 x 24 in",
      sizes: ["18 × 24 in"],
    });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("keeps a name that a link to the same path repeats", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<a href="${LINK}">Blue Hour</a>
      <a href="${LINK}?variant=2">Blue Hour</a>`);
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("reads the picture's link and the name's link to one address together", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<div class="card"><a href="${LINK}"><img src="${IMG}"></a>
      <a href="https://www.shop.example/artists/ana">Ana</a>
      <a href="${LINK}#reviews"><span>Blue Hour</span><span>18 x 24 in</span></a></div>`);
    expect(read(IMG)).toEqual({ title: "Blue Hour", sizes: ["18 × 24 in"] });
    expect(read(IMG, `${LINK}#top`).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-swatch-or-an-artist-link-in-the-prints-card} */
  it.each([
    `<a href="${LINK}?variant=2">Walnut</a>`,
    `<a href="${LINK}?variant=2"><img src="https://cdn.shop.example/walnut.png"></a>`,
    '<a href="https://www.shop.example/artists/ana">Ana Gomez</a>',
    '<h4><a href="https://www.shop.example/artists/ana">Ana Gomez</a></h4>',
    // The shop's cart link points at the page it is on, or at the print.
    '<a href="?add-to-cart=7">Add to cart</a>',
    `<a href="${LINK}?add-to-cart=7">Add to cart</a>`,
  ])("takes the heading in a card that also holds %s", (more) => {
    shop(`<h1>Wall Art</h1>${OTHER}<div class="card"><a href="${LINK}"><img src="${IMG}"></a>
      ${more}<h3>Blue Hour</h3></div>`);
    expect(read(IMG).title).toBe("Blue Hour");
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-swatch-or-an-artist-link-in-the-prints-card} */
  it("counts a variant of a print whose address has a query of its own", () => {
    const product = "https://www.shop.example/product?id=1";
    shop(`<h1>Wall Art</h1><div class="card"><a href="${product}"><img src="${IMG}"></a>
      <a href="${product}&variant=2">Walnut</a><h3>Blue Hour</h3></div>`);
    expect(read(IMG, product).title).toBe("Blue Hour");
  });

  // The name stands outside the other print's link: inside it, it is passed over as that link's word.
  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-name-of-the-print-next-to-it} */
  it.each([
    [
      "a neighbour's picture",
      '<a href="https://www.shop.example/p/red-dune"><img src="https://cdn.shop.example/red.jpg"></a>',
    ],
    [
      "an artist's link and a picture in no link",
      '<a href="https://www.shop.example/artists/ana">Ana</a><img src="https://cdn.shop.example/red.jpg">',
    ],
    [
      "the same path with another query",
      '<a href="https://www.shop.example/product?id=2">View</a>',
    ],
    ["this page with another query", '<a href="?color=red">Red</a>'],
  ])("takes no name from a box that also holds %s", (_, more) => {
    const product = "https://www.shop.example/product?id=1";
    shop(`<h1>Wall Art</h1><div><a href="${product}"><img src="${IMG}"></a>
      ${more}<h3>Red Dune</h3></div>`);
    expect(read(IMG, product).title).toBe("Wall Art");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-name-of-the-print-next-to-it} */
  it("takes no name past the page's own heading or a section of the page", () => {
    const card = `<a href="${LINK}"><img src="${IMG}"></a>
      <a href="https://www.shop.example/artists/ana">Ana Gomez</a><h3>You may also like</h3>`;
    shop(`<h1>Wall Art</h1><section>${card}</section>`);
    expect(read(IMG).title).toBe("Wall Art");
    shop(`<div>${card}<h1>Wall Art</h1></div>`);
    expect(read(IMG).title).toBe("Wall Art");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-swatch-or-an-artist-link-in-the-prints-card} */
  it("takes the link's own words before a heading further out", () => {
    shop(`<h1>Wall Art</h1><div><h3>Shop by artist</h3>
      <a href="https://www.shop.example/artists/ana">Ana Gomez</a>
      <div class="card"><a href="${LINK}"><img src="${IMG}"><p>Blue Hour</p></a></div></div>`);
    expect(read(IMG).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-one-print-at-two-addresses} */
  it.each(["", "?variant=2"])(
    "keeps the name of one print at two addresses, one ending %j",
    (q) => {
      const inGrid = `https://www.shop.example/collections/art/products/blue-hour${q}`;
      const seen = "https://shop.example/products/blue-hour/";
      shop(`<h1>Wall Art</h1>${OTHER}<a href="${inGrid}">Blue Hour</a>
      <h2>Recently viewed</h2><a href="${seen}">Blue Hour</a>`);
      expect(read("", inGrid).title).toBe("Blue Hour");
      expect(read("", seen).title).toBe("Blue Hour");
    },
  );

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-one-print-at-two-addresses} */
  it("keeps a name that a link to the same path with any query repeats", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<a href="${LINK}">Blue Hour</a>
      <a href="${LINK}?color=red">Blue Hour</a>`);
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-one-print-at-two-addresses} */
  it.each([
    ["another site's same ending", LINK, "https://www.other.example/p/blue-hour"],
    [
      "the same ending with another id",
      "https://www.shop.example/product?id=1",
      "https://www.shop.example/en/product?id=2",
    ],
    ["no ending", "https://www.shop.example/", "https://www.other.example/"],
  ])("passes over words that a link to %s carries too", (_, link, other) => {
    shop(`<h1>Wall Art</h1><a href="${link}">Limited edition</a>
      <a href="${other}">Limited edition</a>`);
    expect(read("", link).title).toBe("Wall Art");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-prints-whose-addresses-end-in-the-same-word} */
  it.each([
    ["/blue-hour/p", "/red-dune/p"],
    ["/item/1/details", "/item/2/details"],
  ])("passes over a slogan that %s and %s both carry", (link, other) => {
    shop(`<h1>Wall Art</h1>
      <a href="https://www.shop.example${link}"><p>Limited edition</p><p>Blue Hour</p></a>
      <a href="https://www.shop.example${other}"><p>Limited edition</p><p>Red Dune</p></a>`);
    expect(read("", `https://www.shop.example${link}`).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-next-prints-name-where-addresses-end-in-the-same-word} */
  it("takes no name from the next print's link where addresses end in the same word", () => {
    const link = "https://www.shop.example/blue-hour/p";
    shop(`<h1>Wall Art</h1><div><a href="${link}"><img src="${IMG}"></a>
      <h3><a href="https://www.shop.example/red-dune/p">Red Dune</a></h3></div>`);
    expect(read(IMG, link).title).toBe("Wall Art");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-one-print-at-two-addresses} */
  it.each([
    ["/blue-hour/p", "/en/blue-hour/p"],
    ["/blue-hour/p", "/blue-hour/p?variant=2"],
    ["/blue-hour/p", "/en/blue-hour/p?variant=2"],
    ["/fr/details?id=1", "/en/details?id=1"],
  ])("keeps the name of one print at %s and %s", (one, two) => {
    const [first, second] = [one, two].map((path) => `https://www.shop.example${path}`);
    shop(
      `<h1>Wall Art</h1>${OTHER}<a href="${first}">Blue Hour</a><a href="${second}">Blue Hour</a>`,
    );
    expect(read("", first).title).toBe("Blue Hour");
    expect(read("", second).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-picture-and-the-name-at-two-addresses} */
  it("takes the card's name when its picture links to the print's other address", () => {
    const inGrid = "https://www.shop.example/collections/art/products/blue-hour";
    shop(`<h1>Wall Art</h1>${OTHER}<div class="card"><a href="${inGrid}"><img src="${IMG}"></a>
      <h3><a href="https://www.shop.example/products/blue-hour">Blue Hour</a></h3></div>`);
    expect(read(IMG, inGrid).title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-link-with-no-words-of-its-own} */
  it.each([
    "See the print",
    "QUICK VIEW",
    "Shop now →",
    "View product",
    "Add to cart",
    "Sale",
    "New",
    "Image",
    "From $24.00 USD",
    "€24,00",
    "HK$240",
    "129 kr",
    "CHF 24",
    "Starting at $24",
    "Save 20%",
    "Sold out",
    "A3",
    '24"W x 36"H',
    "18 x 24 in",
    "24 × 36 cm",
    "1 / 4",
  ])("passes over a link that reads only %j", (words) => {
    shop(`<h1>Blue Hour Print</h1><p>24 x 36 in</p>${OTHER}<a href="${LINK}">${words}</a>`);
    expect(read().title).toBe("Blue Hour Print");
    expect(read().sizes).not.toContain("24 × 36 in");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-link-with-no-words-of-its-own} */
  it("takes no other heading from the box that holds the page's own", () => {
    shop(`${OTHER}<section><h1>Blue Hour Print</h1><h2>Shipping</h2>
      <a href="${LINK}">See the print</a></section>`);
    expect(read()).toEqual({ title: "Blue Hour Print", sizes: [] });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-link-with-no-words-of-its-own} */
  it("passes over words that links to other pages carry too", () => {
    shop(`<h1>Wall Art</h1>
      <a href="${LINK}"><p>Free shipping</p><p>Blue Hour</p></a>
      <a href="https://www.shop.example/p/red-dune"><p>Free Shipping</p><p>Red Dune</p></a>`);
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("keeps a name that the page's own links repeat", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<a href="${LINK}">Blue Hour</a><a href="#blue">Blue Hour</a>
      <a href="${IMG}?width=2000">Blue Hour</a>`);
    expect(read().title).toBe("Blue Hour");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid} */
  it("falls back to the link's label, then to its largest picture's alternative text", () => {
    shop(`<h1>Wall Art</h1>${OTHER}
      <a href="${LINK}" aria-label="Blue Hour print"><img src="${IMG}" alt="Sea at dusk"></a>`);
    expect(read(IMG).title).toBe("Blue Hour print");

    shop(`<h1>Wall Art</h1>${OTHER}<a href="${LINK}"><img id="badge" alt="Bestseller"
      src="https://cdn.shop.example/badge.png"><img id="print" src="${IMG}" alt="Sea at dusk"></a>`);
    box(document.getElementById("badge"), 0, 0, 40, 20);
    box(document.getElementById("print"), 0, 0, 300, 400);
    expect(read(IMG).title).toBe("Sea at dusk");
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-link-with-no-words-of-its-own} */
  it("takes neither a title nor a size from a file name", () => {
    shop(`<h1>Wall Art</h1>${OTHER}<a href="${LINK}"><img src="${IMG}" alt="print-24x36.jpg"></a>`);
    expect(read(IMG)).toEqual({ title: "Wall Art", sizes: [] });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-other-prints-sizes-on-the-page} */
  it("finds no size when only other prints list one", () => {
    shop(`<h1>Wall Art</h1><p>12 x 16 in</p>${OTHER}<a href="${LINK}">Blue Hour</a>`);
    expect(read()).toEqual({ title: "Blue Hour", sizes: [] });
    // A link the page no longer holds, or holds out of reach, has no words.
    expect(read("", "https://www.shop.example/p/gone")).toEqual({ title: "Wall Art", sizes: [] });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-picture-linked-to-its-own-full-size-file} */
  it("reads the page for a picture's own file, a link to the page itself, and no link", () => {
    const self = `${location.origin}${location.pathname}?variant=2#photo`;
    const file = `${IMG}?width=2000`;
    shop(`<h1>Blue Hour Print</h1><p>18 x 24 in</p>
      <a href="${file}"><img src="${IMG}" alt="Enlarge"></a><a href="${self}">Walnut</a>`);
    for (const link of [file, self, ""]) {
      expect(read(IMG, link), link).toEqual({ title: "Blue Hour Print", sizes: ["18 × 24 in"] });
    }
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-picture-linked-to-its-own-full-size-file} */
  it("knows the picture's file by its address when that has no extension", () => {
    const pic = "https://cdn.shop.example/i/abc";
    shop(`<h1>Blue Hour Print</h1><p>18 x 24 in</p>
      <a href="${pic}?w=2000"><img src="${pic}?w=600" alt="Enlarge"></a>`);
    expect(read(`${pic}?w=600`, `${pic}?w=2000`)).toEqual({
      title: "Blue Hour Print",
      sizes: ["18 × 24 in"],
    });
  });

  /** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-page-is-read-only-on-the-click} */
  it("knows the page itself by its canonical address, a slash, www or the scheme aside", () => {
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.append(canonical);
    shop(`<h1>Blue Hour Print</h1><p>18 x 24 in</p><a href="${LINK}"><img src="${IMG}"></a>`);
    canonical.href = "http://shop.example/p/blue-hour/";
    expect(read(IMG)).toEqual({ title: "Blue Hour Print", sizes: ["18 × 24 in"] });

    // A query that names the print counts.
    const product = "https://www.shop.example/product";
    shop(
      `<h1>Blue Hour Print</h1><p>18 x 24 in</p><a href="${product}?id=2">Red Dune, 24 x 36 in</a>`,
    );
    canonical.href = `${product}?id=1`;
    expect(read("", `${product}?id=2`)).toEqual({
      title: "Red Dune, 24 x 36 in",
      sizes: ["24 × 36 in"],
    });
    canonical.remove();
  });
});
