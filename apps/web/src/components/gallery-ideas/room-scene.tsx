import {
  GALLERY_GAP,
  MOULDING,
  nosing,
  type Rect,
  type RoomId,
  STAIR,
  WALL_HEIGHT,
} from "@framesizes/sizes";

import { U } from "@/components/ui/u";

import { ideaAt, ideasAt, itemBoxes, label as labelOf, len, roomSize } from "./answer";

/*
 * One room at true scale: an SVG in inches, `x` across from the piece's centre (from the foot of the
 * flight on stairs) and `y` up from the floor, drawn with `y` flipped. The mark texts are HTML pills
 * over the SVG, placed in percent, so they keep their CSS size at any scale.
 */

/** The floor band under the wall, and the landing at each end of a flight. */
const FLOOR = 4;
const LANDING = 18;
/** Room above a flight's group. */
const HEADROOM = 12;
/** A room's wall is this wide, centred on its piece. */
const ROOM_W = 144;

const r = (n: number) => Math.round(n * 100) / 100;

/** The drawn area in inches: left, top (as a height above the floor) and size. */
export function viewOf(room: RoomId, size: string, idea: string) {
  if (room !== "stairs")
    return { x: -ROOM_W / 2, top: WALL_HEIGHT, w: ROOM_W, h: WALL_HEIGHT + FLOOR };
  const steps = roomSize(room, size).value;
  const run = steps * STAIR.run;
  const { box } = ideaAt(room, size, idea);
  const top = Math.ceil(Math.max(box.y + box.h, steps * STAIR.rise) + HEADROOM);
  return { x: -LANDING, top, w: run + 2 * LANDING, h: top + FLOOR };
}

/** A rect in engine inches as SVG attributes. */
const at = ({ x, y, w, h }: Rect) => ({ x: r(x), y: r(-(y + h)), width: r(w), height: r(h) });

function Sofa({ p }: { p: Rect }) {
  const { x, w, h } = p;
  return (
    <g className="gi-sofa">
      <rect className="gi-furn" {...at({ x, y: 12, w, h: h - 12 })} rx="3" />
      <rect className="gi-furn" {...at({ x: x + 3, y: 6, w: w - 6, h: 14 })} rx="2" />
      <rect className="gi-cushion" {...at({ x: x + 4, y: 15.4, w: w - 8, h: 4.2 })} rx="1.6" />
      <rect className="gi-furn" {...at({ x, y: 6, w: 7, h: 19 })} rx="2.5" />
      <rect className="gi-furn" {...at({ x: x + w - 7, y: 6, w: 7, h: 19 })} rx="2.5" />
      <rect className="gi-leg" {...at({ x: x + 4, y: 0, w: 2.4, h: 6 })} />
      <rect className="gi-leg" {...at({ x: x + w - 6.4, y: 0, w: 2.4, h: 6 })} />
    </g>
  );
}

function Bed({ p }: { p: Rect }) {
  const { x, w, h } = p;
  const stands = [x - 24, x + w + 6];
  return (
    <g className="gi-bed">
      <rect className="gi-furn" {...at({ x: x - 2, y: 4, w: w + 4, h: h - 4 })} rx="3" />
      <rect className="gi-pillow" {...at({ x: x + 3, y: 24.5, w: w / 2 - 4.5, h: 8 })} rx="3" />
      <rect className="gi-pillow" {...at({ x: 1.5, y: 24.5, w: w / 2 - 4.5, h: 8 })} rx="3" />
      <rect className="gi-linen" {...at({ x: x - 1, y: 10, w: w + 2, h: 16 })} rx="2" />
      <rect className="gi-throw" {...at({ x: x - 1, y: 12, w: w + 2, h: 4.5 })} />
      <rect className="gi-furn" {...at({ x: x - 1, y: 4, w: w + 2, h: 6 })} />
      {stands.map((sx) => (
        <rect key={sx} className="gi-wood" {...at({ x: sx, y: 0, w: 18, h: 24 })} rx="1" />
      ))}
    </g>
  );
}

function Tv({ p }: { p: Rect }) {
  return (
    <g className="gi-tv-room">
      <rect className="gi-wood" {...at({ x: -42, y: 3, w: 84, h: 15 })} rx="1" />
      <rect className="gi-leg" {...at({ x: -40, y: 0, w: 2, h: 3 })} />
      <rect className="gi-leg" {...at({ x: 38, y: 0, w: 2, h: 3 })} />
      <rect className="gi-tv" {...at(p)} rx="0.6" />
    </g>
  );
}

function Stairs({ steps, thumb }: { steps: number; thumb: boolean }) {
  const run = steps * STAIR.run;
  const pts: string[] = [`${-LANDING},0`, "0,0"];
  for (let k = 1; k <= steps; k++) {
    pts.push(`${(k - 1) * STAIR.run},${-k * STAIR.rise}`, `${k * STAIR.run},${-k * STAIR.rise}`);
  }
  pts.push(
    `${run + LANDING},${-steps * STAIR.rise}`,
    `${run + LANDING},${FLOOR}`,
    `${-LANDING},${FLOOR}`,
  );
  const last = (steps - 1) * STAIR.run;
  return (
    <g className="gi-stairs">
      <polygon className="gi-flight" points={pts.join(" ")} />
      {Array.from({ length: steps }, (_, i) => (
        <rect
          key={i}
          className="gi-nosing"
          {...at({
            x: i * STAIR.run - 0.8,
            y: (i + 1) * STAIR.rise - 1.3,
            w: STAIR.run + 0.8,
            h: 1.3,
          })}
        />
      ))}
      <rect className="gi-floor" {...at({ x: -LANDING, y: -FLOOR, w: LANDING, h: FLOOR })} />
      {thumb ? null : (
        <line
          className="gi-nosing-line"
          x1={0}
          y1={r(-nosing(0))}
          x2={r(last)}
          y2={r(-nosing(last))}
        />
      )}
    </g>
  );
}

