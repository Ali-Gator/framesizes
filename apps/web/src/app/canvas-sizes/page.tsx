import {
  CANVAS_CHECK,
  CANVAS_GROUPS,
  CANVAS_SIZES,
  type CanvasGroup,
  FRENCH_FORMATS,
  FRENCH_SERIES,
  type Size,
  SOFA,
  WALL_HEIGHT,
} from "@framesizes/sizes";
import type { ReactNode } from "react";

import { CanvasCorner } from "@/components/canvas-sizes/canvas-corner";
import { CanvasSizes } from "@/components/canvas-sizes/canvas-sizes";
import { type Both, len, printFile, sizeText, thick, turned } from "@/components/canvas-sizes/copy";
import { canvas, type Depth, format, seriesOf } from "@/components/canvas-sizes/state";
import { RelatedTools } from "@/components/frame-chart/related-tools";
import { IfLive, PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable, type SizeTableRow } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "./canvas-sizes.css";

const C1 = livePage("C1");

export const metadata = pageMetadata(C1);

// Every number below comes from the size engine through copy.ts.

const DEPTHS: readonly Depth[] = [0.75, 1.5];
const inGroup = (group: CanvasGroup) => CANVAS_SIZES.filter((c) => c.group === group);
const BLANK = CANVAS_SIZES.filter((c) => c.sold === "both");
const PRINTS_ONLY = CANVAS_SIZES.filter((c) => c.sold === "prints").map((c) => c.id);
const COMMON = CANVAS_SIZES.filter((c) => c.common).map((c) => c.id);
/** `December 2026`. */
const CHECKED = new Date(`${CANVAS_CHECK.date}T12:00:00Z`).toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const EXAMPLE = canvas("16x20");
const BIG = canvas("40x60");
const TWO_THIRDS = (SOFA.width * 2) / 3;
const TEN_F = sizeText(format("10F"), true);
const LONG_SIDE = Math.round(format("10F").h * 2.54);

/** Each common canvas's fact and use. */
const CARDS: Record<string, readonly [fact: string, use: string]> = {
  "8x10": [
    "A 4:5 shape, the same as an 8x10 photo print. Small enough for a shelf or a desk.",
    "Gifts and groups of canvases",
  ],
  "11x14": [
    "One step up from 8x10. It still looks small alone on a large wall.",
    "Portraits and pairs",
  ],
  "16x20": [
    "The 4:5 shape again, with four times the area of an 8x10.",
    "One canvas on a small wall",
  ],
  "18x24": ["A 3:4 shape, like most phone photos.", "Portraits and painted studies"],
  "24x36": ["2 ft by 3 ft, in the 2:3 shape most cameras use.", "Above a sofa or a bed"],
  "30x40": [
    "A 3:4 shape. Upright, it covers a little over a third of a three-seat sofa.",
    "One large canvas in a living room",
  ],
};

/** A size whose unit a phone's table leaves to the column header. */
function Cell({ both }: { both: Both }) {
  const cut = (text: string) => {
    const at = text.lastIndexOf(" ");
    return (
      <>
        {text.slice(0, at)}
        <span className="cs-un">{text.slice(at)}</span>
      </>
    );
  };
  return <U in={cut(both.in)} cm={cut(both.cm)} />;
}

const UnitHint = ({ children }: { children?: ReactNode }) => (
  <span className="cs-ph cs-hint">
    <U in="in" cm="cm" />
    {children}
  </span>
);

const CHART_COLUMNS = [
  { label: "Size" },
  { label: "Front", num: true },
  { label: "Sold for" },
  ...DEPTHS.map((depth) => ({
    label: (
      <>
        Print file, <U {...thick(depth)} /> deep
        <UnitHint>{depth === 1.5 ? ", then px at 300 DPI" : null}</UnitHint>
      </>
    ),
    num: true,
  })),
  {
    label: (
      <>
        Pixels at 300 DPI, <U {...thick(1.5)} /> deep
      </>
    ),
    num: true,
  },
];

const CHART_ROWS: SizeTableRow[] = CANVAS_GROUPS.flatMap((g) => [
  {
    id: g.id,
    label: (
      <span className="cs-gl">
        <b>{g.label}.</b> <span>{g.use}</span>
      </span>
    ),
    cells: ["", "", "", "", ""],
  },
  ...inGroup(g.id).map((c) => {
    const front = sizeText(c, false);
    const sold = c.sold === "both" ? "Prints and painting" : "Prints only";
    const [slim, deep] = [printFile(c, 0.75), printFile(c, 1.5)];
    return {
      id: c.id,
      label: (
        <>
          <span className="cs-nm">
            {c.id}
            {c.common ? <span className="cs-common">Common</span> : null}
          </span>
          <span className="cs-ph">
            <span className="cs-m">
              <U {...front} />
            </span>
            <span className="cs-s">{sold}</span>
          </span>
        </>
      ),
      cells: [
        <Cell key="front" both={front} />,
        sold,
        <Cell key="slim" both={slim.size} />,
        <span key="deep">
          <Cell both={deep.size} />
          <span className="cs-ph cs-s">{deep.pixels}</span>
        </span>,
        `${deep.pixels} px`,
      ],
    };
  }),
]);

