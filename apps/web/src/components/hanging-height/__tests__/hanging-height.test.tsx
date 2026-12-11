// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setUnit } from "@/lib/unit";

import { HangingHeight } from "../hanging-height";

// React's act() needs this flag outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Text with only one half of each `<U>`, as a visitor in that unit sees it. */
const unitText = (el: Element | null | undefined, unit: "in" | "cm" = "in") => {
  const copy = el?.cloneNode(true) as Element | undefined;
  copy?.querySelectorAll(unit === "in" ? ".u-cm" : ".u-in").forEach((n) => n.remove());
  return copy?.textContent?.replace(/\s+/g, " ").trim() ?? "";
};
const field = (root: ParentNode, label: string) => {
  const l = [...root.querySelectorAll("label")].find((x) => x.textContent === label);
  return l ? root.querySelector<HTMLInputElement>(`#${CSS.escape(l.htmlFor)}`) : null;
};
const checked = (root: ParentNode) =>
  [...root.querySelectorAll('[role="radio"][aria-checked="true"]')].map((b) => b.textContent);
const rows = (root: ParentNode) =>
  [...root.querySelectorAll(".hg-rows > div")].map(
    (d) => `${d.querySelector("dt")?.textContent}: ${unitText(d.querySelector("dd"))}`,
  );
/** A message box's paragraphs, joined as read aloud. */
const box = (el: Element | null) =>
  [...(el?.querySelectorAll("p") ?? [])].map((p) => unitText(p)).join(" ");
const nail = (root: ParentNode) => unitText(root.querySelector(".hg-value"));
const tabs = (root: ParentNode) =>
  [...root.querySelectorAll(".hg-tab")].map(
    (b) =>
      `${b.querySelector(".hg-tab-k")?.textContent} ${unitText(b.querySelector(".hg-tab-v"))} ${b.getAttribute("aria-expanded")}`,
  );

