"use client";

import {
  framesFor,
  nextSizeUp,
  writeSize,
  type Orientation,
  type ReferenceId,
} from "@framesizes/sizes";
import { type ReactNode, useEffect } from "react";

import { ScalePreview } from "@/components/ui/scale-preview";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SizeCompare } from "@/components/ui/size-compare";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { WidgetCard } from "@/components/ui/widget-card";
import { useUnit } from "@/lib/unit";
import { currentSearch, replaceSearch, useSearch } from "@/lib/url-state";

import {
  chartKeys,
  type ChartState,
  chartSearch,
  parseChartState,
  selectedFrame,
  type View,
  withOrientation,
} from "./state";

const ORIENTATIONS = [
  { value: "portrait", label: "Portrait" },
  { value: "landscape", label: "Landscape" },
  { value: "square", label: "Square" },
] as const satisfies readonly { value: Orientation; label: string }[];
const VIEWS = [
  { value: "wall", label: "On a wall" },
  { value: "all", label: "All sizes" },
] as const satisfies readonly { value: View; label: string }[];
const REFERENCES = [
  { value: "sofa", label: "Sofa" },
  { value: "person", label: "Person" },
  { value: "door", label: "Door" },
] as const satisfies readonly { value: ReferenceId; label: string }[];

export const TABLE_CAPTION = "Standard picture frame sizes in inches and centimetres";

/** A labelled filter: the visible label above the control, which carries the same name. */
function Filter({
  label,
  hidden,
  inline,
  children,
}: {
  label: string;
  /** Hidden, the row keeps its height; on a phone it closes (`is-closed` in widgets.css). */
  hidden?: boolean;
  /** On a phone, keep the visible label beside the control. */
  inline?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`fs-field${inline ? " fs-field-inline" : ""}${hidden ? " is-closed" : ""}`}
      style={hidden ? { visibility: "hidden" } : undefined}
    >
      <span className="label text-ink-muted" aria-hidden="true">
        {label}
      </span>
      <div className="flex">{children}</div>
    </div>
  );
}

/**
 * The frame size chart: filters, the size table and the preview, state in the URL. Prerendered
 * with the default state; hydration keeps it, then applies the query string and the stored unit.
 * {@link openspec/specs/frame-size-chart/spec.md#requirement-the-widget-opens-on-16x20-above-a-sofa}
 */
export function FrameChart({ footer }: { footer: ReactNode }) {
  const unit = useUnit();
  const state = parseChartState(useSearch());
  const frame = selectedFrame(state);
  // Built from the live URL at the moment of the write, never from a stale render.
  const set = (next: Partial<ChartState>) => {
    const search = currentSearch();
    const nextState = { ...parseChartState(search), ...next };
    replaceSearch(chartSearch(nextState), chartKeys(search, nextState));
  };

  // Marks the widget as interactive (the e2e tests wait for it before clicking).
  useEffect(() => {
    document.documentElement.dataset.chartReady = "true";
  }, []);

  const square = frame.orientation === "square";
  const rectangular = framesFor(frame.orientation === "landscape" ? "landscape" : "portrait");
  // Both units in the HTML (`<U>`), so `<html data-unit>` shows the stored one from the first paint.
  // {@link openspec/specs/frame-size-chart/spec.md#requirement-the-table-shows-the-stored-unit-from-first-paint}
  const rows = [...rectangular, ...framesFor("square")].map((f) => ({
    id: f.id,
    label: <U in={writeSize(f, "in")} cm={writeSize(f, "cm")} />,
    cells: [
      <U key="other" in={writeSize(f, "cm")} cm={writeSize(f, "in")} />,
      f.mat ? <U key="mat" in={writeSize(f.mat, "in")} cm={writeSize(f.mat, "cm")} /> : "No mat",
      f.use,
    ],
    hidden: (f.orientation === "square") !== square,
    mat: !!f.mat,
  }));

  return (
    <WidgetCard title="Frame size chart" footer={footer}>
      <div className="fc">
        <div className="fc-grid">
          <div className="fc-preview">
            {state.view === "wall" ? (
              <ScalePreview frame={frame} ghost={nextSizeUp(frame)} reference={state.ref} />
            ) : (
              <SizeCompare
                sizes={framesFor(frame.orientation)}
                value={frame.id}
                unit={unit}
                onSelect={(size) => set({ size })}
              />
            )}
          </div>
          <div className="fc-controls">
            <div className="fc-filters">
              <Filter label="Orientation">
                <SegmentedControl
                  label="Orientation"
                  options={ORIENTATIONS}
                  value={frame.orientation}
                  onChange={(o) => set(withOrientation(state, o))}
                />
              </Filter>
              <Filter label="Preview">
                <SegmentedControl
                  label="Preview"
                  options={VIEWS}
                  value={state.view}
                  onChange={(view) => set({ view })}
                />
              </Filter>
              <Filter label="Next to" hidden={state.view !== "wall"} inline>
                <SegmentedControl
                  label="Next to"
                  options={REFERENCES}
                  value={state.ref}
                  onChange={(ref) => set({ ref })}
                />
              </Filter>
            </div>
            <p className="small text-ink-muted">Pick a size. The preview shows it straight away.</p>
            <SizeTable
              caption={TABLE_CAPTION}
              name="frame-size"
              columns={[
                { label: "Frame size", num: true },
                { label: <U in="Centimetres" cm="Inches" />, num: true },
                { label: "Image with a mat", num: true, mat: true },
                { label: "Common use" },
              ]}
              rows={rows}
              value={frame.id}
              onSelect={(size) => set({ size })}
            />
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}
