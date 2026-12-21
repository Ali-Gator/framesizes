// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import { QualityBadge } from "../quality-badge";

/** {@link openspec/specs/dpi-checker/spec.md#scenario-every-verdict-has-a-word} */
it("shows each level's word beside an icon that screen readers skip", () => {
  const cases = [
    ["good", "Sharp up close"],
    ["fair", "Sharp from a few feet away"],
    ["poor", "May look soft"],
  ] as const;
  for (const [level, word] of cases) {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(<QualityBadge level={level}>{word}</QualityBadge>),
      "text/html",
    );
    const badge = doc.querySelector(".fs-badge");
    expect(badge?.getAttribute("data-level")).toBe(level);
    expect(badge?.classList.contains(`fs-badge-${level}`)).toBe(true);
    expect(badge?.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(badge?.textContent).toBe(word);
  }
});
