"use client";

import { PHOTO_PRINTS, photoCrop } from "@framesizes/sizes";
import { type KeyboardEvent, type PointerEvent, useReducer, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { U } from "@/components/ui/u";
import { useImageFile } from "@/components/ui/use-image-file";

import {
  chipText,
  cropView,
  ERROR_SUB,
  isError,
  noteText,
  OPENING,
  photoAlt,
  photoLine,
  PRIVACY,
  readout,
  TILES,
  tileText,
} from "./copy";
import { CropView } from "./crop-view";
import { focusOf, INITIAL, reducer } from "./state";

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mk-icon">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mk-icon">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const ErrorIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mk-icon">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

/** Arrow keys: up or left moves the kept part to the start (focus 0), down or right to the end. */
const KEY_STEPS: Record<string, number> = {
  ArrowUp: -1,
  ArrowLeft: -1,
  ArrowDown: 1,
  ArrowRight: 1,
};

/**
 * PH1's crop preview: the upload, four tiles, every size as a chip, one size large with its
 * readout. One DOM for both layouts; a container query makes the desktop grid.
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-widget-opens-on-the-sample-photo-with-4x6-large}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-widget-lays-out-for-desktop-and-phone}
 * {@link openspec/specs/photo-print-sizes/spec.md#requirement-the-kept-part-moves-for-one-size-at-a-time}
 */
export function PhotoPrints() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const { photo } = state;
  const { pick, cancel } = useImageFile(
    photo.sample ? undefined : photo.url,
    {
      reading: () => dispatch({ type: "reading" }),
      failed: (kind) => dispatch({ type: "failed", kind }),
      loaded: (file) => dispatch({ type: "uploaded", photo: file }),
    },
    // A side that is not positive and finite gets no crop: nothing to show.
    (size) => PHOTO_PRINTS.every((p) => photoCrop(size, p)),
  );
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  // Enter and leave fire for each child the file passes over; Safari gives no relatedTarget.
  const overCount = useRef(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; focus: number; slack: number } | null>(null);

  const focus = focusOf(state, state.size);
  const big = readout(photo, state.size, focus);
  const { view } = big;
  const line = photoLine(photo);

  function setFocus(to: number) {
    dispatch({ type: "focus", id: state.size, to });
  }
  function onKey(event: KeyboardEvent) {
    if (view.still) return;
    const step = KEY_STEPS[event.key];
    let to: number | undefined;
    if (step) to = focus + step * (event.shiftKey ? 0.25 : 0.05);
    else if (event.key === "Home") to = 0;
    else if (event.key === "End") to = 1;
    if (to === undefined) return;
    event.preventDefault();
    setFocus(to);
  }
  function onDown(event: PointerEvent<HTMLButtonElement>) {
    const box = event.currentTarget.parentElement?.getBoundingClientRect();
    if (event.button !== 0 || view.still || !box || !view.axis) return;
    const slack =
      view.axis === "x"
        ? (1 - view.keptW / photo.width) * box.width
        : (1 - view.keptH / photo.height) * box.height;
    if (slack <= 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, focus, slack };
    setDragging(true);
  }
  function onMove(event: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const moved = view.axis === "x" ? event.clientX - d.x : event.clientY - d.y;
    setFocus(d.focus + moved / d.slack);
  }
  function onUp() {
    drag.current = null;
    setDragging(false);
  }

  const status = state.reading ? (
    <p className="mk-wait">{OPENING}</p>
  ) : state.note && isError(state.note) ? (
    <p className="mk-err">
      <ErrorIcon />
      <span>
        {noteText(state.note)}
        <small>{ERROR_SUB}</small>
      </span>
    </p>
  ) : state.note ? (
    <p className="mk-note">
      <CheckIcon />
      <span>{noteText(state.note)}</span>
    </p>
  ) : null;

  return (
    <section className="fs-widget ph" aria-label="Photo crop preview">
      <div className="ph-in">
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          tabIndex={-1}
          onChange={(e) => {
            void pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div
          className={`ph-drop${over ? " is-over" : ""}${state.reading ? " is-busy" : ""}`}
          onDragEnter={(e) => {
            e.preventDefault();
            overCount.current++;
            setOver(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={() => {
            overCount.current = Math.max(0, overCount.current - 1);
            if (!overCount.current) setOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            overCount.current = 0;
            setOver(false);
            void pick(e.dataTransfer.files[0]);
          }}
        >
          <span className="ph-drop-icon" aria-hidden="true">
            <UploadIcon />
          </span>
          <span className="ph-drop-t">
            <span className="mk-drop-title">
              {over ? "Drop to use this file" : "Drop a photo here"}
            </span>
            <span className="mk-drop-sub">{PRIVACY}</span>
          </span>
          <Button
            variant="secondary"
            className="ph-choose"
            disabled={state.reading}
            onClick={() => input.current?.click()}
          >
            <UploadIcon />
            Choose a photo
          </Button>
        </div>
        <p className="ph-priv">{PRIVACY}</p>

        <div className="ph-status" aria-live="polite">
          {status}
        </div>

        <div className="ph-tiles">
          {TILES.map((id) => {
            const t = tileText(photo, id);
            return (
              // The name is the sentence; the caption says the same in short, so it is hidden from it.
              <button
                key={id}
                type="button"
                className="ph-tile"
                aria-pressed={id === state.size}
                onClick={() => dispatch({ type: "pick", id })}
              >
                <CropView photo={photo} crop={cropView(photo, id, focusOf(state, id))} />
                <span className="ph-cap" aria-hidden="true">
                  <b>{t.name}</b>
                  <span className={t.cut === "Nothing cut" ? "ph-none" : undefined}>{t.cut}</span>
                </span>
                <span className="fs-sr">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="ph-line">
          <span className="mk-art-k">
            <span className="mk-art-t">{line.title}</span>
            <span className="mk-art-s">{line.sub}</span>
          </span>
          {photo.sample ? null : (
            <Button
              variant="ghost"
              onClick={() => {
                cancel();
                dispatch({ type: "sample" });
              }}
            >
              Use the sample again
            </Button>
          )}
        </div>

        <div className="ph-chips">
          <h3 className="ph-h">Every size</h3>
          <div
            className="ph-chiprow"
            role="group"
            aria-label="Photo print sizes, with how much of your photo each one cuts"
          >
            {PHOTO_PRINTS.map((p) => {
              const c = chipText(photo, p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  className="mc-chip mk-chip"
                  aria-pressed={p.id === state.size}
                  onClick={() => dispatch({ type: "pick", id: p.id })}
                >
                  <span className="mk-chip-n">{c.name}</span>{" "}
                  <span className="mk-chip-s">{c.cut}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ph-big">
          <div className="ph-big-pic">
            <CropView
              photo={photo}
              crop={view}
              alt={photoAlt(photo)}
              keep={
                <button
                  type="button"
                  className={`ph-keep${dragging ? " is-drag" : ""}`}
                  style={{ ...view.box, touchAction: view.still ? undefined : "none" }}
                  aria-label={big.label}
                  disabled={view.still}
                  onKeyDown={onKey}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                />
              }
            >
              {big.pills.map((p, i) => (
                <span
                  key={i}
                  className="ph-pill"
                  style={{ left: p.left, top: p.top }}
                  aria-hidden="true"
                >
                  {p.text}
                </span>
              ))}
            </CropView>
            {state.reading ? (
              <div className="ph-busy" aria-hidden="true">
                <span>{OPENING}</span>
              </div>
            ) : null}
          </div>
          {/* Busy while dragging: one announcement when the drag ends, not one per pointer move. */}
          <div className="ph-read" aria-live="polite" aria-busy={dragging}>
            <p className="ph-k">{big.title}</p>
            <p className="ph-v">
              <U in={big.dims.in} cm={big.dims.cm} />
            </p>
            <p className="ph-px">{big.pixels}</p>
            <p className="ph-cut">{big.cut}</p>
            <p className="ph-kept">{big.kept}</p>
            <p className="ph-hint">{big.hint}</p>
            {big.moved ? (
              <div>
                <Button
                  variant="ghost"
                  onClick={() => dispatch({ type: "centre", id: state.size })}
                >
                  Centre it again
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
