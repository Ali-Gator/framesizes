import { ABOVE_FURNITURE, CENTRE_LINE } from "@framesizes/sizes";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";

import { U } from "@/components/ui/u";

import { both, type Both, feet, type HangView, len } from "./answer";

/*
 * The wall at true scale, floor to ceiling: an SVG in inches, 168 in wide with the frame centred at
 * x 84, `y` down from the ceiling. The texts are HTML pills over it, placed in percent, so they keep
 * their CSS size at any scale. Below 48 rem the stage shows the central 100 in: CSS widens the world
 * (the SVG and its pills) to 168% of the stage and shifts it left, while the edge pills sit in their
 * own layer pinned to the stage. One SVG, one label.
 *
 * After hydration the scene measures the stage and its pills: where that crop would cut the
 * measuring line or a pill, it shows a wider wall around the centre, still at true scale. The stage
 * keeps its size; the smaller world sits on the floor line with the room's background above.
 */

/** The drawn wall's width; the phone shows the middle `PHONE_W` of it. */
export const WALL_W = 168;
export const PHONE_W = 100;
/** Kept between the stage's side and a pill or the measuring line, in px. */
const EDGE = 4;
/** A side pill's gap from its point (`.hg-pill.is-l`, `.is-r`), in px. */
const NUDGE = 6;
/** The floor band under the wall. */
const FLOOR = 4;
const CX = WALL_W / 2;
/** A frame with no width is drawn this much as wide as it is tall. */
const GUESS = 18 / 22;
/** A sofa's back under this height; a bed with its headboard from it up. */
const BED_FROM = 40;

const r = (n: number) => Math.round(n * 100) / 100;

type Place = "r" | "l" | "below" | "above-l";
interface Pill {
  x: number;
  /** Above the floor. */
  y: number;
  text: Both;
  place: Place;
  tone?: "tape";
}
interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: "dash" | "fair";
}

/** A measuring line between two heights, with end ticks. */
const vdim = (x: number, a: number, b: number, tone?: Line["tone"]): Line[] => [
  { x1: x, y1: a, x2: x, y2: b, tone },
  { x1: x - 1.6, y1: a, x2: x + 1.6, y2: a, tone },
  { x1: x - 1.6, y1: b, x2: x + 1.6, y2: b, tone },
];

function Sofa({ f }: { f: number }) {
  const back = Math.max(f - 14, 4);
  return (
    <g className="hg-sofa" transform={`translate(${CX} 0)`}>
      <ellipse className="hg-shadow" cx="0" cy="-0.2" rx="44" ry="0.9" />
      <rect className="hg-furn" x="-42" y={r(-f)} width="84" height={r(back)} rx="3" />
      <g className="hg-soft">
        <rect x="-39" y={r(-f + 2)} width="25.4" height="12" rx="2.5" />
        <rect x="-12.7" y={r(-f + 2)} width="25.4" height="12" rx="2.5" />
        <rect x="13.6" y={r(-f + 2)} width="25.4" height="12" rx="2.5" />
      </g>
      <rect className="hg-furn" x="-39" y="-20" width="78" height="14" rx="2" />
      <rect className="hg-furn" x="-42" y="-25" width="7" height="19" rx="2.5" />
      <rect className="hg-furn" x="35" y="-25" width="7" height="19" rx="2.5" />
      <path
        className="hg-leg"
        d="M-38 -6 L-35.6 -6 L-36.2 0 L-37.4 0 Z M35.6 -6 L38 -6 L37.4 0 L36.2 0 Z"
      />
    </g>
  );
}

function Bed({ f }: { f: number }) {
  return (
    <g className="hg-bed" transform={`translate(${CX} 0)`}>
      <ellipse className="hg-shadow" cx="0" cy="-0.2" rx="40" ry="0.9" />
      <rect className="hg-furn" x="-32" y={r(-f)} width="64" height={r(f)} rx="4" />
      <rect className="hg-soft" x="-28" y={r(-f + 2)} width="56" height="12" rx="3" />
      <rect className="hg-linen" x="-28" y="-31" width="26" height="8" rx="3.5" />
      <rect className="hg-linen" x="2" y="-31" width="26" height="8" rx="3.5" />
      <rect className="hg-linen" x="-36" y="-25" width="72" height="17" rx="2.5" />
      <rect className="hg-fold" x="-36" y="-25" width="72" height="4" rx="2" />
      <rect className="hg-furn" x="-36" y="-8" width="72" height="4" />
      <rect className="hg-leg" x="-35" y="-4" width="2.5" height="4" />
      <rect className="hg-leg" x="32.5" y="-4" width="2.5" height="4" />
    </g>
  );
}

