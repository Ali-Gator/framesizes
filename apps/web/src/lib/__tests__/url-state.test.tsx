// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it } from "vitest";

import { currentSearch, replaceSearch, useSearch } from "../url-state";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe() {
  return <output>{useSearch()}</output>;
}

afterEach(() => window.history.replaceState(null, "", "/"));

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-choice-is-written-to-the-url} */
it("delivers a replaceState write to a subscriber without a history entry", async () => {
  const host = document.createElement("div");
  const root = createRoot(host);
  await act(async () => root.render(<Probe />));
  const length = window.history.length;
  await act(async () => replaceSearch("size=11x14&ref=door", ["size", "view", "ref"]));
  expect(host.textContent).toBe("?size=11x14&ref=door");
  expect(window.location.search).toBe("?size=11x14&ref=door");
  expect(window.history.length).toBe(length);
  await act(async () => replaceSearch("", ["size", "view", "ref"]));
  expect(host.textContent).toBe("");
  expect(window.location.href.endsWith("/")).toBe(true);
  await act(async () => root.unmount());
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-the-default-state-in-the-server-html} */
it("renders the empty query string on the server", () => {
  window.history.replaceState(null, "", "/?size=10x8");
  expect(renderToString(<Probe />)).toBe("<output></output>");
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-choice-keeps-another-key} */
it("keeps another key before the new keys and deletes only the named keys", () => {
  const keys = ["size", "view", "ref"];
  // Read back through `currentSearch` too, which also settles the write before the next setup.
  const written = () => [window.location.search, currentSearch()];
  window.history.replaceState(null, "", "/?utm_source=news");
  replaceSearch("size=11x14", keys);
  expect(written()).toEqual(["?utm_source=news&size=11x14", "?utm_source=news&size=11x14"]);
  window.history.replaceState(null, "", "/?size=10x8&utm_source=news&view=all");
  replaceSearch("ref=door", keys);
  expect(written()).toEqual(["?utm_source=news&ref=door", "?utm_source=news&ref=door"]);
  /** {@link openspec/specs/frame-size-chart/spec.md#scenario-back-to-the-defaults-with-another-key} */
  replaceSearch("", keys);
  expect(written()).toEqual(["?utm_source=news", "?utm_source=news"]);
});

/** {@link openspec/specs/frame-size-chart/spec.md#scenario-a-choice-keeps-another-key} */
it("leaves the address alone when the caller's keys already read as asked", () => {
  window.history.replaceState(null, "", "/?size=11x14&utm_source=news");
  replaceSearch("size=11x14", ["size", "view", "ref"]);
  expect([window.location.search, currentSearch()]).toEqual([
    "?size=11x14&utm_source=news",
    "?size=11x14&utm_source=news",
  ]);
});
