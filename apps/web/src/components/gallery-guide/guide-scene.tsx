import {
  ABOVE_SOFA,
  CENTRE_LINE,
  DEMO_ROOM,
  FIT,
  MOULDING,
  type Rect,
  SOFA,
} from "@framesizes/sizes";

import { U } from "@/components/ui/u";

import { drawingLabel, groupOf, LABELS, len, STEP } from "./answer";
import { DEFAULT_PICKS, type Picks } from "./picks";

/*
 * The 144 × 96 in demo wall at true scale in the drawn room: an SVG in inches, `y` up from the floor
 * and drawn flipped (svg y = 96 − y), with a 4 in floor band under it. Mark texts are HTML pills over
 * the SVG, placed in percent, so they keep their CSS size at any width (as G2's room scene).
 */

export type Art = "measure" | "paper" | "height" | "level";

const W = DEMO_ROOM.wall.bounds.w;
const H = DEMO_ROOM.wall.bounds.h;
const FLOOR = 4;
const VH = H + FLOOR;
const { sofa } = DEMO_ROOM;
/** The hook mark on a paper template, below its top edge (drawing only). */
const HOOK = 2;
/** The column of the bottom-height tape and mark, left of the sofa. */
const TAPE_X = 25;

const r = (n: number) => Math.round(n * 100) / 100;
const sy = (y: number) => r(H - y);
/** A rect in wall inches (y up) as SVG attributes. */
const at = ({ x, y, w, h }: Rect) => ({ x: r(x), y: sy(y + h), width: r(w), height: r(h) });
const inset = ({ x, y, w, h }: Rect, d: number): Rect => ({
  x: x + d,
  y: y + d,
  w: w - 2 * d,
  h: h - 2 * d,
});
/** Percent position of a point in wall inches, for an HTML mark. */
const pc = (x: number, y: number) => ({
  left: `${r((x / W) * 100)}%`,
  top: `${r(((H - y) / VH) * 100)}%`,
});

/** The drawn v2 room: ceiling shade, lamp and its light, baseboard, oak floor and plant. */
function Room() {
  const leaves: [number, number, number, number, number][] = [
    [-3.5, 18.5, 2.2, 7, -28],
    [0, 22.5, 2.2, 8.5, -4],
    [3.5, 19.5, 2.2, 7.5, 22],
    [-5.5, 14.5, 1.9, 5.5, -55],
    [5.5, 14.5, 1.9, 5.5, 55],
    [-2, 24.5, 1.7, 6, -16],
  ];
  return (
    <g className="gg-room" data-part="room">
      <rect className="gg-wall" x={0} y={0} width={W} height={VH} />
      <rect className="gg-ceiling" x={0} y={0} width={W} height={9} />
      <circle className="gg-light" cx={12} cy={sy(56)} r={40} />
      <rect className="gg-base" x={0} y={sy(4)} width={W} height={4} />
      <rect className="gg-floor" x={0} y={H} width={W} height={FLOOR} />
      <g className="gg-lamp" data-part="lamp">
        <rect className="gg-furn" {...at({ x: 11.6, y: 0.5, w: 0.8, h: 51.5 })} />
        <polygon
          className="gg-shade"
          points={`8.04,${sy(61.5)} 15.96,${sy(61.5)} 18,${sy(51)} 6,${sy(51)}`}
        />
        <ellipse className="gg-furn" cx={12} cy={sy(0.5)} rx={3.6} ry={0.75} />
      </g>
      <g className="gg-plant" data-part="plant">
        {leaves.map(([dx, y, rx, ry, a]) => (
          <ellipse
            key={`${dx} ${y}`}
            className="gg-leaf"
            cx={131 + dx}
            cy={sy(y)}
            rx={rx}
            ry={ry}
            transform={`rotate(${a} ${131 + dx} ${sy(y)})`}
          />
        ))}
        <polygon
          className="gg-pot"
          points={`125.6,${sy(11)} 136.4,${sy(11)} 135.3,${H} 126.7,${H}`}
        />
        <rect className="gg-pot" {...at({ x: 125, y: 11, w: 12, h: 1.6 })} rx={0.5} />
      </g>
    </g>
  );
}

