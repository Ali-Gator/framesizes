"use client";

import { CEILINGS, type Unit } from "@framesizes/sizes";
import { type ReactNode, useId, useLayoutEffect, useReducer, useRef } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { U } from "@/components/ui/u";
import { WidgetCard } from "@/components/ui/widget-card";
import { useUnit, useUnitSettled } from "@/lib/unit";

import { feet, len, view } from "./answer";
import { HangScene } from "./hang-scene";
import {
  type Ceiling,
  CHIPS,
  type Field,
  type HangerKind,
  INITIAL,
  reducer,
  type Spot,
  type Tab,
} from "./state";

const SPOTS = [
  { value: "wall", label: "On an open wall" },
  { value: "above", label: "Above furniture" },
] as const;
const HANGERS = [
  { value: "one", label: "One hook or wire" },
  { value: "two", label: "Two D-rings" },
] as const;
const CEILING_OPTIONS = CEILINGS.map((c) => ({ value: String(c), label: feet(c) }));

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Alert = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 7v6M12 17h.01" />
  </svg>
);
const Warn = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3 2 21h20L12 3z" />
    <path d="M12 10v5M12 18h.01" />
  </svg>
);
/** Where to measure: the outside height, moulding included. */
const MeasureHow = () => (
  <svg viewBox="0 0 56 56" aria-hidden="true">
    <rect className="hg-how-moulding" x="8" y="5" width="30" height="46" />
    <rect className="hg-how-art" x="12" y="9" width="22" height="38" />
    <g className="hg-how-dim">
      <line x1="47" y1="5" x2="47" y2="51" />
      <line x1="43" y1="5" x2="51" y2="5" />
      <line x1="43" y1="51" x2="51" y2="51" />
    </g>
  </svg>
);

function Legend({ n, children }: { n: number; children: ReactNode }) {
  return (
    <legend className="hg-q">
      <span className="hg-n">{n}</span>
      {children}
    </legend>
  );
}

/**
 * G3's hanging height widget: where it hangs, the frame, the hanger and the ceiling, the nail height
 * with its rows, and the wall at true scale. One DOM; CSS lays it out for a desktop or a phone.
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-widget-opens-on-an-open-wall-with-the-drop-empty}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-answer-gives-the-nail-height}
 * {@link openspec/specs/hanging-height/spec.md#requirement-above-furniture-the-frame-hangs-8-inches-over-it}
 * {@link openspec/specs/hanging-height/spec.md#requirement-two-d-rings-give-two-nails-at-one-height}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-ceiling-chips-move-the-drawing-and-the-tight-warning-only}
 * {@link openspec/specs/hanging-height/spec.md#requirement-fields-read-fractions-and-follow-the-unit}
 * {@link openspec/specs/hanging-height/spec.md#requirement-the-widget-lays-out-for-desktop-and-phone}
 */
