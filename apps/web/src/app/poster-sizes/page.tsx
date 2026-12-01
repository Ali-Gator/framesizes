import {
  ABOVE_SOFA,
  CENTRE_LINE,
  type ChartPoster,
  feetAndInches,
  oneDecimal,
  PERSON_HEIGHT,
  POSTER_CHART,
  POSTER_CHECK,
  posterScene,
  type ReferenceId,
  SOFA,
  toCm,
  toWholeCm,
  WALL_HEIGHT,
} from "@framesizes/sizes";
import type { ReactNode } from "react";

import { RelatedTools } from "@/components/frame-chart/related-tools";
import { chipText, pixels, posterTitle, sizeText } from "@/components/poster-sizes/answer";
import { PosterSizes as Widget } from "@/components/poster-sizes/poster-sizes";
import { PosterWall } from "@/components/poster-sizes/poster-wall";
import { chartPoster } from "@/components/poster-sizes/state";
import { IfLive, PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "../poster-frame-sizes/poster-frames.css";
import "./poster-sizes.css";

const P1 = livePage("P1");

export const metadata = pageMetadata(P1);

// Every number below comes from the engine: the answer, the chart, the cards, the wall and the questions.
const P = (id: string) => chartPoster(id);
const mm = (p: ChartPoster) => `${Math.round(p.w * 25.4)} × ${Math.round(p.h * 25.4)} mm`;
const isA = (p: ChartPoster) => p.group === "a-series";

/** A whole-inch measure in both units, cm whole: `84 in` / `213 cm`. */
const Whole = ({ inches }: { inches: number }) => (
  <U in={`${inches} in`} cm={`${toWholeCm(inches)} cm`} />
);
/** A wall length in both units, one decimal: `78 in` / `198.1 cm`. */
const Len = ({ inches }: { inches: number }) => (
  <U in={`${oneDecimal(inches)} in`} cm={`${toCm(inches)} cm`} />
);
/** A poster's size in both units. */
const Size = ({ p }: { p: ChartPoster }) => <U in={sizeText(p, "in")} cm={sizeText(p, "cm")} />;

/** Where one poster hangs on its own beside a reference. */
function hang(p: ChartPoster, reference: ReferenceId) {
  const [h] = posterScene([p], reference) ?? [];
  if (!h) throw new Error(`${p.id} does not hang`);
  return { bottom: h.rect.y, top: h.rect.y + h.rect.h };
}

/** The month the chart was checked: "November 2026". */
const CHECKED = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${POSTER_CHECK.date}T00:00:00Z`));

const SMALL: readonly [string, ReactNode][] = [
  ["8.5x11", "US Letter, the size of printer paper. Any home printer can make one."],
  ["11x17", "Tabloid paper, two Letter sheets side by side. The usual size for an event poster."],
  ["12x18", "A little bigger than 11x17, with the 2:3 shape of a photo."],
];
const COMMON: readonly [string, ReactNode][] = [
  ["16x20", "A 4:5 shape, like an 8x10 photo enlarged."],
  ["18x24", "The medium poster, in a 3:4 shape. A little bigger than A2."],
  ["20x30", "A 2:3 shape, like a 4x6 photo enlarged."],
  ["24x30", "A 4:5 shape, like 16x20 scaled up."],
  ["24x36", "2 ft by 3 ft. Twice the area of 18x24."],
  ["27x40", "The movie poster size, the one hung in cinema lobbies."],
  ["30x40", "A 3:4 shape, like 18x24 scaled up."],
  ["36x48", "3 ft by 4 ft. The largest common size, for booths and poster sessions."],
];
const A_SERIES: readonly [string, ReactNode][] = [
  ["A4", "Printer paper outside the US. Close to 8.5x11."],
  ["A3", "Two A4 sheets. Close to 11x17."],
  ["A2", "A little smaller than 18x24."],
  ["A1", "Between 20x30 and 24x36."],
  ["A0", "One square metre of paper. Close to 36x48."],
];

/** {@link openspec/specs/poster-sizes/spec.md#requirement-the-size-groups-describe-each-poster} */
function Card({ id, note }: { id: string; note: ReactNode }) {
  const p = P(id);
  return (
    <article className="f5-case">
      <h3 className="f5-case-t">{p.id} poster</h3>
      {isA(p) ? (
        <>
          <span className="f5-case-v font-mono">{mm(p)}</span>
          <span className="f6-mm font-mono">
            <Size p={p} />
          </span>
        </>
      ) : (
        <span className="f5-case-v font-mono">
          <Size p={p} />
        </span>
      )}
      <p>{note}</p>
      <p className="f5-case-m">{p.use}</p>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

const ON_WALL = ["11x17", "18x24", "24x36"].map(P);
const FACTS: readonly [string, ReactNode][] = [
  ["11x17", "It covers an eighth of the sofa’s width."],
  ["18x24", "About a fifth of the sofa’s width."],
  ["24x36", "Under a third of the sofa’s width."],
  [
    "36x48",
    <>
      The tallest size still fits a <Whole inches={WALL_HEIGHT} /> wall.
    </>,
  ],
];
const P18_PERSON = hang(P("18x24"), "person");
const P24_PERSON = hang(P("24x36"), "person");
// "An 18x24 tops out level with the top of their head" holds only while its top is the person's height.
if (P18_PERSON.top !== PERSON_HEIGHT) throw new Error("18x24 no longer tops out at head height");
const P24_SOFA = hang(P("24x36"), "sofa");

const STEPS = [
  {
    t: "Where it hangs",
    p: (
      <>
        Measure the wall or the furniture under it. Above an <Whole inches={SOFA.width} /> sofa, a
        24x36 fills under a third of the width and a 36x48 less than half. Framing it? See{" "}
        <PageLink id="F6">poster frame sizes</PageLink>.
      </>
    ),
  },
  {
    t: "How far people stand",
    p: "Read from arm’s length, on a board or a door: 8.5x11 to 12x18. Seen from across a room or a hall: 18x24 and up.",
  },
  {
    t: "What file you have",
    p: (
      <>
        Multiply each side in inches by 300 for the pixels you need: {pixels(P("24x36"))} px for
        24x36. From a few feet away, 150 DPI is enough.
        <IfLive page="Q2">
          {" "}
          Check your file in the <PageLink id="Q2">DPI checker</PageLink>.
        </IfLive>
      </>
    ),
  },
] as const;

/** {@link openspec/specs/poster-sizes/spec.md#requirement-the-questions-answer-in-the-server-html} */
const QUESTIONS = [
  {
    q: "What is the standard poster size?",
    a: (
      <p>
        In the US the standard large poster is 24x36, <Size p={P("24x36")} />. The other common
        sizes are 11x17 (small) and 18x24 (medium). Outside the US, posters follow A-series paper
        sizes, most often A2 and A1.
      </p>
    ),
  },
  {
    q: "What is the average poster size?",
    a: (
      <p>
        Most wall posters sold in the US are 18x24 or 24x36, so a typical poster falls between those
        two. Small posters for events are 11x17. Movie posters, at 27x40, are bigger than most.
      </p>
    ),
  },
  {
    q: "Is there a default poster size?",
    a: (
      <p>
        There is no official default. In the US, 24x36 is the size printers call the standard poster
        and 18x24 the usual medium one. Where A-series paper is used, A2 and A1 are the usual
        choices.
      </p>
    ),
  },
  {
    q: "How big is a 24x36 poster?",
    a: (
      <p>
        It is 2 ft wide and 3 ft tall, <Size p={P("24x36")} />. Hung <Whole inches={ABOVE_SOFA} />{" "}
        above a sofa <Whole inches={SOFA.width} /> wide, it covers under a third of the sofa’s width
        and its top sits <Len inches={P24_SOFA.top} /> from the floor.
      </p>
    ),
  },
  {
    q: "What size is a poster in pixels?",
    a: (
      <p>
        Multiply each side in inches by the print resolution. At 300 DPI, an 18x24 poster is{" "}
        {pixels(P("18x24"))} px and a 24x36 is {pixels(P("24x36"))} px. Large posters seen from a
        few feet away print well at 150 DPI, half those numbers.
      </p>
    ),
  },
];

/**
 * P1: standard poster sizes, the compare widget, the chart, the size groups, the wall, the how-to
 * and the questions.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-page-follows-the-chart-outline}
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function PosterSizesPage() {
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: P1.name }]} />
        <h1 className="display md:display-xl">{P1.seo.h1}</h1>
        {/* {@link openspec/specs/poster-sizes/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          The most common poster sizes in the US are 11x17 (small), 18x24 (medium) and 24x36
          (large); movie posters are 27x40. Outside the US, posters use A-series paper sizes such as
          A2 ({mm(P("A2"))}) and A1 ({mm(P("A1"))}).
        </p>
      </div>

      <Widget />

      {/* {@link openspec/specs/poster-sizes/spec.md#requirement-the-chart-lists-every-size-in-inches-cm-and-pixels} */}
      <Section title="Standard poster sizes chart">
        <p className="max-w-prose">
          Every size on this page, US sizes first, then A-series. Pixels are for printing at 300
          DPI. Large posters seen from a few feet away also print well at 150 DPI, half these
          numbers.
        </p>
        <div className="ps-chart">
          <SizeTable
            title="Poster dimensions in inches, cm and pixels"
            meta="Pixels at 300 DPI"
            selectable={false}
            columns={[
              { label: "Size" },
              { label: "Inches", num: true },
              { label: "Centimetres", num: true },
              { label: "Pixels at 300 DPI", num: true },
              { label: "Common use" },
            ]}
            rows={POSTER_CHART.map((p) => ({
              id: p.id,
              label: isA(p) ? posterTitle(p) : chipText(p).name,
              cells: [sizeText(p, "in"), sizeText(p, "cm"), pixels(p), p.use],
            }))}
          />
        </div>
        <p className="ps-src">
          Sizes: common US poster printers; A-series from ISO 216. Last checked {CHECKED}.
        </p>
      </Section>

      <Section title="Small poster sizes for flyers and events">
        <p className="max-w-prose">
          Small posters go on notice boards, doors and shop windows. People read them from arm’s
          length.
        </p>
        <div className="f6-sizes">
          {SMALL.map(([id, note]) => (
            <Card key={id} id={id} note={note} />
          ))}
        </div>
      </Section>

      <Section title="Common poster sizes for walls: 16x20 to 36x48">
        <p className="max-w-prose">
          These are the sizes people hang in a room. 18x24 is the medium poster and 24x36 the
          standard large one. To frame one, see <PageLink id="F6">poster frame sizes</PageLink>.
        </p>
        <div className="f6-sizes">
          {COMMON.map(([id, note]) => (
            <Card key={id} id={id} note={note} />
          ))}
        </div>
      </Section>

      <Section title="A-series poster sizes in mm">
        <p className="max-w-prose">
          A-series sizes come from ISO 216 and are used outside the US. Each size is half the one
          above: two A2 sheets make an A1. All of them have the same shape.
        </p>
        <div className="f6-sizes">
          {A_SERIES.map(([id, note]) => (
            <Card key={id} id={id} note={note} />
          ))}
        </div>
      </Section>

      {/* {@link openspec/specs/poster-sizes/spec.md#requirement-the-wall-section-shows-posters-above-a-sofa} */}
      <Section title="Poster sizes on a wall">
        <p className="max-w-prose">
          Above a sofa <Whole inches={SOFA.width} /> wide, with the bottom edge{" "}
          <Whole inches={ABOVE_SOFA} /> above the sofa back, each poster’s top lands here:
        </p>
        <div className="ps-onwall">
          <figure className="ps-fig">
            <PosterWall posters={ON_WALL} reference="sofa" />
            <figcaption>
              True scale: 11x17, 18x24 and 24x36 above a three-seat sofa, on a wall{" "}
              <Whole inches={WALL_HEIGHT} /> high.
            </figcaption>
          </figure>
          <ul className="ps-facts">
            {FACTS.map(([id, note]) => (
              <li key={id}>
                <span className="k font-mono">{id}</span>
                <span>
                  Top at <Len inches={hang(P(id), "sofa").top} />. {note}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="max-w-prose">
          Next to a person{" "}
          <U in={feetAndInches(PERSON_HEIGHT)} cm={`${toWholeCm(PERSON_HEIGHT)} cm`} /> tall, with
          the centre <Whole inches={CENTRE_LINE} /> from the floor, an 18x24 tops out level with the
          top of their head. A 24x36 runs from{" "}
          <U
            in={`${oneDecimal(P24_PERSON.bottom)} in to ${oneDecimal(P24_PERSON.top)} in`}
            cm={`${toCm(P24_PERSON.bottom)} cm to ${toCm(P24_PERSON.top)} cm`}
          />
          , <Len inches={P24_PERSON.top - P18_PERSON.top} /> above it. Try other sizes in the tool
          above.
        </p>
      </Section>

      <Section title="How to choose a poster size">
        <ol className="f5-steps">
          {STEPS.map((s, i) => (
            <li key={s.t} className="f5-step">
              <span className="f5-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="f5-step-t">{s.t}</h3>
              <p>{s.p}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Questions about poster sizes">
        <FAQ items={QUESTIONS} />
      </Section>

      <RelatedTools current="P1" outside={["F1", "F6", "F7", "Q2"]} />
      <UpdatedLine id="P1" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(P1)) }}
      />
    </div>
  );
}
