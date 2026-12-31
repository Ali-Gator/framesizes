// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import { SegmentedControl } from "../segmented-control";

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-a-square-canvas-has-no-orientation} */
it("checks no option for a null value", () => {
  const doc = new DOMParser().parseFromString(
    renderToStaticMarkup(
      <SegmentedControl
        label="Orientation"
        value={null}
        onChange={() => {}}
        options={[
          { value: "portrait", label: "Portrait", disabled: true },
          { value: "landscape", label: "Landscape", disabled: true },
        ]}
      />,
    ),
    "text/html",
  );
  const radios = [...doc.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  expect(radios.map((r) => [r.getAttribute("aria-checked"), r.disabled])).toEqual([
    ["false", true],
    ["false", true],
  ]);
});
