// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LABEL_GAP, PosterWall } from "../poster-wall";
import { posters } from "../state";

const draw = (ids: string[], reference: "sofa" | "person" | "door" = "sofa") =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(
      <PosterWall posters={posters({ picks: ids, landscape: false })} reference={reference} />,
    ),
    "text/html",
  );

describe("PosterWall", () => {
  /** {@link openspec/specs/poster-sizes/spec.md#scenario-above-the-sofa} */
  it("draws 18x24 and 24x36 above the sofa, largest first, outlines on top", () => {
    const doc = draw(["18x24", "24x36"]);
    const svg = doc.querySelector("svg");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(svg?.getAttribute("aria-label")).toBe(
      "18x24 and 24x36 posters at true scale above a three-seat sofa",
    );
    const fills = [...doc.querySelectorAll("rect.pw-fill")];
    const lines = [...doc.querySelectorAll("rect.pw-line")];
    expect(fills).toHaveLength(2);
    expect(lines).toHaveLength(2);
    // 24x36 first: 84 units wide, its bottom edge at 42 in (stage 352 - 147 = 205).
    expect(fills.map((r) => r.getAttribute("width"))).toEqual(["84", "63"]);
    expect(fills[0]?.getAttribute("class")).toContain("pw-r2");
    expect(fills[1]?.getAttribute("class")).toContain("pw-r1");
    const bottom = (r: Element) => Number(r.getAttribute("y")) + Number(r.getAttribute("height"));
    expect(fills.map(bottom)).toEqual([205, 205]);
    // Every outline after every fill, so 24x36's outline is drawn again on top of 18x24's fill.
    const all = [...doc.querySelectorAll("svg rect")];
    expect(all.indexOf(lines[0] as Element)).toBeGreaterThan(all.indexOf(fills[1] as Element));
    expect(lines[0]?.getAttribute("width")).toBe("84");
    const labels = [...doc.querySelectorAll("text.pw-label")];
    expect(labels.map((t) => t.textContent)).toEqual(["24×36", "18×24"]);
    expect(Number(labels[0]?.getAttribute("y"))).toBeLessThan(Number(labels[1]?.getAttribute("y")));
    expect(doc.querySelector(".pw-tick")).toBeNull();
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-next-to-a-person} */
  it("marks the centre line next to a person or a door", () => {
    for (const ref of ["person", "door"] as const) {
      const tick = draw(["18x24", "24x36"], ref).querySelector("line.pw-tick");
      // 57 in above the floor: 352 - 57 × 3.5.
      expect(tick?.getAttribute("y1")).toBe("152.5");
    }
    expect(draw(["18x24", "24x36"], "door").querySelector("svg")?.getAttribute("aria-label")).toBe(
      "18x24 and 24x36 posters at true scale next to a door",
    );
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-near-twins} */
  it("steps the labels of near twins apart", () => {
    const ys = [...draw(["8.5x11", "A4"], "person").querySelectorAll("text.pw-label")].map((t) =>
      Number(t.getAttribute("y")),
    );
    expect(ys).toHaveLength(2);
    expect(Math.abs((ys[1] ?? 0) - (ys[0] ?? 0))).toBeGreaterThanOrEqual(LABEL_GAP);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-the-largest-sizes} */
  it("keeps 36x48 and A0 inside the wall", () => {
    for (const r of draw(["36x48", "A0"]).querySelectorAll("rect.pw-fill"))
      expect(Number(r.getAttribute("y"))).toBeGreaterThan(0);
  });

  /** {@link openspec/specs/poster-sizes/spec.md#scenario-phone} */
  it("crops to the middle of the stage in a 4:3 box below 520 px", () => {
    const doc = draw(["18x24", "24x36"]);
    // The stage class turns 4:3 under a 520 px container (widgets.css); slice keeps the middle 512 units.
    expect(doc.querySelector(".fs-scale > .fs-scale-stage > svg")).not.toBeNull();
    expect(doc.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 720 384");
    expect(doc.querySelector("svg")?.getAttribute("preserveAspectRatio")).toBe("xMidYMax slice");
  });
});