function Decor() {
  return (
    <>
      <g className="hg-lamp" transform="translate(16 0)">
        <rect className="hg-furn" x="-0.4" y="-49" width="0.8" height="49" />
        <ellipse className="hg-furn" cx="0" cy="-0.6" rx="3.6" ry="0.75" />
        <path className="hg-shade" d="M-6 -49 L6 -49 L4 -59.5 L-4 -59.5 Z" />
      </g>
      <g className="hg-plant" transform={`translate(${WALL_W - 16} 0)`}>
        <g className="hg-leaves">
          <ellipse cx="-3.5" cy="-18.4" rx="2.2" ry="7" transform="rotate(-28 -3.5 -18.4)" />
          <ellipse cx="0" cy="-22.4" rx="2.2" ry="8.5" transform="rotate(-4 0 -22.4)" />
          <ellipse cx="3.5" cy="-19.4" rx="2.2" ry="7.5" transform="rotate(22 3.5 -19.4)" />
          <ellipse cx="-5.5" cy="-14.4" rx="1.9" ry="5.5" transform="rotate(-55 -5.5 -14.4)" />
          <ellipse cx="5.5" cy="-14.4" rx="1.9" ry="5.5" transform="rotate(55 5.5 -14.4)" />
        </g>
        <path className="hg-shade" d="M-5.4 -11 L5.4 -11 L4.3 0 L-4.3 0 Z" />
        <rect className="hg-shade" x="-6" y="-12.4" width="12" height="1.6" rx="0.5" />
      </g>
    </>
  );
}

/**
 * The wall with the frame, one image labelled `label` (the view's label in the shown unit).
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-wall-is-drawn-at-true-scale}
 */
