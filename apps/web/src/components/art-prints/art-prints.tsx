"use client";

import { useEffect, useId, useReducer, useRef } from "react";

import { SizeCompare } from "@/components/ui/size-compare";
import { U } from "@/components/ui/u";
import { useUnit } from "@/lib/unit";
import { replaceSearch, useSearch } from "@/lib/url-state";

import {
  answer,
  CUSTOM_PRINT,
  drawnSize,
  EMPTY,
  HINT,
  LEAST_SUB,
  NONE_CLOSE,
  PHONE_HINT,
  type Row,
} from "./copy";
import { FramesPanel } from "./frames-panel";
import { readQuery, writeQuery } from "./query";
import {
  type Action,
  CHIPS,
  DEFAULT_CHIP,
  INITIAL,
  openOf,
  read,
  reducer,
  type Side,
} from "./state";

const Chevron = () => (
  <svg className="ap-chev" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const ErrorIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

const LABELS: Record<Side, string> = { w: "Width", h: "Height" };
const KEYS = ["ratio", "size"];
/** The address's own pairs in `writeQuery`'s order (`ratio=4:5&size=16x20`), other keys left out. */
function ownQuery(search: string) {
  const q = new URLSearchParams(search);
  // A repeated own key (`ratio=4:5&ratio=abc`) is never what the state writes, so it is cleaned.
  if (KEYS.some((k) => q.getAll(k).length > 1)) return "\u0000repeated";
  return KEYS.filter((k) => q.has(k))
    .map((k) => `${k}=${q.get(k)}`)
    .join("&");
}

/**
 * PH2's fit finder: shape chips and two fields, the sizes that fit without cropping and those that
 * come close, each opening its frames, and a drawing of the listed sizes from one corner. One DOM
 * for both layouts; a container query makes the desktop grid.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-widget-opens-on-23-portrait}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-widget-fits-a-phone-and-a-desktop}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-widget-can-be-used-with-a-keyboard-and-a-screen-reader}
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-the-shape-and-the-open-size-live-in-the-address}
 */
export function ArtPrints() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const id = useId();
  const unit = useUnit();
  const search = useSearch();
  const current = useRef(state);
  // Before the address effect below, so it compares against the state just rendered.
  useEffect(() => {
    current.current = state;
  });

  // A shared link, a reload or a soft navigation: follow the address when its own keys differ from
  // what the state writes (other keys never count). Our own writes match it, so typed 3000 × 4500
  // stays as typed. While a field shows an error the widget writes nothing, so any change of
  // address then comes from outside. When the loaded state writes its own keys differently (an
  // unlisted size, a ratio not in lowest terms, a link it cannot use), the address takes what it
  // writes; `current` first, so the re-render does not load again.
  // {@link openspec/specs/art-print-sizes/spec.md#requirement-a-shared-address-opens-its-state}
  useEffect(() => {
    const own = writeQuery(current.current);
    const theirs = ownQuery(search);
    if (own === theirs) return;
    const loaded = readQuery(search);
    dispatch({ type: "load", state: loaded });
    const q = writeQuery(loaded);
    if (q === undefined || q === theirs) return;
    current.current = loaded;
    replaceSearch(q, KEYS);
  }, [search]);

  function act(action: Action) {
    const next = reducer(current.current, action);
    current.current = next;
    dispatch(action);
    const q = writeQuery(next);
    if (q !== undefined) replaceSearch(q, KEYS);
  }

  const r = read(state);
  const ok = "art" in r;
  const errors = ok ? {} : r.errors;
  const a = ok ? answer(r.art) : undefined;
  const open = openOf(state);
  const empty = state.w.trim() === "" && state.h.trim() === "";
  const drawn = a?.drawn ?? [];
  const highlighted = drawn.some((p) => p.id === open) ? (open as string) : (drawn[0]?.id ?? "");

  const field = (side: Side) => {
    const error = errors[side];
    const fid = `${id}-${side}`;
    return (
      <div className="ap-field">
        <label className="mc-label" htmlFor={fid}>
          {LABELS[side]}
        </label>
        <input
          id={fid}
          className="mc-input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          placeholder={empty ? String(side === "w" ? DEFAULT_CHIP.w : DEFAULT_CHIP.h) : undefined}
          value={state[side]}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fid}-e` : undefined}
          onChange={(e) => act({ type: "field", side, text: e.target.value })}
        />
        {error ? (
          <span className="mc-error" id={`${fid}-e`}>
            <ErrorIcon />
            {error}
          </span>
        ) : null}
      </div>
    );
  };

  const list = (rows: Row[]) => (
    <ul className="ap-list">
      {rows.map((row) => (
        <li key={row.id}>
          <button
            type="button"
            className="ap-row"
            aria-expanded={row.id === open}
            onClick={() => act({ type: "toggle", id: row.id })}
          >
            <span className="ap-n">
              {row.id}
              {row.sub ? <small>{row.sub}</small> : null}
            </span>
            <span className="ap-d">
              <U in={row.dims.in} cm={row.dims.cm} />
            </span>
            <span className="ap-p">{row.px}</span>
            <span className={row.own ? "ap-f" : "ap-f no"}>{row.frame}</span>
            <Chevron />
          </button>
          {row.id === open ? <FramesPanel print={row.print} /> : null}
        </li>
      ))}
    </ul>
  );

  return (
    <section className="fs-widget ap" aria-label="Art print sizes that fit your artwork">
      <div className="ap-top">
        <div className="ap-in">
          <h2 className="ap-h ap-title">Your artwork’s shape</h2>
          <div className="ap-chips" role="group" aria-label="Common art print shapes">
            {CHIPS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="mc-chip mk-chip"
                aria-pressed={c.id === r.chip}
                onClick={() => act({ type: "chip", id: c.id })}
              >
                <span className="mk-chip-n">{c.label}</span>{" "}
                <span className="mk-chip-s">{c.sub}</span>
              </button>
            ))}
          </div>
          <div className="ap-fields">
            {field("w")}
            <span className="ap-x" aria-hidden="true">
              ×
            </span>
            {field("h")}
            {empty ? null : (
              <button
                type="button"
                className="ap-clear"
                onClick={() => {
                  act({ type: "clear" });
                  // The button leaves with the text: keep the focus in the widget.
                  document.getElementById(`${id}-w`)?.focus();
                }}
              >
                Clear
              </button>
            )}
          </div>
          <p className="ap-hint ap-dk">{HINT}</p>
        </div>
        <div className="ap-shape" aria-live="polite">
          {a ? (
            <>
              <span className="ap-k">Shape</span> <span className="ap-ratio">{a.ratio}</span>{" "}
              <span className="ap-ori">{a.orientation}</span>{" "}
              <span className="ap-cnt">{a.count}</span>
            </>
          ) : null}
        </div>
      </div>

      {!a ? (
        <p className="ap-empty">{EMPTY}</p>
      ) : (
        <div className="ap-res">
          <div className="ap-lists">
            {a.fits.length ? (
              <div className="ap-grp">
                <div className="ap-gh">
                  <h3 className="ap-h">
                    Fits <span className="ap-ph">{a.ratio} </span>without cropping
                  </h3>
                  <span className="ap-cnt">
                    <span className="ap-dk">Tap a size for its frames</span>
                    <span className="ap-ph">{a.fitCount}</span>
                  </span>
                </div>
                {list(a.fits)}
              </div>
            ) : null}
            {a.least ? (
              <p className="ap-warn">
                <ErrorIcon />
                <span>
                  {a.noFit}
                  <small>{LEAST_SUB}</small>
                </span>
              </p>
            ) : null}
            {a.others.length ? (
              <div className="ap-grp">
                <div className="ap-gh">
                  <h3 className="ap-h">{a.othersHead}</h3>
                  <span className="ap-cnt">{a.othersSub}</span>
                </div>
                {list(a.others)}
              </div>
            ) : null}
            {a.noneClose ? <p className="ap-hint">{NONE_CLOSE}</p> : null}
            <p className="ap-hint ap-ph">
              {a.phone} {PHONE_HINT}
            </p>
            {a.least ? <p className="ap-custom">{CUSTOM_PRINT}</p> : null}
          </div>
          <figure className="ap-draw">
            <span className="ap-k">All sizes in this shape</span>
            <SizeCompare
              sizes={drawn.map(drawnSize)}
              value={highlighted}
              unit={unit}
              label={a.drawingName(highlighted)}
              onSelect={(sid) => act({ type: "open", id: sid })}
            />
            <figcaption>{a.caption}</figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
