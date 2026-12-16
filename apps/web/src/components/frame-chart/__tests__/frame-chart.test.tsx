// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { FrameChart } from "../frame-chart";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

async function mount(path: string) {
  window.history.replaceState(null, "", path);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<FrameChart footer={null} />));
}

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

const select = (id: string) =>
  act(async () => {
    host.querySelector<HTMLInputElement>(`tbody input[type="radio"][value="${id}"]`)?.click();
  });

describe("the query string with another key", () => {
  /** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-choice-keeps-another-key} */
  it("keeps utm_source before the size", async () => {
    await mount("/?utm_source=news");
    await select("11x14");
    expect(window.location.search).toBe("?utm_source=news&size=11x14");
  });

  /** {@link openspec/specs/frame-size-chart/spec.md#scenario-back-to-the-defaults-with-another-key} */
  it("leaves utm_source when the choices return to the defaults", async () => {
    await mount("/?utm_source=news&size=11x14");
    await select("16x20");
    expect(window.location.search).toBe("?utm_source=news");
  });
});
