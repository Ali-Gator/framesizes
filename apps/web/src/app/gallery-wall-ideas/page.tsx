import { IDEAS_CHECK, type RoomId, STAIR } from "@framesizes/sizes";
import type { ReactNode } from "react";

import { RelatedTools } from "@/components/frame-chart/related-tools";
import {
  BED_COLUMNS,
  BED_META,
  bedTable,
  caption,
  cards,
  copyNumbers,
  familyLabel,
  len,
  area,
  room,
} from "@/components/gallery-ideas/answer";
import { GalleryIdeas as Widget } from "@/components/gallery-ideas/gallery-ideas";
import { RoomScene } from "@/components/gallery-ideas/room-scene";
import { PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { SizeTable } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { breadcrumbJsonLd, breadcrumbTrail, jsonLdScript, pageMetadata } from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "../frame-mat-calculator/frame-mat.css";
import "../poster-frame-sizes/poster-frames.css";
import "./gallery-ideas.css";

const G2 = livePage("G2");

export const metadata = pageMetadata(G2);

// Every number below comes from the engine through answer.ts.
const N = copyNumbers();
const WORDS = ["zero", "one", "two", "three", "four", "five"];
const word = (n: number) => WORDS[n] ?? String(n);
const LIVING = room("living");
const SOFA_OFFERED = cards("living", LIVING.defaultSize).length;
const [BIG, SMALL] = N.loveseat.labels.big?.split(" + ") ?? [];
const [QUEEN_BIG, QUEEN_SMALL] = N.queen.big.label.split(" + ");
// The copy words these the same way for every step; fail the build if the engine stops matching it.
if (
  !N.loveseat.all ||
  new Set([N.loveseat.labels.row3, N.loveseat.labels.grid6, N.loveseat.labels.grid9]).size !== 1 ||
  !BIG ||
  !SMALL ||
  !QUEEN_BIG ||
  !QUEEN_SMALL ||
  N.sofaGrid9.ceiling === "" ||
  N.sofaGrid9.narrow === "" ||
  N.queen.row3.label !== N.queen.grid6.label
) {
  throw new Error("G2 copy no longer matches the ideas engine");
}

/** The month the sizes were checked: "December 2026". */
const CHECKED = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${IDEAS_CHECK.date}T00:00:00Z`));

/** A length in both units. */
const Len = ({ inches }: { inches: number }) => <U in={len(inches, "in")} cm={len(inches, "cm")} />;
const Area = ({ w, h }: { w: number; h: number }) => (
  <U in={area(w, h, "in")} cm={area(w, h, "cm")} />
);
/** A frame size in the copy, linked to the frame size chart. */
const Frames = ({ children }: { children: ReactNode }) => <PageLink id="F1">{children}</PageLink>;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="h2">{title}</h2>
      {children}
    </section>
  );
}

/**
 * A room's pictures at its default size, one figure per offered idea.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-each-room-section-shows-its-ideas-at-its-default-size}
 */
function Gallery({ id }: { id: RoomId }) {
  const size = room(id).defaultSize;
  return (
    <div className="gi-gal">
      {cards(id, size).map((c) => {
        const x = caption(id, size, c.id);
        return (
          <figure key={c.id} className="gi-fig">
            <RoomScene room={id} size={size} idea={c.id} thumb />
            <figcaption>
              <span className="gi-fig-n">{x.name}</span>
              <span>{x.frames}</span>
              <span className="gi-fig-s">
                <U in={x.size.in} cm={x.size.cm} />
              </span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-questions-answer-in-the-server-html} */
const QUESTIONS = [
  {
    q: "Which gallery wall layout ideas fit most rooms?",
    a: (
      <p>
        A row of three and a grid of six fit most sofas and beds. Over a sofa{" "}
        <Len inches={N.sofa} /> wide both use <Frames>{N.row3.label} frames</Frames> and are{" "}
        <Len inches={N.row3.w} /> wide; over a queen bed both use {N.queen.row3.label} frames,{" "}
        <Len inches={N.queen.row3.w} /> wide. A grid of nine needs a short group or a tall ceiling.
      </p>
    ),
  },
  {
    q: "How big should a gallery wall above a bed be?",
    a: (
      <p>
        About two-thirds of the mattress width: about <Len inches={N.queen.target} /> over a queen
        bed. A row of three <Frames>{N.queen.row3.label} frames</Frames> is{" "}
        <Len inches={N.queen.row3.w} /> wide, and one {QUEEN_BIG} with four {QUEEN_SMALL}s is{" "}
        <Len inches={N.queen.big.w} />. Over a king bed, go up to {N.king[0]} or{" "}
        {N.king[1]?.split(" + ")[0]} frames.
      </p>
    ),
  },
  {
    q: "How do you hang a gallery wall on stairs?",
    a: (
      <p>
        Put each frame’s centre <Len inches={N.centreLine} /> straight above the edge of the step
        below it, so the group climbs at the angle of the stairs. Centre the group on the flight. On{" "}
        {N.stairs.steps} steps, a row of five {N.stairs.label} frames moves{" "}
        <Len inches={N.stairs.along} /> along and <Len inches={N.stairs.up} /> up from frame to
        frame. The <PageLink id="G1">gallery wall planner</PageLink> covers spacing and height on a
        flat wall.
      </p>
    ),
  },
  {
    q: "What goes around a TV on a gallery wall?",
    a: (
      <p>
        Small frames in a column of two on each side, <Len inches={N.tv.gap} /> from the screen.
        Pick frames whose column is about as tall as the TV: beside a 65 in TV, two{" "}
        <Frames>{N.tv.label} frames</Frames> make a column <Len inches={N.tv.column} /> tall.
      </p>
    ),
  },
  {
    q: "Can I make a mirror gallery wall?",
    a: (
      <p>
        Yes. A round mirror can take the big frame’s place in “One big, two on each side”. Pick one
        about as wide as the frame it replaces: about <Len inches={N.mirror} /> across where a{" "}
        <Frames>24x36 frame</Frames> would hang.
      </p>
    ),
  },
];

/**
 * G2: gallery wall ideas by room, the ideas widget, the room sections, the bed table, family photos,
 * other rooms and the questions.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-page-follows-the-ideas-outline}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-page-links-only-to-live-pages}
 */
export default function GalleryWallIdeasPage() {
  const trail = breadcrumbTrail(G2);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{G2.seo.h1}</h1>
        {/* {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          Gallery wall ideas look right when the group is about two-thirds as wide as the sofa or
          bed below it: over a sofa <Len inches={N.sofa} /> wide, that is a row of three{" "}
          <Frames>{N.row3.label} frames</Frames>, <Len inches={N.row3.w} /> wide. On stairs, each
          frame’s centre sits <Len inches={N.centreLine} /> above the steps.
        </p>
      </div>

      <Widget />

      <Section title="Living room gallery wall">
        <p className="max-w-prose">
          Over a three-seat sofa (<Len inches={N.sofa} />
          ), {word(SOFA_OFFERED)} of the {word(LIVING.templates.length)} ideas fit. Each hangs{" "}
          <Len inches={N.above} /> above the sofa’s back. The grid of nine doesn’t: in{" "}
          <Frames>{N.sofaGrid9.ceiling}</Frames> it would reach the ceiling, and in{" "}
          {N.sofaGrid9.narrow} it is too narrow for this sofa. Over a loveseat all four fit: the row
          of three and both grids drop to {N.loveseat.labels.row3} frames, and one big, two on each
          side becomes a {BIG} with four {SMALL}s.
        </p>
        <Gallery id="living" />
      </Section>

      <Section title="Bedroom gallery wall">
        <p className="max-w-prose">
          A bed takes the same ideas as a sofa, hung <Len inches={N.above} /> above the headboard.
          We take the headboard’s top as <Len inches={N.headboard} /> from the floor, so tall groups
          run out of wall sooner than over a sofa.
        </p>
        <Gallery id="bedroom" />
        <h3 className="h3">Gallery wall above bed, by bed size</h3>
        {/* {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-bed-table-gives-each-beds-group-size} */}
        <div className="gi-beds">
          <SizeTable
            title="Group size by bed"
            meta={<U in={BED_META.in} cm={BED_META.cm} />}
            selectable={false}
            columns={[
              { label: "Bed" },
              ...BED_COLUMNS.map((t) => ({
                label: LIVING.templates.find((x) => x.id === t)?.name ?? t,
                num: true,
              })),
            ]}
            rows={bedTable().map((b) => ({
              id: b.id,
              label: (
                <>
                  {b.name} <U in={b.value.in} cm={b.value.cm} />
                </>
              ),
              cells: b.cells.map((c, i) =>
                c ? <U key={i} in={c.in} cm={c.cm} /> : "Does not fit",
              ),
            }))}
          />
        </div>
      </Section>

      <Section title="TV gallery wall">
        <p className="max-w-prose">
          A TV gallery wall works two ways. Small frames stand in a column of two on each side of
          the screen, <Len inches={N.tv.gap} /> from it and centred on its middle. Or a row of three
          hangs <Len inches={N.above} /> above the TV, about two-thirds of its width.
        </p>
        <Gallery id="tv" />
      </Section>

      <Section title="Staircase gallery wall">
        <p className="max-w-prose">
          On a stairway gallery wall the frames climb with the steps. Put each frame’s centre{" "}
          <Len inches={N.centreLine} /> straight above the edge of the step below it, and centre the
          group on the flight. On {N.stairs.steps} steps, a row of five{" "}
          <Frames>{N.stairs.label}</Frames> frames starts <Len inches={N.stairs.start} /> from the
          foot of the stairs, and each frame sits <Len inches={N.stairs.along} /> further along and{" "}
          <Len inches={N.stairs.up} /> higher than the one before.
        </p>
        <Gallery id="stairs" />
      </Section>

      <Section title="Family photo gallery wall">
        {/* {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-page-covers-family-photos-and-other-rooms-in-copy} */}
        <div className="gi-family">
          <p className="max-w-prose">
            For a family photo gallery wall, use one frame size for every photo. A grid of six{" "}
            <Frames>{N.queen.grid6.label}</Frames> frames is{" "}
            <Area w={N.queen.grid6.w} h={N.queen.grid6.h} />, about right over a queen bed or a
            loveseat. Prints for {N.queen.grid6.label} frames are easy to order from a phone photo,
            and the grid keeps mixed photos looking like one set.
          </p>
          <figure className="gi-fig">
            <RoomScene room="bedroom" size="queen" idea="grid6" label={familyLabel()} thumb />
            <figcaption>
              <span className="gi-fig-n">
                Grid of six in {N.queen.grid6.label} above a queen bed
              </span>
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section title="Dining room, hallway and kitchen">
        <div className="gi-more">
          <div>
            <h3 className="h3">Dining room gallery wall</h3>
            <p>
              A sideboard works like a sofa. Hang the group <Len inches={N.above} /> above it and
              about two-thirds as wide: over a <Len inches={N.loveseat.value} /> sideboard, the
              loveseat’s ideas fit.
            </p>
          </div>
          <div>
            <h3 className="h3">Gallery wall for hallway</h3>
            <p>
              A hallway has no furniture to line up with. Put the group’s centre{" "}
              <Len inches={N.centreLine} /> from the floor, about eye level, and keep it narrower
              than the wall.
            </p>
          </div>
          <div>
            <h3 className="h3">Kitchen gallery wall</h3>
            <p>
              Use the same <Len inches={N.centreLine} /> centre line on an open kitchen wall. Over a
              counter or a bench, treat it like a sofa. The{" "}
              <PageLink id="G1">gallery wall planner</PageLink> draws either one on a plain wall.
            </p>
          </div>
        </div>
      </Section>

      <Section title="Questions about gallery wall ideas">
        <FAQ items={QUESTIONS} />
        <p className="gi-src">
          Sofa and mattress widths come from US furniture retailers; the <Len inches={STAIR.rise} />{" "}
          step and <Len inches={STAIR.run} /> tread fit the US building code (IRC R311.7.5); TV
          sizes are 16:9 screens by their diagonal. Last checked {CHECKED}. For spacing and hanging
          height, see the <PageLink id="G1">gallery wall planner</PageLink>.
        </p>
      </Section>

      <RelatedTools current="G2" outside={["F1"]} />
      <UpdatedLine id="G2" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(G2)) }}
      />
    </div>
  );
}
