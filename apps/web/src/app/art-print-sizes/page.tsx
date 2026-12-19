import type { ArtGroup, ArtPrint } from "@framesizes/sizes";
import type { ReactNode } from "react";

import { ArtPrints as Widget } from "@/components/art-prints/art-prints";
import { chartRows, CHECKED, dims, FACTS, groupSizes, pixels } from "@/components/art-prints/copy";
import { RelatedTools } from "@/components/frame-chart/related-tools";
import { IfLive, PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "../frame-mockup/frame-mockup.css";
import "../poster-frame-sizes/poster-frames.css";
import "./art-print-sizes.css";

const PH2 = livePage("PH2");

export const metadata = pageMetadata(PH2);

// Every number below comes from the engine through copy.ts: sizes, pixels and cuts.

/** {@link openspec/specs/art-print-sizes/spec.md#requirement-each-shape-section-lists-its-sizes} */
function Sizes({ groups }: { groups: ArtGroup[] }) {
  return (
    <ul className="ap-sz">
      {groupSizes(...groups).map((p: ArtPrint) => {
        const d = dims(p);
        return (
          <li key={p.id}>
            <span className="k">{p.id}</span>
            <span className="v">
              <U in={d.in} cm={d.cm} />
            </span>
            <span className="p">{pixels(p)} px</span>
          </li>
        );
      })}
    </ul>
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

const SHAPES: readonly { title: string; groups: ArtGroup[]; p: ReactNode }[] = [
  {
    title: "2:3 prints: 4x6 to 24x36",
    groups: ["2:3"],
    p: `Six sizes share the 2:3 shape of a camera photo, and most printable art is sold in it. One 2:3 file of ${FACTS.px24x36} covers all six.`,
  },
  {
    title: "3:4 prints: 6x8 to 30x40",
    groups: ["3:4"],
    p: "Phone photos and many digital paintings are 3:4. 12x16 and 18x24 have frames of their own size; 6x8 and 9x12 go in a frame with a mat, and 30x40 needs a frame made to order.",
  },
  {
    title: "4:5 prints: 4x5 to 24x30",
    groups: ["4:5"],
    p: "4:5 is the shape of the classic 8x10, used for portraits. 8x10 and 16x20 are the easiest to frame; 24x30 needs a custom frame.",
  },
  {
    title: "11x14 and prints in the 5:7 shape",
    groups: ["11:14", "5:7"],
    p: `11:14 is a little longer than 4:5: 11x14 and 22x28 are mid-size portrait and art prints. Prints in the 5:7 shape, 5x7, 10x14 and 20x28, suit cards and small art prints. A 5:7 file also prints at the A sizes with about a ${FACTS.cut5x7onA4} cut.`,
  },
  {
    title: "A sizes: A5 to A1",
    groups: ["iso"],
    p: "A sizes are metric paper sizes, each half the one above, with sides of 1:1.41. A-size frames are sold by name. An A4 print also sits in an 11x17 frame sold with a mat cut for 8x12.",
  },
  {
    title: "Square art prints",
    groups: ["square"],
    p: "Square prints run from 8x8 to 20x20, for square art and square photos. Every square size fits a square file, and each one has a frame of its own size.",
  },
  {
    title: "US letter and tabloid prints",
    groups: ["paper"],
    p: `Letter (8.5x11) and tabloid (11x17) are the sizes a home or office printer takes. Letter is 17:22. Tabloid is close to 2:3 and cuts ${FACTS.cutTabloidOn23} of a 2:3 file.`,
  },
];

const STEPS = [
  {
    t: "Find your file’s shape",
    p: "Type its pixel size above, for example 3000 × 4500 px. The tool names the shape: 2:3.",
  },
  {
    t: "Pick from the standard print sizes for art in that shape",
    p: "Every size in one shape prints from the same file without cropping. Many sellers export one file per shape.",
  },
  {
    t: "Check the pixels at 300 DPI",
    p: (
      <>
        The largest size you offer sets the file size: {FACTS.px24x36} for a 24x36.
        <IfLive page="Q2">
          {" "}
          The <PageLink id="Q2">DPI checker</PageLink> checks a file.
        </IfLive>
      </>
    ),
  },
  {
    t: "Pick the frame",
    p: "Open a size above to see the frame of its own size and the frames that hold it with a mat.",
  },
] as const;

/** {@link openspec/specs/art-print-sizes/spec.md#requirement-the-questions-answer-with-numbers} */
const QUESTIONS = [
  {
    q: "What are standard art print sizes?",
    a: (
      <p>
        They come in a few shapes: 2:3 from 4x6 to 24x36, 3:4 from 6x8 to 30x40, 4:5 from 4x5 to
        24x30, 11:14, 5:7, the A sizes from A5 to A1, and squares from 8x8 to 20x20. Letter and
        tabloid prints round out the list.
      </p>
    ),
  },
  {
    q: "What size should I make my art for prints?",
    a: (
      <p>
        Make it in the shape of the sizes you want to sell, at the pixels of the largest one. For
        2:3 up to 24x36 that is {FACTS.px24x36} at 300 DPI, and the same file prints at 4x6, 8x12,
        12x18, 16x24 and 20x30.
      </p>
    ),
  },
  {
    q: "What ratio is 8x10?",
    a: (
      <p>
        8x10 is 4:5, the same shape as 4x5, 16x20 and 24x30. 11x14 is close at 11:14 and cuts{" "}
        {FACTS.cut11x14on45} of a 4:5 file.
      </p>
    ),
  },
  {
    q: "Does 8x10 fit a 2:3 file?",
    a: (
      <p>
        No. An 8x10 is squarer than 2:3, so it cuts {FACTS.cut8x10on23} of a 2:3 file, a strip off
        the top and bottom. For a 2:3 file, pick 8x12 instead.
      </p>
    ),
  },
  {
    q: "What size frame for an 8x12 print?",
    a: (
      <p>
        No standard frame is 8x12. Use an 11x14, 12x16 or 12x18 frame with a mat, or an 11x17 frame
        sold with a mat cut for 8x12.
      </p>
    ),
  },
  {
    q: "What sizes does an A4 file print at?",
    a: (
      <p>
        An A4 file, {FACTS.pxA4} at 300 DPI, prints without cropping at A5, A4, A3, A2 and A1. A5 is{" "}
        <U in={FACTS.a5.in} cm={FACTS.a5.cm} />. A 5x7 cuts about {FACTS.cut5x7onA4} of it.
      </p>
    ),
  },
];

/**
 * PH2: art print sizes, the fit finder, the chart, the shape sections, the cut section, the how-to
 * and the questions.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-page-follows-the-tool-outline}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function ArtPrintSizesPage() {
  const trail = breadcrumbTrail(PH2);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{PH2.seo.h1}</h1>
        {/* {@link openspec/specs/art-print-sizes/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          Art print sizes come in a few shapes, and every size in one shape fits the same file
          without cropping. 2:3 (4x6 to 24x36), 3:4 (6x8 to 30x40), 4:5 (4x5 to 24x30), 11:14, 5:7,
          the A sizes and squares cover most standard art print sizes.
        </p>
      </div>

      <Widget />

      {/* {@link openspec/specs/art-print-sizes/spec.md#requirement-the-chart-lists-every-art-print-size-by-shape} */}
      <Section title="Standard art print sizes in inches, cm and pixels">
        <p className="max-w-prose">
          All 32 sizes, grouped by shape. Pixels are at 300 DPI. Each size is written width first,
          upright; a landscape print is the same size turned.
        </p>
        <div className="ap-table">
          <SizeTable
            title="Art print size chart"
            meta="Pixels at 300 DPI"
            selectable={false}
            columns={[
              { label: "Size" },
              { label: "Inches", num: true },
              { label: "Centimetres", num: true },
              { label: "Pixels at 300 DPI", num: true },
              { label: "Frame of its own size" },
            ]}
            rows={chartRows().map((r) =>
              r.group === undefined
                ? {
                    id: r.id,
                    label: r.label,
                    cells: r.own
                      ? r.cells
                      : [...r.cells.slice(0, 3), <span className="ap-none">{r.cells[3]}</span>],
                  }
                : {
                    id: r.id,
                    label: <span className="ap-gl">{r.group}</span>,
                    cells: ["", "", "", ""],
                  },
            )}
          />
        </div>
        <p className="ap-src">Sizes from US art print sellers, checked {CHECKED}.</p>
      </Section>

      {SHAPES.map((s) => (
        <Section key={s.title} title={s.title}>
          <p className="max-w-prose">{s.p}</p>
          <Sizes groups={s.groups} />
        </Section>
      ))}

      {/* {@link openspec/specs/art-print-sizes/spec.md#requirement-the-cut-section-explains-without-cropping} */}
      <Section title="What “without cropping” means">
        <p className="max-w-prose">
          A print fills its paper edge to edge. When the print and the file have different shapes,
          the print cuts a strip off two opposite sides. The share it cuts is 1 minus the smaller
          width-to-height ratio divided by the larger.
        </p>
        <ul className="ap-facts">
          <li>
            <span className="k">11x14 on a 4:5 file: cuts {FACTS.cut11x14on45}</span>
            <span>A thin strip off the top and bottom.</span>
          </li>
          <li>
            <span className="k">
              8.5x11 on a 3:4 file, 11x17 on a 2:3 file: cut {FACTS.cutTabloidOn23}
            </span>
            <span>Close enough for many prints, if nothing sits near the edge.</span>
          </li>
          <li>
            <span className="k">A5 on an A4 file: cuts {FACTS.cutA5onA4}</span>
            <span>
              Under <U in="⅛ in" cm="3 mm" />, so it counts as a fit.
            </span>
          </li>
        </ul>
        <p className="max-w-prose">
          A mat or a frame’s lip covers about <U in="¼ in" cm="6 mm" /> at each edge, so a cut of
          0.5% or less hides under it. To pick a mat, see{" "}
          <PageLink id="F6">Poster frame sizes</PageLink> or the{" "}
          <PageLink id="F5">Frame and mat calculator</PageLink>. To see how a photo gets cropped at
          each size, use <PageLink id="PH1">Standard photo print sizes</PageLink>.
        </p>
      </Section>

      <Section title="How to choose a print size for your art">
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

      <Section title="Questions">
        <FAQ items={QUESTIONS} />
      </Section>

      <RelatedTools current="PH2" outside={["F5", "F6", "F7", "C1", "Q1", "Q2"]} />
      <UpdatedLine id="PH2" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(PH2)) }}
      />
    </div>
  );
}