export function HangingHeight() {
  const unit = useUnit();
  useUnitSettled(unit);
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const uid = useId();
  const id = (part: string) => `${uid}-${part}`;

  // {@link openspec/specs/hanging-height/spec.md#scenario-to-centimetres-and-back}
  // A layout effect: the render that reads the fields in the old unit is never painted or announced.
  // "in": INITIAL holds inches, and a client-side mount can read "cm" on its first render.
  const lastUnit = useRef<Unit>("in");
  useLayoutEffect(() => {
    if (lastUnit.current === unit) return;
    dispatch({ type: "unit", from: lastUnit.current, to: unit });
    lastUnit.current = unit;
  }, [unit]);

  const v = view(state, unit);
  const two = state.hanger === "two";
  const open = (tab: Tab, extra = "") =>
    `hg-step hg-g-${tab}${extra}${state.tab === tab ? " is-open" : ""}`;

  const num = (field: Field, label: string, placeholder?: string) => (
    <div className="fs-field">
      <label className="hg-label" htmlFor={id(field)}>
        {label}
      </label>
      <span className="wf-num hg-num">
        <input
          id={id(field)}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={state.fields[field]}
          placeholder={placeholder}
          aria-invalid={v.invalid[field] === true}
          onChange={(event) => dispatch({ type: "type", field, text: event.target.value })}
        />
        <span className="hg-unit" aria-hidden="true">
          {unit}
        </span>
      </span>
    </div>
  );

  const a = v.answer;
  return (
    <WidgetCard title="How high to hang a picture on the wall" className="hg">
      <div className="hg-grid">
        <div className="hg-tabs" role="group" aria-label="Settings">
          {v.tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className="hg-tab"
              aria-expanded={state.tab === t.id}
              aria-controls={id(t.id)}
              onClick={() => dispatch({ type: "tab", tab: t.id })}
            >
              <span className="hg-tab-k">{t.k}</span>
              <span className="hg-tab-v">
                <U in={t.v.in} cm={t.v.cm} />
              </span>
            </button>
          ))}
        </div>

        <div className="hg-ctl">
          <fieldset className={open("where")} id={id("where")}>
            <Legend n={1}>Where it hangs</Legend>
            <SegmentedControl<Spot>
              options={SPOTS}
              value={state.spot}
              onChange={(spot) => dispatch({ type: "spot", spot })}
              label="Where it hangs"
              className="hg-seg"
            />
            {state.spot === "above" ? (
              <>
                {num("furniture", "Furniture height")}
                <span className="hg-hint">
                  Floor to the top of the sofa&apos;s back or the headboard
                </span>
                <div className="hg-chips" role="group" aria-label="Common furniture">
                  {(["sofa", "headboard"] as const).map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className="hg-chip"
                      aria-pressed={v.name === chip}
                      onClick={() => dispatch({ type: "chip", chip, unit })}
                    >
                      {chip === "sofa" ? "Sofa" : "Headboard"}{" "}
                      <span>
                        <U in={len(CHIPS[chip], "in")} cm={len(CHIPS[chip], "cm")} />
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </fieldset>

          <fieldset className={open("frame")} id={id("frame")}>
            <Legend n={2}>The frame</Legend>
            <div className="hg-two">
              {num("height", "Height")}
              {num("width", "Width", two ? undefined : "Optional")}
            </div>
            <div className="hg-how">
              <MeasureHow />
              <span>
                Measure the outside edge, moulding included.{" "}
                {two ? "Two D-rings need the width too." : "The width only sizes the drawing."}
              </span>
            </div>
          </fieldset>

          <fieldset className={open("hanger")} id={id("hanger")}>
            <Legend n={3}>The hanger</Legend>
            <SegmentedControl<HangerKind>
              options={HANGERS}
              value={state.hanger}
              onChange={(hanger) => dispatch({ type: "hanger", hanger })}
              label="Hanger"
              className="hg-seg"
            />
            <div className="hg-two">
              {num("drop", "Drop")}
              {two ? num("inset", "Inset") : null}
            </div>
            <span className="hg-hint">
              {two
                ? "Drop: from the top edge down to the rings. Inset: from each side in to a ring."
                : "Drop: from the top edge down to the hook, or to the wire pulled up tight."}
            </span>
          </fieldset>
        </div>

        <div className="hg-ans" aria-live="polite">
          {a.kind === "ok" ? (
            <div className="hg-result">
              <span className="hg-label">{a.label}</span>{" "}
              <span className="hg-value">
                <U in={a.value.in} cm={a.value.cm} />
              </span>{" "}
              <span className="hg-sub">
                <U in={a.sub.in} cm={a.sub.cm} />
              </span>
            </div>
          ) : null}
          {a.kind === "pending" ? (
            <>
              <div className="hg-result">
                <span className="hg-label">Nail height</span> <span className="hg-dash">–</span>
              </div>
              <p className="hg-prompt">
                <Arrow />
                {a.line}
              </p>
            </>
          ) : null}
          {a.kind === "error" ? (
            <div className="hg-err" role="alert">
              <Alert />
              <div>
                <p className="hg-err-t">No nail height</p>
                <p>
                  <U in={a.line.in} cm={a.line.cm} />
                </p>
              </div>
            </div>
          ) : null}
          {v.rows.length ? (
            <dl className="hg-rows">
              {v.rows.map((row) => (
                <div key={row.k}>
                  <dt>{row.k}</dt>
                  <dd>
                    <U in={row.v.in} cm={row.v.cm} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {v.tight ? (
            <div className="hg-tight">
              <Warn />
              <div>
                <p className="hg-tight-t">Tight under the ceiling</p>
                <p>
                  <U in={v.tight.in} cm={v.tight.cm} />
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <fieldset className={open("ceiling", " hg-ceil")} id={id("ceiling")}>
          <Legend n={4}>The ceiling</Legend>
          <SegmentedControl<string>
            options={CEILING_OPTIONS}
            value={String(state.ceiling)}
            onChange={(c) => dispatch({ type: "ceiling", ceiling: Number(c) as Ceiling })}
            label="Ceiling height"
            className="hg-seg"
          />
          <span className="hg-hint">
            Moves the drawing and the tight warning. The centre line stays put.
          </span>
        </fieldset>

        <figure className="hg-pic">
          <HangScene v={v} label={v.label[unit]} />
          <figcaption className="hg-cap">
            <U in={v.caption.in} cm={v.caption.cm} />
          </figcaption>
        </figure>
      </div>
    </WidgetCard>
  );
}
