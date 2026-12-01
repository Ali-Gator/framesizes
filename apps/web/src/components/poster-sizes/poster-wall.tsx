import {
  CENTRE_LINE,
  type ChartPoster,
  posterScene,
  REFERENCES,
  type ReferenceId,
  type Rect,
} from "@framesizes/sizes";

import { ReferenceSilhouette, STAGE } from "@/components/ui/scale-preview";

import { bySize, chipText, drawingLabel } from "./answer";

/** The least gap between two labels, in stage units: 16 px on the phone's 512-unit crop at 322 px. */
export const LABEL_GAP = 26;

const sx = (x: number) => STAGE.width / 2 + x * STAGE.perInch;
const sy = (y: number) => STAGE.floor - y * STAGE.perInch;
const box = (r: Rect) => ({
  x: sx(r.x),
  y: sy(r.y + r.h),
  width: r.w * STAGE.perInch,
  height: r.h * STAGE.perInch,
});

/** Fill and outline by size rank, smallest first: told apart by shape, not hue alone. */
export const RANK = ["r1", "r2", "r3"] as const;

/**
 * One to three posters at true scale on ScalePreview's stage beside a reference: every pick on one
 * centre line, the largest drawn first, every outline drawn again on top, each label right of the
 * stack at its top edge. Below 520 px the 4:3 stage shows the middle 512 units (widgets.css).
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-picks-hang-on-one-wall-at-true-scale}
 */
export function PosterWall({
  posters,
  reference,
}: {
  posters: readonly ChartPoster[];
  reference: ReferenceId;
}) {
  const hung = posterScene(posters, reference);
  if (!hung) throw new Error("one to three posters hang on the wall");
  const ranks = bySize(hung).map((p) => p.id);
  const boxes = hung.map((p) => ({ p, b: box(p.rect), rank: RANK[ranks.indexOf(p.id)] ?? "r1" }));
  const right = Math.max(...boxes.map(({ b }) => b.x + b.width));
  const left = Math.min(...boxes.map(({ b }) => b.x));
  const labels = [...boxes]
    .sort((a, b) => a.b.y - b.b.y)
    .reduce<{ id: string; y: number; text: string }[]>((out, { p, b }) => {
      const y = Math.max(b.y, (out.at(-1)?.y ?? -Infinity) + LABEL_GAP, 14);
      return [...out, { id: p.id, y, text: chipText(p).name }];
    }, []);
  return (
    <div className="fs-scale pw">
      <span className="fs-scale-caption" aria-hidden="true">
        True scale
      </span>
      <div className="fs-scale-stage">
        <svg
          viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
          preserveAspectRatio="xMidYMax slice"
          role="img"
          aria-label={drawingLabel(posters, reference)}
        >
          <rect
            className="floor"
            x={-STAGE.width}
            y={STAGE.floor}
            width={3 * STAGE.width}
            height={STAGE.height - STAGE.floor}
          />
          <line
            className="wall-line"
            x1={-STAGE.width}
            x2={2 * STAGE.width}
            y1={STAGE.floor}
            y2={STAGE.floor}
          />
          {REFERENCES[reference].centred ? (
            <line
              className="guide pw-tick"
              x1={left - 44}
              x2={left - 8}
              y1={sy(CENTRE_LINE)}
              y2={sy(CENTRE_LINE)}
            />
          ) : null}
          <ReferenceSilhouette reference={reference} />
          {boxes.map(({ p, b, rank: r }) => (
            <rect key={`f-${p.id}`} className={`pw-fill pw-${r}`} {...b} />
          ))}
          {boxes.map(({ p, b, rank: r }) => (
            <rect key={`o-${p.id}`} className={`pw-line pw-${r}`} {...b} />
          ))}
          {labels.map((l) => (
            <text
              key={l.id}
              className="dim-text pw-label"
              x={right + 10}
              y={l.y}
              dominantBaseline="middle"
            >
              {l.text}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
