"use client";

import { DPI_PRESETS, type Unit } from "@framesizes/sizes";
import { useEffect, useId, useReducer, useRef } from "react";

import { U } from "@/components/ui/u";
import { useUnit, useUnitSettled } from "@/lib/unit";
import { currentSearch, replaceSearch, useSearch } from "@/lib/url-state";

import {
  emptyLine,
  pixelSum,
  pixelValue,
  printSum,
  printValue,
  resultLabel,
  swapName,
  title,
  dpiUse,
} from "./copy";
import { KEYS, readQuery, writeQuery } from "./query";
import { type Action, INITIAL, read, reducer, type SideKey, type State } from "./state";

const ErrorIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);
const SwapIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4" />
  </svg>
);

const LABELS: Record<SideKey, string> = { w: "Width", h: "Height" };

/** The address's own pairs in `writeQuery`'s order (`px=1920x1080&dpi=72`), other keys left out. */
function ownQuery(search: string) {
  const q = new URLSearchParams(search);
  // A repeated own key is never what the state writes, so it is cleaned.
  if (KEYS.some((k) => q.getAll(k).length > 1)) return "\u0000repeated";
  return KEYS.filter((k) => q.has(k))
    .map((k) => `${k}=${q.get(k)}`)
    .join("&");
}

/**
 * Q1's converter: pixels to a print size at a DPI, or back with Swap. One DOM for both layouts; a
 * container query at 48 rem makes the desktop grid and shows the 96 chip.
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-widget-opens-on-1800--600-px-at-300-dpi}
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-widget-fits-a-phone-and-a-desktop}
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-widget-can-be-used-with-a-keyboard-and-a-screen-reader}
 * {@link openspec/specs/pixels-to-inches/spec.md#requirement-the-size-dpi-and-direction-live-in-the-address}
 */
