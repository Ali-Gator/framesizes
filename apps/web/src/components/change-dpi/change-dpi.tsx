"use client";

import { DPI_PRESETS, dpiFormat, setStoredDpi, type Size, storedDpi } from "@framesizes/sizes";
import Link from "next/link";
import { type CSSProperties, useEffect, useId, useReducer, useRef } from "react";

import { ERROR_SUB, PRIVACY, readingText } from "@/components/dpi-checker/copy";
import { SAMPLE } from "@/components/dpi-checker/state";
import { save } from "@/components/frame-mockup/export";
import { Button } from "@/components/ui/button";
import { ImageDrop } from "@/components/ui/image-drop";
import { U } from "@/components/ui/u";
import { useImageFile } from "@/components/ui/use-image-file";
import { replaceSearch, useSearch } from "@/lib/url-state";

import {
  beforeDpi,
  changeLine,
  chosenLine,
  downloadLabel,
  BOXES,
  drawn,
  errorText,
  fileName,
  isRefusal,
  noteText,
  pixelText,
  sampleLine,
  sizeOf,
  storedText,
} from "./copy";
import { KEYS, ownQuery, readQuery, writeQuery } from "./query";
import { type Action, INITIAL, read, reducer } from "./state";

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mk-icon">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const AlertIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);
const WaitIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mk-icon">
    <path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4" />
  </svg>
);
const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="mk-icon">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
  </svg>
);

const Length = ({ inches }: { inches: Size }) => {
  const size = sizeOf(inches);
  return <U in={size.in} cm={size.cm} />;
};

/**
 * One print drawn at the scale both share; the container query picks the width's pair. The cap is
 * its share of the column, so in a column narrower than the box both prints shrink alike.
 */
function Print({ url, size }: { url: string; size: { desk: Size; phone: Size } }) {
  const style = {
    "--dw": `${size.desk.w}px`,
    "--dmax": `${(size.desk.w / BOXES.desk.w) * 100}%`,
    "--dr": `${size.desk.w} / ${size.desk.h}`,
    "--pw": `${size.phone.w}px`,
    "--pmax": `${(size.phone.w / BOXES.phone.w) * 100}%`,
    "--pr": `${size.phone.w} / ${size.phone.h}`,
  } as CSSProperties;
  return (
    <span className="q3-print" style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL or the drawn sample */}
      <img src={url} alt="" />
    </span>
  );
}

/**
 * Q3's widget: a picked JPEG or PNG, a new DPI, the print size its file says before and after, and
 * the same image to download with that DPI stored. One DOM for both layouts; a container query at
 * 48 rem makes the desktop grid.
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-widget-opens-on-the-sample-photo-at-300-dpi}
 * {@link openspec/specs/change-dpi/spec.md#requirement-a-picked-image-replaces-the-one-shown}
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-visitors-image-stays-on-the-device}
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-widget-lays-out-by-width}
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-widget-is-accessible}
 */
