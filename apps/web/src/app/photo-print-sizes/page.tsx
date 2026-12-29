import {
  type Art,
  type PhotoPrint,
  photoCrop,
  PHOTO_PRINTS,
  pixelSize,
  writeSize,
} from "@framesizes/sizes";
import type { ReactNode } from "react";

import { RelatedTools } from "@/components/frame-chart/related-tools";
import {
  chartRows,
  CHECKED,
  CUT_PHOTOS,
  cutRows,
  printOf,
  readout,
  tenthPct,
} from "@/components/photo-prints/copy";
import { PhotoCompare } from "@/components/photo-prints/photo-compare";
import { PhotoPrints as Widget } from "@/components/photo-prints/photo-prints";
import { IfLive, PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "../frame-mockup/frame-mockup.css";
import "./photo-print-sizes.css";

const PH1 = livePage("PH1");

export const metadata = pageMetadata(PH1);

// Every number below comes from the engine: sizes, pixels and cuts.
const P = printOf;
/** A print's size in both units: `4 × 6 in` / `10.2 × 15.2 cm`. */
const Size = ({ p }: { p: PhotoPrint }) => <U in={writeSize(p, "in")} cm={writeSize(p, "cm")} />;
/** A print's pixels at 300 DPI: `1200 × 1800 px`. */
function px(p: PhotoPrint) {
  const s = pixelSize(p, 300);
  if (!s) throw new Error(`${p.id} has no pixels`);
  return `${s.w} × ${s.h} px`;
}
const [PHONE, CAMERA] = CUT_PHOTOS.map((c) => c.photo) as [Art, Art];
/** The share of a photo a print cuts, to one decimal: `11.1%`. */
const cut = (photo: Art, id: string) => tenthPct(photoCrop(photo, P(id))?.cut ?? 0);
const PHONE_4X6 = readout(PHONE, "4x6").view;

/** {@link openspec/specs/photo-print-sizes/spec.md#requirement-each-size-group-lists-its-sizes} */
function Card({ p }: { p: PhotoPrint }) {
  return (
    <article className="ph-card">
      <h3>{p.id === "wallet" ? "Wallet" : p.id}</h3>
      <span className="d">
        <Size p={p} />
      </span>
      <span className="p">{px(p)}</span>
      <span className="u">{p.use}</span>
    </article>
  );
}
const Cards = ({ group }: { group: PhotoPrint["group"] }) => (
  <div className="ph-cards">
    {PHOTO_PRINTS.filter((p) => p.group === group).map((p) => (
      <Card key={p.id} p={p} />
    ))}
  </div>
);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

const FRAME_CHART = <PageLink id="F1">Frame size chart</PageLink>;

/** {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-shape-section-shows-what-each-print-shape-cuts} */
const SHAPES: readonly [string, ReactNode][] = [
  [
    "2:3 prints: 4x6, 12x18, 16x24, 20x30",
    `They have the same shape as a camera photo, so they cut ${cut(CAMERA, "4x6")} of it. From a phone photo they cut ${cut(PHONE, "4x6")}, a strip off two sides.`,
  ],
  [
    "5:7 print sizes: wallet and 5x7",
    `A wallet is a 5x7 at half the size. Both cut ${cut(PHONE, "5x7")} of a phone photo and ${cut(CAMERA, "5x7")} of a camera photo.`,
  ],
  [
    "4:5 prints: 8x10 and 16x20",
    `They are squarer than a phone or camera photo. They cut ${cut(PHONE, "8x10")} of a phone photo and ${cut(CAMERA, "8x10")} of a camera photo.`,
  ],
];

const STEPS = [
  {
    t: "Where will it go?",
    p: (
      <>
        Wallet for a wallet, 4x6 for an album, 5x7 for a desk or a card, 8x10 and up for a wall. For
        a frame, see the {FRAME_CHART}.
      </>
    ),
  },
  {
    t: "What shape is the photo?",
    p: "Phone photos are 4:3, camera photos 3:2. Upload yours above to see what each size cuts, and drag to keep the part you want.",
  },
  {
    t: "How many pixels does it have?",
    p: (
      <>
        For a sharp print, aim for 300 pixels per inch: {px(P("4x6"))} for a 4x6, {px(P("8x10"))}{" "}
        for an 8x10.
        <IfLive page="Q2">
          {" "}
          The <PageLink id="Q2">DPI checker</PageLink> tells you how sharp your file will print.
        </IfLive>
      </>
    ),
  },
] as const;

/** {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-questions-answer-the-photo-size-searches} */
const QUESTIONS = [
  {
    q: "What are the standard photo sizes?",
    a: (
      <p>
        The standard photo sizes in the US are 4x6, 5x7 and 8x10. Labs also print wallets at{" "}
        <Size p={P("wallet")} /> and enlargements of 11x14, 16x20 and up to 20x30. Square prints run
        from 4x4 to 12x12.
      </p>
    ),
  },
  {
    q: "What are normal picture sizes to print?",
    a: (
      <p>
        4x6 is the normal size for a snapshot and the standard print at most labs. 5x7 is common for
        a desk or a card, and 8x10 for a portrait.
      </p>
    ),
  },
  {
    q: "What is the wallet print size?",
    a: (
      <p>
        A wallet print is <Size p={P("wallet")} />, {px(P("wallet"))} at 300 DPI. It has the{" "}
        {P("wallet").shape} shape of a 5x7, so four wallets fit on one 5x7 sheet.
      </p>
    ),
  },
  {
    q: "What is the 4x6 print size in pixels?",
    a: (
      <p>
        {px(P("4x6"))} at 300 DPI. A 4x6 of a {PHONE.width} × {PHONE.height} px phone photo uses{" "}
        {PHONE_4X6.keptW} × {PHONE_4X6.keptH} px of it and cuts {PHONE_4X6.before} px from the top
        and the bottom.
        <IfLive page="Q2">
          {" "}
          To check how sharp your file will print, use the <PageLink id="Q2">DPI checker</PageLink>.
        </IfLive>
      </p>
    ),
  },
  {
    q: "What are photo paper sizes?",
    a: (
      <p>
        Photo paper for home printers comes in 4x6, 5x7, 8x10 and letter size,{" "}
        <Size p={P("8.5x11")} />. Labs print the same sizes and larger ones, up to 20x30 on this
        chart.
      </p>
    ),
  },
  {
    q: "Are 8x10 photo prints the same shape as 4x6?",
    a: (
      <p>
        No. 8x10 is {P("8x10").shape}, squarer than 4x6, which is {P("4x6").shape}. An 8x10 cuts{" "}
        {cut(CAMERA, "8x10")} of a camera photo and {cut(PHONE, "8x10")} of a phone photo, so the
        two sizes crop the same photo differently.
      </p>
    ),
  },
];

/**
 * PH1: standard photo print sizes, the crop preview, the chart, the size groups, the shapes, the
 * how-to and the questions.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-page-follows-the-chart-outline}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function PhotoPrintSizesPage() {
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: PH1.name }]} />
        <h1 className="display md:display-xl">{PH1.seo.h1}</h1>
        {/* {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          The standard photo print sizes in the US are 4x6 (the everyday snapshot), 5x7 and 8x10;
          wallets are <Size p={P("wallet")} /> and enlargements go up to 20x30. A 4x6 (2:3) cuts a
          strip off a phone photo (4:3) and fits a camera photo (3:2) exactly.
        </p>
      </div>

      <Widget />

      {/* {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-chart-lists-every-photo-print-size} */}
      <Section title="Photo print sizes in inches, cm and pixels">
        <p className="max-w-prose">
          Every size below is given in inches, centimetres and pixels at 300 DPI, the pixel count a
          lab needs for a sharp print. Sizes are written width first, upright; a landscape print is
          the same size turned.
        </p>
        <div className="ph-table ph-chart">
          <SizeTable
            title="Photo sizes chart"
            meta="Pixels at 300 DPI"
            selectable={false}
            columns={[
              { label: "Size" },
              { label: "Inches", num: true },
              { label: "Centimetres", num: true },
              { label: "Pixels at 300 DPI", num: true },
              { label: "Shape", num: true },
              { label: "Common use" },
            ]}
            rows={chartRows().map((r) =>
              "cells" in r
                ? { id: r.id, label: r.label, cells: r.cells }
                : {
                    id: r.id,
                    label: <span className="ph-grp">{r.group}</span>,
                    cells: ["", "", "", "", ""],
                  },
            )}
          />
        </div>
        <p className="ph-src">Sizes from common US photo labs, checked {CHECKED}.</p>
        <figure className="ph-fig">
          <h3 className="h3">Photo sizes comparison</h3>
          <div className="ph-fig-draw">
            <PhotoCompare />
          </div>
          <figcaption>
            All {PHOTO_PRINTS.length} prints drawn from one corner at one scale, from wallet to
            20x30. A drawing to compare, not true size.
          </figcaption>
        </figure>
      </Section>

      <Section title="Wallet to 5x7: common photo print sizes">
        <p className="max-w-prose">
          Wallet to 5x7 need the fewest pixels: a 5x7 is {px(P("5x7"))} at 300 DPI. 4x6 is the
          standard print size at most labs.
        </p>
        <Cards group="small" />
      </Section>

      <Section title="8x10 to 20x30: photo enlargements">
        <p className="max-w-prose">
          An enlargement needs more pixels: a 20x30 at 300 DPI is {px(P("20x30"))}.
          <IfLive page="Q2">
            {" "}
            To see how sharp your file will print, use the <PageLink id="Q2">DPI checker</PageLink>.
          </IfLive>{" "}
          To frame a print, start with the {FRAME_CHART}.
        </p>
        <Cards group="enlargement" />
      </Section>

      <Section title="Square photo prints">
        <p className="max-w-prose">
          A square print keeps all of a square photo. From a phone photo it cuts {cut(PHONE, "8x8")}
          , from a camera photo {cut(CAMERA, "8x8")}.
        </p>
        <Cards group="square" />
      </Section>

      <Section title="Photo sizes vs print shapes: why a photo gets cropped">
        <p className="max-w-prose">
          A phone takes 4:3 photos, a camera usually 3:2, and video frames are 16:9. Prints come in
          other shapes: 2:3, 5:7, 4:5 and square. A print fills edge to edge and never stretches the
          photo, so when the shapes differ it cuts a strip from two opposite sides.
        </p>
        <div className="ph-table ph-cuts">
          <SizeTable
            title="How much each print size cuts"
            meta="Share of the photo cut"
            selectable={false}
            columns={[
              { label: "Print size" },
              ...CUT_PHOTOS.map((c) => ({ label: c.label, num: true })),
            ]}
            rows={cutRows()}
          />
        </div>
        <div className="ph-cards">
          {SHAPES.map(([t, p]) => (
            <article key={t} className="ph-card wide">
              <h3>{t}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="How to choose a photo print size">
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

      <RelatedTools current="PH1" outside={["F1", "F3", "F7", "Q1", "Q2", "Q3"]} />
      <UpdatedLine id="PH1" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(PH1)) }}
      />
    </div>
  );
}
