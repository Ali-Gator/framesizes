// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ByStore } from "../by-store";

const BOTH = ["chrome", "edge"] as const;
const parse = (html: string) => new DOMParser().parseFromString(`<h2>${html}</h2>`, "text/html");
const render = (node: React.ReactElement) =>
  parse(renderToStaticMarkup(node)).querySelector("h2") as HTMLElement;

/** {@link openspec/specs/extension-site/spec.md#scenario-one-heading-two-texts} */
describe("ByStore", () => {
  it("renders a Chrome and an Edge child when both stores are built and the texts differ", () => {
    const h2 = render(
      <ByStore chrome="Pin it to your toolbar" edge="Show it in your toolbar" stores={BOTH} />,
    );
    expect([...h2.children].map((c) => [c.className, c.textContent])).toEqual([
      ["st-chrome", "Pin it to your toolbar"],
      ["st-edge", "Show it in your toolbar"],
    ]);
  });

  it("renders one plain child when the texts are equal, Edge has none, or Edge is not built", () => {
    for (const node of [
      <ByStore key="1" chrome="Same" edge="Same" stores={BOTH} />,
      <ByStore key="2" chrome="Same" stores={BOTH} />,
      <ByStore key="3" chrome="Same" edge="Other" stores={["chrome"]} />,
    ]) {
      const h2 = render(node);
      expect(h2.children).toHaveLength(0);
      expect(h2.textContent).toBe("Same");
    }
  });

  /** {@link openspec/specs/extension-site/spec.md#scenario-edge-before-its-id} */
  it("renders only the Chrome child, marked, when Edge shows nothing", () => {
    const h2 = render(<ByStore chrome="Get it" edge={null} stores={BOTH} />);
    expect([...h2.children].map((c) => c.className)).toEqual(["st-chrome"]);
    expect(h2.querySelector(".st-edge")).toBeNull();
  });

  it("puts no id on any variant", () => {
    const h2 = render(<ByStore chrome="A" edge="B" stores={BOTH} as="div" />);
    expect(h2.querySelectorAll("[id]")).toHaveLength(0);
    expect(h2.querySelectorAll("div")).toHaveLength(2);
  });
});

const ALL = ["chrome", "edge", "opera"] as const;

/** {@link openspec/specs/extension-site/spec.md#scenario-operas-text-beside-them} */
describe("ByStore with Opera", () => {
  const classes = (h2: HTMLElement) => [...h2.children].map((c) => [c.className, c.textContent]);

  it("renders one child per store when the three texts differ", () => {
    expect(classes(render(<ByStore chrome="C" edge="E" opera="O" stores={ALL} />))).toEqual([
      ["st-chrome", "C"],
      ["st-edge", "E"],
      ["st-opera", "O"],
    ]);
  });

  /** {@link openspec/specs/extension-site/spec.md#scenario-two-stores-share-a-text} */
  it("shares one child between Chrome and Opera when their texts are equal", () => {
    expect(classes(render(<ByStore chrome="C" edge="E" stores={ALL} />))).toEqual([
      ["st-chrome st-opera", "C"],
      ["st-edge", "E"],
    ]);
    expect(classes(render(<ByStore chrome="C" edge="E" opera="C" stores={ALL} />))).toEqual([
      ["st-chrome st-opera", "C"],
      ["st-edge", "E"],
    ]);
  });

  it("renders no Opera element when Opera shows nothing", () => {
    const h2 = render(<ByStore chrome="C" edge="E" opera={null} stores={ALL} />);
    expect(classes(h2)).toEqual([
      ["st-chrome", "C"],
      ["st-edge", "E"],
    ]);
  });

  it("renders one plain child when all three are equal", () => {
    const h2 = render(<ByStore chrome="Same" edge="Same" opera="Same" stores={ALL} />);
    expect(h2.children).toHaveLength(0);
    expect(h2.textContent).toBe("Same");
  });
});