const FRENCH_COLUMNS = [
  { label: "No.", num: true },
  ...FRENCH_SERIES.map((s) => ({
    label: (
      <>
        {s.label === s.french ? `${s.label} (${s.id})` : `${s.label} (${s.french}, ${s.id})`},{" "}
        {s.orientation === "portrait" ? "upright" : "sideways"}
        <span className="cs-ph cs-hint">
          cm<span className="u-in">, then in</span>
        </span>
      </>
    ),
    num: true,
  })),
];

const FRENCH_ROWS: SizeTableRow[] = FRENCH_FORMATS.filter((f) => f.series === "F").map((f) => ({
  id: `no-${f.number}`,
  label: `${f.number}`,
  cells: FRENCH_SERIES.map((s) => {
    const both = sizeText(turned(format(`${f.number}${s.id}`), s.orientation), true);
    const cut = both.cm.lastIndexOf(" ");
    return (
      <span key={s.id} className="cs-fr">
        <span>
          {both.cm.slice(0, cut)}
          <span className="cs-un">{both.cm.slice(cut)}</span>
        </span>{" "}
        <span className="u-in">
          {both.in.slice(0, both.in.lastIndexOf(" "))}
          <span className="cs-un"> in</span>
        </span>
      </span>
    );
  }),
}));

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

function Sub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 pt-3">
      <h3 className="h3">{title}</h3>
      {children}
    </div>
  );
}

