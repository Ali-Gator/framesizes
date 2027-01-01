// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setUnit } from "@/lib/unit";

import { ActualSizeViewer } from "../actual-size";
import { forgetCheck, loadCheck, saveCheck } from "../saved";

// React's act() needs this flag outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// jsdom has no showModal, and nothing in a closed dialog takes focus.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute("open", "");
};

const server = new DOMParser().parseFromString(
  renderToStaticMarkup(<ActualSizeViewer />),
  "text/html",
);

describe("the viewer in the server HTML", () => {
  /** {@link openspec/specs/actual-size/spec.md#scenario-the-heading-outline-of-the-server-html} */
  it("is titled 8x10 at actual size", () => {
    expect(server.querySelector("h2")?.textContent).toBe("8x10 at actual size");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-size-buttons-in-the-server-html} */
  it("offers seven sizes with only 8×10 pressed, and no Turn", () => {
    const buttons = [...server.querySelectorAll('[aria-label="Size"] button')];
    expect(buttons.map((b) => b.textContent)).toEqual([
      "4×6",
      "5×7",
      "8×10",
      "11×14",
      "16×20",
      "A4",
      "A3",
    ]);
    expect(
      buttons.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent),
    ).toEqual(["8×10"]);
    expect(server.body.textContent).not.toMatch(/Turn/);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-8x10-in-centimetres} */
  it("writes 8x10 in both units", () => {
    const read = server.querySelector(".as-read-v");
    expect(read?.querySelector(".u-in")?.textContent).toBe("8 × 10 in");
    expect(read?.querySelector(".u-cm")?.textContent).toBe("20.3 × 25.4 cm");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-first-visit} */
  it("says the scale is a guess", () => {
    expect(server.querySelector(".fs-badge")?.textContent).toBe("Scale is a guess");
    expect(server.querySelector(".fs-badge-fair")).not.toBeNull();
  });

  /** {@link openspec/specs/actual-size/spec.md#requirement-the-viewer-is-accessible} */
  it("names every control and the box", () => {
    for (const el of server.querySelectorAll("button, input, [role=region]")) {
      const name = el.getAttribute("aria-label") ?? el.textContent ?? "";
      expect(name.trim(), el.outerHTML).not.toBe("");
    }
    const box = server.querySelector('[role="region"]');
    expect(box?.getAttribute("tabindex")).toBe("0");
    expect(box?.getAttribute("aria-label")).toMatch(/^8x10 at actual size/);
    expect(server.querySelector('[aria-live="polite"]')).not.toBeNull();
  });
});

/** A screen for the client: its CSS size, pointer and layout. */
function stubScreen({ w, h, phone }: { w: number; h: number; phone: boolean }) {
  vi.spyOn(window.screen, "width", "get").mockReturnValue(w);
  vi.spyOn(window.screen, "height", "get").mockReturnValue(h);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("width <") ? phone : query.includes("coarse") ? phone : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

let root: Root | null = null;
let host: HTMLElement;

function mount() {
  host = document.createElement("div");
  document.body.append(host);
  act(() => {
    root = createRoot(host);
    root.render(<ActualSizeViewer />);
  });
}

const button = (name: string) => {
  const found = [...host.querySelectorAll("button")].find(
    (b) => (b.getAttribute("aria-label") ?? b.textContent) === name,
  );
  if (!found) throw new Error(`no button ${name}`);
  return found;
};
const click = (el: HTMLElement) => act(() => el.click());
const px = (value: string | undefined) => Number.parseFloat(value ?? "");

beforeEach(() => {
  window.localStorage.clear();
  forgetCheck();
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  host?.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  act(() => setUnit("in"));
});

describe("the desktop box", () => {
  /** {@link openspec/specs/actual-size/spec.md#scenario-8x10-on-a-monitor} */
  it("draws 8x10 at the guessed scale, 8 × scale px wide", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    const frame = host.querySelector<HTMLElement>('[data-testid="frame"]');
    const scale = Math.hypot(1920, 1080) / 23;
    expect(px(frame?.style.width)).toBeCloseTo(8 * scale, 3);
    expect(px(frame?.style.height)).toBeCloseTo(10 * scale, 3);
    expect(frame?.textContent).toContain("Approximate: scale not checked");
    expect(host.querySelector(".as-phone")).toBeNull();
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-8x10-in-centimetres} */
  it("numbers the rulers in the picked unit", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    const labels = () =>
      [...host.querySelectorAll('svg[data-axis="x"] text')].map((t) => t.textContent);
    expect(labels().slice(0, 3)).toEqual(["1", "2", "3"]);
    expect(labels()).toContain("8");
    expect(labels()).not.toContain("12");
    act(() => setUnit("cm"));
    expect(labels()).toContain("20");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-same-phone-tomorrow} */
  it("opens with a saved check for the same screen", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    saveCheck({ scale: 100, method: "card" }, { w: 1920, h: 1080, dpr: window.devicePixelRatio });
    forgetCheck();
    mount();
    expect(host.querySelector(".fs-badge")?.textContent).toBe("Checked with a card");
    expect(px(host.querySelector<HTMLElement>('[data-testid="frame"]')?.style.width)).toBe(800);
  });

  /** {@link openspec/specs/actual-size/spec.md#requirement-the-desktop-box-shows-the-size-at-11} */
  it("checks inline: the card's outline replaces the frame, Done saves it", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Check with a card"));
    expect(host.querySelector('[data-testid="frame"]')).toBeNull();
    expect(host.textContent).toContain("Your card goes here");
    expect([...host.querySelectorAll(".as-tabs button")].map((b) => b.textContent)).toEqual([
      "Credit card",
      "Ruler",
      "Screen size",
    ]);
    click(button("Done, it matches"));
    expect(host.querySelector(".fs-badge")?.textContent).toBe("Checked with a card");
  });
});

describe("the phone steps", () => {
  /** {@link openspec/specs/actual-size/spec.md#scenario-8x10-on-a-61-in-phone} */
  it("answers with phone screens and the phone's outline", () => {
    stubScreen({ w: 393, h: 852, phone: true });
    mount();
    expect(host.querySelector(".as-phones")?.textContent).toBe(
      "About 3.1 phone screens wide and 1.8 tall.",
    );
    expect(host.textContent).toContain("Your phone");
    expect(button("See 8x10 at actual size")).toBeTruthy();
    expect(host.querySelector(".as-desk")).toBeNull();
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-unchecked} */
  it("asks for the card first, then opens the view", () => {
    stubScreen({ w: 393, h: 852, phone: true });
    mount();
    click(button("See 8x10 at actual size"));
    expect(host.querySelector("h2")?.textContent).toBe("Check your screen");
    expect(host.querySelector("dialog")).toBeNull();
    const start = px(host.querySelector<HTMLElement>('[data-testid="line-start"]')?.style.left);
    const end = px(host.querySelector<HTMLElement>('[data-testid="line-end"]')?.style.left);
    expect(end - start).toBeCloseTo((153.8 * 53.98) / 25.4, 0);
    click(button("Done, it matches"));
    expect(host.querySelector("dialog")?.getAttribute("aria-label")).toBe("8x10 at actual size");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-skipping-the-check} */
  it("skips to the view labelled as a guess", () => {
    stubScreen({ w: 393, h: 852, phone: true });
    mount();
    click(button("See 8x10 at actual size"));
    click(button("Skip, use the guess"));
    const dialog = host.querySelector("dialog");
    expect(dialog?.textContent).toContain("Guess");
    expect(dialog?.textContent).toContain("Approximate: scale not checked");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-ruler-on-a-phone-in-centimetres} */
  it("matches a ruler at 5 cm", () => {
    stubScreen({ w: 393, h: 852, phone: true });
    act(() => setUnit("cm"));
    mount();
    click(button("Check it with a card"));
    click(button("Have a ruler? Use it instead"));
    expect(host.textContent).toContain("Slide until the right line is at");
    const start = px(host.querySelector<HTMLElement>('[data-testid="line-start"]')?.style.left);
    const end = px(host.querySelector<HTMLElement>('[data-testid="line-end"]')?.style.left);
    const scale = Math.hypot(393, 852) / 6.1;
    expect(end - start).toBeCloseTo((5 / 2.54) * scale, 3);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-16x20-on-a-phone} */
  it("shows 16x20 from its corner with rulers, the drag hint and the mini map", () => {
    stubScreen({ w: 393, h: 852, phone: true });
    saveCheck({ scale: 160, method: "card" }, { w: 393, h: 852, dpr: window.devicePixelRatio });
    mount();
    click(button("16×20"));
    click(button("See 16x20 at actual size"));
    const dialog = host.querySelector("dialog");
    expect(dialog?.querySelector('[data-testid="frame"]')).not.toBeNull();
    expect(dialog?.querySelector('svg[data-axis="x"]')).not.toBeNull();
    expect(dialog?.querySelector('svg[data-axis="y"]')).not.toBeNull();
    expect(dialog?.textContent).toContain("Drag to see the rest");
    expect(dialog?.querySelector(".as-mini")).not.toBeNull();
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-keyboard-only} */
  it("focuses Close, and Close and Escape return focus to the See button", () => {
    stubScreen({ w: 393, h: 852, phone: true });
    saveCheck({ scale: 160, method: "card" }, { w: 393, h: 852, dpr: window.devicePixelRatio });
    mount();
    click(button("See 8x10 at actual size"));
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Close");
    click(button("Close"));
    expect(host.querySelector("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("See 8x10 at actual size");

    click(button("See 8x10 at actual size"));
    const dialog = host.querySelector("dialog");
    act(() => {
      dialog?.dispatchEvent(new Event("cancel", { cancelable: true }));
    });
    expect(host.querySelector("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("See 8x10 at actual size");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-zoomed-in} */
  it("warns while the visual viewport is zoomed", () => {
    stubScreen({ w: 393, h: 852, phone: true });
    vi.stubGlobal("visualViewport", {
      scale: 2,
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    saveCheck({ scale: 160, method: "card" }, { w: 393, h: 852, dpr: window.devicePixelRatio });
    mount();
    click(button("See 8x10 at actual size"));
    expect(host.querySelector("dialog")?.textContent).toContain("Zoomed in, the size is off");
  });
});

describe("beyond phones and monitors", () => {
  /** {@link openspec/specs/actual-size/spec.md#scenario-a-screen-that-is-not-a-phones} */
  it("calls a tablet in the phone layout your screen", () => {
    stubScreen({ w: 744, h: 1133, phone: true });
    mount();
    expect(host.querySelector(".as-phones")?.textContent).toMatch(/^About .* screens wide/);
    expect(host.querySelector(".as-phones")?.textContent).not.toContain("phone");
    expect(host.textContent).toContain("Your screen");
    expect(host.textContent).not.toContain("Your phone");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-phone-too-narrow-for-the-line} */
  it("says when the right line is past the screen's edge", () => {
    stubScreen({ w: 320, h: 568, phone: true });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(320);
    mount();
    click(button("See 8x10 at actual size"));
    const edge = () => host.querySelector(".as-edge")?.textContent;
    expect(edge()).toBe("");
    const slider = host.querySelector<HTMLInputElement>('input[type="range"]');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
        slider,
        "200",
      );
      slider?.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(edge()).toBe("The line is past your screen's edge. Pick your screen size.");
    expect(button("No card? Pick your screen size")).toBeTruthy();
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-phone-too-narrow-for-the-line} */
  it("measures the screen's edge again when the screen narrows and widens", () => {
    const resized: Array<() => void> = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized.push(callback);
        }
        observe() {}
        disconnect() {}
      },
    );
    stubScreen({ w: 320, h: 568, phone: true });
    const width = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(320);
    mount();
    click(button("See 8x10 at actual size"));
    const edge = () => host.querySelector(".as-edge")?.textContent;
    const resize = (w: number) => {
      width.mockReturnValue(w);
      act(() => resized.forEach((callback) => callback()));
    };
    expect(edge()).toBe("");
    resize(100);
    expect(edge()).toBe("The line is past your screen's edge. Pick your screen size.");
    resize(320);
    expect(edge()).toBe("");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-the-screen-cannot-have} */
  it("names the screen size it uses, and ignores one the screen cannot have", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    expect(button("Use 23 in")).toBeTruthy();
    click(button("27 in"));
    const field = host.querySelector<HTMLInputElement>('input[type="number"]');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, "50");
      field?.dispatchEvent(new Event("input", { bubbles: true }));
    });
    click(button("Use 27 in"));
    expect(host.querySelector(".fs-badge")?.textContent).toBe("Checked with screen size");
    const frame = host.querySelector<HTMLElement>('[data-testid="frame"]');
    expect(px(frame?.style.width)).toBeCloseTo((8 * Math.hypot(1920, 1080)) / 27, 3);
  });
});

describe("switching between checks", () => {
  /** {@link openspec/specs/actual-size/spec.md#requirement-the-screen-size-can-set-the-scale} */
  it("saves the named size's scale even after a slider moved on another tab", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    click(button("27 in"));
    click(button("Credit card"));
    const slider = host.querySelector<HTMLInputElement>('input[type="range"]');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
        slider,
        "130",
      );
      slider?.dispatchEvent(new Event("input", { bubbles: true }));
    });
    click(button("Screen size"));
    click(button("Use 27 in"));
    const frame = host.querySelector<HTMLElement>('[data-testid="frame"]');
    expect(px(frame?.style.width)).toBeCloseTo((8 * Math.hypot(1920, 1080)) / 27, 3);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-box-narrows-during-a-sheet-check} */
  it("turns a sheet check into the card when the phone layout takes over", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1038);
    mount();
    click(button("Sheet of paper"));
    expect(host.textContent).toContain("Your Letter sheet");
    stubScreen({ w: 1920, h: 1080, phone: true });
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    expect(host.querySelector("h2")?.textContent).toBe("Check your screen");
    expect(host.textContent).toContain("Stand a credit card upright on the screen.");
  });
});

describe("the desktop status after a check", () => {
  /** {@link openspec/specs/actual-size/spec.md#scenario-a-desktop-check-is-saved} */
  it("says the check is saved when the browser stores it", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Check with a card"));
    click(button("Done, it matches"));
    expect(host.querySelector(".as-status")?.textContent).toContain("Saved on this device.");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-storage-is-blocked} */
  it("says the check is kept for this visit when storage is blocked", () => {
    const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Check with a card"));
    click(button("Done, it matches"));
    const status = host.querySelector(".as-status")?.textContent;
    expect(host.querySelector(".fs-badge")?.textContent).toBe("Checked with a card");
    expect(status).toContain("Kept for this visit.");
    expect(status).not.toContain("Saved on this device.");

    // A new page load opens on the guess.
    act(() => root?.unmount());
    host.remove();
    forgetCheck();
    mount();
    expect(host.querySelector(".fs-badge")?.textContent).toBe("Scale is a guess");
    blocked.mockRestore();
  });
});

describe("a tablet in the desktop layout", () => {
  /** {@link openspec/specs/actual-size/spec.md#scenario-an-11-in-tablet} */
  it("offers tablet screen sizes, and 10.9 in sets its scale", () => {
    // Its own stub: a coarse pointer in the desktop layout. The file's afterEach undoes it.
    vi.spyOn(window.screen, "width", "get").mockReturnValue(820);
    vi.spyOn(window.screen, "height", "get").mockReturnValue(1180);
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("coarse"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    mount();
    click(button("Screen size"));
    expect(host.textContent).toContain("Our guess is 11 in.");
    expect([...host.querySelectorAll(".as-diags button")].map((b) => b.textContent)).toEqual([
      "8.3 in",
      "10.2 in",
      "10.9 in",
      "11 in",
      "12.4 in",
      "12.9 in",
      "13 in",
    ]);
    click(button("10.9 in"));
    click(button("Use 10.9 in"));
    const frame = host.querySelector<HTMLElement>('[data-testid="frame"]');
    expect(px(frame?.style.width) / 8).toBeCloseTo(131.8, 1);
  });
});

describe("only the screen sizes this screen can have", () => {
  const chips = () => [...host.querySelectorAll(".as-diags button")].map((b) => b.textContent);
  const note = () => host.querySelector(".as-diag-note");
  const typeSize = (text: string) => {
    const field = host.querySelector<HTMLInputElement>('input[type="number"]');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, text);
      field?.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };
  // Leave the field or press Enter. React's onBlur listens to focusout; jsdom's click() never blurs.
  const field = () => host.querySelector<HTMLInputElement>('input[type="number"]');
  const leave = () =>
    act(() => field()?.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
  const enter = () =>
    act(() =>
      field()?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })),
    );
  const scale = () => px(host.querySelector<HTMLElement>('[data-testid="frame"]')?.style.width) / 8;

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-7-in-tablet} */
  it("offers a 7 in tablet in the phone layout 8.3 to 11 in only", () => {
    stubScreen({ w: 600, h: 1024, phone: true });
    mount();
    click(button("See 8x10 at actual size"));
    click(button("No card? Pick your screen size"));
    expect(chips()).toEqual(["8.3 in", "10.2 in", "10.9 in", "11 in"]);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-small-laptop} */
  it("offers a small laptop 13.3 to 27 in, not 32 in", () => {
    stubScreen({ w: 1470, h: 956, phone: false });
    mount();
    click(button("Screen size"));
    expect(chips()).toEqual(["13.3 in", "14 in", "15.6 in", "21.5 in", "23 in", "24 in", "27 in"]);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-the-screen-cannot-have} */
  it("says which size it uses when the typed one can't be this screen's", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    click(button("27 in"));
    expect(note()?.getAttribute("aria-live")).toBe("polite");
    expect(note()?.textContent).toBe("");
    typeSize("50");
    leave();
    expect(note()?.textContent).toBe("This screen can't be 50 in. The check uses 27 in.");
    expect(button("Use 27 in")).toBeTruthy();
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-the-screen-cannot-have} */
  it("says the same in the phone layout, naming the guess", () => {
    stubScreen({ w: 600, h: 1024, phone: true });
    mount();
    click(button("See 8x10 at actual size"));
    click(button("No card? Pick your screen size"));
    typeSize("13");
    leave();
    expect(note()?.getAttribute("aria-live")).toBe("polite");
    expect(note()?.textContent).toBe("This screen can't be 13 in. The check uses 11 in.");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-still-being-typed} */
  it("stays quiet while a size is still being typed", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    typeSize("1");
    expect(note()).not.toBeNull();
    expect(note()?.textContent).toBe("");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-length-that-is-not-a-number} */
  it("stays quiet for a length that is not a number", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    for (const text of ["abc", "0"]) {
      typeSize(text);
      expect(note()).not.toBeNull();
      expect(note()?.textContent).toBe("");
    }
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-still-being-typed} */
  it("counts nothing while 34 is typed and the field is not left", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    const before = scale();
    typeSize("3");
    expect(note()?.textContent).toBe("");
    typeSize("34");
    expect(note()?.textContent).toBe("");
    expect(scale()).toBe(before);
    expect(button("Use 23 in")).toBeTruthy();
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-whose-first-digits-fit} */
  it("keeps the guess when 100 is typed digit by digit and the field is left", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    const before = scale();
    for (const text of ["1", "10", "100"]) typeSize(text);
    leave();
    expect(button("Use 23 in")).toBeTruthy();
    expect(note()?.textContent).toBe("This screen can't be 100 in. The check uses 23 in.");
    expect(scale()).toBe(before);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-typed-size-counts-when-the-field-is-left} */
  it("uses a typed 26 in once the field is left", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    typeSize("2");
    typeSize("26");
    expect(button("Use 23 in")).toBeTruthy();
    leave();
    expect(scale()).toBeCloseTo(84.7, 1);
    click(button("Use 26 in"));
    expect(scale()).toBeCloseTo(84.7, 1);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-typed-size-counts-when-the-field-is-left} */
  it("uses a typed 26 in once Enter is pressed", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    typeSize("26");
    expect(button("Use 23 in")).toBeTruthy();
    enter();
    expect(button("Use 26 in")).toBeTruthy();
    expect(scale()).toBeCloseTo(84.7, 1);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-length-that-is-not-a-number} */
  it("says nothing for abc, 0 or -2 once the field is left", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    const before = scale();
    for (const text of ["abc", "0", "-2"]) {
      typeSize(text);
      leave();
      expect(note()?.textContent).toBe("");
      expect(scale()).toBe(before);
    }
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-next-edit-empties-the-note} */
  it("empties the note on the next edit", () => {
    stubScreen({ w: 1920, h: 1080, phone: false });
    mount();
    click(button("Screen size"));
    click(button("27 in"));
    typeSize("50");
    leave();
    expect(note()?.textContent).toBe("This screen can't be 50 in. The check uses 27 in.");
    typeSize("5");
    expect(note()?.textContent).toBe("");
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-the-made-up-guess-typed-by-hand} */
  it("says nothing when the made-up guess is typed by hand, and saves the range's end", () => {
    // hypot(501, 501) / 7.1 ≈ 99.8: the rounded guess is a step outside the range.
    stubScreen({ w: 501, h: 501, phone: true });
    mount();
    click(button("Check it with a card"));
    click(button("No card? Pick your screen size"));
    typeSize("7.1");
    leave();
    expect(note()?.textContent).toBe("");
    click(button("Use 7.1 in"));
    expect(loadCheck({ w: 501, h: 501, dpr: window.devicePixelRatio })?.scale).toBe(100);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-size-the-screen-cannot-have} */
  it("still says the made-up guess can't be this screen's once another size is picked", () => {
    stubScreen({ w: 501, h: 501, phone: true });
    mount();
    click(button("Check it with a card"));
    click(button("No card? Pick your screen size"));
    typeSize("7");
    leave();
    expect(button("Use 7 in")).toBeTruthy();
    typeSize("7.1");
    leave();
    expect(note()?.textContent).toBe("This screen can't be 7.1 in. The check uses 7 in.");
    expect(button("Use 7 in")).toBeTruthy();
  });
});

describe("a guess the touch slider can show", () => {
  const chips = () => [...host.querySelectorAll(".as-diags button")].map((b) => b.textContent);
  const saved = () =>
    loadCheck({ w: window.screen.width, h: window.screen.height, dpr: window.devicePixelRatio })
      ?.scale;
  const pickScreenSize = () => {
    click(button("Check it with a card"));
    click(button("No card? Pick your screen size"));
  };

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-guess-the-touch-screen-cannot-have} */
  it("names the nearest listed size when the engine's guess does not fit", () => {
    stubScreen({ w: 690, h: 829, phone: true });
    mount();
    pickScreenSize();
    expect(chips()).toEqual(["8.3 in", "10.2 in"]);
    expect(host.textContent).toContain("Our guess is 10.2 in.");
    click(button("Use 10.2 in"));
    expect(saved()).toBeCloseTo(Math.hypot(690, 829) / 10.2, 6);
    expect(saved()).toBeCloseTo(105.7, 1);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-no-listed-size-fits} */
  it("names the size the range's end gives when no listed size fits, and saves that end", () => {
    stubScreen({ w: 501, h: 501, phone: true });
    mount();
    pickScreenSize();
    expect(chips()).toEqual([]);
    expect(host.textContent).toContain("Our guess is 7.1 in.");
    click(button("Use 7.1 in"));
    expect(saved()).toBe(100);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-no-listed-size-fits} */
  it("saves the range's end when the rounded made-up guess lands just inside the range", () => {
    // hypot(504, 504) / 7.1 ≈ 100.4: the rounded guess fits, but nothing was picked.
    stubScreen({ w: 504, h: 504, phone: true });
    mount();
    pickScreenSize();
    expect(chips()).toEqual([]);
    click(button("Use 7.1 in"));
    expect(saved()).toBe(100);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-no-listed-size-fits} */
  it("saves the range's end again when the made-up guess is used a second time", () => {
    stubScreen({ w: 501, h: 501, phone: true });
    mount();
    pickScreenSize();
    click(button("Use 7.1 in"));
    click(button("Check again"));
    click(button("Use 7.1 in"));
    expect(saved()).toBe(100);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-card-check-starts-inside-the-touch-range} */
  it("starts the card check at the touch range's end", () => {
    stubScreen({ w: 690, h: 829, phone: true });
    mount();
    click(button("Check it with a card"));
    expect(host.querySelector<HTMLInputElement>('input[type="range"]')?.value).toBe("100");
    const start = px(host.querySelector<HTMLElement>('[data-testid="line-start"]')?.style.left);
    const end = px(host.querySelector<HTMLElement>('[data-testid="line-end"]')?.style.left);
    expect(end - start).toBeCloseTo((100 * 53.98) / 25.4, 3);
    click(button("Done, it matches"));
    expect(saved()).toBe(100);
  });
});

describe("a check that stays inside the range shown", () => {
  const saved = () =>
    loadCheck({ w: window.screen.width, h: window.screen.height, dpr: window.devicePixelRatio })
      ?.scale;

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-picked-size-the-narrower-layout-cannot-use} */
  it("uses the phone layout's guess when the size picked on the desktop layout does not fit", () => {
    // Its own stub: a coarse pointer always; only the layout query flips.
    let phone = false;
    vi.spyOn(window.screen, "width", "get").mockReturnValue(600);
    vi.spyOn(window.screen, "height", "get").mockReturnValue(1024);
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("width <") ? phone : query.includes("coarse"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    mount();
    click(button("Screen size"));
    click(button("13 in"));
    phone = true;
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    expect(host.querySelector("h2")?.textContent).toBe("Pick your screen size");
    expect(host.querySelector<HTMLInputElement>('input[type="number"]')?.value).toBe("");
    click(button("Use 11 in"));
    expect(saved()).toBeCloseTo(Math.hypot(600, 1024) / 11, 6);
    expect(saved()).toBeCloseTo(107.9, 1);
  });

  /** {@link openspec/specs/actual-size/spec.md#scenario-a-sheet-check-starts-inside-its-range} */
  it("starts the sheet check at the desktop range's end", () => {
    stubScreen({ w: 5120, h: 2880, phone: false });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(2400);
    mount();
    click(button("Sheet of paper"));
    expect(host.querySelector<HTMLInputElement>('input[type="range"]')?.value).toBe("240");
    expect(px(host.querySelector<HTMLElement>(".as-ref")?.style.width)).toBeCloseTo(8.5 * 240, 3);
    click(button("Done, it matches"));
    expect(saved()).toBe(240);
  });
});
