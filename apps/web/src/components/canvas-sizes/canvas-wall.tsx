import { CENTRE_LINE, REFERENCES, type ReferenceId } from "@framesizes/sizes";
import type { CSSProperties } from "react";

import { box, ReferenceSilhouette, STAGE, sy } from "@/components/ui/scale-preview";

import { type Both, drawingLabel, len } from "./copy";
import { SamplePicture } from "./sample-picture";
import type { View } from "./state";

/** Below 520 px the 4:3 stage shows only these units (widgets.css), its labels at 22 units an em. */
export const NARROW = { left: 104, right: 616, em: 22 } as const;
/** The label font is monospaced: 0.6 em a character. */
const pill = (text: string) => Math.round((text.length * 0.6 + 0.9) * 10) / 10;
const GAP = 8;
/** A label is 1.5 em high. */
const HALF = (1.5 * NARROW.em) / 2;

/** One measure on its pill, both units; `end` hangs the pill left of its point, `middle` around it. */
function Label({
  text,
  x,
  y,
  anchor,
}: {
  text: Both;
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
}) {
  const from = { start: 0, middle: -0.5, end: -1 }[anchor];
  return (
    <g className="dim-text cs-lb" transform={`translate(${x} ${y})`}>
      {(["in", "cm"] as const).map((u) => {
        const width = pill(text[u]);
        return (
          <g key={u} className={`u-${u}`}>
            <rect x={`${from * width}em`} y="-0.75em" width={`${width}em`} height="1.5em" rx="4" />
            <text x={`${(from + 0.5) * width}em`} textAnchor="middle" dominantBaseline="central">
              {text[u]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/**
 * One canvas at true scale on ScalePreview's stage, its width above it and its height beside it, each
 * inside the canvas where the wall runs out. The labels are placed for the narrow stage, so they fit
 * the wide one too. "Turn the canvas" lies over the drawing: `role="img"` hides what is inside it.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-canvas-hangs-on-the-wall-at-true-scale}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-visitor-turns-the-canvas}
 */
export function CanvasWall({
  view,
  reference,
  onTurn,
}: {
  view: View;
  reference: ReferenceId;
  onTurn: () => void;
}) {
  const b = box(view.rect);
  const right = b.x + b.width;
  const wide = len(view.rect.w);
  const high = len(view.rect.h);
  const above = b.y - GAP - 2 * HALF >= 0;
  const beside =
    right + GAP + Math.max(pill(high.in), pill(high.cm)) * NARROW.em <= NARROW.right - GAP;
  const labelY = above ? b.y - GAP - HALF : b.y + GAP + HALF;
  // The caption's corner on the narrowest phone, in stage units: a canvas or a label there hides it.
  const left = Math.min(
    b.x,
    b.x + (b.width - Math.max(pill(wide.in), pill(wide.cm)) * NARROW.em) / 2,
  );
  const covered = left < 310 && Math.min(b.y, labelY - HALF) < 60;
  const place = { "--x": b.x, "--y": b.y, "--w": b.width, "--h": b.height } as CSSProperties;
  return (
    <div className="fs-scale cs-wall">
      {covered ? null : (
        <span className="fs-scale-caption" aria-hidden="true">
          True scale
        </span>
      )}
      <div className="fs-scale-stage">
        <svg
          viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
          preserveAspectRatio="xMidYMax slice"
          role="img"
          aria-label={drawingLabel(view, reference)}
        >
          <rect
            className="floor"
            y={STAGE.floor}
            width={STAGE.width}
            height={STAGE.height - STAGE.floor}
          />
          <line className="wall-line" x2={STAGE.width} y1={STAGE.floor} y2={STAGE.floor} />
          {REFERENCES[reference].centred ? (
            <line
              className="guide"
              x1={b.x - 44}
              x2={b.x - GAP}
              y1={sy(CENTRE_LINE)}
              y2={sy(CENTRE_LINE)}
            />
          ) : null}
          <ReferenceSilhouette reference={reference} />
          <g className="cs-canvas" transform={`translate(${b.x} ${b.y})`}>
            <SamplePicture width={b.width} height={b.height} />
            <rect className="cs-canvas-line" width={b.width} height={b.height} />
          </g>
          <Label text={wide} x={b.x + b.width / 2} y={labelY} anchor="middle" />
          <Label
            text={high}
            x={beside ? right + GAP : right - GAP}
            // On the smallest sideways canvases it moves down, clear of the width's label.
            y={Math.max(b.y + b.height / 2, labelY + 2 * HALF + 2)}
            anchor={beside ? "start" : "end"}
          />
        </svg>
        {view.canTurn ? (
          <button
            type="button"
            className="cs-turn"
            style={place}
            aria-label="Turn the canvas"
            onClick={onTurn}
          />
        ) : null}
      </div>
    </div>
  );
}
