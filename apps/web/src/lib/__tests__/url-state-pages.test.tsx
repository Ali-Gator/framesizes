// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";

import { currentSearch, replaceSearch, useSearch } from "../url-state";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** The page Next is rendering. On a link it changes before the address bar does. */
let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const roots = new Set<Root>();

/** Mounts a widget of the page `path`; the address bar stays as it is. */
async function mount(path: string) {
  pathname = path;
  const host = document.createElement("div");
  const root = createRoot(host);
  roots.add(root);
  const Probe = () => <output>{useSearch()}</output>;
  await act(async () => root.render(<Probe />));
  return { text: () => host.textContent, unmount: () => unmount(root) };
}
async function unmount(root: Root) {
  roots.delete(root);
  await act(async () => root.unmount());
}
const push = (url: string) => act(async () => window.history.pushState(null, "", url));
/** Back or Forward: the address has already changed when `popstate` fires. */
const pop = (url: string) =>
  act(async () => {
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
const address = () => window.location.pathname + window.location.search;

afterEach(async () => {
  for (const root of roots) await unmount(root);
  window.history.replaceState(null, "", "/");
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-link-to-another-tool} */
it("gives a page opened by a link no query of the page left behind", async () => {
  window.history.replaceState(null, "", "/change-dpi?dpi=150");
  const widget = await mount("/pixels-to-inches");
  expect(widget.text()).toBe("");
  await push("/pixels-to-inches");
  expect(widget.text()).toBe("");
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-link-that-carries-its-own-query} */
it("gives a page opened by a link that link's own query, once it is in the address", async () => {
  window.history.replaceState(null, "", "/change-dpi?dpi=150");
  const widget = await mount("/pixels-to-inches");
  expect(widget.text()).toBe("");
  await push("/pixels-to-inches?px=1800x600&dpi=72.5");
  expect(widget.text()).toBe("?px=1800x600&dpi=72.5");
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-back-to-a-page-with-a-query} */
it("keeps the last query of a widget the visitor went back from", async () => {
  window.history.replaceState(null, "", "/change-dpi?dpi=150");
  const widget = await mount("/change-dpi");
  await pop("/pixels-to-inches?px=1800x600&dpi=72.5");
  expect(widget.text()).toBe("?dpi=150");
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-back-to-a-page-with-a-query} */
it("writes nothing while the address is another page's", async () => {
  window.history.replaceState(null, "", "/change-dpi");
  await mount("/change-dpi");
  await pop("/pixels-to-inches?px=1800x600&dpi=72.5");
  await act(async () => replaceSearch("dpi=300", ["dpi"]));
  expect(address()).toBe("/pixels-to-inches?px=1800x600&dpi=72.5");
  // Nothing left waiting for the next page's widget either.
  expect(currentSearch()).toBe("?px=1800x600&dpi=72.5");
});

/** {@link openspec/specs/frame-size-chart/spec.md#requirement-a-pages-query-stays-with-its-page} */
it("starts a widget mounted again from the address, not from the earlier visit", async () => {
  window.history.replaceState(null, "", "/change-dpi?dpi=150");
  const first = await mount("/change-dpi");
  expect(first.text()).toBe("?dpi=150");
  await first.unmount();
  await push("/about");
  const second = await mount("/change-dpi");
  expect(second.text()).toBe("");
  await push("/change-dpi");
  expect(second.text()).toBe("");
});

/** {@link openspec/specs/frame-size-chart/spec.md#requirement-a-pages-query-stays-with-its-page} */
it("lets the new page write when the old widget unmounts after the new one is there", async () => {
  window.history.replaceState(null, "", "/change-dpi?dpi=150");
  const old = await mount("/change-dpi");
  const widget = await mount("/pixels-to-inches");
  await push("/pixels-to-inches");
  await old.unmount();
  await act(async () => replaceSearch("dpi=72", ["dpi"]));
  expect(address()).toBe("/pixels-to-inches?dpi=72");
  expect(widget.text()).toBe("?dpi=72");
  // The new page is still the one the store guards.
  await pop("/change-dpi?dpi=150");
  await act(async () => replaceSearch("dpi=300", ["dpi"]));
  expect(address()).toBe("/change-dpi?dpi=150");
});
