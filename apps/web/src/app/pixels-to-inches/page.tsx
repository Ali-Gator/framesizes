import type { ReactNode } from "react";

import { RelatedTools } from "@/components/frame-chart/related-tools";
import { chartRows, EXAMPLES, FACTS, PRINT_USES, SOURCE } from "@/components/pixels-inches/copy";
import { PixelsInches } from "@/components/pixels-inches/pixels-inches";
import { IfLive, PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "./pixels-to-inches.css";

const Q1 = livePage("Q1");

export const metadata = pageMetadata(Q1);

// Every number below comes from the size engine through copy.ts.

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

const both = (pair: { in: string; cm: string }) => <U in={pair.in} cm={pair.cm} />;

/** {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-questions-answer-with-numbers} */
const QUESTIONS = [
  {
    q: "How many pixels is an inch?",
    a: (
      <p>
        It depends on the DPI. One inch is {FACTS.inch[0]} pixels at 72 DPI, {FACTS.inch[1]} pixels
        at 150 DPI and {FACTS.inch[2]} pixels at 300 DPI.
      </p>
    ),
  },
  {
    q: "How many inches is 1920 pixels?",
    a: (
      <p>
        1920 pixels is {both(FACTS.px1920[72])} at 72 DPI and {both(FACTS.px1920[300])} at 300 DPI.
        At 150 DPI it is {both(FACTS.px1920[150])}.
      </p>
    ),
  },
  {
    q: "How many pixels is 8x10 at 300 DPI?",
    a: <p>{FACTS.px8x10}. Multiply each side by 300: 8 × 300 = 2400 and 10 × 300 = 3000.</p>,
  },
  {
    q: "What DPI should I use for printing?",
    a: (
      <p>
        300 DPI is the usual figure for photo and art prints seen up close. 150 DPI is used for
        large prints seen from a few feet away, such as posters.
      </p>
    ),
  },
  {
    q: "Is DPI the same as PPI?",
    a: (
      <p>
        For this sum, yes. Printers say DPI and screens say PPI, and both count the pixels in one
        inch.
      </p>
    ),
  },
];

/**
 * Q1: the pixels to inches converter, the formula, the chart, inches to pixels for print sizes,
 * printing and the questions.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-page-follows-the-tool-outline}
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function PixelsToInchesPage() {
  const trail = breadcrumbTrail(Q1);
  return (
    <div className="page flex flex-col gap-12">
      {/* The canvas's 24px above the widget on a phone, so the whole widget fits the first screen. */}
      <div className="flex flex-col gap-3 max-md:-mb-6">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{Q1.seo.h1}</h1>
        {/* {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          Pixels to inches: inches = pixels ÷ DPI. At 300 DPI, 1800 × 600 pixels prints{" "}
          {both(FACTS.sample300)}; at 72 DPI, {both(FACTS.sample72)}.
        </p>
      </div>

      <PixelsInches />

      {/* {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-formula-section-works-one-example-each-way} */}
      <Section title="How to convert pixels to inches">
        <p className="max-w-prose">
          Divide each side in pixels by the DPI. To go the other way, multiply each side in inches
          by the DPI. The DPI is how many pixels go into one inch of paper.
        </p>
        <div className="q1-rules">
          <div className="f5-rule">
            <span className="label text-ink-muted">Pixels to inches</span>
            <span className="f5-rule-v q1-mono">inches = pixels ÷ DPI</span>
            <p>A 1920 px side at 300 DPI: {FACTS.divide}.</p>
          </div>
          <div className="f5-rule">
            <span className="label text-ink-muted">Inches to pixels</span>
            <span className="f5-rule-v q1-mono">pixels = inches × DPI</span>
            <p>An 8 in side at 300 DPI: {FACTS.multiply}. Round to the nearest whole pixel.</p>
          </div>
        </div>
        <p className="max-w-prose">
          For centimetres, multiply the inches by 2.54: {FACTS.px1920[300].in} is{" "}
          {FACTS.px1920[300].cm}. To start from cm, divide by 2.54 first.
        </p>
      </Section>

      {/* {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-chart-lists-twelve-pixel-lengths-at-three-dpis} */}
      <Section title="Pixels to inches at 72, 150 and 300 DPI">
        <p className="max-w-prose">
          Twelve common pixel lengths and the inches they print at. Read one side at a time: a 1920
          × 1080 image is the 1920 row and the 1080 row.
        </p>
        <div className="q1-table">
          <SizeTable
            title="Pixels to inches calculator chart"
            meta="Print length at 72, 150 and 300 DPI"
            selectable={false}
            columns={[
              { label: "Pixels", num: true },
              { label: "72 DPI", num: true },
              { label: "150 DPI", num: true },
              { label: "300 DPI", num: true },
            ]}
            rows={chartRows().map((r) => ({
              id: String(r.px),
              label: String(r.px),
              cells: r.cells.map(both),
            }))}
          />
        </div>
      </Section>

      {/* {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-inches-to-pixels-section-names-print-sizes} */}
      <Section title="Inches to pixels for print sizes">
        <p className="max-w-prose">
          Turn the formula around: pixels = inches × DPI. A 4x6 print at 300 DPI needs 4 × 300 by 6
          × 300, which is {FACTS.px4x6}.
        </p>
        <h3 className="f5-step-t">Use the swap button as an inches to pixels converter</h3>
        <p className="max-w-prose">
          Press Swap in the converter, type the print size in inches (or cm) and read the pixels. 8
          × 10 in at 300 DPI gives {FACTS.px8x10}.
        </p>
        <ul className="q1-ex">
          {EXAMPLES.map((e) => (
            <li key={e.id}>
              <span className="k">{e.id}</span>
              <span className="v">{both(e.dims)}</span>
              <span className="p">{e.px}</span>
              <span className="o">{e.others ?? "at 300 DPI"}</span>
            </li>
          ))}
        </ul>
        <p className="max-w-prose">
          Pixels above are at 300 DPI. For the pixels of every print size, see{" "}
          <PageLink id="PH1">Standard photo print sizes</PageLink> and{" "}
          <PageLink id="P1">Poster sizes</PageLink>.
        </p>
      </Section>

      {/* {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-printing-section-explains-dpi-without-a-verdict} */}
      <Section title="Pixels to inches for printing">
        <p className="max-w-prose">
          On paper, DPI is how many pixels the printer puts in each inch. A file has a fixed number
          of pixels, so a lower DPI spreads them over more paper: the same file prints larger. 1800
          × 600 px is {both(FACTS.sample300)} at 300 DPI and {both(FACTS.sample150)} at 150 DPI.
        </p>
        <div className="q1-rules q1-uses">
          {PRINT_USES.map((u) => (
            <div key={u.dpi} className="f5-rule">
              <span className="f5-rule-v q1-mono">{u.dpi} DPI</span>
              <p>{u.use}</p>
            </div>
          ))}
        </div>
        <p className="max-w-prose">
          Printers say DPI, dots per inch. Screens say PPI, pixels per inch. For this sum they mean
          the same thing: pixels in one inch.
        </p>
        <IfLive page="Q2">
          <p className="max-w-prose">
            To check a file, use the <PageLink id="Q2">DPI checker</PageLink>.
          </p>
        </IfLive>
        <IfLive page="Q3">
          <p className="max-w-prose">
            To change the DPI written in a file, use <PageLink id="Q3">Change DPI</PageLink>.
          </p>
        </IfLive>
        <p className="q1-src">{SOURCE}</p>
      </Section>

      <Section title="Questions">
        <FAQ items={QUESTIONS} />
      </Section>

      <RelatedTools current="Q1" outside={["F1", "P1", "PH1", "PH2"]} />
      <UpdatedLine id="Q1" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(Q1)) }}
      />
    </div>
  );
}
