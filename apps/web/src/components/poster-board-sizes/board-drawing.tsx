import { type Board, boardPanels, LAYOUT_DEFAULTS, type Unit } from "@framesizes/sizes";

import { drawingLabel, foldedLabel, layout, len } from "./answer";

/*
 * The P2 drawing: one board in SVG at one scale, `k` units per board inch. On screen the stage is a
 * fixed width (556 units open, 170 folded) with bands for the labels, and its height follows the
 * board, so CSS scales it to the box and nothing is measured on the client. The printout draws the
 * same shapes in points (print-sheet.tsx).
 */

export type Mode = "open" | "folded" | "print";

/** Stage widths, the tallest board's height, and the label bands, in stage units. */
export const STAGE = { open: { w: 556, h: 520 }, folded: { w: 170, h: 220 } } as const;
export const BAND = { top: 34, left: 34, bottom: 34, right: 4, pad: 6 } as const;
/** A page is numbered, the title strip labelled, only when its box is big enough. */
const NUMBERED = 14;
const STRIP_LABEL = { h: 11, w: 40 } as const;

const tri = (b: Board) => b.kind === "tri-fold";
const r = (n: number) => Math.round(n * 100) / 100;

/**
 * Where the board sits on its stage: `k` units per inch, its top-left `ox`, `oy`, and the stage's
 * size. The board is centred across the stage; the stage is as tall as the board needs.
 */
export function fit(b: Board, mode: "open" | "folded") {
  const stage = STAGE[mode];
  const W = mode === "folded" ? b.w / 2 : b.w;
  const top = mode === "open" && tri(b) ? BAND.top : BAND.pad;
  const room = stage.w - BAND.left - BAND.right;
  const k = Math.min(room / W, (stage.h - top - BAND.bottom) / b.h);
  return {
    k,
    ox: BAND.left + (room - W * k) / 2,
    oy: top,
    width: stage.w,
    height: r(top + b.h * k + BAND.bottom),
  };
}

/** A length label in both units; `.u-in` / `.u-cm` show one. */
function Len({
  inches,
  x,
  y,
  rotate,
  className = "pb-lb",
}: {
  inches: number;
  x: number;
  y: number;
  rotate?: boolean;
  className?: string;
}) {
  const t = rotate ? `rotate(-90 ${r(x)} ${r(y)})` : undefined;
  return (
    <>
      {(["in", "cm"] as const satisfies readonly Unit[]).map((u) => (
        <text
          key={u}
          className={`${className} u-${u}`}
          x={r(x)}
          y={r(y)}
          transform={t}
          textAnchor="middle"
        >
          {len(inches, u)}
        </text>
      ))}
    </>
  );
}