export function HangScene({ v, label }: { v: HangView; label: string }) {
  const C = v.ceiling;
  const H = C + FLOOR;
  /** SVG `y` for a height above the floor; the floor is at `C`, its band below it. */
  const sy = (y: number) => r(C - y);
  const top = (y: number) => `${r(((C - y) / H) * 100)}%`;

  const frame = v.frame;
  const fw = frame ? (v.hasWidth ? frame.w : frame.h * GUESS) : 0;
  const fx = CX - fw / 2;
  const hung = v.hung;
  const nail = hung?.nails[0]?.height;
  const furniture = v.spot === "above" ? v.furniture : null;
  const bed = furniture !== null && (v.name === "headboard" || furniture >= BED_FROM);

  const stage = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  /** The visible wall's width in inches when the approved crop would cut a label; null keeps it. */
  const [fit, setFit] = useState<number | null>(null);

  const lines: Line[] = [];
  const pills: Pill[] = [];
  const nails: number[] = [];
  if (hung && frame) {
    const mx = fx - 6;
    const to = nail ?? hung.centre;
    lines.push(...vdim(mx, 0, to));
    pills.push({
      x: mx,
      y: to,
      place: "l",
      tone: nail === undefined ? undefined : "tape",
      text: both((u) => (nail === undefined ? `Centre ${len(to, u)}` : len(to, u))),
    });
    const t = frame.y + frame.h;
    pills.push(
      { x: fx + fw, y: t, place: "r", text: both((u) => `Top ${len(t, u)}`) },
      { x: fx + fw, y: frame.y, place: "r", text: both((u) => `Bottom ${len(frame.y, u)}`) },
    );
    if (furniture !== null) {
      lines.push(...vdim(CX, furniture, frame.y));
      pills.push({
        x: CX,
        y: (furniture + frame.y) / 2,
        place: "l",
        text: both((u) => len(ABOVE_FURNITURE.min, u)),
      });
    }
    if (hung.tight) lines.push(...vdim(CX, t, C, "fair"));
    if (nail !== undefined) {
      for (const n of hung.nails) nails.push(CX + n.across);
      lines.push({ x1: mx, y1: nail, x2: nails[0] ?? CX, y2: nail, tone: "dash" });
      const [a, b] = nails;
      if (a !== undefined && b !== undefined) {
        const y = nail - 3;
        lines.push(
          { x1: a, y1: y, x2: b, y2: y },
          { x1: a, y1: nail - 1.8, x2: a, y2: nail - 4.2 },
          { x1: b, y1: nail - 1.8, x2: b, y2: nail - 4.2 },
        );
        pills.push({ x: CX, y, place: "below", text: both((u) => `${len(b - a, u)} apart`) });
      }
    }
  }

  /** The measuring line's outer tick: the line 6 in left of the frame, its tick 1.6 in wide. */
  const tick = hung && frame ? fx - 6 - 1.6 : CX;
  /** Fits the visible wall to the measuring line and the pills (design decision 3). */
  useLayoutEffect(() => {
    const el = stage.current;
    const shown = tags.current?.children;
    if (!el || !shown || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const w = el.clientWidth;
      const crop = matchMedia("(width < 48rem)").matches ? PHONE_W : WALL_W;
      const half = w / 2 - EDGE;
      let s = w / crop;
      /** A point `d` in from the centre, then `px` further out, stays on the stage at `s` px/in. */
      const hold = (d: number, px: number) => {
        if (d !== 0) s = Math.min(s, (half - px) / Math.abs(d));
      };
      hold(tick - CX, 0);
      pills.forEach((p, i) => {
        const pw = (shown[i] as HTMLElement | undefined)?.offsetWidth ?? 0;
        if (p.place === "l" || p.place === "r") hold(p.x - CX, NUDGE + pw);
        else hold(p.x - CX, pw / 2);
      });
      // ponytail: a pill wider than half the stage can't fit; cap the wall at 4 crops.
      s = Math.max(s, w / crop / 4);
      setFit(s < w / crop - 1e-6 ? r(w / s) : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  });

  /** The world spans `W` in from `x0`: the drawn wall, or the fitted view when that is wider. */
  const W = Math.max(WALL_W, fit ?? 0);
  const x0 = CX - W / 2;
  // On the floor line, true scale by aspect ratio: the pinned pills' layer too, so the ceiling and
  // centre-line pills follow the wall down.
  const world: CSSProperties | undefined = fit
    ? {
        left: `${r(((fit - W) / 2 / fit) * 100)}%`,
        right: "auto",
        width: `${r((W / fit) * 100)}%`,
        top: "auto",
        aspectRatio: `${r(W)} / ${H}`,
      }
    : undefined;
  const edge: CSSProperties | undefined = fit
    ? { top: "auto", aspectRatio: `${r(fit)} / ${H}` }
    : undefined;

  const art = frame ? Math.min(1, frame.h / 6, fw / 6) : 0;
  const pc = (p: { x: number; y: number }) => ({
    left: `${r(((p.x - x0) / W) * 100)}%`,
    top: top(p.y),
  });

  return (
    <div ref={stage} className="hg-stage" style={{ "--hv": H } as CSSProperties}>
      <div className="hg-world" style={world}>
        <svg
          viewBox={`${r(x0)} 0 ${r(W)} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={label}
        >
          <rect className="hg-ceil-line" x={r(x0)} y="0" width={r(W)} height="1.2" />
          <rect className="hg-base" x={r(x0)} y={C - 4} width={r(W)} height="4" />
          <rect className="hg-base-line" x={r(x0)} y={C - 4} width={r(W)} height="0.35" />
          <rect className="hg-floor" x={r(x0)} y={C} width={r(W)} height={FLOOR} />
          <g transform={`translate(0 ${C})`}>
            <Decor />
            {furniture === null ? null : bed ? <Bed f={furniture} /> : <Sofa f={furniture} />}
          </g>
          {v.spot === "wall" ? (
            <line
              className="hg-ln hg-centre"
              data-part="centre-line"
              x1={r(x0)}
              x2={r(x0 + W)}
              y1={sy(CENTRE_LINE)}
              y2={sy(CENTRE_LINE)}
            />
          ) : null}
          {frame && hung ? (
            <g className="hg-frame" data-part="frame">
              <rect
                className="hg-moulding"
                x={r(fx)}
                y={sy(frame.y + frame.h)}
                width={r(fw)}
                height={r(frame.h)}
              />
              <rect
                className="hg-art"
                x={r(fx + art)}
                y={sy(frame.y + frame.h - art)}
                width={r(fw - 2 * art)}
                height={r(frame.h - 2 * art)}
              />
            </g>
          ) : null}
          {frame && v.refused ? (
            <rect
              className="hg-ln hg-ghost"
              data-part="ghost"
              x={r(fx)}
              y={sy(frame.y + frame.h)}
              width={r(fw)}
              height={r(frame.h)}
            />
          ) : null}
          {lines.map((l, i) => (
            <line
              key={i}
              className={`hg-ln hg-dim${l.tone ? ` is-${l.tone}` : ""}`}
              x1={r(l.x1)}
              y1={sy(l.y1)}
              x2={r(l.x2)}
              y2={sy(l.y2)}
            />
          ))}
          {nail === undefined
            ? null
            : nails.map((x) => (
                <circle
                  key={x}
                  className="hg-ln hg-nail"
                  data-part="nail"
                  cx={r(x)}
                  cy={sy(nail)}
                  r="1.1"
                />
              ))}
        </svg>
        <div ref={tags} className="hg-pills" aria-hidden="true">
          {pills.map((p, i) => (
            <span
              key={i}
              className={`hg-pill is-${p.place}${p.tone ? ` is-${p.tone}` : ""}`}
              style={pc(p)}
            >
              <U in={p.text.in} cm={p.text.cm} />
            </span>
          ))}
        </div>
      </div>
      <div className="hg-pills" style={edge} aria-hidden="true">
        {hung?.tight ? null : (
          <span className="hg-pill is-quiet is-ceiling" style={{ top: top(C) }}>
            {feet(C)} ceiling
          </span>
        )}
        {v.spot === "wall" ? (
          <span className="hg-pill is-quiet is-line" style={{ top: top(CENTRE_LINE) }}>
            <U
              in={`${len(CENTRE_LINE, "in")} centre line`}
              cm={`${len(CENTRE_LINE, "cm")} centre line`}
            />
          </span>
        ) : null}
      </div>
    </div>
  );
}
