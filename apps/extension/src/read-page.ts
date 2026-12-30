/*
 * What the worker reads from a shop page on the "Try on my wall" click, and the picture it keeps.
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-page-is-read-only-on-the-click}
 */

/** The image's box in CSS pixels, with the page's device pixel ratio. */
export interface ImageRect {
  x: number;
  y: number;
  w: number;
  h: number;
  dpr: number;
}

export interface PageRead {
  /** The page's text, or for a link to another page only that link's own words. */
  text: string;
  /** The print's name from a link to another page, else the page's title. */
  title: string;
  /** The picture's URL: the clicked image's, or the one found inside a clicked link. */
  url: string | null;
  rect: ImageRect | null;
  /** The image's natural size: its shape, whatever part of it is on screen. */
  shape: { w: number; h: number } | null;
}

/**
 * Injected into the clicked frame by `scripting.executeScript`, which sends only the function's
 * source: it must use nothing from this module. Returns the page text (cut at 100,000 characters),
 * the product title (the first `h1`, else `og:title`, else the document's, cut at 80) and the
 * picture with its box: the clicked image, or with only `linkUrl`, the largest `<img>` or CSS
 * background image in the largest link to it. When `linkUrl` leads to another page, the text is
 * the words of the links to it, and the title comes from them or a heading beside them first, then
 * from a heading in a wider card, past links to the print's variants, its cart and other pages.
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-drawn-as-a-links-background}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-in-a-shops-grid}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-swatch-or-an-artist-link-in-the-prints-card}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-one-print-at-two-addresses}
 */
