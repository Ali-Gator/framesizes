"use client";

import { POSTER_CHART, type ReferenceId } from "@framesizes/sizes";
import { useId, useReducer } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { U } from "@/components/ui/u";
import { useUnit, useUnitSettled } from "@/lib/unit";

import { answer, bySize, chipText, count, DPI_NOTE, HINT, noteText } from "./answer";
import { PosterWall, RANK } from "./poster-wall";
import { INITIAL, posters, reducer, turned } from "./state";

const ORIENTATION = [
  { value: "portrait", label: "Portrait" },
  { value: "landscape", label: "Landscape" },
] as const;
const REFERENCE = [
  { value: "sofa", label: "Sofa" },
  { value: "person", label: "Person" },
  { value: "door", label: "Door" },
] as const satisfies readonly { value: ReferenceId; label: string }[];

const InfoIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

/**
 * P1's compare widget: sixteen poster chips, one to three picked, portrait or landscape, beside a
 * sofa, a person or a door; the picks drawn on one wall at true scale, their sizes, pixels, how
 * much bigger each is and where they sit. One render for both layouts: CSS puts "Your sizes" beside
 * the chips and the drawing, or under them.
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-widget-opens-on-18x24-and-24x36-above-the-sofa}
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-chips-name-each-poster-in-both-units}
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-widget-follows-the-sites-unit}
 * {@link openspec/specs/poster-sizes/spec.md#requirement-the-widget-lays-out-for-desktop-and-phone}
 */
export function PosterSizes() {
  useUnitSettled(useUnit());
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const id = useId();
  const picked = posters(state);
  const a = answer(picked, state.reference);
  const ranks = bySize(picked).map((p) => p.id);

  return (
    <section className="fs-widget mc pf ps" aria-labelledby={`${id}-t`}>
      <header className="mc-head">
        <h2 className="mc-title" id={`${id}-t`}>
          Compare poster sizes at true scale
        </h2>
      </header>

      <div className="mc-body">
        <div className="mc-main">
          <div className="pf-grp" role="group" aria-labelledby={`${id}-g`}>
            <div className="ps-chiphead">
              <span className="mc-label" id={`${id}-g`}>
                Poster sizes
              </span>
              <span className="ps-count">{count(state.picks.length)}</span>
            </div>
            <div className="ps-chips">
              {POSTER_CHART.map((p) => {
                const t = chipText(turned(p, state.landscape));
                return (
                  <span key={p.id} className="ps-chipwrap">
                    {p.id === "A4" ? <span className="ps-sep" aria-hidden="true" /> : null}
                    <button
                      type="button"
                      className="mc-chip pf-chip"
                      aria-pressed={state.picks.includes(p.id)}
                      onClick={() => dispatch({ type: "tap", id: p.id })}
                    >
                      <span className="pf-chip-n">{t.name}</span>{" "}
                      <span className="pf-chip-s">{t.sub}</span>
                    </button>
                  </span>
                );
              })}
            </div>
            <div aria-live="polite" className="ps-live">
              {state.note ? (
                <p className="ps-note">
                  <InfoIcon />
                  <span>{noteText(state.note, state.landscape)}</span>
                </p>
              ) : null}
            </div>
            {state.note ? null : <p className="ps-hint">{HINT}</p>}
          </div>

          <div className="pf-segs">
            <div className="pf-grp">
              <span className="mc-label" aria-hidden="true">
                Orientation
              </span>
              <SegmentedControl
                label="Orientation"
                options={ORIENTATION}
                value={state.landscape ? "landscape" : "portrait"}
                onChange={(v) => dispatch({ type: "landscape", on: v === "landscape" })}
              />
            </div>
            <div className="pf-grp">
              <span className="mc-label" aria-hidden="true">
                Next to
              </span>
              <SegmentedControl
                label="Next to"
                options={REFERENCE}
                value={state.reference}
                onChange={(v) => dispatch({ type: "reference", id: v })}
              />
            </div>
          </div>
        </div>

        <figure className="mc-fig ps-draw">
          <PosterWall posters={picked} reference={state.reference} />
          <figcaption>
            <U in={a.caption.in} cm={a.caption.cm} />
          </figcaption>
        </figure>

        <div className="mc-side">
          <h3 className="mc-sh">Your sizes</h3>
          {/* {@link openspec/specs/poster-sizes/spec.md#requirement-the-list-gives-each-picks-size-pixels-and-use} */}
          <ul className="ps-list">
            {a.list.map((row) => (
              <li key={row.id} className="ps-item">
                <span
                  className={`ps-sw pw-${RANK[ranks.indexOf(row.id)] ?? "r1"}`}
                  aria-hidden="true"
                />
                <span className="ps-name">{row.title}</span>
                <span className="ps-size">
                  <U in={row.size.in} cm={row.size.cm} />
                </span>
                <span className="ps-px">
                  <b>Pixels at 300 DPI </b>
                  {row.pixels}
                </span>
                <span className="ps-use">{row.use}</span>
              </li>
            ))}
          </ul>
          {a.comparison.length ? (
            <ul className="ps-cmp" aria-label="Comparison">
              {a.comparison.map((line) => (
                <li key={line.in}>
                  <U in={line.in} cm={line.cm} />
                </li>
              ))}
            </ul>
          ) : null}
          <p className="ps-wallline">
            <U in={a.wall.in} cm={a.wall.cm} />
          </p>
          <p className="ps-dpi">{DPI_NOTE}</p>
        </div>
      </div>
    </section>
  );
}
