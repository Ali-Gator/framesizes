import { TEMPLATES } from "@framesizes/sizes";
import type { ReactNode } from "react";

import { RelatedTools } from "@/components/frame-chart/related-tools";
import { type Both, STEP } from "@/components/gallery-guide/answer";
import { Closeup } from "@/components/gallery-guide/closeup";
import { GuideScene } from "@/components/gallery-guide/guide-scene";
import { MiniPlanner } from "@/components/gallery-guide/mini-planner";
import { PageLink } from "@/components/site/page-link";
import { UpdatedLine } from "@/components/site/updated-line";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FAQ } from "@/components/ui/faq";
import { U } from "@/components/ui/u";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  breadcrumbTrail,
  jsonLdScript,
  pageMetadata,
} from "@/lib/seo";
import { livePage } from "@/lib/site-map";

import "./guide.css";

const G4 = livePage("G4");

export const metadata = pageMetadata(G4);

// The frames answer names each layout's frame count; fail the build if the engine stops matching it.
const count = (s: (typeof TEMPLATES)[number]["stack"] | string): number =>
  typeof s === "string" ? 1 : s.items.reduce((n, i) => n + count(i), 0);
if (TEMPLATES.map((t) => count(t.stack)).join() !== "3,4,9,5,6") {
  throw new Error("G4 copy no longer matches the planner's templates");
}

/** A number from the engine in both units. */
const N = ({ v }: { v: Both }) => (
  <span className="font-mono">
    <U in={v.in} cm={v.cm} />
  </span>
);
/** A frame size in the copy, linked to the frame size chart. */
const F = ({ children }: { children: ReactNode }) => <PageLink id="F1">{children}</PageLink>;