interface Mark {
  /** Where the text sits, in inches. */
  x: number;
  y: number;
  inches: number;
}

/**
 * The room with the idea on its wall, one image labelled by `label` (the idea's own label by
 * default). `thumb` drops the marks; `decorative` hides it from assistive technology.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-room-is-drawn-at-true-scale-with-the-picked-idea}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-every-picture-has-its-own-label}
 */
export function RoomScene({
  room,
  size,
  idea,
  label,
  thumb = false,
  decorative = false,
}: {
  room: RoomId;
  size: string;
  idea: string;
  label?: string;
  thumb?: boolean;
  decorative?: boolean;
}) {
  const v = viewOf(room, size, idea);
  const { piece } = ideasAt(room, size);
  const i = ideaAt(room, size, idea);
  const { box } = i;
  const stairs = room === "stairs";
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const marks: Mark[] = [];
  const dots: { x: number; y: number }[] = [];
  if (!thumb && stairs) {
    const items = itemBoxes(room, size, idea);
    const mid = items[Math.floor(items.length / 2)];
    if (mid) {
      const cx = mid.x + mid.w / 2;
      const cy = mid.y + mid.h / 2;
      const nose = nosing(cx);
      const mx = mid.x + mid.w + GALLERY_GAP / 2;
      lines.push({ x1: mx, y1: cy, x2: mx, y2: nose }, { x1: cx, y1: nose, x2: mx, y2: nose });
      dots.push({ x: cx, y: cy }, { x: cx, y: nose });
      marks.push({ x: mx, y: (cy + nose) / 2, inches: cy - nose });
    }
  } else if (!thumb && piece) {
    const top = box.y + box.h + 3.5;
    lines.push({ x1: box.x, y1: top, x2: box.x + box.w, y2: top });
    marks.push({ x: box.x + box.w / 2, y: top, inches: box.w });
    if (box.y > piece.y + piece.h) {
      const base = piece.y + piece.h;
      lines.push({ x1: 0, y1: box.y, x2: 0, y2: base });
      marks.push({ x: 0, y: (box.y + base) / 2, inches: box.y - base });
    } else {
      // Beside a TV: the gap from the screen's right edge to its column.
      const x = piece.x + piece.w;
      const gap = Math.min(...i.frames.map((f) => f.rect.x).filter((fx) => fx > x)) - x;
      lines.push({ x1: x, y1: piece.y + piece.h / 2, x2: x + gap, y2: piece.y + piece.h / 2 });
      marks.push({ x: x + gap / 2, y: piece.y + piece.h / 2, inches: gap });
    }
  }
  const pc = (x: number, y: number) => ({
    left: `${r(((x - v.x) / v.w) * 100)}%`,
    top: `${r(((v.top - y) / v.h) * 100)}%`,
  });
  const a11y = decorative
    ? { "aria-hidden": true as const }
    : { role: "img", "aria-label": label ?? labelOf(room, size, idea) };

  return (
    <div
      className={`gi-scene${thumb ? " gi-thumb" : ""}${stairs ? " is-stairs" : ""}`}
      style={{ aspectRatio: `${v.w} / ${v.h}` }}
      {...a11y}
    >
      <svg viewBox={`${r(v.x)} ${r(-v.top)} ${r(v.w)} ${r(v.h)}`} aria-hidden="true">
        <rect className="gi-wall" x={r(v.x)} y={r(-v.top)} width={r(v.w)} height={r(v.h)} />
        {stairs ? null : (
          <g>
            <rect className="gi-ceiling" x={r(v.x)} y={-WALL_HEIGHT} width={v.w} height={9} />
            <rect className="gi-base" x={r(v.x)} y={-4} width={v.w} height={4} />
            <rect className="gi-floor" x={r(v.x)} y={0} width={v.w} height={FLOOR} />
          </g>
        )}
        {room === "living" && piece ? <Sofa p={piece} /> : null}
        {room === "bedroom" && piece ? <Bed p={piece} /> : null}
        {room === "tv" && piece ? <Tv p={piece} /> : null}
        {stairs ? <Stairs steps={roomSize(room, size).value} thumb={thumb} /> : null}
        {i.frames.map((f) => (
          <g key={`${f.rect.x} ${f.rect.y}`} data-id={f.id}>
            <rect className="gi-frame" {...at(f.rect)} />
            <rect
              className="gi-art"
              {...at({
                x: f.rect.x + MOULDING,
                y: f.rect.y + MOULDING,
                w: f.rect.w - 2 * MOULDING,
                h: f.rect.h - 2 * MOULDING,
              })}
            />
          </g>
        ))}
        {lines.map((l) => (
          <line
            key={`${l.x1} ${l.y1} ${l.x2} ${l.y2}`}
            className="gi-dim"
            x1={r(l.x1)}
            y1={r(-l.y1)}
            x2={r(l.x2)}
            y2={r(-l.y2)}
          />
        ))}
      </svg>
      {dots.map((d) => (
        <span key={`${d.x} ${d.y}`} className="gi-dot" style={pc(d.x, d.y)} />
      ))}
      {marks.map((m) => (
        <span key={`${m.x} ${m.y}`} className="gi-pill" style={pc(m.x, m.y)}>
          <U in={len(m.inches, "in")} cm={len(m.inches, "cm")} />
        </span>
      ))}
    </div>
  );
}
