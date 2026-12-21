import type { ReactNode } from "react";

import {
  AT_300,
  FACTS,
  FORMULA,
  RESOLUTION,
  SOURCE,
  VERDICT_CARDS,
} from "@/components/dpi-checker/copy";
import { DpiChecker } from "@/components/dpi-checker/dpi-checker";
import { RelatedTools } from "@/components/frame-chart/related-tools";
import { IfLive, PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { QualityBadge } from "@/components/ui/quality-badge";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "../frame-mockup/frame-mockup.css";
import "../photo-print-sizes/photo-print-sizes.css";
import "../pixels-to-inches/pixels-to-inches.css";
import "./dpi-checker.css";

const Q2 = livePage("Q2");

export const metadata = pageMetadata(Q2);

// Every number below comes from the size engine through copy.ts.

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

/** The verdict cards' lines, in VERDICTS' order. */
const VERDICT_LINES: Record<string, string> = {
  close: "Fine detail holds at reading distance. This is what photo labs ask for.",
  far: "Fine on a wall seen across a room. Up close, edges look a little soft.",
  soft: "Edges and small text may blur. Print smaller, or use a file with more pixels.",
};

/** {@link openspec/specs/dpi-checker/spec.md#requirement-five-questions-answer-the-research-keys} */
const QUESTIONS = [
  {
    q: "What DPI is a 10x11 print?",
    a: (
      <p>
        It depends on the pixels. A 4032 × 3024 px phone photo prints a 10x11 at {FACTS.at10x11},
        sharp up close. Type 10 × 11 under the table to check your own file.
      </p>
    ),
  },
  {
    q: "Is 72 DPI bad for printing?",
    a: (
      <p>
        No. The 72 in a file’s properties says nothing about the print; the pixels do. A 4032 × 3024
        px photo that says 72 DPI still prints an 8x10 at {FACTS.at8x10}.
      </p>
    ),
  },
  {
    q: "How many pixels is a 3.5 × 5 image at 300 DPI?",
    a: <p>{FACTS.px3p5x5}. Multiply each side by 300: 3.5 × 300 = 1050 and 5 × 300 = 1500.</p>,
  },
  {
    q: "How do I check the DPI of an image?",
    a: (
      <p>
        Pick it in the DPI checker above. It divides the pixels by each print size’s inches and
        gives every size a verdict, with a word and a colour: sharp up close, sharp from a few feet
        away, or may look soft.
      </p>
    ),
  },
  {
    q: "Is DPI the same as PPI?",
    a: (
      <p>
        For this check, yes. Printers say DPI and screens say PPI, and both count the pixels in one
        inch of the print.
      </p>
    ),
  },
];

/**
 * Q2: the DPI checker, how to check DPI, the stored DPI, 300 DPI, photo resolution and the
 * questions.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-page-follows-the-tool-outline}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function DpiCheckerPage() {
  const trail = breadcrumbTrail(Q2);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3 max-md:-mb-6">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{Q2.seo.h1}</h1>
        {/* {@link openspec/specs/dpi-checker/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          A DPI checker divides your image’s pixels by the print’s inches. 300 DPI is sharp up
          close: a 4032 × 3024 px phone photo is {FACTS.at8x10} at 8x10 and {FACTS.at16x20} at
          16x20.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <DpiChecker />
        {/* {@link openspec/specs/dpi-checker/spec.md#requirement-the-source-line-says-where-the-verdict-edges-come-from} */}
        <p className="q2-src">{SOURCE}</p>
      </div>

      {/* {@link openspec/specs/dpi-checker/spec.md#requirement-how-to-check-dpi-explains-the-check} */}
      <Section title="How to check DPI">
        <ol className="q2-steps max-w-prose">
          <li>
            Pick your image above, or drop it on the box. A phone shows a “Choose a photo” button.
          </li>
          <li>
            Read the table: the DPI your image prints at for every size, with a word and a colour
            for each.
          </li>
          <li>
            To print to size, take the largest size that stays sharp up close, or type your own size
            under the table, for example 10 × 11.
          </li>
        </ol>
        <div className="q2-levels">
          {VERDICT_CARDS.map((v) => (
            <div key={v.id} className="q2-level">
              <QualityBadge level={v.level}>{v.word}</QualityBadge>
              <span className="edge">{v.edge}</span>
              <p>{VERDICT_LINES[v.id]}</p>
            </div>
          ))}
        </div>
        <div className="q1-rules">
          <div className="f5-rule">
            <span className="label text-ink-muted">The formula</span>
            <span className="f5-rule-v q1-mono">DPI = pixels ÷ inches</span>
            <p>
              An 8x10 from a phone photo keeps {FACTS.kept8x10} px across 10 in: {FORMULA}.
            </p>
          </div>
        </div>
        <p className="max-w-prose">
          A print fills its paper edge to edge and never stretches the image. When the shapes
          differ, a strip is cut off two sides, and only the pixels kept count. An 8x10 cuts{" "}
          {FACTS.cut8x10} of a 4:3 phone photo: it keeps {FACTS.kept8x10} × {FACTS.keptH8x10} px of
          4032 × 3024. To choose which part stays, use{" "}
          <PageLink id="PH1">Standard photo print sizes</PageLink>.
        </p>
      </Section>

      {/* {@link openspec/specs/dpi-checker/spec.md#requirement-how-to-find-the-dpi-of-an-image-sets-the-stored-number-apart} */}
      <Section title="How to find the DPI of an image">
        <p className="max-w-prose">
          Most image files store a DPI number. Windows shows it in the file’s Properties, under
          Details; a Mac shows it in Preview’s Inspector. Phone photos often say 72, and screenshots
          often say nothing.
        </p>
        <p className="max-w-prose">
          That stored number does not change how sharp a print is. The pixels do. To tell the DPI of
          an image on paper, divide its pixels by the print’s inches, which is what the checker
          does. A 4032 × 3024 px photo that says 72 DPI still prints an 8x10 at {FACTS.at8x10}.
        </p>
        <p className="max-w-prose">
          This page reads the DPI; it never writes one into your file.
          <IfLive page="Q3">
            {" "}
            If a lab asks for a file that says 300 DPI, <PageLink id="Q3">Change DPI</PageLink> sets
            the number without touching the pixels.
          </IfLive>
        </p>
      </Section>

      {/* {@link openspec/specs/dpi-checker/spec.md#requirement-300-dpi-why-labs-ask-for-it-gives-pixels-per-size} */}
      <Section title="300 DPI: why labs ask for it">
        <p className="max-w-prose">
          At 300 DPI the dots are too small to see from a normal reading distance, so photo labs and
          print shops use it as the bar for photos and art prints. 150 DPI is fine for large prints
          seen from a few feet away, like a poster above a sofa.
        </p>
        <p className="max-w-prose">
          For 300 DPI, multiply each side in inches by 300. A 3.5 × 5 image at 300 DPI is{" "}
          {FACTS.px3p5x5}.
        </p>
        <ul className="q1-ex">
          {AT_300.map((e) => (
            <li key={e.id}>
              <span className="k">{e.id}</span>
              <span className="v">
                <U in={e.dims.in} cm={e.dims.cm} />
              </span>
              <span className="p">{e.px}</span>
              <span className="o">{e.others}</span>
            </li>
          ))}
        </ul>
        <p className="max-w-prose">
          Pixels above are at 300 DPI, upright. For poster sizes in pixels, see{" "}
          <PageLink id="P1">Poster sizes</PageLink>; for any size at any DPI,{" "}
          <PageLink id="Q1">Pixels to inches</PageLink>.
        </p>
      </Section>

      {/* {@link openspec/specs/dpi-checker/spec.md#requirement-photo-resolution-for-printing-lists-common-files} */}
      <Section title="Photo resolution for printing">
        <p className="max-w-prose">
          How large common files print before they drop below 300 DPI and below 150 DPI, cropped to
          fill each size.
        </p>
        <div className="q2-res">
          <SizeTable
            title="Largest sharp print by file"
            meta="Largest size on the list, by area"
            selectable={false}
            columns={[
              { label: "File" },
              { label: "Pixels", num: true },
              { label: "Sharp up close (300+)", num: true },
              { label: "From a few feet (150+)", num: true },
            ]}
            rows={RESOLUTION.map((r) => ({
              id: r.file,
              label: r.file,
              cells: [r.px, r.close, r.far],
            }))}
          />
        </div>
        <p className="max-w-prose">
          The best resolution for printing photos is the full-size file from the phone or camera.
          Chat apps and websites often shrink a photo to 1600 px or less, which halves the size it
          prints sharp.
        </p>
        <p className="max-w-prose">
          High resolution images for printing are files with enough pixels for the size: 300 for
          every inch of the print. A 4x6 needs {FACTS.px4x6}; an 8x10 needs {FACTS.px8x10}.
        </p>
      </Section>

      <Section title="Questions">
        <FAQ items={QUESTIONS} />
      </Section>

      <RelatedTools current="Q2" outside={["P1", "PH1", "PH2"]} />
      <UpdatedLine id="Q2" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(Q2)) }}
      />
    </div>
  );
}
