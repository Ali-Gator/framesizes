import { findFrame, MOULDING, type Rect } from "@framesizes/sizes";

import { U } from "@/components/ui/u";

import { groupOf, LABELS, len } from "./answer";
import { DEFAULT_PICKS } from "./picks";

/*
 * The two close-ups: step 2's 8x10 beside an 18x24 with their outside sizes, and step 4's gaps in the
 * default layout. An SVG in inches (64 × 40, y down), marks as HTML pills in percent.
 */

const VW = 64;
const VH = 40;
const r = (n: number) => Math.round(n * 100) / 100;
const pc = (x: number, y: number) => ({
  left: `${r((x / VW) * 100)}%`,
  top: `${r((y / VH) * 100)}%`,
});

interface Mark {
  x: number;
  y: number;
  inches?: number;
  text?: { in: string; cm: string };
  tape?: boolean;
  label?: boolean;
  /**
   * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-drawings-marks-keep-clear-of-each-other}
   * Beside its point, clear of the frames: `l`/`r` left/right of it, `u`/`d` above/below it. */
  place?: "l" | "r" | "u" | "d";
}
interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function outside(id: string) {
  const f = findFrame(id);
  if (!f) throw new Error(`${id} is not a frame`);
  return { w: f.w + 2 * MOULDING, h: f.h + 2 * MOULDING, picture: { w: f.w, h: f.h } };
}

function framesArt() {
  const small = outside("8x10");
  const big = outside("18x24");
  // Laid out for a 290 px phone drawing (about 4.5 px to the inch) in cm: room for the height pills
  // outside the pair, and for the name and the picture size over the 18x24.
  const base = 34.5;
  const a: Rect = { x: 16, y: base - small.h, w: small.w, h: small.h };
  const b: Rect = { x: 30, y: base - big.h, w: big.w, h: big.h };
  const lines: Line[] = [
    { x1: a.x, y1: base + 3.5, x2: a.x + a.w, y2: base + 3.5 },
    { x1: a.x - 2, y1: a.y, x2: a.x - 2, y2: base },
    { x1: b.x, y1: base + 3.5, x2: b.x + b.w, y2: base + 3.5 },
    { x1: b.x + b.w + 2, y1: b.y, x2: b.x + b.w + 2, y2: base },
  ];
  const pic = big.picture;
  const marks: Mark[] = [
    { x: a.x + a.w / 2, y: base + 3.5, inches: a.w },
    { x: a.x - 2, y: a.y + a.h / 2, inches: a.h, place: "l" },
    { x: b.x + b.w / 2, y: base + 3.5, inches: b.w },
    { x: b.x + b.w + 2, y: b.y + b.h / 2, inches: b.h, place: "r" },
    {
      x: a.x + a.w / 2,
      y: a.y - 0.6,
      text: { in: "8x10 frame", cm: "8x10 frame" },
      label: true,
      place: "u",
    },
    {
      x: b.x + b.w / 2,
      y: b.y - 4.4,
      text: { in: "18x24 frame", cm: "18x24 frame" },
      label: true,
      place: "u",
    },
    {
      x: b.x + b.w / 2,
      y: b.y - 0.6,
      place: "u",
      text: {
        in: `Picture ${len(pic.w, "in").split(" ")[0]} × ${len(pic.h, "in")}`,
        cm: `Picture ${len(pic.w, "cm").split(" ")[0]} × ${len(pic.h, "cm")}`,
      },
    },
  ];
  return { frames: [a, b], lines, marks };
}

function spacingArt() {
  const { frames, box } = groupOf(DEFAULT_PICKS);
  const gap = DEFAULT_PICKS.gap;
  // The group sits right of centre: the gap between the left column's frames is marked outside it.
  const ox = 14 - box.x;
  const top = box.y + box.h;
  const oy = 7;
  const at = (f: Rect): Rect => ({ x: f.x + ox, y: oy + (top - (f.y + f.h)), w: f.w, h: f.h });
  const rects = frames.map((f) => at(f.rect));
  const [l1, l2, big, r1] = rects;
  const lines: Line[] = [{ x1: 14, y1: 4.5, x2: 14 + box.w, y2: 4.5 }];
  const marks: Mark[] = [{ x: 14 + box.w / 2, y: 4.5, inches: box.w }];
  if (l1 && l2 && big && r1) {
    // A 3 in gap is narrower than its pill on a phone, so each pill sits outside the group: the gaps
    // across under it, the gap down left of it.
    const low = oy + box.h + 1;
    const lx = l1.x + l1.w;
    const rx = big.x + big.w;
    const vx = l1.x - 1.5;
    lines.push(
      { x1: lx, y1: low, x2: big.x, y2: low },
      { x1: rx, y1: low, x2: r1.x, y2: low },
      { x1: vx, y1: l1.y + l1.h, x2: vx, y2: l2.y },
    );
    marks.push(
      { x: (lx + big.x) / 2, y: low, inches: gap, tape: true, place: "d" },
      { x: (rx + r1.x) / 2, y: low, inches: gap, tape: true, place: "d" },
      { x: vx, y: l1.y + l1.h + gap / 2, inches: gap, tape: true, place: "l" },
    );
  }
  return { frames: rects, lines, marks };
}

/**
 * A close-up for step 2 (`frames`) or step 4 (`spacing`), one labelled image.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-each-steps-picture-shows-what-the-hands-do}
 */
export function Closeup({ art }: { art: "frames" | "spacing" }) {
  const { frames, lines, marks } = art === "frames" ? framesArt() : spacingArt();
  return (
    <div
      className={`gg-scene gg-close gg-art-${art}`}
      style={{ aspectRatio: `${VW} / ${VH}` }}
      role="img"
      aria-label={LABELS[art]}
    >
      <svg viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
        <rect className="gg-wall" x={0} y={0} width={VW} height={VH} />
        {frames.map((f) => (
          <g key={`${f.x} ${f.y}`} data-part="frame">
            <rect className="gg-frame" x={r(f.x)} y={r(f.y)} width={r(f.w)} height={r(f.h)} />
            <rect
              className="gg-art"
              x={r(f.x + MOULDING)}
              y={r(f.y + MOULDING)}
              width={r(f.w - 2 * MOULDING)}
              height={r(f.h - 2 * MOULDING)}
            />
          </g>
        ))}
        {lines.map((l) => (
          <line
            key={`${l.x1} ${l.y1} ${l.x2} ${l.y2}`}
            className="gg-dim"
            x1={r(l.x1)}
            y1={r(l.y1)}
            x2={r(l.x2)}
            y2={r(l.y2)}
          />
        ))}
      </svg>
      {marks.map((m) => (
        <span
          key={`${m.x} ${m.y}`}
          className={`${m.label ? "gg-lbl" : m.tape ? "gg-pill gg-pill-tape" : "gg-pill"}${m.place ? ` gg-at-${m.place}` : ""}`}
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
