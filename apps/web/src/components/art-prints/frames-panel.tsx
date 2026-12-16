import type { ArtPrint } from "@framesizes/sizes";

import { PageLink } from "@/components/site/page-link";
import { U } from "@/components/ui/u";

import { frames, NO_MAT, OWN_NOTE } from "./copy";

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/**
 * An open size's frames: its own size, the frames that take it with a mat, else a custom frame.
 * {@link openspec/specs/art-print-sizes/spec.md#requirement-an-open-size-names-the-frames-that-take-it}
 */
export function FramesPanel({ print }: { print: ArtPrint }) {
  const f = frames(print);
  return (
    <div className="ap-open">
      <div className="ap-fr">
        <span className="ap-k">Frame of its own size</span>
        {f.own ? (
          <>
            <span className="ap-frc ap-own">{f.own}</span>
            <span className="ap-note">{OWN_NOTE}</span>
          </>
        ) : (
          <span className="ap-frc ap-none">No ready-made frame</span>
        )}
      </div>
      <div className="ap-fr">
        <span className="ap-k">Frames with a mat</span>
        {f.custom ? (
          <p className="ap-cust">
            {NO_MAT} <U in={f.custom.in} cm={f.custom.cm} />
          </p>
        ) : (
          <ul className="ap-mats">
            {f.mats.map((m) => (
              <li key={m.frame}>
                <span className="ap-frc">{m.frame}</span>
                <span className="ap-bdr">
                  <b>
                    <U in={m.border.in} cm={m.border.cm} />
                  </b>
                  <span className="pf-line">
                    {m.preCut ? (
                      <span className="pf-badge pf-pre">
                        <CheckIcon />
                        Pre-cut mat
                      </span>
                    ) : null}
                    <span className="pf-note">
                      <U in={m.note.in} cm={m.note.cm} />
                    </span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="ap-links">
        <PageLink id="F5">Other mat widths: Frame and mat calculator</PageLink>
        <PageLink id="F6">Poster frame sizes</PageLink>
      </div>
    </div>
  );
}
