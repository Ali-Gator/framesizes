"use client";

import type { Unit } from "@framesizes/sizes";
import { type ReactNode, useEffect, useId, useReducer, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { QualityBadge } from "@/components/ui/quality-badge";
import { SizeTable, type SizeTableRow } from "@/components/ui/size-table";
import { U } from "@/components/ui/u";
import { useImageFile } from "@/components/ui/use-image-file";
import { useUnit, useUnitSettled } from "@/lib/unit";
import { currentSearch, replaceSearch, useSearch } from "@/lib/url-state";

import {
  both,
  card,
  COLUMNS,
  dpiCell,
  ERROR_SUB,
  fileRow,
  GROUPS,
  isError,
  LEVEL,
  meta,
  needsCell,
  needsLine,
  noteText,
  noun,
  PRINT_LABELS,
  printEmpty,
  printPlaceholder,
  PRIVACY,
  readingText,
  SUMMARY,
  SUMMARY_ERROR,
  summaryTitle,
  storedLine,
  TABLE_TITLE,
  TAGS,
  typedTitle,
  wholeSizes,
  word,
  YOUR_SIZE,
  sizeName,
} from "./copy";
import { KEYS, readQuery, writeQuery } from "./query";
import {
  type Action,
  INITIAL,
  read,
  reducer,
  type Row,
  SAMPLE,
  type SideKey,
  storedOf,
} from "./state";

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
const ErrorIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

/** One text per width: the first from 48 rem of widget width, the second below. */
const Width = ({ desk, phone }: { desk: ReactNode; phone: ReactNode }) => (
  <>
    <span className="q2-dk">{desk}</span>
    <span className="q2-ph">{phone}</span>
  </>
);

const PIXEL_LABELS: Record<SideKey, string> = { w: "Width", h: "Height" };
/** How many bytes the header read takes: an EXIF segment and a PNG's pHYs mostly come before this. */
const HEADER_BYTES = 256 * 1024;

/** The address's own pairs in `writeQuery`'s order, other keys left out. */
function ownQuery(search: string) {
  const q = new URLSearchParams(search);
  // A repeated own key is never what the state writes, so it is cleaned.
  if (KEYS.some((k) => q.getAll(k).length > 1)) return "\u0000repeated";
  return KEYS.filter((k) => q.has(k))
    .map((k) => `${k}=${q.get(k)}`)
    .join("&");
}

/**
 * Q2's DPI checker: a picked image, the sample or typed pixels, its DPI at every listed print size,
 * the largest size each verdict reaches, and a print size of one's own. One DOM for both layouts; a
 * container query at 48 rem makes the desktop grid.
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-widget-opens-on-the-sample-photo}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-a-picked-image-replaces-the-one-shown}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-visitors-image-stays-on-the-device}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-widget-lays-out-by-width}
 * {@link openspec/specs/dpi-checker/spec.md#requirement-the-widget-is-accessible}
 */
export function DpiChecker() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const id = useId();
  const unit = useUnit();
  // The print fields follow the unit: lift the head script's hold on a stored "cm" once rendered.
  useUnitSettled(unit);
  const search = useSearch();
  const current = useRef(state);
  const unitRef = useRef<Unit>(unit);
  useEffect(() => {
    current.current = state;
    unitRef.current = unit;
  });

  // A shared link, a reload or a soft navigation: follow the address when its own keys differ from
  // what the state writes. A picked file is never in the address, so it stays until the keys change.
  // {@link openspec/specs/dpi-checker/spec.md#scenario-opening-a-shared-link}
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

  // A unit switch rewrites a typed print size in the new unit (`print=10x11` to `print=25.4x27.94cm`).
  useEffect(() => {
    if (!new URLSearchParams(currentSearch()).has("print")) return;
    const q = writeQuery(current.current, unit);
    // Not "": on hydration the state is still the opening one, and the link's keys must stay.
    if (q) replaceSearch(q, KEYS);
  }, [unit]);

  function act(action: Action) {
    const next = reducer(current.current, action);
    current.current = next;
    dispatch(action);
    const q = writeQuery(next, unitRef.current);
    if (q !== undefined) replaceSearch(q, KEYS);
  }

  // The newest pick wins: `useImageFile` drops an older decode, and `ticket` drops a header read
  // that finishes after a newer pick, a return to the sample or typed pixels.
  const ticket = useRef(0);
  const picked = useRef<File | null>(null);
  // Leaving the page drops a header read still in flight, which then revokes its URL.
  useEffect(() => () => void ticket.current++, []);
  const { pick, cancel } = useImageFile(
    state.source.kind === "file" ? state.source.url : undefined,
    {
      reading: () => dispatch({ type: "reading", bytes: picked.current?.size ?? 0 }),
      failed: (kind) => dispatch({ type: "failed", kind }),
      loaded: (image) => {
        const mine = ticket.current;
        const file = picked.current;
        void (async () => {
          let bytes = new Uint8Array();
          try {
            if (file) bytes = new Uint8Array(await file.slice(0, HEADER_BYTES).arrayBuffer());
          } catch {
            // An unreadable header gives no stored line, not a failed pick.
          }
          if (mine !== ticket.current) {
            URL.revokeObjectURL(image.url);
            return;
          }
          act({ type: "loaded", file: { ...image, stored: file ? storedOf(bytes) : null } });
        })();
      },
    },
  );
  function choose(file: File | undefined) {
    if (!file) return;
    ticket.current++;
    picked.current = file;
    void pick(file);
  }
  /** Leaving the picked image: drop any read still running. */
  function leave(action: Action) {
    ticket.current++;
    cancel();
    act(action);
  }

  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  // Enter and leave fire for each child the file passes over; Safari gives no relatedTarget.
  const overCount = useRef(0);

  const r = read(state, unit);
  const { source } = state;
  const n = noun(source);
  const row = fileRow(source, r.pixels);
  const stored = source.kind === "file" ? storedLine(source.stored) : null;
  const ok = r.pixels !== undefined;

  const status = state.reading ? (
    <p className="mk-wait">{readingText(state.reading.mb)}</p>
  ) : state.note && isError(state.note) ? (
    <p className="mk-err">
      <ErrorIcon className="mk-icon" />
      <span>
        {noteText(state.note)} <small>{ERROR_SUB}</small>
      </span>
    </p>
  ) : state.note ? (
    <p className="mk-note">
      <CheckIcon />
      <span>{noteText(state.note)}</span>
    </p>
  ) : null;

  const pixelField = (key: SideKey) => {
    const s = r[key === "w" ? "pw" : "ph"];
    const fid = `${id}-p${key}`;
    const note = s.error ? `${fid}-e` : s.hint ? `${fid}-h` : undefined;
    return (
      <div className="q1-f">
        <label className="mc-label" htmlFor={fid}>
          {PIXEL_LABELS[key]}
        </label>
        <div className="mc-in">
          <input
            id={fid}
            className="mc-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            value={s.text}
            placeholder={s.placeholder}
            aria-invalid={s.error ? true : undefined}
            aria-describedby={note}
            onChange={(e) => {
              // Every keystroke drops a pick still being read, typed pixels shown or not.
              ticket.current++;
              cancel();
              act({ type: "pixel", side: key, text: e.target.value });
            }}
          />
          <span className="mc-suf" aria-hidden="true">
            px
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

  const printField = (key: SideKey) => {
    const s = r.print[key];
    const fid = `${id}-r${key}`;
    const note = s.error ? `${fid}-e` : undefined;
    return (
      <div className="q1-f">
        <label className="mc-label" htmlFor={fid}>
          {PRINT_LABELS[key]}
        </label>
        <div className="mc-in">
          <input
            id={fid}
            className="mc-input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            value={s.text}
            placeholder={printPlaceholder(key, unit)}
            aria-invalid={s.error ? true : undefined}
            aria-describedby={note}
            onChange={(e) => act({ type: "print", side: key, text: e.target.value, unit })}
          />
          <span className="mc-suf" aria-hidden="true">
            {unit}
          </span>
        </div>
        {s.error ? (
          <span className="mc-error" id={note}>
            <ErrorIcon />
            {s.error}
          </span>
        ) : null}
      </div>
    );
  };

  const summaryCard = (verdict: "close" | "far") => {
    if (!r.pixels) return null;
    const c = card(r.pixels, verdict);
    return (
      <div className="q2-card">
        <QualityBadge level={LEVEL[verdict]}>{word(verdict)}</QualityBadge>
        {"none" in c ? (
          <span className="q2-none">{c.none}</span>
        ) : (
          <span className="q2-big">
            <b>{c.name}</b> <i>{c.dpi}</i>
          </span>
        )}
      </div>
    );
  };

  const typed = r.print.typed;
  const tagOf = (sizeId: string) =>
    r.largest?.close?.print.id === sizeId
      ? TAGS.close
      : r.largest?.far?.print.id === sizeId
        ? TAGS.far
        : null;
  const sizeRow = (
    rowId: string,
    label: ReactNode,
    x: {
      dpi: Row["dpi"] | NonNullable<ReturnType<typeof read>["print"]["typed"]>["dpi"];
      needs: Row["needs"];
    },
    mine = false,
  ): SizeTableRow => {
    const dims = both(x.dpi.print);
    const d = dpiCell(x.dpi.dpi);
    const need = needsCell(x.needs);
    return {
      id: rowId,
      label: (
        <span className="q2-nm">
          {mine ? <span className="q2-mine">{YOUR_SIZE}</span> : null}
          <b>{label}</b>
          {!mine && tagOf(rowId) ? <span className="q2-tag">{tagOf(rowId)}</span> : null}
          <span className="q2-need q2-ph">{need.phone}</span>
        </span>
      ),
      cells: [
        <U key="p" in={dims.in} cm={dims.cm} />,
        d.desk,
        <span key="q" className="q2-ql">
          <b className="q2-ph">{d.phone}</b>
          <QualityBadge level={LEVEL[x.dpi.verdict]}>{word(x.dpi.verdict)}</QualityBadge>
        </span>,
        need.desk,
      ],
    };
  };
  const rows: SizeTableRow[] = [];
  if (typed) {
    const t = both(typed.inches);
    rows.push(sizeRow("mine", <U in={t.in} cm={t.cm} />, typed, true));
  }
  for (const [i, g] of GROUPS.entries()) {
    rows.push({
      id: `g${i}`,
      label: <span className="ph-grp">{g.name}</span>,
      cells: ["", "", "", ""],
    });
    for (const sizeId of g.ids) {
      const x = r.rows.find((y) => y.size.id === sizeId);
      if (x) rows.push(sizeRow(sizeId, sizeName(sizeId), x));
    }
  }

  const whole = r.pixels ? wholeSizes(r.pixels) : undefined;

  return (
    <section className="fs-widget q2" aria-label="DPI checker">
      <div className="q2-in">
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          tabIndex={-1}
          onChange={(e) => {
            choose(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div className="q2-up">
          <div
            className={`ph-drop q2-drop${over ? " is-over" : ""}${state.reading ? " is-busy" : ""}`}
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
              choose(e.dataTransfer.files[0]);
            }}
          >
            <span className="ph-drop-icon" aria-hidden="true">
              <UploadIcon />
            </span>
            <span className="ph-drop-t">
              <span className="mk-drop-title">
                {over ? "Drop to use this file" : "Drop an image here"}
              </span>
              <span className="mk-drop-sub">{PRIVACY}</span>
            </span>
            <Button
              variant="secondary"
              className="ph-choose"
              disabled={Boolean(state.reading)}
              onClick={() => input.current?.click()}
            >
              <UploadIcon />
              Choose a photo
            </Button>
          </div>
          <p className="ph-priv">{PRIVACY}</p>
        </div>

        <div className="q2-side">
          <div className="q2-file">
            {source.kind === "typed" ? (
              <span className="q2-thumb is-typed" aria-hidden="true">
                px
              </span>
            ) : (
              <span className="q2-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL or the drawn sample */}
                <img src={source.kind === "file" ? source.url : SAMPLE.url} alt="" />
              </span>
            )}
            <span className="q2-file-k">
              <span className="mk-art-t">{row.title}</span>
              <span className="mk-art-s">
                {row.sub}
                {row.tail && ok ? <span className="q2-dk">{row.tail}</span> : null}
              </span>
              {stored ? <span className="q2-stored">{stored}</span> : null}
            </span>
            {source.kind === "file" ? (
              <Button variant="ghost" onClick={() => leave({ type: "sample" })}>
                Use the sample again
              </Button>
            ) : null}
          </div>
          <div className="q2-status" aria-live="polite">
            {status}
          </div>
        </div>

        <div className="q2-px">
          <h3 className="q2-h">No file? Type the pixel size</h3>
          <div className="q1-fields">
            {pixelField("w")}
            <span className="q1-x" aria-hidden="true">
              ×
            </span>
            {pixelField("h")}
          </div>
          {source.kind === "typed" ? (
            <button
              type="button"
              className="q2-clear"
              onClick={() => {
                leave({ type: "clearPixels" });
                document.getElementById(`${id}-pw`)?.focus();
              }}
            >
              Clear<span className="q2-ph"> the pixel size</span>
            </button>
          ) : null}
        </div>

        <div className={ok ? "q2-sum" : "q2-sum is-empty"} aria-live="polite">
          {ok && r.pixels && whole ? (
            <>
              <span className="q1-k q2-sum-k">{summaryTitle(n)}</span>
              <div className="q2-cards">
                {summaryCard("close")}
                {summaryCard("far")}
              </div>
              <p className="q2-whole">
                Uncropped, the whole {n} is{" "}
                <span className="m">
                  <U in={whole.at300.in} cm={whole.at300.cm} />
                </span>{" "}
                at 300 DPI and{" "}
                <span className="m">
                  <U in={whole.at150.in} cm={whole.at150.cm} />
                </span>{" "}
                at 150 DPI.
              </p>
            </>
          ) : (
            <>
              <span className="q1-k q2-sum-k">{SUMMARY}</span>
              <p className="q1-empty">{SUMMARY_ERROR}</p>
            </>
          )}
        </div>

        {ok && r.pixels ? (
          <div className="q2-tbl">
            <SizeTable
              title={TABLE_TITLE}
              meta={meta(r.pixels, n)}
              selectable={false}
              columns={[
                { label: <Width desk={COLUMNS.size.desk} phone={COLUMNS.size.phone} /> },
                { label: COLUMNS.print, num: true },
                { label: COLUMNS.dpi, num: true },
                { label: <Width desk={COLUMNS.quality.desk} phone={COLUMNS.quality.phone} /> },
                { label: COLUMNS.needs, num: true },
              ]}
              rows={rows}
            />
          </div>
        ) : null}

        {ok ? (
          <div className="q2-own">
            <h3 className="q2-h">Check a print size</h3>
            <div className="q1-fields">
              {printField("w")}
              <span className="q1-x" aria-hidden="true">
                ×
              </span>
              {printField("h")}
            </div>
            <div className={typed ? "q2-own-res" : "q2-own-res is-empty"} aria-live="polite">
              {typed ? (
                <>
                  <span className="q1-k">{typedTitle(typed.inches, unit)}</span>
                  <span className="q2-big">
                    <b>{dpiCell(typed.dpi.dpi).phone}</b>
                  </span>
                  <QualityBadge level={LEVEL[typed.dpi.verdict]}>
                    {word(typed.dpi.verdict)}
                  </QualityBadge>
                  <span className="q2-need">{needsLine(typed.needs)}</span>
                </>
              ) : (
                <p className="q1-empty">
                  {printEmpty(r.print.status as "empty" | "half" | "error")}
                </p>
              )}
              {r.print.status === "empty" ? null : (
                <button
                  type="button"
                  className="q2-clear"
                  onClick={() => {
                    act({ type: "clearPrint" });
                    document.getElementById(`${id}-rw`)?.focus();
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
