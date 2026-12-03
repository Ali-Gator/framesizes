import { type Board, CM_PER_INCH, LAYOUT_DEFAULTS, type Unit } from "@framesizes/sizes";
import type { SVGProps } from "react";

import { printText, scale } from "./answer";
import { BoardShapes } from "./board-drawing";

/*
 * The printed page: one Letter sheet in points (72 a page inch), so its type sizes are print sizes.
 * The board at 1:n is centred on the sheet; the header line sits in the top margin, the scale bar
 * and the grid note in the bottom margin.
 */

const PT = 72;
const r = (n: number) => Math.round(n * 100) / 100;

/** The sheet's size in points, by the page's way. */
export function sheetSize(b: Board) {
  const landscape = scale(b).page === "landscape";
  return landscape
    ? { w: 11 * PT, h: 8.5 * PT, landscape }
    : { w: 8.5 * PT, h: 11 * PT, landscape };
}

/** One unit's text: `.u-in` / `.u-cm` show the site's unit, in print too. */
function UText({
  in: inches,
  cm,
  ...rest
}: { in: string; cm: string } & Omit<SVGProps<SVGTextElement>, "children">) {
  return (
    <>
      <text {...rest} className={`${rest.className ?? ""} u-in`}>
        {inches}
      </text>
      <text {...rest} className={`${rest.className ?? ""} u-cm`}>
        {cm}
      </text>
    </>
  );
}

/** The scale bar: two steps, the first filled; one page inch or two page cm a step. */
function ScaleBar({ unit, marks, y }: { unit: Unit; marks: readonly string[]; y: number }) {
  const step = unit === "cm" ? (2 / CM_PER_INCH) * PT : PT;
  const x0 = LAYOUT_DEFAULTS.margin * PT;
  return (
    <g className={`pb-bar u-${unit}`}>
      <rect className="pb-seg is-k" x={r(x0)} y={y} width={r(step)} height={5} />
      <rect className="pb-seg" x={r(x0 + step)} y={y} width={r(step)} height={5} />
      {marks.map((m, i) => (
        <text key={m} className="pb-tk" x={r(x0 + i * step)} y={y - 3} textAnchor="middle">
          {m}
        </text>
      ))}
    </g>
  );
}

/** The sheet's content in points, from its top-left corner. */
function Sheet({ b }: { b: Board }) {
  const { w, h } = sheetSize(b);
  const { n, drawn } = scale(b);
  const p = printText(b);
  const M = LAYOUT_DEFAULTS.margin * PT;
  const bw = drawn.w * PT;
  const bh = drawn.h * PT;
  const bar = h - M + 14;
  return (
    <>
      <rect className="pb-paper" x={0} y={0} width={w} height={h} />
      <rect className="pb-margin" x={M} y={M} width={w - 2 * M} height={h - 2 * M} />
      <text className="pb-ph" x={M} y={M - 12}>
        {p.title}
      </text>
      <UText className="pb-ph is-r" x={w - M} y={M - 12} textAnchor="end" {...p.header} />
      <g aria-hidden="true">
        <BoardShapes b={b} mode="print" k={PT / n} ox={r((w - bw) / 2)} oy={r((h - bh) / 2)} />
      </g>
      <ScaleBar unit="in" marks={p.marks.in} y={bar} />
      <ScaleBar unit="cm" marks={p.marks.cm} y={bar} />
      <UText className="pb-pn" x={w - M} y={bar + 5} textAnchor="end" {...p.grid} />
    </>
  );
}

/**
 * The print preview: one Letter page the way it prints, one image.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-layout-prints-on-one-letter-page}
 * {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-printouts-labels}
 */
export function PrintSheet({ b }: { b: Board }) {
  const { w, h } = sheetSize(b);
  return (
    <svg className="pb-sheet" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={printText(b).label}>
      <Sheet b={b} />
    </svg>
  );
}

/**
 * The copy the printer gets: always an upright Letter page, a sideways layout turned inside it, so
 * the page box never has to be landscape.
 * {@link openspec/specs/poster-board-sizes/spec.md#scenario-only-the-letter-page-prints}
 */
export function PrinterCopy({ b }: { b: Board }) {
  const { landscape } = sheetSize(b);
  return (
    <svg
      className="pb-printsheet"
      viewBox={`0 0 ${8.5 * PT} ${11 * PT}`}
      width="8.5in"
      height="11in"
      aria-hidden="true"
    >
      <g transform={landscape ? `translate(${8.5 * PT} 0) rotate(90)` : undefined}>
        <Sheet b={b} />
      </g>
    </svg>
  );
}
