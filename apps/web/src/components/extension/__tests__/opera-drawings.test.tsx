// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { COPY } from "../copy";
import { MenuFigure } from "../figures";
import { OPERA_LABELS } from "../opera-pin-picture";
import { PinPicture } from "../pin-picture";

const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const texts = (root: ParentNode, sel: string) =>
  [...root.querySelectorAll(sel)].map((t) => [t.textContent, t.getAttribute("lang")]);
const MIRROR = "g[transform='translate(880 0) scale(-1 1)']";

describe("the Opera pin picture", () => {
  /** {@link openspec/specs/extension-site/spec.md#scenario-the-opera-pin-pictures-labels} */
  it("draws Opera 141's menu with its English labels and both marks", () => {
    const doc = parse(renderToStaticMarkup(<PinPicture store="opera" label="Opera" />));
    const all = [...doc.querySelectorAll("text")].map((t) => t.textContent);
    expect(texts(doc, "text[lang]")).toEqual(
      expect.arrayContaining([
        [OPERA_LABELS.extensions, "en"],
        [OPERA_LABELS.access, "en"],
        [OPERA_LABELS.accessText, "en"],
        [OPERA_LABELS.manage, "en"],
        ["Gallery Wall Layout Generator", "en"],
      ]),
    );
    expect(OPERA_LABELS).toMatchObject({
      extensions: "Extensions",
      access: "Access requested",
      accessText: "To give an extension access to this site, click it.",
      manage: "Manage Extensions",
    });
    expect(all).toEqual(expect.arrayContaining(["1", "2"]));
    expect(doc.querySelector("svg")?.getAttribute("aria-label")).toBe("Opera");
  });

  /** {@link openspec/specs/extension-site/spec.md#scenario-the-opera-pin-picture-in-french} */
  it("keeps the labels English and the name French on the French page", () => {
    const fr = COPY.fr?.opera.pin.picture ?? "";
    const doc = parse(renderToStaticMarkup(<PinPicture store="opera" label={fr} />));
    const svg = doc.querySelector("svg");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(svg?.getAttribute("aria-label")).toBe(fr);
    expect(fr).toMatch(/Opera/);
    expect(fr).toMatch(/1/);
    expect(fr).toMatch(/2/);
    expect(fr).not.toBe(COPY.en?.opera.pin.picture);
    expect(texts(doc, "text[lang]")).toEqual(
      expect.arrayContaining([
        ["Extensions", "en"],
        ["Manage Extensions", "en"],
      ]),
    );
  });

  /** {@link openspec/specs/extension-site/spec.md#scenario-the-arabic-opera-pin-picture} */
  it("mirrors the browser on a right-to-left page, with the cube and the menu in the left half", () => {
    const ltr = parse(renderToStaticMarkup(<PinPicture store="opera" label="x" />));
    const rtl = parse(renderToStaticMarkup(<PinPicture store="opera" label="x" dir="rtl" />));
    expect(ltr.querySelector(MIRROR)).toBeNull();
    expect(rtl.querySelector(MIRROR)).not.toBeNull();
    const title = (d: Document) =>
      [...d.querySelectorAll("text")].find((t) => t.textContent === "Extensions");
    // The menu runs from x 360 to 700 left to right, so from 180 to 520 mirrored.
    expect(title(ltr)?.getAttribute("x")).toBe("380");
    expect(title(rtl)?.getAttribute("x")).toBe("500");
    expect(title(rtl)?.getAttribute("text-anchor")).toBe("end");
    // The text sits outside the mirrored group, so it reads left to right.
    expect(rtl.querySelector(`${MIRROR} text`)).toBeNull();
    const one = (d: Document) => [...d.querySelectorAll("text")].find((t) => t.textContent === "1");
    expect(Number(one(ltr)?.getAttribute("x"))).toBeGreaterThan(440);
    expect(Number(one(rtl)?.getAttribute("x"))).toBeLessThan(440);
    const cubeShift = (d: Document) =>
      Number(
        /translate\((-?[\d.]+)/.exec(
          d.querySelector(".po-cube")?.getAttribute("transform") ?? "",
        )?.[1],
      );
    expect(662 + cubeShift(ltr)).toBeGreaterThan(440);
    expect(662 + cubeShift(rtl)).toBeLessThan(440);
    expect(rtl.querySelector(`${MIRROR} .po-cube`)).toBeNull();
  });
});

describe("the Opera right-click figure", () => {
  /** {@link openspec/specs/extension-site/spec.md#scenario-the-opera-right-click-figures-labels} */
  it("reads Opera 141's English items for Opera", () => {
    const doc = parse(renderToStaticMarkup(<MenuFigure label="x" store="opera" />));
    expect(texts(doc, ".ext-menu span")).toEqual([
      ["Copy Image", "en"],
      ["Try on my wall", "en"],
      ["Inspect Element", "en"],
    ]);
    expect(doc.querySelector(".ext-menu-opera")).not.toBeNull();
  });

  it("mirrors only on a right-to-left page", () => {
    const rtl = parse(renderToStaticMarkup(<MenuFigure label="x" store="opera" dir="rtl" />));
    const ltr = parse(renderToStaticMarkup(<MenuFigure label="x" store="opera" />));
    expect(rtl.querySelector(".ext-fig-rtl .ext-menu-opera[dir='ltr']")).not.toBeNull();
    expect(ltr.querySelector(".ext-fig-rtl")).toBeNull();
  });
});
