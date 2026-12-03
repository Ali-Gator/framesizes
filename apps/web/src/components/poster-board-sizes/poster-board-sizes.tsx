"use client";

import { POSTER_BOARDS } from "@framesizes/sizes";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";

import { U } from "@/components/ui/u";

import { both, caption, chartBoard, chipText, DEFAULT_BOARD, HINT, readout } from "./answer";
import { BoardDrawing } from "./board-drawing";
import { PrinterCopy, PrintSheet } from "./print-sheet";

/** A divider goes before the first board of each new kind. */
const DIVIDED = new Set(
  POSTER_BOARDS.filter((b, i) => i > 0 && POSTER_BOARDS[i - 1]?.kind !== b.kind).map((b) => b.id),
);
const CAPTION = both(caption);
/** Set on `<html>` for a print started by "Print layout": the print stylesheet then prints only the sheet. */
const PRINTING = "data-print-layout";
/** `@page` cannot be scoped to an attribute, so the rule is added for that print only. */
const PAGE_RULE = "@page { size: letter portrait; margin: 0 }";

const PrintIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 9V2h12v7" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </svg>
);

/**
 * P2's layout grid widget: eight board chips, the picked board drawn to scale with its panels, title
 * strip and Letter pages, "Your board", and "Print layout", which shows the print preview and prints
 * that one Letter page. One render for both layouts: CSS puts "Your board" beside the chips and the
 * drawing, or under them.
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-widget-opens-on-the-22x28-poster-board}
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-chips-name-each-board-and-its-kind}
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-readout-describes-the-picked-board}
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-layout-prints-on-one-letter-page}
 * {@link openspec/specs/poster-board-sizes/spec.md#requirement-the-widget-lays-out-for-desktop-and-phone}
 */
export function PosterBoardSizes() {
  const [id, setId] = useState(DEFAULT_BOARD);
  const [preview, setPreview] = useState(false);
  const uid = useId();
  const b = chartBoard(id);
  const a = readout(b);
  const cleanup = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => cleanup.current?.(), []);

  function print() {
    flushSync(() => setPreview(true));
    cleanup.current?.();
    const root = document.documentElement;
    const style = document.createElement("style");
    style.textContent = PAGE_RULE;
    document.head.append(style);
    root.setAttribute(PRINTING, "");
    // Browsers that fire `afterprint` late or never still leave print media, so either ends it.
    const media = window.matchMedia?.("print");
    const left = (e: MediaQueryListEvent) => {
      if (!e.matches) done();
    };
    const done = () => {
      root.removeAttribute(PRINTING);
      style.remove();
      window.removeEventListener("afterprint", done);
      media?.removeEventListener("change", left);
      cleanup.current = undefined;
    };
    cleanup.current = done;
    window.addEventListener("afterprint", done);
    media?.addEventListener("change", left);
    window.print();
  }

  return (
    <section className="fs-widget mc pf ps pb" aria-labelledby={`${uid}-t`}>
      <header className="mc-head">
        <h2 className="mc-title" id={`${uid}-t`}>
          Poster board layout grid
        </h2>
      </header>

      <div className="mc-body">
        <div className="mc-main">
          <div className="pf-grp" role="group" aria-labelledby={`${uid}-g`}>
            <span className="mc-label" id={`${uid}-g`}>
              Board
            </span>
            <div className="ps-chips">
              {POSTER_BOARDS.map((x) => {
                const t = chipText(x);
                return (
                  <span key={x.id} className="ps-chipwrap">
                    {DIVIDED.has(x.id) ? <span className="ps-sep" aria-hidden="true" /> : null}
                    <button
                      type="button"
                      className="mc-chip pf-chip"
                      aria-pressed={x.id === id}
                      onClick={() => setId(x.id)}
                    >
                      <span className="pf-chip-n">{t.name}</span>{" "}
                      <span className="pf-chip-s">{t.sub}</span>
                    </button>
                  </span>
                );
              })}
            </div>
            <p className="ps-hint">{HINT}</p>
          </div>
        </div>

        <figure className="mc-fig pb-fig">
          <div className="pb-stage">
            <BoardDrawing b={b} />
          </div>
          <figcaption>
            <U in={CAPTION.in} cm={CAPTION.cm} />
          </figcaption>
          <ul className="pb-legend">
            <li>
              <span className="pb-sw is-strip" aria-hidden="true" />
              Title strip
            </li>
            <li>
              <span className="pb-sw is-page" aria-hidden="true" />
              Letter page
            </li>
            {a.folds ? (
              <li>
                <span className="pb-sw is-fold" aria-hidden="true" />
                Fold line
              </li>
            ) : null}
          </ul>
        </figure>

        <div className="mc-side">
          <div className="pb-res" aria-live="polite">
            <span className="mc-label">Your board</span>
            <h3 className="pb-name">{a.name}</h3>
            <span className="pb-size">
              <U in={a.size.in} cm={a.size.cm} />
            </span>
            <p className="pb-use">{a.use}</p>
            <dl className="pb-facts">
              <div>
                <dt>Panels</dt>
                <dd>
                  <U in={a.panels.in} cm={a.panels.cm} />
                  {a.panelsNote ? <small>{a.panelsNote}</small> : null}
                </dd>
              </div>
              <div>
                <dt>Folded</dt>
                <dd>
                  <U in={a.folded.in} cm={a.folded.cm} />
                </dd>
              </div>
              <div>
                <dt>Letter pages</dt>
                <dd>
                  {a.pages}
                  {a.pagesNote ? <small>{a.pagesNote}</small> : null}
                </dd>
              </div>
              <div>
                <dt>Title strip</dt>
                <dd>
                  <U in={a.strip.in} cm={a.strip.cm} />
                  <small>{a.stripNote}</small>
                </dd>
              </div>
              <div>
                <dt>Print</dt>
                <dd>
                  {a.print}
                  <small>{a.printNote}</small>
                </dd>
              </div>
            </dl>
            {a.folds ? (
              <div className="pb-folded">
                <BoardDrawing b={b} mode="folded" />
                <p>
                  <U in={a.foldedSentence.in} cm={a.foldedSentence.cm} />
                </p>
              </div>
            ) : null}
          </div>
          <div className="pb-print">
            <button type="button" className="fs-btn fs-btn-primary" onClick={print}>
              <PrintIcon />
              Print layout
            </button>
            <p>
              <U in={a.printHint.in} cm={a.printHint.cm} />
            </p>
          </div>
        </div>
      </div>

      {preview ? (
        <div className="pb-preview">
          <span className="mc-label">Print preview</span>
          <figure className="pb-pp">
            <PrintSheet b={b} />
            <figcaption>
              <U in={a.printCaption.in} cm={a.printCaption.cm} />
            </figcaption>
          </figure>
          {createPortal(
            <div className="pb-printcopy">
              <PrinterCopy b={b} />
            </div>,
            document.body,
          )}
        </div>
      ) : null}
    </section>
  );
}