/** The cushioned 84 in sofa, its back at 34 in. */
function Sofa() {
  const { x, w, h } = sofa;
  return (
    <g className="gg-sofa" data-part="sofa" data-width={w}>
      <rect className="gg-furn" {...at({ x, y: 12, w, h: h - 12 })} rx="3" />
      <rect className="gg-cushion" {...at({ x: x + 3, y: 20, w: w - 6, h: 12 })} rx="2.5" />
      <rect className="gg-furn" {...at({ x: x + 3, y: 6, w: w - 6, h: 14 })} rx="2" />
      <rect className="gg-cushion" {...at({ x: x + 4, y: 15.4, w: w - 8, h: 4.2 })} rx="1.6" />
      <rect className="gg-furn" {...at({ x, y: 6, w: 7, h: 19 })} rx="2.5" />
      <rect className="gg-furn" {...at({ x: x + w - 7, y: 6, w: 7, h: 19 })} rx="2.5" />
      <rect className="gg-pillow" {...at({ x: x + 8, y: 20.5, w: 10, h: 9 })} rx="2.5" />
      <rect
        className="gg-pillow gg-pillow-2"
        {...at({ x: x + w - 18, y: 20.5, w: 10, h: 9 })}
        rx="2.5"
      />
      <rect className="gg-leg" {...at({ x: x + 4, y: 0, w: 2.4, h: 6 })} />
      <rect className="gg-leg" {...at({ x: x + w - 6.4, y: 0, w: 2.4, h: 6 })} />
    </g>
  );
}

interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dashed?: boolean;
}
interface Mark {
  x: number;
  y: number;
  /** A length, written in both units. */
  inches?: number;
  /** A length range ("42 to 63 in"), with optional text after it. */
  text?: { in: string; cm: string };
  tape?: boolean;
  /** A grey label with no pill. */
  label?: boolean;
  /** Beside its point instead of centred on it: see `Place`. */
  place?: Place;
  /** Shown only where the drawing is wide enough for it (the centre line's label). */
  wide?: boolean;
}

/**
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-drawings-marks-keep-clear-of-each-other}
 * Where a mark sits against its point, so its pill keeps clear of the frames next to its line: `r`
 * right of it, `lu` above it and left of it. A pill is wider in cm than the inches it sits in on a
 * phone (about 2 px to the inch), so a height pill centred on a line 3.5 in from a frame would cover it.
 */
type Place = "r" | "lu" | "u";

/**
 * The room with the default layout or the mini planner's picks: frames at their outside sizes with a
 * 1 in moulding, or paper templates, and the marks for the state or the step. One image, labelled.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-group-is-drawn-at-true-scale-in-the-room}
 * {@link openspec/specs/gallery-wall-guide/spec.md#scenario-what-the-step-drawings-show}
 */
