import { useId } from "react";

import { cornerLabel, thick } from "./copy";
import type { Depth } from "./state";

/** One scale for both depths: 44 units to the inch, the edge at its full length, 35° up. */
const PER_INCH = 44;
const ANGLE = (35 * Math.PI) / 180;
const X = 140;
const Y = 132;
const n = (v: number) => Math.round(v * 1000) / 1000;

/**
 * The corner of a canvas, its picture wrapped around the edge, the depth measured below.
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-depth-drawing}
 */
export function CanvasCorner({ depth, canvas }: { depth: Depth; canvas?: string }) {
  const id = useId();
  const dx = depth * PER_INCH * Math.cos(ANGLE);
  const dy = depth * PER_INCH * Math.sin(ANGLE);
  const [ex, ey] = [n(X + dx), n(Y - dy)];
  const { in: inches, cm } = thick(depth);
  return (
    <svg
      className="cs-corner"
      viewBox="0 0 236 176"
      role="img"
      aria-label={cornerLabel(depth, canvas)}
    >
      <defs>
        <clipPath id={`${id}-front`}>
          <path d={`M0 0H${X}V${Y}H0Z`} />
        </clipPath>
        <clipPath id={`${id}-side`}>
          <path d={`M${X} 0V${Y}L${ex} ${ey}V0Z`} />
        </clipPath>
      </defs>
      <path
        className="cs-corner-shadow"
        d={`M0 ${Y}H${X}L${ex} ${ey}V0H${n(ex + 9)}V${n(ey + 9)}L${X + 5} ${Y + 9}H0Z`}
      />
      <g clipPath={`url(#${id}-front)`}>
        <rect width="140" height="132" fill="#EFE4D0" />
        <circle cx="126" cy="34" r="30" fill="#E3A33B" />
        <path d="M0 92C40 60 90 96 140 74V132H0Z" fill="#C65F3C" />
        <path d="M0 104C50 112 90 88 140 100V132H0Z" fill="#5E7B67" />
        <path d="M0 126C50 112 90 128 140 116V132H0Z" fill="#2E4639" />
      </g>
      <g clipPath={`url(#${id}-side)`}>
        <g transform={`matrix(${n(Math.cos(ANGLE))} ${n(-Math.sin(ANGLE))} 0 1 ${X} 0)`}>
          <rect y="-60" width="80" height="200" fill="#EFE4D0" />
          <circle cx="-14" cy="34" r="30" fill="#E3A33B" />
          <path d="M0 74C24 64 50 80 80 70V140H0Z" fill="#C65F3C" />
          <path d="M0 100C24 106 50 94 80 100V140H0Z" fill="#5E7B67" />
          <path d="M0 116C24 110 50 122 80 114V140H0Z" fill="#2E4639" />
        </g>
        <rect width="236" height="176" fill="#14181C" opacity="0.2" />
      </g>
      <path className="cs-corner-edge" d={`M0 ${Y}H${X}V0M${X} ${Y}L${ex} ${ey}V0`} />
      <path
        className="cs-corner-dim"
        d={`M${X + 7} ${Y + 10}L${n(ex + 7)} ${n(ey + 10)}M${X + 4} ${Y + 5.7}l6 8.6M${n(ex + 4)} ${n(ey + 5.7)}l6 8.6`}
      />
      <text x={n(X + dx / 2 + 15)} y={n(Y - dy / 2 + 25)}>
        <tspan className="u-in">{inches}</tspan>
        <tspan className="u-cm">{cm}</tspan>
      </text>
      <path className="cs-corner-bar" d="M12 156h44M12 151v10M56 151v10" />
      <text className="cs-corner-scale" x="64" y="160">
        <tspan className="u-in">1 in</tspan>
        <tspan className="u-cm">2.5 cm</tspan>
      </text>
    </svg>
  );
}