/** A dimension line with end ticks. */
function Dim({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const v = x1 === x2;
  const t = 4;
  const ends = v
    ? `M${r(x1 - t)} ${r(y1)}H${r(x1 + t)}M${r(x2 - t)} ${r(y2)}H${r(x2 + t)}`
    : `M${r(x1)} ${r(y1 - t)}V${r(y1 + t)}M${r(x2)} ${r(y2 - t)}V${r(y2 + t)}`;
  return <path className="pb-dim" d={`M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}${ends}`} />;
}

/**
 * The board's shapes at `k` units per inch from (`ox`, `oy`): the board, a tri-fold's fold lines, the
 * title strip, every Letter page numbered in reading order, and the dimensions. Folded: half the
 * width with one centre line. Print: labels on the board's edges instead of in bands.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-board-is-drawn-to-scale-with-its-layout-grid}
 */
export function BoardShapes({
  b,
  mode,
  k,
  ox,
  oy,
}: {
  b: Board;
  mode: Mode;
  k: number;
  ox: number;
  oy: number;
}) {
  const folded = mode === "folded";
  const W = folded ? b.w / 2 : b.w;
  const BW = W * k;
  const BH = b.h * k;
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy + y * k;
  const panels = boardPanels(b);
  const { margin, title } = LAYOUT_DEFAULTS;
  const centre = panels[Math.floor(panels.length / 2)];
  const sheets = layout(b).panels.flatMap((p) => p.sheets);
  const stripW = centre ? (centre.w - 2 * margin) * k : 0;
  const stripH = (title - margin) * k;

  return (
    <g className={`pb-shapes is-${mode}`}>
      <rect className="pb-board" x={r(ox)} y={r(oy)} width={r(BW)} height={r(BH)} />
      {folded ? (
        <line className="pb-fold" x1={r(X(W / 2))} x2={r(X(W / 2))} y1={r(oy)} y2={r(oy + BH)} />
      ) : (
        <>
          {panels.slice(1).map((p) => (
            <line
              key={p.x}
              className="pb-fold"
              x1={r(X(p.x))}
              x2={r(X(p.x))}
              y1={r(oy)}
              y2={r(oy + BH)}
            />
          ))}
          {centre ? (
            <g>
              <rect
                className="pb-strip"
                x={r(X(centre.x + margin))}
                y={r(Y(margin))}
                width={r(stripW)}
                height={r(stripH)}
              />
              {stripH >= STRIP_LABEL.h && stripW >= STRIP_LABEL.w ? (
                <text
                  className="pb-strip-t"
                  x={r(X(centre.x + centre.w / 2))}
                  y={r(Y(margin) + stripH / 2)}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  Title
                </text>
              ) : null}
            </g>
          ) : null}
          {sheets.map((s, i) => (
            <g key={`${s.x}-${s.y}`}>
              <rect
                className="pb-page"
                x={r(X(s.x))}
                y={r(Y(s.y))}
                width={r(s.w * k)}
                height={r(s.h * k)}
              />
              {s.w * k >= NUMBERED ? (
                <text
                  className="pb-num"
                  x={r(X(s.x + s.w / 2))}
                  y={r(Y(s.y + s.h / 2))}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {i + 1}
                </text>
              ) : null}
            </g>
          ))}
        </>
      )}
      {mode === "print" ? (
        <g className="pb-edge">
          {/* Just outside the board's edges, in the space the page leaves around it. */}
          <Len inches={W} x={ox + BW / 2} y={oy + BH + 10} />
          <Len inches={b.h} x={ox - 4} y={oy + BH / 2} rotate />
          {tri(b)
            ? panels.map((p) => <Len key={p.x} inches={p.w} x={X(p.x + p.w / 2)} y={oy - 4} />)
            : null}
        </g>
      ) : (
        <g>
          <Dim x1={ox} y1={oy + BH + 8} x2={ox + BW} y2={oy + BH + 8} />
          <Len inches={W} x={ox + BW / 2} y={oy + BH + 30} />
          <Dim x1={ox - 8} y1={oy} x2={ox - 8} y2={oy + BH} />
          <Len inches={b.h} x={ox - 14} y={oy + BH / 2} rotate />
          {tri(b) && !folded
            ? panels.map((p) => (
                <g key={p.x}>
                  <Dim x1={X(p.x) + 3} y1={oy - 8} x2={X(p.x + p.w) - 3} y2={oy - 8} />
                  <Len inches={p.w} x={X(p.x + p.w / 2)} y={oy - 14} />
                </g>
              ))
            : null}
        </g>
      )}
    </g>
  );
}

/**
 * The board on its own stage, one image labelled with the board and its page count; `folded` draws a
 * tri-fold closed, labelled on its own.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-board-is-drawn-to-scale-with-its-layout-grid}
 * {@link openspec/specs/poster-board-sizes/spec.md#scenario-a-tri-folds-readout}
 */
export function BoardDrawing({ b, mode = "open" }: { b: Board; mode?: "open" | "folded" }) {
  const f = fit(b, mode);
  return (
    <svg
      className={`pb-draw is-${mode}`}
      viewBox={`0 0 ${f.width} ${f.height}`}
      role="img"
      aria-label={mode === "folded" ? foldedLabel(b) : drawingLabel(b)}
    >
      <BoardShapes b={b} mode={mode} k={f.k} ox={f.ox} oy={f.oy} />
    </svg>
  );
}