function Facts({ items }: { items: [ReactNode, Both][] }) {
  return (
    <dl className="gg-facts">
      {items.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>
            <U in={v.in} cm={v.cm} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Step({
  n,
  title,
  children,
  figure,
  caption,
}: {
  n: number;
  title: string;
  children: ReactNode;
  figure?: ReactNode;
  caption?: ReactNode;
}) {
  return (
    <section id={`step-${n}`} className={`gg-section${figure ? "" : " gg-wide"}`}>
      <div className="gg-text">
        <h2 className="h2 gg-h2">
          <span className="gg-n" aria-hidden="true">
            {n}
          </span>
          <span>{title}</span>
        </h2>
        {children}
      </div>
      {figure ? (
        <figure className="gg-fig">
          {figure}
          <figcaption>{caption}</figcaption>
        </figure>
      ) : null}
    </section>
  );
}

/** {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-questions-answer-in-the-server-html} */
const QUESTIONS = [
  {
    q: "What is a gallery wall?",
    a: (
      <p>
        A group of framed pictures hung together as one piece. The frames keep the same gap between
        them, <N v={STEP.gaps} />, so the eye reads the group as one picture. It can be a row, a
        grid, or one big frame with small ones around it.
      </p>
    ),
  },
  {
    q: "How many frames do I need for a gallery wall?",
    a: (
      <p>
        Three is enough for a row. The <PageLink id="G1">planner</PageLink>’s five layouts use three
        to nine: a row of three, a grid of four, one big with two on each side (five), two rows
        (six) and a grid of nine <F>8x10s</F>.
      </p>
    ),
  },
  {
    q: "Where do I start hanging a gallery wall?",
    a: (
      <p>
        With the biggest frame, or the one in the middle. Hang it first and check it with a level,
        then work outwards one frame at a time. The paper templates show where each nail goes.
      </p>
    ),
  },
  {
    q: "Can I make a DIY gallery wall without nails?",
    a: (
      <p>
        Yes, for light frames: use adhesive picture strips or hooks, and check the weight on the
        pack against each frame. Put the paper templates up first either way, since strips are hard
        to move once pressed.
      </p>
    ),
  },
];

/**
 * G4: how to make a gallery wall, in seven steps with their numbers and drawings, the mini planner in
 * step 3, the questions and Related tools.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-page-follows-the-guide-outline}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-byline-names-the-site-and-the-pages-date}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-each-step-gives-its-rule-with-its-numbers}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-page-links-only-to-live-pages}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-page-carries-its-head-values-and-breadcrumbs}
 */
export default function GalleryWallGuidePage() {
  const trail = breadcrumbTrail(G4);
  return (
    <div className="page flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <Breadcrumbs
          items={trail.map((c, i) => ({
            label: c.name,
            href: i < trail.length - 1 ? c.path : undefined,
          }))}
        />
        <h1 className="display md:display-xl">{G4.seo.h1}</h1>
        <p className="gg-by">
          By <PageLink id="A1">Frame Sizes</PageLink> · <UpdatedLine id="G4" inline />
        </p>
        {/* {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-answer-paragraph-names-the-head-keyword-with-numbers} */}
        <p className="max-w-prose md:body-lg">
          A gallery wall is a group of framed pictures hung together as one piece. Here is how to
          make a gallery wall that looks planned: make the group about two-thirds as wide as the
          sofa or bed under it, <N v={STEP.twoThirds} /> over an <N v={STEP.sofa} /> sofa, and leave{" "}
          <N v={STEP.gaps} /> between frames. Hang it with its centre <N v={STEP.centre} /> from the
          floor on an open wall, or with its bottom <N v={STEP.above} /> above the furniture.
        </p>
      </div>

      <Step
        n={1}
        title="Pick the wall and measure it"
        figure={<GuideScene art="measure" />}
        caption="How to build a gallery wall starts with two numbers: the width of the wall and of the sofa under it."
      >
        <p>
          Pick the wall, then measure it and the furniture under it. Aim for a group about
          two-thirds as wide as the furniture, never under half or over three-quarters of it. Over
          an <N v={STEP.sofa} /> sofa that is <N v={STEP.twoThirds} />, and anything between{" "}
          <N v={STEP.half} /> and <N v={STEP.threeQuarters} /> works.
        </p>
        <Facts
          items={[
            ["Two-thirds", STEP.twoThirds],
            ["Half", STEP.half],
            ["Three-quarters", STEP.threeQuarters],
          ]}
        />
      </Step>

      <Step
        n={2}
        title="Choose the frames"
        figure={<Closeup art="frames" />}
        caption={
          <>
            Outside sizes with a <N v={STEP.moulding} /> moulding. The size in a frame’s name is the
            picture’s.
          </>
        }
      >
        <p>
          Standard sizes are easy to buy and easy to swap later; the <F>frame size chart</F> lists
          them. Plan with each frame’s outside size: its picture size plus the moulding. With a{" "}
          <N v={STEP.moulding} /> moulding, an <F>8x10</F> frame is <N v={STEP.eight} /> outside and
          an <F>18x24</F> is <N v={STEP.eighteen} />.
        </p>
        <Facts
          items={[
            ["8x10 outside", STEP.eight],
            ["18x24 outside", STEP.eighteen],
          ]}
        />
      </Step>

      <Step n={3} title="Plan the layout">
        <p>
          Pick a layout before you buy: a row, a grid, or one big frame with small ones around it.
          Try them below, over an <N v={STEP.sofa} /> sofa or on an open wall. The{" "}
          <PageLink id="G1">gallery wall planner</PageLink> lays out your own frames and marks the
          nails, and <PageLink id="G2">gallery wall ideas</PageLink> shows the layouts that fit each
          room.
        </p>
        <MiniPlanner />
      </Step>

      <Step
        n={4}
        title="Set the spacing"
        figure={<Closeup art="spacing" />}
        caption={
          <>
            The same <N v={STEP.gapMax} /> gap between every pair of frames, across and down.
          </>
        }
      >
        <p>
          Leave <N v={STEP.gaps} /> between frames, and use the same gap everywhere. Over the{" "}
          <N v={STEP.sofa} /> sofa, one big <F>18x24</F> with two <F>8x10s</F> on each side is{" "}
          <N v={STEP.groupMin} /> wide with a <N v={STEP.gapMin} /> gap and <N v={STEP.groupMax} />{" "}
          with a <N v={STEP.gapMax} /> gap.
        </p>
        <Facts
          items={[
            ["Gap", STEP.gaps],
            [
              <>
                Group, <U in={STEP.gapMin.in} cm={STEP.gapMin.cm} /> gaps
              </>,
              STEP.groupMin,
            ],
            [
              <>
                Group, <U in={STEP.gapMax.in} cm={STEP.gapMax.cm} /> gaps
              </>,
              STEP.groupMax,
            ],
          ]}
        />
      </Step>

      <Step
        n={5}
        title="Make paper templates"
        figure={<GuideScene art="paper" />}
        caption="Paper at each frame’s outside size, with the hook marked on it."
      >
        <p>
          Cut paper to each frame’s outside size and mark where the hook or wire sits on the back.
          Tape the papers to the wall in your layout. Leave them up for a day and move the papers
          until the layout looks right.
        </p>
        <Facts
          items={[
            ["Paper for an 8x10", STEP.eight],
            ["Paper for an 18x24", STEP.eighteen],
          ]}
        />
      </Step>

      <Step
        n={6}
        title="Find the height"
        figure={<GuideScene art="height" />}
        caption={
          <>
            The bottom at <N v={STEP.bottom} />, <N v={STEP.aboveSofa} /> above the sofa’s back. The
            dashed line is the <N v={STEP.centre} /> centre line for an open wall.
          </>
        }
      >
        <p>
          On an open wall, the group’s centre is <N v={STEP.centre} /> from the floor. Above a sofa
          or a bed, its bottom is <N v={STEP.above} /> above the furniture. Over a{" "}
          <N v={STEP.sofaBack} /> sofa back, the bottom is at <N v={STEP.bottom} />. For one frame
          on its own, see <PageLink id="G3">how high to hang pictures</PageLink>.
        </p>
        <Facts
          items={[
            ["Open wall, centre", STEP.centre],
            ["Above furniture", STEP.above],
            ["Over this sofa, bottom", STEP.bottom],
          ]}
        />
      </Step>

      <Step
        n={7}
        title="Hang it straight"
        figure={<GuideScene art="level" />}
        caption="How to hang a gallery wall: the big frame first, then the rest, each one checked with a level."
      >
        <p>
          Nail through each paper mark, starting with the biggest frame or the one in the middle.
          Pull the paper off, hang the frame and check it with a level. Then do the next one. The{" "}
          <PageLink id="G1">planner</PageLink> gives each nail’s height from the hook on the back of
          the frame.
        </p>
      </Step>

      <section className="flex flex-col gap-4">
        <h2 className="h2">Questions about how to create a gallery wall</h2>
        <FAQ items={QUESTIONS} />
        <p className="gg-src">
          The <PageLink id="G1">gallery wall planner</PageLink> works out how big the group should
          be, where the nails go and how far apart the frames sit. Layouts for the bedroom, stairs
          and TV wall are in <PageLink id="G2">gallery wall ideas</PageLink>.
        </p>
      </section>

      <RelatedTools current="G4" outside={["F1"]} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(G4)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(articleJsonLd(G4)) }}
      />
    </div>
  );
}