export function readPage(srcUrl: string, linkUrl = ""): PageRead {
  const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
  const area = (el: Element) => {
    const b = el.getBoundingClientRect();
    return b.width * b.height;
  };
  // A malformed address on the page must not stop the read.
  const abs = (href: string) => {
    try {
      return new URL(href, document.baseURI).href;
    } catch {
      return "";
    }
  };
  // The address without its scheme, "www.", hash and last slash: one page, however it is written.
  const bare = (url: string) =>
    url
      .replace(/#.*$/, "")
      .replace(/^https?:\/\/(?:www\.)?/i, "")
      .replace(/\/+(?=\?|$)/, "");
  const path = (url: string) => bare(url).replace(/\?.*$/, "");
  const isFile = (s: string) =>
    /\.(?:jpe?g|png|gif|webp|avif|svg|bmp|tiff?|heic)(?![\w./-])/i.test(s);
  const isWeb = (url: string) => /^https?:/i.test(url);
  const leadsToFile = (url: string) => isFile(url.replace(/[?#].*$/, ""));
  const canonical = abs(
    document.querySelector('link[rel="canonical"]')?.getAttribute("href") || location.href,
  );
  // The second is the clicked picture's own file, whose address may have no extension.
  const here = [location.href, srcUrl].map(path);
  /** Whether an absolute address leads to another page: not this one, and not an image file. */
  const leaves = (url: string) =>
    isWeb(url) &&
    !leadsToFile(url) &&
    !here.includes(path(url)) &&
    // A query in the canonical address names the print: "/product?id=1".
    (canonical.includes("?") ? bare(url) !== bare(canonical) : path(url) !== path(canonical));
  let found: Element | undefined = srcUrl
    ? Array.from(document.images).find((img) => img.currentSrc === srcUrl || img.src === srcUrl)
    : undefined;
  let text: string;
  let name: string | undefined;
  if (leaves(linkUrl)) {
    const HEADING = "h1,h2,h3,h4,h5,h6,[role=heading]";
    const linksIn = (root: ParentNode) => Array.from(root.querySelectorAll("a[href]"));
    const to = (a: Element) => abs(a.getAttribute("href") ?? "");
    const isOwn = (a: Element) => bare(to(a)) === bare(linkUrl);
    const query = (url: string) => bare(url).slice(path(url).length + 1);
    // Which print the query names, whatever its variant.
    const printQuery = (url: string) =>
      query(url)
        .split("&")
        .filter((part) => !/^variant(?:=|$)/.test(part))
        .join("&");
    const isVariant = (a: Element) =>
      path(to(a)) === path(linkUrl) && printQuery(to(a)) === printQuery(linkUrl);
    // One print at two addresses: "/collections/art/products/blue-hour" and "/products/blue-hour".
    // With no last part the host is left alone, and equals no address that has one.
    // After a fixed word with no query to name the print, the part before it does: "/blue-hour/p".
    // ponytail: the words are a guess. A shop with another one still mixes up its prints: add it here.
    const ending = (url: string) =>
      /\/(?:p|details?)$/.test(path(url)) && !printQuery(url)
        ? path(url).replace(/\/.*\/(?=[^/]+\/[^/]+$)/, "/")
        : path(url).replace(/\/.*\//, "/");
    const isSamePrint = (url: string) =>
      ending(url) === ending(linkUrl) && printQuery(url) === printQuery(linkUrl);
    // As the page shows it: `textContent` runs blocks together ("$24" and "18 x 24 in"), and so does
    // `innerText` in a hidden link, so both take one line per text node instead.
    const isHidden = (el: Element) => el.checkVisibility?.() === false;
    const lines = (el: Element) => {
      const shown = isHidden(el) ? null : (el as HTMLElement).innerText;
      if (typeof shown === "string") return shown.split("\n").map(clean);
      const out: string[] = [];
      const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (nodes.nextNode()) {
        if (nodes.currentNode.parentElement?.closest("script,style,noscript")) continue;
        out.push(clean(nodes.currentNode.nodeValue));
      }
      return out;
    };
    const label = (a: Element) => clean(a.getAttribute("aria-label"));
    // The largest picture first, so a badge's words never win over the print's.
    const alts = (a: Element) =>
      Array.from(a.querySelectorAll("img"))
        .sort((x, y) => area(y) - area(x))
        .map((img) => clean(img.alt));
    const words = (a: Element) => [...lines(a), label(a), ...alts(a)];

    const own = linksIn(document).filter(isOwn);
    text = own
      .flatMap(words)
      .filter((line) => line && !isFile(line))
      .join("\n");

    // For the title, the link with the clicked picture first, else the largest: a banner may lead to
    // the same address.
    const holds = (a: Element) => (found && a.contains(found) ? 1 : 0);
    own.sort((a, b) => holds(b) - holds(a) || area(b) - area(a));
    // Each link's headings, then those beside it, up to the first box that is no longer the print's
    // card: it holds a link elsewhere (this page with another query is a filter or another print) or
    // the page's own heading, or is a section of the page.
    const pageHeading = document.querySelector("h1");
    const inCard = (el: Element) =>
      !el.matches("section,main,aside,body") &&
      !el.contains(pageHeading) &&
      linksIn(el).every((a) => {
        const url = to(a);
        return isOwn(a) || !isWeb(url) || leadsToFile(url) || bare(url) === bare(location.href);
      });
    // The wider card, for a name found nowhere else: it may also hold the print's variants, "Add to
    // cart" (often a link to this page) and links to other pages, but no other print's picture.
    const inWiderCard = (el: Element) =>
      !el.matches("section,main,aside,body") &&
      !el.contains(pageHeading) &&
      Array.from(el.querySelectorAll("img")).every((img) => {
        const a = img.closest("a[href]");
        return a && isVariant(a);
      }) &&
      linksIn(el).every((a) => {
        const url = to(a);
        return (
          isVariant(a) ||
          !isWeb(url) ||
          leadsToFile(url) ||
          bare(url) === bare(location.href) ||
          /^add-to-cart(?:=[^&]*)?$/.test(query(url)) ||
          (leaves(url) && path(url) !== path(linkUrl))
        );
      });
    const inOwn = (h: Element) => (own.some((a) => a.contains(h) || h.contains(a)) ? 1 : 0);
    const headings = (isCard: (el: Element) => boolean) =>
      own
        .flatMap((a) => {
          const near = Array.from(a.querySelectorAll(HEADING));
          for (let el = a.parentElement; el && isCard(el); el = el.parentElement) {
            if (el.matches(HEADING)) near.push(el);
            // The linked name before an artist's or a badge's heading.
            const beside = Array.from(el.querySelectorAll(HEADING));
            near.push(...beside.sort((x, y) => inOwn(y) - inOwn(x)));
          }
          return near.filter((h) => !isHidden(h));
        })
        .map((h) => clean((h as HTMLElement).innerText ?? h.textContent));
    const shared = new Set(
      linksIn(document)
        .filter((a) => leaves(to(a)) && path(to(a)) !== path(linkUrl) && !isSamePrint(to(a)))
        .flatMap(words)
        .map((line) => line.toLowerCase()),
    );
    // ponytail: English only. In another language a button's words can pass as the title; the
    // visitor sees it, and it changes no size. Add that shop's words here if it matters.
    const BUTTONS = (
      "quick view|shop now|see the print|view product|add to cart|sale|new|image|" +
      "sold out|best seller|bestseller"
    ).split("|");
    // All the words a price or a size can hold: "From $24 USD", "18 x 24 in".
    const AMOUNT = (
      "from|to|now|was|sale|save|off|starting|at|regular|price|" +
      "usd|eur|gbp|cad|aud|nzd|hkd|jpy|chf|pln|zł|kr|sek|nok|dkk|x|by|w|h|in|inch|inches|cm|mm"
    ).split("|");
    const names = (line: string) => {
      // Without the letters before a currency sign: "HK$240".
      const plain = line.replace(/(?<!\p{L})\p{L}{1,3}(?=\p{Sc})/gu, "");
      const said = plain.toLowerCase().match(/\p{L}+/gu) ?? [];
      return !(
        said.every((word) => AMOUNT.includes(word)) ||
        BUTTONS.includes(said.join(" ")) ||
        /^a\d$/i.test(line) ||
        isFile(line) ||
        shared.has(line.toLowerCase())
      );
    };
    name =
      [...headings(inCard), ...own.flatMap(lines), ...own.map(label), ...own.flatMap(alts)].find(
        names,
      ) ?? headings(inWiderCard).find(names);
  } else {
    text = document.body?.innerText ?? "";
  }
  text = text.slice(0, 100000);
  const title = (
    name ||
    clean(document.querySelector("h1")?.textContent) ||
    clean(document.querySelector('meta[property="og:title"]')?.getAttribute("content")) ||
    clean(document.title)
  ).slice(0, 80);
  let url = srcUrl || null;
  if (!srcUrl && linkUrl) {
    // `href` resolved by hand: on an SVG `<a>` it is an SVGAnimatedString, not the address.
    const link = Array.from(document.querySelectorAll("a"))
      .filter((a) => abs(a.getAttribute("href") ?? "") === linkUrl)
      .sort((a, b) => area(b) - area(a))[0];
    // The largest picture in the link, so an arrow icon or a "Sale" badge never wins over the print.
    let best = 0;
    for (const el of link ? [link, ...Array.from(link.querySelectorAll("*"))] : []) {
      const bg = /url\(\s*(['"]?)(.*?)\1\s*\)/.exec(getComputedStyle(el).backgroundImage);
      const src =
        el instanceof HTMLImageElement
          ? el.currentSrc || el.src
          : (bg?.[2] ?? "").replace(/\\(.)/g, "$1");
      if (src && abs(src) && area(el) > best) {
        best = area(el);
        found = el;
        url = abs(src);
      }
    }
  }
  const box = found?.getBoundingClientRect();
  const rect =
    box && box.width > 0 && box.height > 0
      ? { x: box.x, y: box.y, w: box.width, h: box.height, dpr: window.devicePixelRatio || 1 }
      : null;
  // A background's natural size is unknown: the panel takes the loaded picture's.
  const shape =
    found instanceof HTMLImageElement && found.naturalWidth > 0 && found.naturalHeight > 0
      ? { w: found.naturalWidth, h: found.naturalHeight }
      : null;
  return { text, title, url, rect, shape };
}

/** The right-clicked image's bytes: `http`, `https` and `data:` only, and only an image. */
export async function fetchImage(url: string): Promise<Blob | null> {
  if (!/^(https?:|data:)/i.test(url)) return null;
  try {
    const response = await fetch(url, { credentials: "omit" });
    if (!response.ok) return null;
    const blob = await response.blob();
    return blob.type.startsWith("image/") ? blob : null;
  } catch {
    return null;
  }
}

/**
 * The image cut from the tab's screenshot: its visible part at screen resolution, as a PNG.
 * `ponytail:` screen resolution only; a host permission would let the fetch work everywhere.
 */
export async function cropShot(shot: string, rect: ImageRect): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(await (await fetch(shot)).blob());
    const x = Math.max(0, Math.round(rect.x * rect.dpr));
    const y = Math.max(0, Math.round(rect.y * rect.dpr));
    const w = Math.min(bitmap.width, Math.round((rect.x + rect.w) * rect.dpr)) - x;
    const h = Math.min(bitmap.height, Math.round((rect.y + rect.h) * rect.dpr)) - y;
    if (w < 1 || h < 1) return null;
    const canvas = new OffscreenCanvas(w, h);
    canvas.getContext("2d")?.drawImage(bitmap, x, y, w, h, 0, 0, w, h);
    bitmap.close();
    return await canvas.convertToBlob({ type: "image/png" });
  } catch {
    return null;
  }
}