export function GuideScene({
  picks = DEFAULT_PICKS,
  art,
  label,
}: {
  picks?: Picks;
  art?: Art;
  label?: string;
}) {
  // A step picture always shows the default layout above the sofa.
  const p = art ? DEFAULT_PICKS : picks;
  const onSofa = p.spot === "sofa";
  const { frames, box } = groupOf(p);
  const top = box.y + box.h;
  const left = box.x;
  const right = box.x + box.w;
  const lines: Line[] = [];
  const marks: Mark[] = [];
  const tapes: Rect[] = [];
  const dots: { x: number; y: number }[] = [];
  const isBig = (id: string) => id === "18x24";
  const paper = (id: string) => art === "paper" || (art === "level" && !isBig(id));
  // The "8 in above the sofa" line runs up to the right-most frame whose bottom is the group's bottom.
  const low = frames.filter((f) => f.rect.y === box.y).sort((a, b) => b.rect.x - a.rect.x)[0];
  const lowX = low ? low.rect.x + low.rect.w / 2 : (left + right) / 2;

  if (!art) {
    // 5 in up: half a phone pill's height clears the frames' tops.
    lines.push({ x1: left, y1: top + 5, x2: right, y2: top + 5 });
    marks.push({ x: (left + right) / 2, y: top + 5, inches: box.w });
    lines.push({ x1: right + 3.5, y1: box.y, x2: right + 3.5, y2: top });
    // On an open wall the pill sits low on its line, below the dashed centre line and its label.
    marks.push({
      x: right + 3.5,
      y: box.y + box.h / (onSofa ? 2 : 4),
      inches: box.h,
      place: "r",
    });
    if (onSofa) {
      const back = sofa.y + sofa.h;
      lines.push({ x1: lowX, y1: back, x2: lowX, y2: box.y });
      marks.push({ x: lowX, y: (back + box.y) / 2, inches: ABOVE_SOFA, place: "r" });
      lines.push({ x1: TAPE_X, y1: 0, x2: TAPE_X, y2: box.y });
      lines.push({ x1: TAPE_X, y1: box.y, x2: left, y2: box.y, dashed: true });
      marks.push({ x: TAPE_X, y: box.y / 2, inches: box.y });
    } else {
      const x = left - 8;
      lines.push({ x1: x, y1: 0, x2: x, y2: CENTRE_LINE });
      marks.push({ x, y: CENTRE_LINE / 2, inches: CENTRE_LINE });
    }
  }
  if (art === "measure") {
    tapes.push({ x: 0, y: 84.4, w: W, h: 1.6 }, { x: sofa.x, y: 34.2, w: sofa.w, h: 1.6 });
    const two = SOFA.width * FIT.target;
    marks.push(
      { x: W / 2, y: 89, text: lenText(W, "wall") },
      { x: W / 2, y: 31, text: lenText(sofa.w, "sofa") },
      { x: W / 2, y: 61.6, text: lenText(two, "two-thirds", ", "), tape: true },
      {
        x: W / 2,
        y: 53.8,
        text: STEP.fitRange,
      },
    );
  }
  if (art === "paper" || art === "level") {
    for (const f of frames)
      if (paper(f.id)) dots.push({ x: f.rect.x + f.rect.w / 2, y: f.rect.y + f.rect.h - HOOK });
  }
  if (art === "paper") {
    const big = frames.find((f) => isBig(f.id));
    if (big) {
      // Above the group, a leader down to the big paper's hook.
      const cx = big.rect.x + big.rect.w / 2;
      const y = big.rect.y + big.rect.h;
      lines.push({ x1: cx, y1: top + 2, x2: cx, y2: y - HOOK });
      marks.push({ x: cx, y: top + 2, text: { in: "Hook mark", cm: "Hook mark" }, place: "u" });
    }
  }
  if (art === "height") {
    const back = sofa.y + sofa.h;
    tapes.push({ x: TAPE_X - 0.8, y: 0, w: 1.6, h: box.y });
    lines.push({ x1: TAPE_X, y1: box.y, x2: left, y2: box.y, dashed: true });
    marks.push({ x: TAPE_X, y: box.y + 3.4, inches: box.y, tape: true });
    lines.push({ x1: lowX, y1: back, x2: lowX, y2: box.y });
    marks.push({ x: lowX, y: (back + box.y) / 2, inches: box.y - back, place: "r" });
  }
  if (art === "level") {
    const big = frames.find((f) => isBig(f.id));
    if (big)
      marks.push({
        x: big.rect.x + big.rect.w / 2,
        y: big.rect.y + big.rect.h + 2.6,
        text: { in: "Level", cm: "Level" },
        place: "u",
      });
  }
  const centreLine = !onSofa || art === "height";
  if (centreLine) {
    const text = !art
      ? lenText(CENTRE_LINE, "centre line")
      : art === "height"
        ? lenText(CENTRE_LINE, "open wall", ": ")
        : null;
    // Above the line at the wall's right end; a phone has no room for it beside the group, and the
    // floor pill and the caption both give the 57 in.
    if (text) marks.push({ x: W - 2, y: CENTRE_LINE, text, label: true, place: "lu", wide: true });
  }
  const big = frames.find((f) => isBig(f.id));

  return (
    <div
      className={`gg-scene${art ? ` gg-art-${art}` : ""}`}
      style={{ aspectRatio: `${W} / ${VH}` }}
      role="img"
      aria-label={label ?? (art ? LABELS[art] : drawingLabel(p, "in"))}
    >
      <svg viewBox={`0 0 ${W} ${VH}`} aria-hidden="true">
        <Room />
        {onSofa ? <Sofa /> : null}
        {centreLine ? (
          <line
            className="gg-centre"
            data-part="centre-line"
            x1={0}
            y1={sy(CENTRE_LINE)}
            x2={W}
            y2={sy(CENTRE_LINE)}
          />
        ) : null}
        {art === "measure" ? (
          <rect
            className="gg-box"
            data-part="target"
            data-width={r(SOFA.width * FIT.target)}
            {...at({
              x: W / 2 - (SOFA.width * FIT.target) / 2,
              y: 44,
              w: SOFA.width * FIT.target,
              h: 28,
            })}
          />
        ) : (
          frames.map((f) =>
            paper(f.id) ? (
              <g key={`${f.rect.x} ${f.rect.y}`} data-part="paper" data-id={f.id}>
                <rect className="gg-paper" {...at(f.rect)} />
                <rect
                  className="gg-bit"
                  {...at({ x: f.rect.x - 1, y: f.rect.y + f.rect.h - 0.7, w: 3.2, h: 1.3 })}
                />
                <rect
                  className="gg-bit"
                  {...at({
                    x: f.rect.x + f.rect.w - 2.2,
                    y: f.rect.y + f.rect.h - 0.7,
                    w: 3.2,
                    h: 1.3,
                  })}
                />
              </g>
            ) : (
              <g key={`${f.rect.x} ${f.rect.y}`} data-part="frame" data-id={f.id}>
                <rect className="gg-frame" {...at(f.rect)} />
                <rect className="gg-art" {...at(inset(f.rect, MOULDING))} />
              </g>
            ),
          )
        )}
        {art === "level" && big ? (
          <g data-part="level">
            <rect
              className="gg-level"
              {...at({
                x: big.rect.x - 1,
                y: big.rect.y + big.rect.h + 0.2,
                w: big.rect.w + 2,
                h: 2.2,
              })}
              rx="0.6"
            />
            <rect
              className="gg-bubble"
              {...at({
                x: big.rect.x + big.rect.w / 2 - 2.5,
                y: big.rect.y + big.rect.h + 0.75,
                w: 5,
                h: 1.1,
              })}
              rx="0.55"
            />
          </g>
        ) : null}
        {tapes.map((t) => (
          <rect
            key={`${t.x} ${t.y}`}
            className="gg-tape"
            data-part="tape"
            data-length={r(Math.max(t.w, t.h))}
            {...at(t)}
          />
        ))}
        {lines.map((l) => (
          <line
            key={`${l.x1} ${l.y1} ${l.x2} ${l.y2}`}
            className={l.dashed ? "gg-dim gg-dash" : "gg-dim"}
            x1={r(l.x1)}
            y1={sy(l.y1)}
            x2={r(l.x2)}
            y2={sy(l.y2)}
          />
        ))}
      </svg>
      {dots.map((d) => (
        <span key={`${d.x} ${d.y}`} className="gg-dot" data-part="hook" style={pc(d.x, d.y)} />
      ))}
      {marks.map((m) => (
        <span
          key={`${m.x} ${m.y}`}
          className={`${m.label ? "gg-lbl" : m.tape ? "gg-pill gg-pill-tape" : "gg-pill"}${m.place ? ` gg-at-${m.place}` : ""}${m.wide ? " gg-lbl-wide" : ""}`}
          style={pc(m.x, m.y)}
        >
          {m.text ? (
            <U in={m.text.in} cm={m.text.cm} />
          ) : (
            <U in={len(m.inches ?? 0, "in")} cm={len(m.inches ?? 0, "cm")} />
          )}
        </span>
      ))}
    </div>
  );
}

/** "144 in wall", "56 in, two-thirds". */
function lenText(inches: number, word: string, sep = " ") {
  return { in: `${len(inches, "in")}${sep}${word}`, cm: `${len(inches, "cm")}${sep}${word}` };
}