describe("the widget in the server HTML", () => {
  const server = new DOMParser().parseFromString(
    renderToStaticMarkup(<HangingHeight />),
    "text/html",
  );

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-widget-in-the-server-html} */
  it("opens on an open wall with the drop empty", () => {
    expect(server.querySelector("h2")?.textContent).toBe("How high to hang a picture on the wall");
    expect(checked(server)).toEqual(["On an open wall", "One hook or wire", "8 ft"]);
    const height = field(server, "Height");
    expect(height?.value).toBe("22");
    expect(height?.parentElement?.classList.contains("wf-num")).toBe(true);
    expect(field(server, "Width")?.value).toBe("");
    expect(field(server, "Width")?.placeholder).toBe("Optional");
    expect(field(server, "Drop")?.value).toBe("");
    expect(field(server, "Furniture height")).toBeNull();
    expect(server.querySelector(".hg-result .hg-label")?.textContent).toBe("Nail height");
    expect(server.querySelector(".hg-dash")?.textContent).toBe("–");
    expect(server.querySelector(".hg-prompt")?.textContent).toBe(
      "Type the drop to get the nail height",
    );
    expect(rows(server)).toEqual([
      "Top of the frame: 68 in",
      "Centre: 57 in",
      "Bottom: 46 in",
      "Room under the ceiling: 28 in",
    ]);
    expect(server.querySelector('svg[role="img"]')?.getAttribute("aria-label")).toBe(
      "A 22 in frame on the wall, from 46 in to 68 in",
    );
    expect(unitText(server.querySelector("figcaption"))).toBe(
      "Drawn to scale, floor to ceiling. The dashed line is 57 in from the floor. The frame's width is a guess until you type it.",
    );
    expect([...server.querySelectorAll("legend")].map((l) => l.textContent)).toEqual([
      "1Where it hangs",
      "2The frame",
      "3The hanger",
      "4The ceiling",
    ]);
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-the-answer-is-announced} */
  it("announces the answer politely", () => {
    const live = server.querySelector('[aria-live="polite"]');
    expect(live?.querySelector(".hg-result")).not.toBeNull();
    expect(live?.querySelector(".hg-rows")).not.toBeNull();
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-phone} */
  it("holds four group buttons with Hanger open and every group in the HTML", () => {
    expect(tabs(server)).toEqual([
      "Where Open wall false",
      "Frame 22 in false",
      "Hanger No drop true",
      "Ceiling 8 ft false",
    ]);
    for (const b of server.querySelectorAll(".hg-tab")) {
      const group = server.getElementById(b.getAttribute("aria-controls") ?? "");
      expect(group?.tagName).toBe("FIELDSET");
      expect(group?.hasAttribute("hidden")).toBe(false);
    }
  });
});

describe("using the widget", () => {
  let root: Root | undefined;
  let host: HTMLDivElement;

  beforeEach(() => {
    localStorage.clear();
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    act(() => root?.render(<HangingHeight />));
  });
  afterEach(() => {
    act(() => root?.unmount());
    host.remove();
  });

  const type = (label: string, text: string) => {
    const el = field(host, label);
    if (!el) throw new Error(`no ${label} field`);
    act(() => {
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, text);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };
  const press = (text: string) => {
    const b = [...host.querySelectorAll("button")].find(
      (x) =>
        x.textContent === text ||
        unitText(x).startsWith(`${text} `) ||
        x.querySelector(".hg-tab-k")?.textContent === text,
    );
    if (!b) throw new Error(`no ${text} button`);
    act(() => b.click());
  };

  /** {@link openspec/specs/hanging-height/spec.md#scenario-open-wall-nail-answered} */
  it("answers 66 in for a 2 in drop", () => {
    type("Drop", "2");
    expect(nail(host)).toBe("66 in");
    expect(unitText(host.querySelector(".hg-sub"))).toBe("above the floor, at the frame's centre");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-over-a-34-in-sofa} */
  /** {@link openspec/specs/hanging-height/spec.md#scenario-over-a-48-in-headboard} */
  /** {@link openspec/specs/hanging-height/spec.md#scenario-back-to-the-open-wall} */
  it("hangs above the sofa, the headboard, then back on the wall", () => {
    type("Drop", "2");
    press("Above furniture");
    expect(field(host, "Furniture height")?.value).toBe("34");
    const pressed = () =>
      [...host.querySelectorAll('.hg-chip[aria-pressed="true"]')].map((b) => unitText(b));
    expect(pressed()).toEqual(["Sofa 34 in"]);
    expect(nail(host)).toBe("62 in");
    press("Headboard");
    expect(field(host, "Furniture height")?.value).toBe("48");
    expect(pressed()).toEqual(["Headboard 48 in"]);
    expect(nail(host)).toBe("76 in");
    press("On an open wall");
    expect(field(host, "Height")?.value).toBe("22");
    expect(field(host, "Drop")?.value).toBe("2");
    expect(nail(host)).toBe("66 in");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-20--26-in-frame-on-two-d-rings} */
  it("gives both nails for two D-rings", () => {
    press("Two D-rings");
    expect(field(host, "Width")?.placeholder).toBe("");
    type("Height", "26");
    type("Width", "20");
    type("Drop", "3");
    type("Inset", "4");
    expect(host.querySelector(".hg-result .hg-label")?.textContent).toBe("Both nails at");
    expect(nail(host)).toBe("67 in");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-frame-height-that-is-not-a-number} */
  it("alerts on a frame height that is not a number", () => {
    type("Height", "abc");
    const alert = host.querySelector('[aria-live="polite"] .hg-err');
    expect(box(alert)).toBe("No nail height The frame's height must be a number above 0");
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(field(host, "Height")?.getAttribute("aria-invalid")).toBe("true");
    expect(host.querySelector(".hg-rows")).toBeNull();
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-one-hook-with-a-width-that-is-not-a-number} */
  it("answers with one hook and a width that is not a number, without marking it", () => {
    type("Width", "abc");
    type("Drop", "2");
    expect(nail(host)).toBe("66 in");
    expect(field(host, "Width")?.getAttribute("aria-invalid")).not.toBe("true");
    expect(unitText(host.querySelector("figcaption"))).toMatch(
      /The frame's width is a guess until you type it\.$/,
    );
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-a-drop-as-tall-as-the-frame} */
  it("marks a drop as tall as the frame", () => {
    type("Drop", "22");
    expect(host.querySelector(".hg-prompt")?.textContent).toBe(
      "The drop must be less than the frame's height",
    );
    expect(field(host, "Drop")?.getAttribute("aria-invalid")).toBe("true");
    expect(field(host, "Height")?.getAttribute("aria-invalid")).toBe("false");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-tight-under-8-ft-room-under-9-ft} */
  it("clears the tight warning at 9 ft and keeps the nail", () => {
    press("Above furniture");
    press("Headboard");
    type("Height", "38");
    type("Width", "26");
    type("Drop", "3");
    expect(nail(host)).toBe("91 in");
    expect(box(host.querySelector(".hg-tight"))).toBe(
      "Tight under the ceiling The top is 2 in from the 8 ft ceiling. Leave 6 in or more, or pick a smaller frame.",
    );
    press("9 ft");
    expect(nail(host)).toBe("91 in");
    expect(host.querySelector(".hg-tight")).toBeNull();
    expect(rows(host)).toContain("Room under the ceiling: 14 in");
  });

  /** {@link openspec/specs/hanging-height/spec.md#scenario-phone-another-group} */
  it("opens another group", () => {
    press("Where");
    expect(tabs(host).map((t) => t.split(" ").pop())).toEqual(["true", "false", "false", "false"]);
    const where = host.querySelector(".hg-g-where");
    expect(where?.classList.contains("is-open")).toBe(true);
    expect(host.querySelector(".hg-g-hanger")?.classList.contains("is-open")).toBe(false);
  });
});

/** {@link openspec/specs/hanging-height/spec.md#scenario-to-centimetres-and-back} */
describe("a client-side mount with cm stored", () => {
  it("converts the inch defaults to cm", () => {
    setUnit("cm");
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    act(() => root.render(<HangingHeight />));
    expect(field(host, "Height")?.value).toBe("55.9");
    act(() => root.unmount());
    host.remove();
    setUnit("in");
    localStorage.clear();
  });
});

/** {@link openspec/specs/hanging-height/spec.md#requirement-no-pill-leaves-the-stage} */
describe("the drawing's fit", () => {
  it("builds one observer and measures again after each change", () => {
    let built = 0;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor() {
          built += 1;
        }
        observe() {}
        disconnect() {}
      },
    );
    const width = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(390);
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
      act(() => root.render(<HangingHeight />));
      const height = field(host, "Height");
      if (!height) throw new Error("no Height field");
      const type = (text: string) =>
        act(() => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
            height,
            text,
          );
          height.dispatchEvent(new Event("input", { bubbles: true }));
        });
      let reads = width.mock.calls.length;
      const measuredAgain = () => {
        const now = width.mock.calls.length;
        expect(now).toBeGreaterThan(reads);
        reads = now;
      };
      expect(reads).toBeGreaterThan(0);
      type("24");
      measuredAgain();
      type("26");
      measuredAgain();
      act(() => setUnit("cm"));
      measuredAgain();
      expect(built).toBe(1);
    } finally {
      act(() => root.unmount());
      host.remove();
      setUnit("in");
      localStorage.clear();
      width.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});