export function PixelsInches() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const id = useId();
  const unit = useUnit();
  // The length fields follow the unit: lift the head script's hold on a stored "cm" once rendered.
  useUnitSettled(unit);
  const search = useSearch();
  const current = useRef(state);
  const unitRef = useRef<Unit>(unit);
  // Before the address effects below, so they compare against what was just rendered.
  useEffect(() => {
    current.current = state;
    unitRef.current = unit;
  });

  // A shared link, a reload or a soft navigation: follow the address when its own keys differ from
  // what the state writes. Our own writes match it, so a typed "1,920" stays as typed. A loaded
  // state that writes its keys differently (a cm link read in inches, `?dpi=96` alone) puts its own
  // query in the address; `current` first, so the re-render does not load again.
  // {@link openspec/specs/pixels-to-inches/spec.md#requirement-a-shared-address-opens-its-state}
  useEffect(() => {
    const own = writeQuery(current.current, unitRef.current);
    const theirs = ownQuery(search);
    if (own === undefined || own === theirs) return;
    const loaded = readQuery(search);
    dispatch({ type: "load", state: loaded });
    current.current = loaded;
    const q = writeQuery(loaded, unitRef.current);
    if (q !== undefined && q !== theirs) replaceSearch(q, KEYS);
  }, [search]);

  // A unit switch rewrites a length address in the new unit (`in=` to `cm=`); a pixel address and
  // an address left alone for an error stay as they are.
  useEffect(() => {
    if (!/^(in|cm)=/.test(ownQuery(currentSearch()))) return;
    const q = writeQuery(current.current, unit);
    if (q) replaceSearch(q, KEYS);
  }, [unit]);

  function act(action: Action) {
    const next: State = reducer(current.current, action);
    current.current = next;
    dispatch(action);
    const q = writeQuery(next, unit);
    if (q !== undefined) replaceSearch(q, KEYS);
  }

  const r = read(state, unit);
  const dir = state.dir;
  const suffix = dir === "px" ? "px" : unit;

  const field = (key: SideKey) => {
    const s = r[key];
    const fid = `${id}-${key}`;
    const note = s.error ? `${fid}-e` : s.hint ? `${fid}-h` : undefined;
    return (
      <div className="q1-f">
        <label className="mc-label" htmlFor={fid}>
          {LABELS[key]}
        </label>
        <div className="mc-in">
          <input
            id={fid}
            className="mc-input"
            type="text"
            inputMode={dir === "px" ? "numeric" : "decimal"}
            autoComplete="off"
            spellCheck={false}
            value={s.text}
            aria-invalid={s.error ? true : undefined}
            aria-describedby={note}
            onChange={(e) => act({ type: "field", side: key, text: e.target.value, unit })}
          />
          <span className="mc-suf" aria-hidden="true">
            {suffix}
          </span>
        </div>
        {s.error ? (
          <span className="mc-error" id={note}>
            <ErrorIcon />
            {s.error}
          </span>
        ) : s.hint ? (
          <span className="mc-hint" id={note}>
            {s.hint}
          </span>
        ) : null}
      </div>
    );
  };

  const use = r.dpi !== undefined && !r.dpiError ? dpiUse(r.dpi) : undefined;
  const res = r.result;
  const value = (u: Unit) => (res ? printValue(res.px, r.dpi as number, u) : undefined);

  return (
    <section className="fs-widget q1" aria-labelledby={`${id}-t`}>
      <div className="q1-box">
        <div className="q1-head">
          <h2 className="q1-t" id={`${id}-t`}>
            <U in={title(dir, "in")} cm={title(dir, "cm")} />
          </h2>
          <button
            type="button"
            className="q1-swap"
            aria-label={swapName(dir, unit)}
            onClick={() => act({ type: "swap", unit })}
          >
            <SwapIcon />
            Swap
          </button>
        </div>

        <div className="q1-body">
          <div className="q1-in">
            <div className="q1-fields">
              {field("w")}
              <span className="q1-x" aria-hidden="true">
                ×
              </span>
              {field("h")}
            </div>

            <div className="q1-dpi">
              <span className="mc-label" id={`${id}-dl`}>
                DPI
              </span>
              <div className="q1-row" role="group" aria-labelledby={`${id}-dl`}>
                {DPI_PRESETS.map((p) => (
                  <button
                    key={p.dpi}
                    type="button"
                    className={p.desktopOnly ? "mc-chip q1-chip q1-dk" : "mc-chip q1-chip"}
                    aria-pressed={r.pressed === p.dpi}
                    onClick={() => act({ type: "preset", dpi: p.dpi })}
                  >
                    {p.dpi}
                  </button>
                ))}
                <div className="q1-other mc-in">
                  <input
                    id={`${id}-dpi`}
                    className="mc-input"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="Other DPI"
                    placeholder="Other"
                    value={state.other}
                    aria-invalid={r.dpiError ? true : undefined}
                    aria-describedby={`${id}-dd`}
                    onChange={(e) => act({ type: "other", text: e.target.value })}
                  />
                  <span className="mc-suf" aria-hidden="true">
                    dpi
                  </span>
                </div>
              </div>
              {r.dpiError ? (
                <span className="mc-error" id={`${id}-dd`}>
                  <ErrorIcon />
                  {r.dpiError}
                </span>
              ) : use ? (
                <p className="q1-use" id={`${id}-dd`}>
                  <b>{use.key}</b> {use.text}
                </p>
              ) : null}
            </div>
          </div>

          <div className={res ? "q1-res" : "q1-res is-empty"} aria-live="polite">
            <span className="q1-k">{resultLabel(dir, r.dpi)}</span>
            {res && dir === "px" ? (
              <>
                <span className="q1-v">
                  <span className={value("in")?.tiny ? "u-in is-tiny" : "u-in"}>
                    {value("in")?.text}
                  </span>
                  <span className={value("cm")?.tiny ? "u-cm is-tiny" : "u-cm"}>
                    {value("cm")?.text}
                  </span>
                </span>
                <p className="q1-how">
                  <U
                    in={printSum(res.px, r.dpi as number, "in")}
                    cm={printSum(res.px, r.dpi as number, "cm")}
                  />
                </p>
              </>
            ) : res ? (
              <>
                <span className="q1-v">{pixelValue(res.px)}</span>
                <p className="q1-how">
                  <U
                    in={pixelSum(res.inches, res.px, r.dpi as number, "in")}
                    cm={pixelSum(res.inches, res.px, r.dpi as number, "cm")}
                  />
                </p>
              </>
            ) : (
              <p className="q1-empty">{emptyLine(dir, r.cleared, unit)}</p>
            )}
            {r.cleared ? null : (
              <button
                type="button"
                className="q1-clear"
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
        </div>
      </div>
    </section>
  );
}
