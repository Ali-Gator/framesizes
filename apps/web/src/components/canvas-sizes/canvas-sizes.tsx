"use client";

import {
  CANVAS_GROUPS,
  CANVAS_SIZES,
  FRENCH_FORMATS,
  FRENCH_SERIES,
  type ReferenceId,
} from "@framesizes/sizes";
import { useEffect, useId, useReducer, useRef } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { U } from "@/components/ui/u";
import { replaceSearch, useSearch } from "@/lib/url-state";

import { CanvasCorner } from "./canvas-corner";
import { CanvasWall } from "./canvas-wall";
import {
  caption,
  chipText,
  depthUse,
  facts,
  front,
  printFile,
  seriesName,
  SQUARE,
  thick,
  threeSeries,
  title,
  tooTallText,
  TURN_HINT,
  usualCm,
} from "./copy";
import { KEYS, ownQuery, readQuery, writeQuery } from "./query";
import { type Action, format, INITIAL, reducer, seriesOf, view } from "./state";

const TABS = [
  { value: "standard", label: "Standard sizes" },
  { value: "artist", label: "Artist formats" },
] as const;
const REFERENCE = [
  { value: "sofa", label: "Sofa" },
  { value: "person", label: "Person" },
  { value: "door", label: "Door" },
] as const satisfies readonly { value: ReferenceId; label: string }[];
const DEPTH = [
  { value: "0.75", label: <U {...thick(0.75)} /> },
  { value: "1.5", label: <U {...thick(1.5)} /> },
] as const;
const GROUPS = CANVAS_GROUPS.map((g) => ({ value: g.id, label: g.label }));
const SERIES = FRENCH_SERIES.map((s) => ({ value: s.id, label: seriesName(s.id) }));

/** The choices the address holds; a group, an orientation or a reference is never written. */
const WRITTEN: readonly Action["type"][] = ["tab", "size", "series", "number", "depth"];

const Dot = () => <span className="cs-dot" aria-hidden="true" />;
const InfoIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

/**
 * C1's canvas size preview: a standard size or a French artist format, on the wall at true scale
 * beside a sofa, a person or a door, with what it is sold for and the print file for its depth. One
 * DOM for both layouts, in the phone's order; container queries make the columns.
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-widget-opens-on-a-24x36-canvas-above-the-sofa}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-standard-sizes-are-picked-from-five-groups}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-a-narrow-widget-shows-one-group-of-sizes-at-a-time}
 * {@link openspec/specs/canvas-sizes/spec.md#requirement-the-page-works-at-every-width-and-by-keyboard}
 */
