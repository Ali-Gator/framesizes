import type { ReactNode } from "react";

import { ChangeDpi } from "@/components/change-dpi/change-dpi";
import { FACTS, TABLE } from "@/components/change-dpi/copy";
import { RelatedTools } from "@/components/frame-chart/related-tools";
import { PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "../frame-mockup/frame-mockup.css";
import "../photo-print-sizes/photo-print-sizes.css";
import "../pixels-to-inches/pixels-to-inches.css";
import "../dpi-checker/dpi-checker.css";
import "./change-dpi.css";

const Q3 = livePage("Q3");

export const metadata = pageMetadata(Q3);

// Every size and DPI below comes from the size engine through copy.ts.

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="q3-card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

/** A list with a check or a cross before each line. */
function Marked({ yes, lines }: { yes?: boolean; lines: { id: string; text: ReactNode }[] }) {
  return (
    <ul className={yes ? "q3-list is-yes" : "q3-list"}>
      {lines.map((line) => (
        <li key={line.id}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={yes ? "M20 6 9 17l-5-5" : "M18 6 6 18M6 6l12 12"} />
          </svg>
          <span>{line.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** {@link openspec/specs/change-dpi/spec.md#requirement-five-questions-answer-what-visitors-ask} */
const QUESTIONS = [
  {
    q: "Does changing the DPI lose quality?",
    a: (
      <p>
        No. The pixels are not touched, and a JPEG is not compressed again. Only the number stored
        in the file changes.
      </p>
    ),
  },
  {
    q: "How do I make a 72 DPI image 300 DPI?",
    a: (
      <p>
        Pick the file above, keep 300 selected and download it. The new file says 300 DPI and has
        the same pixels as before.
      </p>
    ),
  },
  {
    q: "Does a higher DPI make a photo sharper?",
    a: (
      <p>
        No. A higher number packs the same pixels into a smaller print. For more detail, start from
        a file with more pixels, or print smaller.
      </p>
    ),
  },
  {
    q: "Why does my photo say 72 DPI?",
    a: (
      <p>
        Many phones and programs write 72 when nobody has set a print size. It says nothing about
        the detail: a {FACTS.px} photo has the same pixels at 72 DPI and at 300 DPI.
      </p>
    ),
  },
  {
    q: "Can I change the DPI of a HEIC or WebP image?",
    a: (
      <p>
        Not on this page, which changes JPEG and PNG files. Save the image as a JPEG or PNG first,
        then pick that file.
      </p>
    ),
  },
];

/**
 * Q3: the change-DPI widget, how to change and increase a DPI, when it helps, one photo at four
 * DPIs and the questions.
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-page-follows-the-tool-outline}
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 */
export default function ChangeDpiPage() {
  const trail = breadcrumbTrail(Q3);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3 max-md:-mb-6">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{Q3.seo.h1}</h1>
        {/* {@link openspec/specs/change-dpi/spec.md#requirement-the-answer-paragraph-says-how-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          To change the DPI of an image, pick it, set the number and download it. The pixels stay
          the same: a {FACTS.px} photo goes from <U in={FACTS.at72.in} cm={FACTS.at72.cm} /> at 72
          DPI to <U in={FACTS.at300.in} cm={FACTS.at300.cm} /> at 300 DPI and is no sharper.
        </p>
      </div>

      <ChangeDpi />

      {/* {@link openspec/specs/change-dpi/spec.md#requirement-how-to-change-the-dpi-of-an-image-gives-the-steps} */}
      <Section title="How to change the DPI of an image">
        <ol className="q2-steps max-w-prose">
          <li>
            Pick a JPEG or PNG above, or drop it on the box. A phone shows a “Choose a photo”
            button.
          </li>
          <li>Choose 300, or type any DPI from 1 to 9999.</li>
          <li>
            Download the file. It gets a new name, like photo-300dpi.jpg, so your original stays as
            it is.
          </li>
        </ol>
        <div className="q3-cards">
          <Card title="What changes">
            <p>
              The DPI number stored in the file, and with it the print size that other programs
              show.
            </p>
          </Card>
          <Card title="What stays">
            <p>Every pixel, the colours and the camera data. A JPEG is not compressed again.</p>
          </Card>
        </div>
      </Section>

      {/* {@link openspec/specs/change-dpi/spec.md#requirement-how-to-increase-the-dpi-of-an-image-sets-the-number-apart-from-detail} */}
      <Section title="How to increase the DPI of an image">
        <p className="max-w-prose">
          This can mean a higher number in the file or more detail in the photo.
        </p>
        <div className="q3-cards">
          <Card title="Raise the number">
            <p>
              This page does it. The print size in the file gets smaller and the detail stays the
              same. At 300 DPI instead of 72, a {FACTS.px} photo goes from{" "}
              <U in={FACTS.wide72.in} cm={FACTS.wide72.cm} /> wide to{" "}
              <U in={FACTS.wide300.in} cm={FACTS.wide300.cm} />.
            </p>
          </Card>
          <Card title="Get more detail">
            <p>
              Start from the full-size file, or scan again at a higher DPI. Or print smaller: the
              same {FACTS.px} photo has more pixels per inch on a smaller print.
            </p>
            <ul className="q3-eg">
              <li>
                <span>At 8x10</span> <b>{FACTS.at8x10}</b>
              </li>
              <li>
                <span>At 16x20</span> <b>{FACTS.at16x20}</b>
              </li>
            </ul>
            <p>Software that enlarges a photo guesses the new pixels.</p>
          </Card>
        </div>
        <p className="max-w-prose">
          To see what the pixels in your file are enough for, use the{" "}
          <PageLink id="Q2">DPI checker</PageLink>.
        </p>
      </Section>

      {/* {@link openspec/specs/change-dpi/spec.md#requirement-when-a-dpi-change-helps-says-when-it-does-not} */}
      <Section title="When a DPI change helps">
        <div className="q3-cards">
          <Card title="It helps when">
            <Marked
              yes
              lines={[
                { id: "lab", text: "A lab or a form refuses a file that does not say 300 DPI." },
                {
                  id: "layout",
                  text: (
                    <>
                      A layout program places the image at its stored size. At 72 DPI a phone photo
                      lands <U in={FACTS.wide72.in} cm={FACTS.wide72.cm} /> wide.
                    </>
                  ),
                },
                { id: "wrong", text: "A scan or a screenshot says the wrong size." },
              ]}
            />
          </Card>
          <Card title="It does not help when">
            <Marked
              lines={[
                { id: "soft", text: "A print looks soft or blocky." },
                { id: "few", text: "A photo has too few pixels for the size." },
                {
                  id: "web",
                  text: "An image is for a website. Browsers show pixels and ignore the DPI.",
                },
              ]}
            />
          </Card>
        </div>
      </Section>

      {/* {@link openspec/specs/change-dpi/spec.md#requirement-a-table-shows-one-photo-at-four-dpis} */}
      <Section title="Image DPI converter: one photo at four DPIs">
        <div className="q3-tbl">
          <SizeTable
            title={`A ${FACTS.px} photo at four DPIs`}
            selectable={false}
            columns={[
              { label: "DPI" },
              { label: "Print size in the file", num: true },
              { label: "Pixels", num: true },
            ]}
            rows={TABLE.map((row) => ({
              id: String(row.dpi),
              label: String(row.dpi),
              cells: [<U key="s" in={row.size.in} cm={row.size.cm} />, row.px],
            }))}
          />
        </div>
        <p className="max-w-prose">
          The pixels are {FACTS.px.replace(" px", "")} in every row. To work out a size without a
          file, use <PageLink id="Q1">Pixels to inches</PageLink>.
        </p>
      </Section>

      <Section title="Questions">
        <FAQ items={QUESTIONS} />
      </Section>

      <RelatedTools current="Q3" outside={["PH1", "PH2"]} />
      <UpdatedLine id="Q3" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(Q3)) }}
      />
    </div>
  );
}