/** A group's sizes, each in both units. */
function Sizes({ group }: { group: CanvasGroup }) {
  return (
    <ul className="cs-li">
      {inGroup(group).map((c) => (
        <li key={c.id}>
          <span className="k">{c.id}</span>
          <span className="v">
            <U {...sizeText(c, false)} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The 16x20's print file at 12 units to the inch: the front, the edge and the back's band.
 * {@link openspec/specs/canvas-sizes/spec.md#scenario-the-picture-of-the-file}
 */
function FileFigure() {
  const { size } = printFile(EXAMPLE, 1.5);
  const inset = (inches: number, side: Size) => ({
    x: 70 + inches * 12,
    y: 12 + inches * 12,
    width: (side.w + 4 - 2 * inches) * 12,
    height: (side.h + 4 - 2 * inches) * 12,
  });
  return (
    <figure className="cs-filefig">
      <svg
        viewBox="0 0 380 312"
        role="img"
        aria-label={`The print file for a ${EXAMPLE.id} canvas ${thick(1.5).in} deep: the front in the middle, a band for the edge around it, and a narrow band for the back.`}
      >
        <rect className="file" {...inset(0, EXAMPLE)} />
        <rect className="edge" {...inset(0.5, EXAMPLE)} />
        <rect className="front" {...inset(2, EXAMPLE)} />
        <text x="190" y="152" textAnchor="middle">
          Front
        </text>
        <text x="190" y="172" textAnchor="middle">
          <tspan className="u-in">{sizeText(EXAMPLE, false).in}</tspan>
          <tspan className="u-cm">{sizeText(EXAMPLE, false).cm}</tspan>
        </text>
      </svg>
      <figcaption>
        The whole rectangle is the file, <U {...size} />. The dashed line is where the front ends.
        The pale band covers the edge and the thin outer band goes to the back.
      </figcaption>
    </figure>
  );
}

/** {@link openspec/specs/canvas-sizes/spec.md#requirement-the-questions-cover-the-pages-question-keywords} */
const QUESTIONS = [
  {
    q: "What is the most common canvas size?",
    a: (
      <p>
        There is no official one, but some guides name 16x20. The other popular canvas sizes are
        8x10, 11x14, 18x24, 24x36 and 30x40.
      </p>
    ),
  },
  {
    q: "What size canvas goes above a sofa?",
    a: (
      <p>
        Aim for about two-thirds of the sofa’s width. For a sofa{" "}
        <U in={`${SOFA.width} in`} cm={`${Math.round(SOFA.width * 2.54)} cm`} /> wide that is{" "}
        <U in={`${TWO_THIRDS} in`} cm={`${Math.round(TWO_THIRDS * 2.54)} cm`} />. A {BIG.id} canvas
        on its side is <U {...len(BIG.h)} /> wide, {Math.round((BIG.h / SOFA.width) * 100)}% of that
        sofa.
      </p>
    ),
  },
  {
    q: "Is a 0.75 or 1.5 inch canvas better?",
    a: (
      <p>
        It depends on the frame. Choose 0.75 inch if the canvas will go in one, or 1.5 inch if it
        will hang without, because the deeper edge looks finished from the side.
      </p>
    ),
  },
  {
    q: "What does 10F mean on a canvas?",
    a: (
      <p>
        It is a French format: number 10 in the {seriesOf("F").label} series. The canvas is{" "}
        {TEN_F.cm}, or {TEN_F.in}. 10P and 10M have the same {LONG_SIDE} cm long side and are
        narrower.
      </p>
    ),
  },
  {
    q: "Does an 8x10 canvas fit an 8x10 frame?",
    a: (
      <p>
        The front does, but the depth may not. Many picture frames are made for paper and glass, so
        even a <U {...thick(0.75)} /> canvas sticks out at the back. Look for a frame sold for
        canvas, without glass.
      </p>
    ),
  },
  {
    q: "Which canvas sizes for painting can I buy?",
    a: (
      <p>
        Blank canvas comes in {BLANK.length} of the sizes in the chart, from 5x7 to 40x60. Some
        canvases for painters use the French formats instead, such as 10F or 20P.
      </p>
    ),
  },
];

/**
 * C1: the canvas size preview, the chart, the common sizes, the depth and its print file, painting
 * sizes, the French formats and the questions.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-page-follows-the-canvas-outline}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function CanvasSizesPage() {
  const trail = breadcrumbTrail(C1);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3 max-md:-mb-6">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{C1.seo.h1}</h1>
        {/* {@link openspec/specs/canvas-sizes/spec.md#requirement-the-answer-paragraph-names-the-common-sizes-and-depths} */}
        <p className="max-w-prose md:body-lg">
          The most common canvas sizes are 8x10, 11x14, 16x20, 18x24, 24x36 and 30x40 inches. Most
          canvases are 0.75 or 1.5 inches deep.
        </p>
      </div>

      <CanvasSizes />

      {/* {@link openspec/specs/canvas-sizes/spec.md#requirement-the-chart-lists-every-canvas-size} */}
      <Section title="Canvas sizes chart">
        <p className="max-w-prose">
          Standard sizes for canvas prints and blank canvas, in five groups. The print file is
          larger than the front, because the picture wraps around the edges.
        </p>
        <div className="cs-tbl cs-chart">
          <SizeTable
            title="Every canvas size, what it is sold for and the print file it needs"
            selectable={false}
            wrapHead
            columns={CHART_COLUMNS}
            rows={CHART_ROWS}
          />
        </div>
        <p className="cs-src">
          Sizes: US sellers of canvas prints and blank canvas. Last checked {CHECKED}.
        </p>
      </Section>

      {/* {@link openspec/specs/canvas-sizes/spec.md#requirement-the-common-large-square-and-panoramic-sizes-have-their-own-text} */}
      <Section title="Common canvas sizes">
        <p className="max-w-prose">
          All six are sold as canvas prints and as blank canvas for painting.
        </p>
        <div className="cs-six">
          {COMMON.map((id) => (
            <article key={id} className="f5-case">
              <h3 className="f5-case-t">{id} canvas</h3>
              <span className="f5-case-v font-mono">
                <U {...sizeText(canvas(id), false)} />
              </span>
              <p>{CARDS[id]?.[0]}</p>
              <p className="f5-case-m">{CARDS[id]?.[1]}</p>
            </article>
          ))}
        </div>
        <Sub title="Large canvas sizes">
          <p className="max-w-prose">
            Large canvases run from 20x30 to 40x60. Under a ceiling{" "}
            <U in={`${WALL_HEIGHT / 12} ft`} cm={`${Math.round(WALL_HEIGHT * 2.54)} cm`} /> high, a
            40x60 fits above a sofa only on its side.
          </p>
          <Sizes group="large" />
        </Sub>
        <Sub title="Square canvas sizes">
          <p className="max-w-prose">
            Squares suit square photos and abstracts. Two or three of the same size make a set.
          </p>
          <Sizes group="square" />
        </Sub>
        <Sub title="Panoramic canvas sizes">
          <p className="max-w-prose">
            10x20 and 12x24 are twice as long as they are wide. 12x36 is three times as long.
          </p>
          <Sizes group="panoramic" />
        </Sub>
        <p className="max-w-prose">
          <IfLive page="F2">
            To see several frames together, or to use a photo of your own room, open{" "}
            <PageLink id="F2">Frame sizes on your wall</PageLink>.{" "}
          </IfLive>
          <IfLive page="P1">
            To compare two or three sizes side by side, open{" "}
            <PageLink id="P1">Poster sizes</PageLink>.
          </IfLive>
        </p>
      </Section>

      {/* {@link openspec/specs/canvas-sizes/spec.md#requirement-the-depth-section-explains-the-print-file} */}
      <Section title="Canvas depth: 0.75 or 1.5 inch">
        <p className="max-w-prose">
          Depth is how far the canvas stands out from the wall. The numbers are nominal: some{" "}
          <U {...thick(1.5)} /> canvases measure <U {...thick(1.375)} />.
        </p>
        <div className="cs-two">
          {DEPTHS.map((depth) => (
            <div key={depth} className="cs-card">
              <h3 className="h3">
                <U {...thick(depth)} /> deep
              </h3>
              <CanvasCorner depth={depth} />
              <p>
                {depth === 0.75
                  ? "A slim edge that usually goes in a frame."
                  : "A deep edge that can hang without a frame."}
              </p>
            </div>
          ))}
        </div>
        <Sub title="How big the print file must be">
          <p className="max-w-prose">
            The picture wraps around the edges, so the file is larger than the front. Many printers
            ask for {printFile(EXAMPLE, 0.75).side.in} ({printFile(EXAMPLE, 0.75).side.cm}) more on
            every side at {thick(0.75).in} deep, and {printFile(EXAMPLE, 1.5).side.in} (
            {printFile(EXAMPLE, 1.5).side.cm}) at {thick(1.5).in}.
          </p>
          <div className="cs-work">
            <ul className="cs-ex">
              {([1.5, 0.75] as const).map((depth) => {
                const file = printFile(EXAMPLE, depth);
                return (
                  <li key={depth}>
                    <span>
                      {EXAMPLE.id} canvas, <U {...thick(depth)} /> deep
                    </span>
                    <span className="v">
                      <U {...file.size} />
                    </span>
                    <span className="p">{file.pixels} px at 300 DPI</span>
                  </li>
                );
              })}
              <li>
                <span>
                  Some ask for more or less, so check your printer’s template before you send the
                  file.
                  <IfLive page="Q2">
                    {" "}
                    To check your own image, use the <PageLink id="Q2">DPI checker</PageLink>.
                  </IfLive>
                </span>
              </li>
            </ul>
            <FileFigure />
          </div>
          <p className="max-w-prose">
            A mirrored or solid edge is another way: the printer fills the edge with a reflection or
            one color, and the whole picture stays on the front.
          </p>
        </Sub>
      </Section>

      {/* {@link openspec/specs/canvas-sizes/spec.md#requirement-the-painting-section-lists-the-blank-canvas-sizes} */}
      <Section title="Painting canvas sizes">
        <p className="max-w-prose">
          Blank canvas for painting comes in {BLANK.length} of the {CANVAS_SIZES.length} sizes on
          this page. {PRINTS_ONLY.join(" and ")} is the exception: it is a print size.
        </p>
        <dl className="cs-pg">
          {CANVAS_GROUPS.map((g) => (
            <div key={g.id}>
              <dt>{g.label}</dt>
              <dd>
                {BLANK.filter((c) => c.group === g.id)
                  .map((c) => c.id)
                  .join(", ")}
              </dd>
            </div>
          ))}
        </dl>
        <p className="max-w-prose">
          A painting on canvas takes a frame of the canvas’s own size, with no mat and no glass: a
          16x20 canvas goes in a 16x20 frame.
          <IfLive page="F6">
            {" "}
            See <PageLink id="F6">Poster frame sizes</PageLink>.
          </IfLive>
        </p>
      </Section>

      {/* {@link openspec/specs/canvas-sizes/spec.md#requirement-the-french-table-lists-the-60-formats} */}
      <Section title="Artist canvas sizes: the French formats">
        <p className="max-w-prose">
          Many canvases for painters are sold by a number and a letter. The number sets the long
          side, and the letter names the series: F is Figure, P is Landscape (Paysage) and M is
          Marine. So 10F is number 10, Figure: {TEN_F.cm}, or {TEN_F.in}.
        </p>
        <p className="max-w-prose">
          At each number the three series share the long side; Figure is the widest and Marine the
          narrowest. Figure usually hangs upright, the other two sideways.
        </p>
        <div className="cs-tbl cs-french">
          <SizeTable
            title="French canvas formats: 20 numbers in three series"
            selectable={false}
            wrapHead
            columns={FRENCH_COLUMNS}
            rows={FRENCH_ROWS}
          />
        </div>
      </Section>

      <Section title="Questions about canvas sizes">
        <FAQ items={QUESTIONS} />
      </Section>

      <RelatedTools current="C1" outside={["F2", "F7", "P1", "PH2", "Q2", "G1"]} />
      <UpdatedLine id="C1" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(C1)) }}
      />
    </div>
  );
}
