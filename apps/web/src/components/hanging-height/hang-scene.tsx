import { ABOVE_FURNITURE, CENTRE_LINE } from "@framesizes/sizes";
import {
  type CSSProperties,
  type ReactNode,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { U } from "@/components/ui/u";

import { both, type Both, feet, type HangView, len } from "./answer";

/*
 * The wall at true scale, floor to ceiling: an SVG in inches, 168 in wide with the frame centred at
 * x 84, `y` down from the ceiling. The texts are HTML pills over it, placed in percent, so they keep
 * their CSS size at any scale. Below 60 rem the stage shows the central 100 in: CSS widens the world
 * (the SVG and its pills) to 168% of the stage and shifts it left, while the edge pills sit in their
 * own layer pinned to the stage. One SVG, one label.
 *
 * After hydration the scene measures the stage and its pills (BL-180, BL-182, the approved canvas's
 * `renderVals`): when "Top" and "Bottom" cannot fit right of the frame, or the measuring pill fits on
 * neither side of its line, it shows just enough more wall, centred on the frame and at true scale,
 * the stage's size and floor line kept; then it keeps the side pills inside the stage, Top and
 * Bottom apart, and the measuring pill and "8 in" apart, and moves the "N in apart" pill down past
 * any of them it meets (BL-188). The "57 in centre line" label hides while one of these pills covers
 * its words (BL-187). Where nothing would be cut or covered it writes nothing, so the approved crop
 * stays.
 */

/** The drawn wall's width; below 60 rem the stage shows the middle `PHONE_W` of it. */
export const WALL_W = 168;
export const PHONE_W = 100;
/** Kept between the stage's edge and a pill, and within each pushed pair (Top and Bottom, the measuring pill and "8 in"), in px; the "N in apart" pill keeps 2 px under the pill it passes. */
const EDGE = 4;
/** A side pill's gap from its point (`.hg-pill.is-l`, `.is-r`), in px. */
const NUDGE = 6;
/** A pill may reach this far down or up into the line box of the centre line label's words, clear of the letters, in px. */
const TOUCH = 2;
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
  /** "Centre", "Top" or "Bottom": below 60 rem it sits above the length, `text`. */
  word?: string;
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
const vdim = (x: number, a: number, b: number, tone?: Line["tone"], tick = 1.6): Line[] => [
  { x1: x, y1: a, x2: x, y2: b, tone },
  { x1: x - tick, y1: a, x2: x + tick, y2: a, tone },
  { x1: x - tick, y1: b, x2: x + tick, y2: b, tone },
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

/** The lamp and the plant, 16 in in from the shown wall's edges; CSS hides them below 60 rem. */
function Decor({ x0, w }: { x0: number; w: number }) {
  return (
    <>
      <g className="hg-lamp" transform={`translate(${r(x0 + 16)} 0)`}>
        <rect className="hg-furn" x="-0.4" y="-49" width="0.8" height="49" />
        <ellipse className="hg-furn" cx="0" cy="-0.6" rx="3.6" ry="0.75" />
        <path className="hg-shade" d="M-6 -49 L6 -49 L4 -59.5 L-4 -59.5 Z" />
      </g>
      <g className="hg-plant" transform={`translate(${r(x0 + w - 16)} 0)`}>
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
 * What the fit changed, or null when the approved crop shows everything: the shown wall `w` × `h`
 * in inches at `s` px to the inch (null keeps the crop), the measuring pill moved right of its line,
 * and each world pill's `top` moved to keep it inside the stage or apart from its neighbour, the
 * "N in apart" pill's moved down past the frame's pills it meets, and the centre line label `covered`
 * by one of them.
 */
interface Fit {
  view: { w: number; h: number; s: number } | null;
  right: boolean;
  tops: (string | null)[];
  covered: boolean;
}

/**
 * The wall with the frame, one image labelled `label` (the view's label in the shown unit).
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-wall-is-drawn-at-true-scale}
 */
export function HangScene({ v, label }: { v: HangView; label: string }) {
  const C = v.ceiling;
  const H = C + FLOOR;
  const stage = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const lineLabel = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState<Fit | null>(null);
  /** The shown wall: the drawn 168 in, or the fitted view centred on the frame on the floor line. */
  const vw = fit?.view?.w ?? WALL_W;
  const vh = fit?.view?.h ?? H;
  const x0 = CX - vw / 2;
  const y0 = H - vh;
  /** SVG `y` for a height above the floor; the floor is at `C`, its band below it. */
  const sy = (y: number) => r(C - y);
  const top = (y: number) => `${r(((C - y - y0) / vh) * 100)}%`;
  /** Ticks and nails keep a visible size on a widened wall (the canvas's `tk` and nail `r`). */
  const tick = fit?.view ? Math.max(1.6, 5.2 / fit.view.s) : 1.6;
  const nailR = fit?.view ? Math.max(1.1, 3.6 / fit.view.s) : 1.1;

  const frame = v.frame;
  const fw = frame ? (v.hasWidth ? frame.w : frame.h * GUESS) : 0;
  const fx = CX - fw / 2;
  const hung = v.hung;
  const nail = hung?.nails[0]?.height;
  const furniture = v.spot === "above" ? v.furniture : null;
  const bed = furniture !== null && (v.name === "headboard" || furniture >= BED_FROM);

  const lines: Line[] = [];
  const pills: Pill[] = [];
  const nails: number[] = [];
  if (hung && frame) {
    const mx = fx - 6;
    const to = nail ?? hung.centre;
    lines.push(...vdim(mx, 0, to, undefined, tick));
    pills.push(
      nail === undefined
        ? { x: mx, y: to, place: "l", word: "Centre", text: both((u) => len(to, u)) }
        : { x: mx, y: to, place: "l", tone: "tape", text: both((u) => len(to, u)) },
    );
    const t = frame.y + frame.h;
    pills.push(
      { x: fx + fw, y: t, place: "r", word: "Top", text: both((u) => len(t, u)) },
      { x: fx + fw, y: frame.y, place: "r", word: "Bottom", text: both((u) => len(frame.y, u)) },
    );
    if (furniture !== null) {
      lines.push(...vdim(CX, furniture, frame.y, undefined, tick));
      pills.push({
        x: CX,
        y: (furniture + frame.y) / 2,
        place: "l",
        text: both((u) => len(ABOVE_FURNITURE.min, u)),
      });
    }
    if (hung.tight) lines.push(...vdim(CX, t, C, "fair", tick));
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

  /** Fits the shown wall and the side pills to the stage, from the approved crop each time. */
  const measure = useEffectEvent(() => {
    const el = stage.current;
    const shown = tags.current?.children;
    if (!el || !shown || typeof ResizeObserver === "undefined") return;
    const sw = el.clientWidth;
    const sh = el.clientHeight;
    if (!sw || !sh) return;
    /** The approved crop from the stage's CSS aspect: 100 in below 60 rem, 168 in from it. */
    const s0 = sw / Math.round((sw * H) / sh);
    const hw = sw / 2;
    const size = (i: number) => shown[i] as HTMLElement | undefined;
    let s = s0;
    let right = false;
    let covered = false;
    const tops: (string | null)[] = pills.map(() => null);
    const [m, t, b] = [size(0), size(1), size(2)];
    const [pm, pt, pb] = pills;
    if (hung && frame && m && t && b && pm && pt && pb) {
      // "Top" and "Bottom" right of the frame; no room, show more wall.
      s = Math.min(s, (hw - NUDGE - Math.max(t.offsetWidth, b.offsetWidth) - EDGE) / (fw / 2));
      // The measuring pill left of its line; no room, right of it unless a nail is under it.
      const left = (hw - NUDGE - m.offsetWidth - EDGE) / (fw / 2 + 6);
      if (s > left) {
        const lx = hw - (fw / 2 + 6) * s;
        const [from, to] = [lx + NUDGE, lx + NUDGE + m.offsetWidth];
        const hit = nails.some((x) => {
          const at = hw + (x - CX) * s;
          return at > from - 6 && at < to + 6;
        });
        if (lx >= EDGE && !hit) right = true;
        else s = left;
      }
      if (!(s > 0)) {
        setFit(null);
        return;
      }
      // Each side pill's centre inside the stage, then each pair apart (the canvas's order).
      const base = H - sh / s;
      const at = (y: number) => (C - y - base) * s;
      const clamp = (y: number, h: number) =>
        Math.min(sh - h / 2 - EDGE, Math.max(h / 2 + EDGE, y));
      /** Pushes `upper` and `lower` apart, half the gap each, then both back inside the stage. */
      const apart = (yU: number, hU: number, yL: number, hL: number) => {
        const gap = (hU + hL) / 2 + EDGE - (yL - yU);
        if (gap > 0) [yU, yL] = [yU - gap / 2, yL + gap / 2];
        const shift = Math.max(0, hU / 2 + EDGE - yU) || Math.min(0, sh - hL / 2 - EDGE - yL);
        return [yU + shift, yL + shift] as const;
      };
      const [yT, yB] = apart(
        clamp(at(pt.y), t.offsetHeight),
        t.offsetHeight,
        clamp(at(pb.y), b.offsetHeight),
        b.offsetHeight,
      );
      let yM = clamp(at(pm.y), m.offsetHeight);
      const moved: [number, Pill, number][] = [
        [1, pt, yT],
        [2, pb, yB],
      ];
      // The "8 in" pill, left of its line in the furniture gap, apart from the measuring pill
      // when their spans meet across.
      const e = size(3);
      const pe = pills[3];
      if (furniture !== null && e && pe) {
        let yE = clamp(at(pe.y), e.offsetHeight);
        const lx = hw - (fw / 2 + 6) * s;
        const ml = right ? lx + NUDGE : lx - NUDGE - m.offsetWidth;
        const el = hw - NUDGE - e.offsetWidth;
        if (ml < hw - NUDGE + EDGE && el < ml + m.offsetWidth + EDGE)
          [yM, yE] = apart(yM, m.offsetHeight, yE, e.offsetHeight);
        moved.push([3, pe, yE]);
      }
      moved.push([0, pm, yM]);
      const boxes = moved
        .map(([i, p, y]) => {
          const w = size(i)?.offsetWidth ?? 0;
          const h = size(i)?.offsetHeight ?? 0;
          const x = hw + (p.x - CX) * s;
          const l = (i === 0 && right) || p.place === "r" ? x + NUDGE : x - NUDGE - w;
          return { l, r: l + w, t: y - h / 2, b: y + h / 2 };
        })
        .sort((p, q) => p.t - q.t);
      // The "N in apart" pill (BL-188): its top 4 px under the D-rings' line, moved down just past
      // each of the frame's pills it meets (2 px clear), top to bottom, then kept inside the stage.
      // No other pill moves for it. Its `top` is its line, the CSS adding the 4 px.
      const ia = pills.length - 1;
      const pa = pills[ia];
      const a = size(ia);
      if (pa?.place === "below" && a) {
        const [aw, ah] = [a.offsetWidth, a.offsetHeight];
        const al = hw + (pa.x - CX) * s - aw / 2;
        let yA = at(pa.y) + 4;
        for (const o of boxes)
          if (al < o.r && o.l < al + aw && yA < o.b + 2 && o.t - 2 < yA + ah) yA = o.b + 2;
        yA = Math.min(yA, sh - EDGE - ah);
        moved.push([ia, pa, yA - 4]);
        boxes.push({ l: al, r: al + aw, t: yA, b: yA + ah });
      }
      // The centre line label (BL-187): its words' box in this fit, from its CSS (4 px from the
      // stage's right edge, 2 px above the line, less its padding and border). Not displayed, 0 wide.
      const c = lineLabel.current;
      if (c?.offsetWidth) {
        const y = at(CENTRE_LINE);
        const words = {
          l: sw - 4 - c.offsetWidth + 8,
          r: sw - 4 - 8,
          t: y - 2 - c.offsetHeight + 2,
          b: y - 2 - 2,
        };
        covered = boxes.some(
          (o) =>
            o.l < words.r &&
            words.l < o.r &&
            Math.min(o.b, words.b) - Math.max(o.t, words.t) > TOUCH,
        );
      }
      for (const [i, p, y] of moved)
        if (Math.abs(y - at(p.y)) > 0.5) tops[i] = `${r((y / sh) * 100)}%`;
    }
    const view = s < s0 - 1e-6 ? { w: r(sw / s), h: r(sh / s), s: r(s) } : null;
    const next =
      view || right || covered || tops.some(Boolean) ? { view, right, tops, covered } : null;
    setFit((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  });
  /** One observer for the stage's size and one wait for the web fonts, for the scene's life. */
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let live = true;
    const observer = new ResizeObserver(() => measure());
    observer.observe(el);
    void document.fonts?.ready.then(() => {
      if (live) measure();
    });
    return () => {
      live = false;
      observer.disconnect();
    };
  }, []);
  /**
   * Again before paint whenever what is measured changes: the pills (their heights, words and
   * places), the nails, the frame's width, the furniture, the wall and the unit (in `label`).
   * Typing a field or switching the unit changes the pills without resizing the stage. `fit` is not
   * in it: the measured pills never depend on it.
   */
  const key = JSON.stringify([
    pills.map((p) => [p.y, p.word, p.tone, p.place]),
    nails,
    fw,
    furniture,
    H,
    label,
  ]);
  useLayoutEffect(() => measure(), [key]);

  const art = frame ? Math.min(1, frame.h / 6, fw / 6) : 0;
  const pc = (p: { x: number; y: number }) => ({
    left: `${r(((p.x - x0) / vw) * 100)}%`,
    top: top(p.y),
  });
  /** A pill's text in one unit: the word and the length in their own spans, a space between. */
  const say = (p: Pill, t: string): ReactNode =>
    p.word ? (
      <>
        <span className="hg-w">{p.word}</span> <span className="hg-len">{t}</span>
      </>
    ) : (
      t
    );

  return (
    <div ref={stage} className="hg-stage" style={{ "--hv": H } as CSSProperties}>
      <div className="hg-world" style={fit?.view ? { left: 0, width: "100%" } : undefined}>
        <svg
          viewBox={`${r(x0)} ${r(y0)} ${r(vw)} ${r(vh)}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={label}
        >
          <rect className="hg-ceil-line" x={r(x0)} y="0" width={r(vw)} height="1.2" />
          <rect className="hg-base" x={r(x0)} y={C - 4} width={r(vw)} height="4" />
          <rect className="hg-base-line" x={r(x0)} y={C - 4} width={r(vw)} height="0.35" />
          <rect className="hg-floor" x={r(x0)} y={C} width={r(vw)} height={FLOOR} />
          <g transform={`translate(0 ${C})`}>
            <Decor x0={x0} w={vw} />
            {furniture === null ? null : bed ? <Bed f={furniture} /> : <Sofa f={furniture} />}
          </g>
          {v.spot === "wall" ? (
            <line
              className="hg-ln hg-centre"
              data-part="centre-line"
              x1={r(x0)}
              x2={r(x0 + vw)}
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
                  r={r(nailR)}
                />
              ))}
        </svg>
        <div ref={tags} className="hg-pills" aria-hidden="true">
          {pills.map((p, i) => (
            <span
              key={i}
              className={`hg-pill is-${i === 0 && fit?.right ? "r" : p.place}${p.tone ? ` is-${p.tone}` : ""}`}
              style={{ ...pc(p), ...(fit?.tops[i] ? { top: fit.tops[i] } : null) }}
            >
              <U in={say(p, p.text.in)} cm={say(p, p.text.cm)} />
            </span>
          ))}
        </div>
      </div>
      <div className="hg-pills" aria-hidden="true">
        {hung?.tight ? null : (
          <span className="hg-pill is-quiet is-ceiling" style={{ top: top(C) }}>
            {feet(C)} ceiling
          </span>
        )}
        {v.spot === "wall" ? (
          <span
            ref={lineLabel}
            className="hg-pill is-quiet is-line"
            style={{ top: top(CENTRE_LINE), visibility: fit?.covered ? "hidden" : undefined }}
          >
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