export function CanvasSizes() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const id = useId();
  const search = useSearch();
  const current = useRef(state);
  useEffect(() => {
    current.current = state;
  });

  // The own pairs last read or written. An address that differs from them came from outside: open
  // it and leave it as it is, an unknown size too, until the first pick.
  // {@link openspec/specs/canvas-sizes/spec.md#requirement-a-shared-address-opens-its-pick}
  const seen = useRef("");
  useEffect(() => {
    const own = ownQuery(search);
    if (own === seen.current) return;
    seen.current = own;
    dispatch({ type: "load", state: readQuery(search) });
  }, [search]);

  function act(action: Action) {
    const next = reducer(current.current, action);
    current.current = next;
    dispatch(action);
    if (!WRITTEN.includes(action.type)) return;
    seen.current = writeQuery(next);
    replaceSearch(seen.current, KEYS);
  }

  const v = view(state);
  const standard = state.tab === "standard";
  const { number, series } = format(state.format);
  const size = front(v);
  const file = printFile(v.rect, state.depth);
  const noteId = `${id}-n`;
  const why = v.note ? noteId : undefined;

  return (
    <section className="fs-widget cs" aria-labelledby={`${id}-t`}>
      <header className="mc-head cs-head">
        <h2 className="mc-title" id={`${id}-t`}>
          Preview a canvas size at true scale
        </h2>
      </header>

      <div className="cs-body">
        <div className="cs-ctl">
          <SegmentedControl
            label="Which canvas sizes"
            className="cs-seg"
            options={TABS}
            value={state.tab}
            onChange={(tab) => act({ type: "tab", tab })}
          />

          {standard ? (
            <div className="cs-pick" role="group" aria-label="Canvas size">
              <div className="cs-pick-head">
                <span className="mc-label" aria-hidden="true">
                  Canvas size
                </span>
                <span className="cs-key">
                  <Dot />
                  Common size
                </span>
              </div>
              <SegmentedControl
                label="Group of sizes"
                className="cs-seg cs-groups"
                options={GROUPS}
                value={state.group}
                onChange={(group) => act({ type: "group", group })}
              />
              {CANVAS_GROUPS.map((g) => (
                <div
                  key={g.id}
                  className="cs-grp"
                  role="group"
                  aria-labelledby={`${id}-${g.id}`}
                  data-shown={g.id === state.group ? "" : undefined}
                >
                  <span className="cs-grp-l" id={`${id}-${g.id}`}>
                    {g.label}
                  </span>
                  <div className="cs-chips">
                    {CANVAS_SIZES.filter((c) => c.group === g.id).map((c) => {
                      const t = chipText(c);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className="mc-chip cs-chip"
                          aria-pressed={c.id === state.size}
                          onClick={() => act({ type: "size", id: c.id })}
                        >
                          <span className="cs-chip-n">{t.name}</span>{" "}
                          <span className="cs-chip-s">{t.sub}</span>
                          {c.common ? (
                            <>
                              <Dot />
                              <span className="sr-only">, common size</span>
                            </>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="cs-pick" role="group" aria-label="French canvas format">
              <span className="mc-label cs-wide" aria-hidden="true">
                Series
              </span>
              <SegmentedControl
                label="Series"
                className="cs-seg cs-series"
                options={SERIES}
                value={series}
                onChange={(to) => act({ type: "series", series: to })}
              />
              <p className="cs-use cs-wide">{seriesOf(series).use}.</p>
              <span className="mc-label cs-wide" aria-hidden="true">
                Number
              </span>
              <div className="cs-chips cs-numbers" role="group" aria-label="Number">
                {FRENCH_FORMATS.filter((f) => f.series === series).map((f) => (
                  <button
                    key={f.number}
                    type="button"
                    className="mc-chip cs-chip"
                    aria-pressed={f.number === number}
                    onClick={() => act({ type: "number", number: f.number })}
                  >
                    <span className="cs-chip-n" aria-hidden="true">
                      {f.number}
                      <span className="cs-wide">{f.series}</span>
                    </span>
                    <span className="cs-chip-s" aria-hidden="true">
                      {usualCm(f).replace(" × ", "×")}
                    </span>
                    <span className="sr-only">{`${f.id}, ${usualCm(f)}`}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="cs-view">
          <figure className="cs-fig">
            <CanvasWall
              view={v}
              reference={state.reference}
              onTurn={() =>
                act({ type: "turn", to: v.orientation === "portrait" ? "landscape" : "portrait" })
              }
            />
            <figcaption>
              <U {...caption(state.reference)} />
              {v.canTurn ? ` ${TURN_HINT}` : null}
            </figcaption>
          </figure>
          <div className="cs-live" aria-live="polite">
            {v.note === "forced" ? (
              <p className="cs-note" id={noteId}>
                <InfoIcon />
                <span>
                  <U {...tooTallText(v)} />
                </span>
              </p>
            ) : null}
          </div>

          <div className="cs-segs">
            <div className="cs-f">
              <span className="mc-label" aria-hidden="true">
                Orientation
              </span>
              <SegmentedControl
                label="Orientation"
                className={v.square ? "cs-seg" : "cs-seg cs-struck"}
                options={[
                  {
                    value: "portrait",
                    label: "Portrait",
                    disabled: v.square || v.tooTall,
                    describedBy: why,
                  },
                  {
                    value: "landscape",
                    label: "Landscape",
                    disabled: v.square,
                    describedBy: v.square ? why : undefined,
                  },
                ]}
                value={v.square ? null : v.orientation}
                onChange={(to) => act({ type: "turn", to })}
              />
              {v.note === "square" ? (
                <p className="cs-use" id={noteId}>
                  {SQUARE}
                </p>
              ) : null}
              {v.note === "quiet" ? (
                <p className="cs-use" id={noteId}>
                  <U {...tooTallText(v)} />
                </p>
              ) : null}
            </div>
            <div className="cs-f">
              <span className="mc-label" aria-hidden="true">
                Next to
              </span>
              <SegmentedControl
                label="Next to"
                className="cs-seg"
                options={REFERENCE}
                value={state.reference}
                onChange={(to) => act({ type: "reference", id: to })}
              />
            </div>
          </div>

          <div className="cs-out">
            <div className="cs-read" aria-live="polite">
              <h3 className="cs-name">
                {title(v)}
                {"common" in v.item && v.item.common ? (
                  <span className="cs-tag">
                    <Dot />
                    Common size
                  </span>
                ) : null}
              </h3>
              {standard ? (
                <p className="cs-size">
                  <U {...size} />
                </p>
              ) : (
                <>
                  <p className="cs-size">{size.cm}</p>
                  <p className="cs-alt u-in">{size.in}</p>
                </>
              )}
              <dl className="cs-dl">
                {facts(v, state.reference).map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.text.in === f.text.cm ? f.text.in : <U {...f.text} />}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* The depth stands before the file it changes, outside both live regions. */}
            {standard ? (
              <>
                <div className="cs-depth">
                  <span className="mc-label" aria-hidden="true">
                    Depth
                  </span>
                  <SegmentedControl
                    label="Depth"
                    className="cs-seg"
                    options={DEPTH}
                    value={state.depth === 0.75 ? "0.75" : "1.5"}
                    onChange={(to) => act({ type: "depth", depth: to === "0.75" ? 0.75 : 1.5 })}
                  />
                  <CanvasCorner depth={state.depth} canvas={`the ${title(v)}`} />
                  <p className="cs-use">{depthUse(state.depth)}</p>
                </div>
                <div className="cs-file" aria-live="polite">
                  <span>
                    Print file, <U {...thick(state.depth)} /> deep
                  </span>
                  <span className="cs-file-v">
                    <U {...file.size} />
                  </span>
                  <span className="cs-file-p">{file.pixels} px at 300 DPI</span>
                  <span className="cs-file-n">
                    <U {...file.side} /> more on every side, for the edge and the back.
                  </span>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {standard ? null : (
          <div className="cs-three">
            <h3 className="cs-three-t">No. {number} in the three series</h3>
            <ul className="cs-rows">
              {threeSeries(number).map((t) => {
                const px = 44 / Math.max(t.shape.w, t.shape.h);
                return (
                  <li key={t.series}>
                    <button
                      type="button"
                      className="cs-row"
                      aria-pressed={t.series === series}
                      onClick={() => act({ type: "series", series: t.series })}
                    >
                      <span className="cs-mini" aria-hidden="true">
                        <i
                          style={{
                            width: Math.round(t.shape.w * px),
                            height: Math.round(t.shape.h * px),
                          }}
                        />
                      </span>
                      <b>{t.id}</b>{" "}
                      <span className="cs-row-t">
                        <span>{t.cm}</span> <span>{t.name}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
