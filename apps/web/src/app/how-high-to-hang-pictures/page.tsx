import { HANGING_CHECK, type Unit } from "@framesizes/sizes";
import type { ReactNode } from "react";

import { RelatedTools } from "@/components/frame-chart/related-tools";
import { area, copyNumbers, len, num, range } from "@/components/hanging-height/answer";
import { HangingHeight as Widget } from "@/components/hanging-height/hanging-height";
import { PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "./hanging-height.css";

const G3 = livePage("G3");

export const metadata = pageMetadata(G3);

// Every number below comes from the engine through answer.ts.
const N = copyNumbers();

/** The month the rules were checked: "December 2026". */
const CHECKED = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${HANGING_CHECK.date}T00:00:00Z`));

const both = (write: (u: Unit) => string) => <U in={write("in")} cm={write("cm")} />;
/** A length in both units. */
const Len = ({ inches }: { inches: number }) => both((u) => len(inches, u));
const Range = ({ a, b }: { a: number; b: number }) => both((u) => range(a, b, u));
const Area = ({ w, h }: { w: number; h: number }) => both((u) => area(w, h, u));
const GAP = <Range a={N.gap.min} b={N.gap.max} />;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

/** A 16x20 frame, 18 × 22 in outside, over the 84 in sofa, at true scale. */
const FIG_FLOOR = 72;
function SofaFigure() {
  const top = FIG_FLOOR - N.sofa.top;
  return (
    <figure className="hg-fig">
      <svg
        viewBox="0 0 120 74"
        role="img"
        aria-label="16x20 frame at true scale above a three-seat sofa"
      >
        <rect className="hg-fig-base" x="0" y={FIG_FLOOR - 4} width="120" height="4" />
        <rect className="hg-fig-floor" x="0" y={FIG_FLOOR} width="120" height="2" />
        <g transform={`translate(60 ${FIG_FLOOR})`}>
          <rect className="hg-fig-furn" x="-42" y={-N.sofaBack} width="84" height="20" rx="3" />
          <rect className="hg-fig-furn" x="-39" y="-20" width="78" height="14" rx="2" />
          <rect className="hg-fig-furn" x="-42" y="-25" width="7" height="19" rx="2.5" />
          <rect className="hg-fig-furn" x="35" y="-25" width="7" height="19" rx="2.5" />
          <path
            className="hg-fig-leg"
            d="M-38 -6 L-35.6 -6 L-36.2 0 L-37.4 0 Z M35.6 -6 L38 -6 L37.4 0 L36.2 0 Z"
          />
        </g>
        <rect className="hg-fig-moulding" x="51" y={top} width="18" height={N.frame} />
        <rect className="hg-fig-art" x="52" y={top + 1} width="16" height={N.frame - 2} />
        <g className="hg-fig-dim">
          <line x1="74" y1={FIG_FLOOR - N.sofa.bottom} x2="74" y2={FIG_FLOOR - N.sofaBack} />
          <line x1="72.8" y1={FIG_FLOOR - N.sofa.bottom} x2="75.2" y2={FIG_FLOOR - N.sofa.bottom} />
          <line x1="72.8" y1={FIG_FLOOR - N.sofaBack} x2="75.2" y2={FIG_FLOOR - N.sofaBack} />
        </g>
        <text className="hg-fig-text" x="76" y={FIG_FLOOR - (N.sofa.bottom + N.sofaBack) / 2 + 1.4}>
          <tspan className="u-in">{len(N.gap.min, "in")}</tspan>
          <tspan className="u-cm">{len(N.gap.min, "cm")}</tspan>
        </text>
      </svg>
      <figcaption className="hg-cap">
        How high to hang pictures over a sofa: the frame&apos;s bottom edge{" "}
        <Len inches={N.gap.min} /> above the back.
      </figcaption>
    </figure>
  );
}

/**
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-questions-answer-in-the-server-html}
 */
const QUESTIONS = [
  {
    q: "How high to hang art?",
    a: (
      <p>
        Hang art with its centre <Len inches={N.centre} /> from the floor. Galleries use this line
        so every piece in a room sits at one height. Some go up to <Len inches={N.centreMax} />.
      </p>
    ),
  },
  {
    q: "How high to hang a picture above a couch?",
    a: (
      <p>
        Put the frame&apos;s bottom {GAP} above the top of the sofa&apos;s back. Over a{" "}
        <Len inches={N.sofaBack} /> back, a <Len inches={N.frame} /> frame hangs from{" "}
        <Range a={N.sofa.bottom} b={N.sofa.top} />. Its nail goes at <Len inches={N.sofa.nail} /> if
        the hook is <Len inches={N.drop} /> below the top.
      </p>
    ),
  },
  {
    q: "How high to hang a mirror?",
    a: (
      <p>
        The same as a picture: centre at <Len inches={N.centre} /> on an open wall, or bottom{" "}
        <Len inches={N.gap.min} /> above furniture. A <Len inches={N.mirror.h} /> tall mirror on an
        open wall runs from <Range a={N.mirror.bottom} b={N.mirror.top} />.
      </p>
    ),
  },
  {
    q: "How high to hang a painting?",
    a: (
      <p>
        Centre it at <Len inches={N.centre} />, like a print or a photo. Measure the drop on its
        back, since each painting hangs a little differently. With two D-rings, type the width and
        the inset to get both nails.
      </p>
    ),
  },
  {
    q: "What does eye level mean here?",
    a: (
      <p>
        Eye level is the <Len inches={N.centre} /> centre line, about the eye height of an average
        adult. It is the middle of the picture, not its top or its nail. The calculator works out
        the nail from it.
      </p>
    ),
  },
];

/**
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-page-follows-the-tool-outline}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function HowHighToHangPicturesPage() {
  const trail = breadcrumbTrail(G3);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{G3.seo.h1}</h1>
        {/* {@link openspec/specs/hanging-height/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          How high to hang pictures comes down to one line, the picture&apos;s centre{" "}
          <Len inches={N.centre} /> from the floor: type the frame&apos;s height and its hook drop
          below to get the nail height, on an open wall or above a couch.
        </p>
      </div>

      <Widget />

      {/* {@link openspec/specs/hanging-height/spec.md#requirement-the-steps-say-how-to-measure} */}
      <Section title="How to use the hanging height calculator">
        <ol className="hg-steps">
          <li>
            Measure the frame&apos;s outside height, moulding included. Measure the width too if it
            has two D-rings.
          </li>
          <li>
            Turn the frame over. Measure the drop: from the top edge down to the hook, or to the
            wire pulled up tight, the way it will sit on the nail.
          </li>
          <li>
            Pick an open wall or above furniture. How high over a couch to hang a picture depends on
            the sofa, so type the height of its back, or tap Sofa or Headboard.
          </li>
          <li>
            Measure the nail height up from the floor and mark the wall with a pencil. With two
            D-rings, mark both nails level with each other.
          </li>
        </ol>
        <p className="max-w-prose">
          Want to see the frame on your own wall first?{" "}
          <PageLink id="F2">Frames on your wall</PageLink> puts it on a photo of your room at true
          size.
        </p>
      </Section>

      {/* {@link openspec/specs/hanging-height/spec.md#requirement-the-formula-gives-the-worked-numbers} */}
      <Section title="The formula for how high to hang a picture">
        <div className="hg-rules">
          <div className="hg-rule">
            <span className="hg-label">On an open wall</span>
            <span className="hg-f">nail = {both((u) => num(N.centre, u))} + height ÷ 2 − drop</span>
            <p>
              A <Len inches={N.frame} /> frame with a <Len inches={N.drop} /> drop:{" "}
              <U in={N.wallFormula.in} cm={N.wallFormula.cm} />.
            </p>
          </div>
          <div className="hg-rule">
            <span className="hg-label">Above furniture</span>
            <span className="hg-f">
              nail = furniture + {both((u) => num(N.gap.min, u))} + height − drop
            </span>
            <p>
              The same frame over a <Len inches={N.sofaBack} /> sofa:{" "}
              <U in={N.furnitureFormula.in} cm={N.furnitureFormula.cm} />.
            </p>
          </div>
        </div>
        <p className="max-w-prose">
          On an open wall the frame&apos;s centre goes at <Len inches={N.centre} />. Some galleries
          go up to <Len inches={N.centreMax} />; this page keeps <Len inches={N.centre} />. Above
          furniture the frame&apos;s bottom sits {GAP} over it, and the calculator uses{" "}
          <Len inches={N.gap.min} />. That rule wins even where the centre line would hang the frame
          higher.
        </p>
      </Section>

      {/* {@link openspec/specs/hanging-height/spec.md#requirement-the-common-cases-give-their-numbers} */}
      <Section title="How high to hang pictures on a wall: common cases">
        <h3 className="h3">How high above the couch to hang pictures</h3>
        <p className="max-w-prose">
          Hang the frame with its bottom {GAP} above the sofa&apos;s back. Over a{" "}
          <Len inches={N.sofaBack} /> back, a <Len inches={N.frame} /> frame runs from{" "}
          <Range a={N.sofa.bottom} b={N.sofa.top} />. With a <Len inches={N.drop} /> drop, the nail
          goes at <Len inches={N.sofa.nail} />. Measure the back, not the seat.
        </p>
        <SofaFigure />
        <h3 className="h3">Above a bed</h3>
        <p className="max-w-prose">
          Treat the headboard like a sofa back. Over a <Len inches={N.headboard} /> headboard the
          same frame runs from <Range a={N.bed.bottom} b={N.bed.top} />, with the nail at{" "}
          <Len inches={N.bed.nail} />. A big frame can run out of wall here. A{" "}
          <Area w={N.big.w} h={N.big.h} /> frame (a 24x36) tops out at <Len inches={N.big.top} />,
          only <Len inches={N.big.clear8} /> under an 8 ft ceiling. Under a 9 ft ceiling it has{" "}
          <Len inches={N.big.clear9} /> to spare.
        </p>
        <h3 className="h3">A mirror</h3>
        <p className="max-w-prose">
          A mirror hangs like a frame: centre at <Len inches={N.centre} /> on an open wall, bottom{" "}
          <Len inches={N.gap.min} /> above a dresser or sofa. Type its outside height and the drop
          to its hook or wire. If the calculator says its bottom would be below the floor, the
          mirror is too tall to centre at <Len inches={N.centre} />.
        </p>
        <h3 className="h3">How high to hang artwork and paintings</h3>
        <p className="max-w-prose">
          Art and paintings use the same centre line as photos. A heavy canvas often has two
          D-rings: pick Two D-rings and type the width and the inset to get two nails at one height.
          A <Area w={N.art.w} h={N.art.h} /> frame (an 18x24) with a <Len inches={N.art.drop} />{" "}
          drop and <Len inches={N.art.inset} /> insets gets both nails at{" "}
          <Len inches={N.art.nail} />, <Len inches={N.art.apart} /> apart.
        </p>
        <p className="max-w-prose">
          Hanging several frames as a group? The <PageLink id="G1">Gallery wall planner</PageLink>{" "}
          places the whole group and its nails.
        </p>
      </Section>

      <Section title="Questions">
        <FAQ items={QUESTIONS} />
        <p className="hg-src">
          Sources: the <Len inches={N.centre} /> centre line, Framebridge and Apartment Therapy;{" "}
          {GAP} above furniture, Abrams Artists and DG Floors; 8, 9 and 10 ft ceilings, Bob Vila.
          Last checked {CHECKED}.
        </p>
      </Section>

      <RelatedTools current="G3" outside={["F2"]} />
      <UpdatedLine id="G3" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(G3)) }}
      />
    </div>
  );
}
