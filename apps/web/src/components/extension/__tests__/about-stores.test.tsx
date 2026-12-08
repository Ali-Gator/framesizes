// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { OPERA_STORE_URL, storeUrl } from "@/lib/extension";

import { AboutStores } from "../about-stores";

const CHROME = "abcdefghijklmnopabcdefghijklmnop";
const EDGE = "ponmlkjihgfedcbaponmlkjihgfedcba";
const OPERA = "cbncbbknhealpfmbnichamlkoogogjko";
const EDGE_URL = `https://microsoftedge.microsoft.com/addons/detail/${EDGE}`;

const links = (html: string) =>
  [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("a")].map((a) => ({
    text: a.textContent,
    href: a.getAttribute("href") ?? "",
  }));

describe("About's extension section", () => {
  /** {@link openspec/specs/extension-site/spec.md#scenario-every-store-set} */
  it("links Chrome, Edge and Opera in that order when every store is set", () => {
    const html = renderToStaticMarkup(<AboutStores chrome={CHROME} edge={EDGE} opera={OPERA} />);
    expect(links(html)).toEqual([
      { text: "Chrome Web Store", href: storeUrl(CHROME) },
      { text: "Microsoft Edge Add-ons", href: EDGE_URL },
      { text: "Opera add-ons", href: OPERA_STORE_URL },
    ]);
  });

  /** {@link openspec/specs/extension-site/spec.md#scenario-a-store-rolled-back} */
  it("links Chrome and Opera only when Edge is rolled back", () => {
    const html = renderToStaticMarkup(<AboutStores chrome={CHROME} edge="" opera={OPERA} />);
    expect(links(html).map((l) => l.href)).toEqual([storeUrl(CHROME), OPERA_STORE_URL]);
    expect(html).not.toContain('href="https://microsoftedge.microsoft.com');
    for (const { href } of links(html)) {
      expect(href).not.toBe("");
      expect(href).not.toMatch(/\/detail\/$/);
    }
  });

  /** {@link openspec/specs/extension-site/spec.md#scenario-no-store-set} */
  it("renders nothing when no store is set", () => {
    expect(renderToStaticMarkup(<AboutStores chrome="" edge="" opera="" />)).toBe("");
  });
});
