import {
  BOARD_CHECK,
  type Board,
  boardPanels,
  foldedSize,
  LAYOUT_DEFAULTS,
  pixelSize,
  POSTER_BOARDS,
  type Size,
  writeSize,
} from "@framesizes/sizes";
import type { ReactNode } from "react";

import { RelatedTools } from "@/components/frame-chart/related-tools";
import {
  boardName,
  cardSentence,
  chartBoard,
  chipText,
  foldedText,
  kindText,
  layout,
  len,
  pagesText,
  panelsText,
  sizeText,
} from "@/components/poster-board-sizes/answer";
import { PosterBoardSizes as Widget } from "@/components/poster-board-sizes/poster-board-sizes";
import { IfLive, PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "../poster-frame-sizes/poster-frames.css";
import "../poster-sizes/poster-sizes.css";
import "./poster-board-sizes.css";

const P2 = livePage("P2");

export const metadata = pageMetadata(P2);

// Every number below comes from the engine: the answer, the chart, the cards, the how-to and the questions.
const B = chartBoard;
const STANDARD = B("22x28");
const HALF = B("14x22");
const TRI = B("48x36");
const SMALL_TRI = B("40x28");
const { title: STRIP, gap: GAP } = LAYOUT_DEFAULTS;

/** A length in both units: `4 in` / `10.2 cm`. */
const Len = ({ inches }: { inches: number }) => <U in={len(inches, "in")} cm={len(inches, "cm")} />;
/** A size in both units: `22 × 28 in` / `55.9 × 71.1 cm`. */
const Sz = ({ s }: { s: Size }) => <U in={writeSize(s, "in")} cm={writeSize(s, "cm")} />;
/** A list of widths in both units: `12, 24 and 12 in` / `30.5, 61 and 30.5 cm`. */
function Widths({ inches }: { inches: readonly number[] }) {
  const write = (u: "in" | "cm") => {
    const v = inches.map((x) => len(x, u).replace(/ (in|cm)$/, ""));
    return `${v.slice(0, -1).join(", ")} and ${v.at(-1)} ${u}`;
  };
  return <U in={write("in")} cm={write("cm")} />;
}
const folded = (b: Board) => {
  const f = foldedSize(b);
  if (!f) throw new Error(`${b.id} does not fold`);
  return f;
};
const TRI_PANELS = boardPanels(TRI).map((p) => p.w);
/** "24x36": a size as a search term. */
const search = (s: Size) => writeSize(s, "search");
/** Whole pixels at 300 DPI: `6600 × 8400`. */
function px(b: Board) {
  const p = pixelSize(b, 300);
  if (!p) throw new Error(`${b.id} has no pixel size`);
  return `${p.w} × ${p.h}`;
}
const count = (id: string) => layout(B(id)).count;
const perPanel = (id: string) =>
  layout(B(id))
    .panels.map((p) => p.sheets.length)
    .join(" ");
// The copy pairs boards and words the tri-fold panels; fail the build if the engine stops matching it.
if (
  count("16x20") !== count("14x22") ||
  count("20x30") !== count("22x28") ||
  perPanel("48x36") !== "3 6 3" ||
  perPanel("40x28") !== "2 4 2"
) {
  throw new Error("P2 copy no longer matches the layout engine's page counts");
}
// The panel widths some brands use for the standard tri-fold (the engine change's verification.md).
const BRAND_PANELS = [12.75, 22.5, 12.75];

/** The month the chart was checked: "December 2026". */
const CHECKED = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${BOARD_CHECK.date}T00:00:00Z`));

const STANDARD_NOTES: readonly [string, string][] = [
  ["22x28", "The full sheet."],
  ["14x22", "Half of a 22x28 sheet."],
];
const FOAM = ["16x20", "20x30", "24x36", "30x40"];

/** {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-board-groups-describe-each-board} */
function Card({ id, note }: { id: string; note?: string }) {
  const b = B(id);
  const tri = b.kind === "tri-fold";
  return (
    <article className="f5-case">
      <h3 className="f5-case-t">{tri ? `${search(b)} tri-fold` : boardName(b)}</h3>
      <span className="f5-case-v font-mono">
        <U in={sizeText(b, "in")} cm={sizeText(b, "cm")} />
      </span>
      {tri ? (
        <p className="pb-kv">
          <span>
            Panels <U in={panelsText(b, "in")} cm={panelsText(b, "cm")} />
          </span>
          <span>
            Folded <U in={foldedText(b, "in")} cm={foldedText(b, "cm")} />
          </span>
        </p>
      ) : null}
      <p>{note ? `${note} ${cardSentence(b)}` : cardSentence(b)}</p>
      <p className="f5-case-m">{b.use}</p>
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

const STEPS = [
  {
    t: "Where it stands or hangs",
    p: "On a table at a science fair, use a tri-fold: it stands by itself. On a wall, a door or an easel, use poster board or foam board.",
  },
  {
    t: "What goes on it",
    p: (
      <>
        Count your pages, photos and charts. Keep the top <Len inches={STRIP} /> for the title. Pick
        a board in the tool above to see where each page goes, then print the layout.
      </>
    ),
  },
  {
    t: "How many pages you print",
    p: (
      <>
        Letter pages that fit: {count("14x22")} on 14x22 or 16x20, {count("22x28")} on 22x28 or
        20x30, {count("24x36")} on 24x36, {count("30x40")} on 30x40, {count("40x28")} on the 40x28
        tri-fold and {count("48x36")} on the 48x36. Printing one big poster instead? See{" "}
        <PageLink id="P1">poster sizes</PageLink>. At 300 DPI, a 22x28 print is {px(STANDARD)} px
        and the open 48x36 is {px(TRI)} px.
        <IfLive page="Q1">
          {" "}
          Convert other sizes with <PageLink id="Q1">Pixels to inches</PageLink>.
        </IfLive>
      </>
    ),
  },
] as const;

/** {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-questions-answer-in-the-server-html} */
const QUESTIONS = [
  {
    q: "What size is a standard poster board?",
    a: (
      <p>
        Standard poster board is 22x28, <Sz s={STANDARD} />. It is the full sheet sold by US office
        and craft stores. Half poster board is 14x22.
      </p>
    ),
  },
  {
    q: "What are the dimensions of a tri-fold poster board?",
    a: (
      <p>
        The standard tri-fold is 48x36: <Len inches={TRI.w} /> wide and <Len inches={TRI.h} /> tall
        open. Its panels are <Widths inches={TRI_PANELS} /> wide, and it folds to{" "}
        {search(folded(TRI))}. Stores often list it as 36 x 48, and some as 24 x 36, its folded
        size.
      </p>
    ),
  },
  {
    q: "How big is half a poster board?",
    a: (
      <p>
        Half poster board is 14x22, <Sz s={HALF} />. That is a 22x28 sheet cut in half. One Letter
        page fits on it, below the top <Len inches={STRIP} /> kept for the title.
      </p>
    ),
  },
  {
    q: "What size is a science fair board?",
    a: (
      <p>
        The usual science fair board is the 48x36 tri-fold. It stands on a table,{" "}
        <Len inches={TRI.w} /> wide open and <Len inches={TRI.h} /> tall. For a smaller classroom
        project, the 40x28 tri-fold folds to {search(folded(SMALL_TRI))}. Check your fair’s rules
        for size limits.
      </p>
    ),
  },
  {
    q: "How many pages fit on a tri-fold board?",
    a: (
      <p>
        A 48x36 tri-fold holds {count("48x36")} Letter pages with <Len inches={GAP} /> gaps: three
        on each side panel and six turned sideways in the centre, all below the top{" "}
        <Len inches={STRIP} /> kept for the title. A 40x28 tri-fold holds {count("40x28")}: two on
        each side and four in the centre.
      </p>
    ),
  },
];

/**
 * P2: poster board, foam board and tri-fold sizes, the layout grid widget, the chart, the board
 * groups, the how-to and the questions.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-page-follows-the-chart-outline}
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function PosterBoardSizesPage() {
  const trail = breadcrumbTrail(P2);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{P2.seo.h1}</h1>
        {/* {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          Standard poster board dimensions are 22x28{" "}
          <U in="inches" cm={`(${writeSize(STANDARD, "cm")})`} />, and half poster board is 14x22.
          The standard tri-fold board is 48x36: <Len inches={TRI.w} /> wide and{" "}
          <Len inches={TRI.h} /> tall open, with panels of <Widths inches={TRI_PANELS} />, and it
          folds to {search(folded(TRI))}.
        </p>
      </div>

      <Widget />

      {/* {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-chart-lists-every-board-in-inches-and-cm} */}
      <Section title="Poster board sizes chart">
        <p className="max-w-prose">
          The table lists every board on this page, flat boards first. A tri-fold is measured open,
          width first. Letter pages count the 8.5x11 sheets that fit with <Len inches={GAP} />{" "}
          between them, below the top <Len inches={STRIP} /> kept for the title.
        </p>
        <div className="pb-chart">
          <SizeTable
            title="Poster board dimensions in inches and cm"
            meta="Tri-folds measured open"
            selectable={false}
            columns={[
              { label: "Board" },
              { label: "Kind" },
              { label: "Inches", num: true },
              { label: "Centimetres", num: true },
              { label: "Panels", num: true },
              { label: "Folded", num: true },
              { label: "Letter pages", num: true },
            ]}
            rows={POSTER_BOARDS.map((b) => ({
              id: b.id,
              label: chipText(b).name,
              cells: [
                kindText(b),
                sizeText(b, "in"),
                sizeText(b, "cm"),
                <U key="p" in={panelsText(b, "in", "table")} cm={panelsText(b, "cm", "table")} />,
                <U key="f" in={foldedText(b, "in", "table")} cm={foldedText(b, "cm", "table")} />,
                pagesText(b).count,
              ],
            }))}
          />
        </div>
        <p className="ps-src">Sizes: US office and craft retailers. Last checked {CHECKED}.</p>
      </Section>

      <Section title="Standard poster board sizes: 22x28 and 14x22">
        <p className="max-w-prose">
          These are the two common paper poster board sizes. Hang one on a wall or stand it on an
          easel.
        </p>
        <div className="f6-sizes">
          {STANDARD_NOTES.map(([id, note]) => (
            <Card key={id} id={id} note={note} />
          ))}
        </div>
      </Section>

      <Section title="Foam board sizes: 16x20 to 30x40">
        <p className="max-w-prose">
          Foam board is a stiff board with a foam core. It stays flat on a wall or an easel.
        </p>
        <div className="f6-sizes">
          {FOAM.map((id) => (
            <Card key={id} id={id} />
          ))}
        </div>
      </Section>

      <Section title="Tri-fold poster board sizes">
        <p className="max-w-prose">
          A tri-fold board has three panels: a quarter, a half and a quarter of its width. The side
          panels fold in over the centre panel, so the board folds to half its width. Open, it
          stands on a table by itself.
        </p>
        <p className="max-w-prose">
          Stores often list the standard board as 36 x 48, height first, and some call it 24 x 36,
          its folded size. Panel widths differ a little by brand: some 48x36 boards are{" "}
          <U
            in={`${BRAND_PANELS.map((x) => len(x, "in").replace(" in", "")).join(" · ")} in`}
            cm={`${BRAND_PANELS.map((x) => len(x, "cm").replace(" cm", "")).join(" · ")} cm`}
          />
          .
        </p>
        <div className="f6-sizes pb-tri">
          <Card id="48x36" />
          <Card id="40x28" />
        </div>
      </Section>

      <Section title="How to choose a poster board">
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

      <Section title="Questions about poster boards">
        <FAQ items={QUESTIONS} />
      </Section>

      <RelatedTools current="P2" outside={["F1", "F6", "Q1"]} />
      <UpdatedLine id="P2" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(P2)) }}
      />
    </div>
  );
}