export function ChangeDpi() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const id = useId();
  const search = useSearch();
  /** The state as of the last action, for reads that end after a render. */
  const current = useRef(state);
  function act(action: Action) {
    current.current = reducer(current.current, action);
    dispatch(action);
  }

  // The page's own query, as last written or opened. Only a DPI change writes it, so a read or a
  // download that ends after the visitor left never touches the next page's address.
  const known = useRef("");
  function setDpi(action: Extract<Action, { type: "preset" | "other" }>) {
    act(action);
    const q = writeQuery(current.current);
    if (q === undefined) return;
    known.current = q;
    replaceSearch(q, KEYS);
  }
  // A shared link, a reload or a soft navigation sets the DPI; a picked file stays.
  // {@link openspec/specs/change-dpi/spec.md#scenario-opening-a-shared-link}
  useEffect(() => {
    const theirs = ownQuery(search);
    if (theirs === known.current) return;
    const action: Action = { type: "load", dpi: readQuery(search) };
    current.current = reducer(current.current, action);
    dispatch(action);
    known.current = writeQuery(current.current) ?? "";
    if (known.current !== theirs) replaceSearch(known.current, KEYS);
  }, [search]);

  // The newest pick wins: `useImageFile` drops an older decode, and `ticket` drops a read of the
  // bytes that ends after a newer pick, a return to the sample or the visitor leaving the page.
  const ticket = useRef(0);
  const picked = useRef<File | null>(null);
  useEffect(() => () => void ticket.current++, []);
  const { pick, cancel } = useImageFile(
    state.source.kind === "file" ? state.source.url : undefined,
    {
      reading: () => act({ type: "reading", bytes: picked.current?.size ?? 0 }),
      failed: (kind) => act({ type: "failed", kind }),
      loaded: (image) => void take(image, picked.current as File),
    },
  );
  /**
   * The whole file is read and one write tried before it is shown, so a file that cannot be
   * downloaded never replaces the last good one.
   * {@link openspec/specs/change-dpi/spec.md#requirement-a-file-the-page-cannot-change-is-refused-at-the-pick}
   */
  async function take(
    image: { url: string; width: number; height: number; name: string },
    file: File,
  ) {
    const mine = ticket.current;
    let bytes: Uint8Array | undefined;
    try {
      bytes = new Uint8Array(await file.arrayBuffer());
    } catch {
      // Refused below, as a file the browser cannot open.
    }
    if (mine !== ticket.current) {
      URL.revokeObjectURL(image.url);
      return;
    }
    const format = bytes && dpiFormat(bytes);
    // Whether a file can be changed does not depend on the DPI: any one answers for all.
    if (!bytes || !format || !setStoredDpi(bytes, 300)) {
      URL.revokeObjectURL(image.url);
      act({ type: "failed", kind: !bytes ? "decode" : !format ? "format" : "locked" });
      return;
    }
    act({ type: "loaded", file: { ...image, format, stored: storedDpi(bytes) ?? "none", file } });
  }
  async function choose(file: File | undefined) {
    if (!file) return;
    const mine = ++ticket.current;
    // Now, not at `pick`: an older decode must not end between and pair with this file.
    cancel();
    let typed = file;
    // A browser names a type by the extension: with none, the first bytes tell.
    // {@link openspec/specs/change-dpi/spec.md#scenario-a-file-with-no-extension}
    if (file.type === "") {
      const head = await file
        .slice(0, 8)
        .arrayBuffer()
        .catch(() => new ArrayBuffer(0));
      if (mine !== ticket.current) return;
      const format = dpiFormat(new Uint8Array(head));
      if (format) typed = new File([file], file.name, { type: `image/${format}` });
    }
    picked.current = typed;
    void pick(typed);
  }
  function backToSample() {
    ticket.current++;
    cancel();
    act({ type: "sample" });
  }

  const job = useRef(0);
  /** {@link openspec/specs/change-dpi/spec.md#requirement-the-download-is-the-same-image-with-the-new-dpi} */
  async function download() {
    const { source } = current.current;
    const { dpi } = read(current.current);
    if (source.kind !== "file" || dpi === undefined) return;
    const mine = ++job.current;
    act({ type: "saving", state: "making" });
    let result: "done" | "failed" = "failed";
    try {
      const bytes = setStoredDpi(new Uint8Array(await source.file.arrayBuffer()), dpi);
      if (bytes) {
        const type = `image/${source.format}`;
        save(new Blob([bytes], { type }), fileName(source.name, dpi, source.format));
        result = "done";
      }
    } catch {
      // The file moved or its drive went: the line says so.
    }
    // A change or a newer download since the click: this one's end says nothing.
    if (mine === job.current && current.current.saving === "making")
      act({ type: "saving", state: result });
  }

  const r = read(state);
  const { source, note, saving } = state;
  const { dpi, before, after } = r;
  const sample = source.kind === "sample";
  const url = sample ? SAMPLE.url : source.url;
  const prints = drawn(before, after);
  const px = `${pixelText(r.pixels)} px`;
  const change = dpi === undefined ? undefined : changeLine(source, r.stored, dpi);
  const use = dpi === undefined ? undefined : chosenLine(dpi, r.grouped ? state.other : undefined);

  const status = state.reading ? (
    <p className="mk-wait">
      <WaitIcon />
      {readingText(state.reading.mb)}
    </p>
  ) : note && isRefusal(note) ? (
    <p className="mk-err">
      <AlertIcon className="mk-icon" />
      <span>
        {noteText(note, dpi)} <small>{ERROR_SUB}</small>
      </span>
    </p>
  ) : note ? (
    <p className="mk-note">
      <CheckIcon />
      <span>{noteText(note, dpi)}</span>
    </p>
  ) : null;

  const outcome = () => {
    if (sample) return null;
    if (dpi === undefined)
      return <p className="q3-as">The download is ready once the DPI is fixed.</p>;
    const name = fileName(source.name, dpi, source.format);
    switch (saving) {
      case "making":
        return (
          <p className="mk-wait">
            <WaitIcon />
            Writing the new DPI. Every pixel stays.
          </p>
        );
      case "done":
        return (
          <p className="mk-saved">
            <CheckIcon />
            <span>
              Saved <span className="q3-name">{name}</span>
            </span>
          </p>
        );
      case "failed":
        return (
          <p className="mk-err">
            <AlertIcon className="mk-icon" />
            <span>
              Your browser could not save the file. Try again.{" "}
              <small>Your image and DPI stay.</small>
            </span>
          </p>
        );
      default:
        return (
          <p className="q3-as">
            Saves as <span className="q3-name">{name}</span>. Your original stays as it is.
          </p>
        );
    }
  };

  return (
    <section className="fs-widget q2 q3" aria-label="Change the DPI of an image">
      <div className="q2-in">
        <ImageDrop
          busy={Boolean(state.reading)}
          onFile={(file) => void choose(file)}
          label={sample ? "Choose a photo" : "Choose another photo"}
          variant={sample ? "primary" : "secondary"}
          privacy={PRIVACY}
        />

        <div className="q2-side">
          <div className="q2-file">
            <span className="q2-thumb">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL or the drawn sample */}
              <img src={url} alt="" />
            </span>
            <span className="q2-file-k">
              <span className="mk-art-t">{sample ? "Sample photo" : source.name}</span>
              <span className="mk-art-s">{px}</span>
              <span className="q2-stored">
                {storedText(r.stored)}
                {before ? (
                  <>
                    {" "}
                    That prints at{" "}
                    <span className="q1-mono">
                      <Length inches={before} />
                    </span>
                    .
                  </>
                ) : null}
              </span>
            </span>
            {sample ? null : (
              <Button variant="ghost" onClick={backToSample}>
                Use the sample again
              </Button>
            )}
          </div>
          <div className="q2-status" aria-live="polite">
            {status}
          </div>
        </div>

        <div className="q3-body">
          <div className="q1-dpi">
            <span className="mc-label" id={`${id}-dl`}>
              New DPI
            </span>
            <div className="q1-row" role="group" aria-labelledby={`${id}-dl`}>
              {DPI_PRESETS.map((p) => (
                <button
                  key={p.dpi}
                  type="button"
                  className={p.desktopOnly ? "mc-chip q1-chip q1-dk" : "mc-chip q1-chip"}
                  aria-pressed={r.pressed === p.dpi}
                  onClick={() => setDpi({ type: "preset", dpi: p.dpi })}
                >
                  {p.dpi}
                </button>
              ))}
              <div className="q1-other mc-in">
                <input
                  className="mc-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Other DPI"
                  placeholder="Other"
                  value={state.other}
                  aria-invalid={r.error ? true : undefined}
                  aria-describedby={`${id}-dd`}
                  onChange={(e) => setDpi({ type: "other", text: e.target.value })}
                />
                <span className="mc-suf" aria-hidden="true">
                  dpi
                </span>
              </div>
            </div>
            {r.error ? (
              <span className="mc-error" id={`${id}-dd`}>
                <AlertIcon />
                {errorText(r.error)}
              </span>
            ) : use ? (
              <p className="q1-use" id={`${id}-dd`}>
                <b>{use.key}</b> {use.text}
              </p>
            ) : null}
          </div>

          <div className="q3-cmp" aria-live="polite">
            <div className="q3-cmp-h">
              <span className="q1-k">Print size in the file</span>
              {before && after ? (
                <span className="q3-scale">
                  <span className="q2-dk">Drawn at one scale</span>
                  <span className="q2-ph">To one scale</span>
                </span>
              ) : null}
            </div>
            <div className="q3-two">
              <div className="q3-draw" aria-hidden="true">
                {prints.before ? (
                  <Print url={url} size={prints.before} />
                ) : (
                  <span className="q3-noprint">No size to draw</span>
                )}
              </div>
              <div className="q3-draw" aria-hidden="true">
                {prints.after ? (
                  <Print url={url} size={prints.after} />
                ) : (
                  <span className="q3-noprint">Waiting for a DPI</span>
                )}
              </div>
              <div className="q3-end">
                <span className="q1-k">Before</span>
                <span className="q3-dpi">{beforeDpi(r.stored)}</span>
                {before ? (
                  <span className="q3-size">
                    <Length inches={before} />
                  </span>
                ) : (
                  <span className="q3-size is-t">No print size</span>
                )}
              </div>
              <div className={after ? "q3-end is-after" : "q3-end is-after is-wait"}>
                <span className="q1-k">After</span>
                <span className="q3-dpi">{dpi ?? "–"} DPI</span>
                {after ? (
                  <span className="q3-size">
                    <Length inches={after} />
                  </span>
                ) : (
                  <span className="q3-size is-t">Fix the DPI first</span>
                )}
              </div>
            </div>
            <p className="q3-px">
              <b>{px}</b> <span>before and after</span>
            </p>
          </div>

          <div className="q3-out">
            <div className="q3-shape" aria-live="polite">
              {change?.shape ? (
                <p className="mk-note">
                  <AlertIcon className="mk-icon" />
                  <span>{change.shape}</span>
                </p>
              ) : null}
            </div>
            {change ? (
              <p className="q3-line">
                <b>{change.lines[0]}</b> {change.lines[1] ? `${change.lines[1]} ` : null}
                The <Link href="/dpi-checker">DPI checker</Link> shows what the pixels are enough
                for.
              </p>
            ) : null}
            {sample ? (
              <p className="q3-pick">{sampleLine(dpi)}</p>
            ) : (
              <div className="q3-dl">
                <Button
                  className="q3-get"
                  disabled={dpi === undefined || saving === "making" || Boolean(state.reading)}
                  onClick={() => void download()}
                >
                  <DownloadIcon />
                  {downloadLabel(dpi, saving === "making")}
                </Button>
                <div aria-live="polite">{outcome()}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
