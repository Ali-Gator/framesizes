"use client";

import { ROOMS } from "@framesizes/sizes";
import { useId, useState } from "react";

import { U } from "@/components/ui/u";
import { WidgetCard } from "@/components/ui/widget-card";

import {
  cards,
  DEFAULT_STATE,
  drawingLabel,
  FOOT,
  notFit,
  pickRoom,
  pickSize,
  PLANNER,
  readout,
  room,
  SIZE_QUESTION,
  sizeChip,
  type State,
} from "./answer";
import { RoomScene } from "./room-scene";

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);
const Info = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5" />
    <path d="M12 16h.01" />
  </svg>
);

/**
 * G2's ideas widget: a room and its size, the room drawn at true scale with the picked idea, the
 * readout, one radio card per offered idea and a line for each template that does not fit. One DOM;
 * CSS lays it out for a wide or a narrow card.
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-widget-opens-on-the-living-rooms-row-of-three}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-visitor-picks-a-room-and-its-size}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-readout-describes-the-picked-idea}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-offered-ideas-are-radio-cards}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-a-template-that-does-not-fit-says-why}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-widget-links-to-the-planners-start}
 * {@link openspec/specs/gallery-wall-ideas/spec.md#requirement-the-widget-lays-out-for-desktop-and-phone}
 */
export function GalleryIdeas() {
  const [s, set] = useState<State>(DEFAULT_STATE);
  const uid = useId();
  const r = room(s.room);
  const a = readout(s.room, s.size, s.idea);
  const offered = cards(s.room, s.size);
  const missing = notFit(s.room, s.size);

  return (
    <WidgetCard
      title="Gallery wall layout ideas that fit"
      className="gi"
      footer={<U in={FOOT.in} cm={FOOT.cm} />}
    >
      <div className="gi-controls">
        <div className="gi-step">
          <span className="mc-label" id={`${uid}-r`}>
            1 · Room
          </span>
          <div className="gi-rooms" role="group" aria-labelledby={`${uid}-r`}>
            {ROOMS.map((x) => (
              <button
                key={x.id}
                type="button"
                className="mc-chip pf-chip pf-cchip"
                aria-pressed={x.id === s.room}
                onClick={() => set(pickRoom(x.id))}
              >
                {x.name}
              </button>
            ))}
          </div>
        </div>
        <div className="gi-step">
          <span className="mc-label" id={`${uid}-s`}>
            2 · {SIZE_QUESTION[s.room]}
          </span>
          <div className="gi-sizes" role="group" aria-labelledby={`${uid}-s`}>
            {r.sizes.map((z) => {
              const c = sizeChip(s.room, z);
              return (
                <button
                  key={z.id}
                  type="button"
                  className="mc-chip pf-chip"
                  aria-pressed={z.id === s.size}
                  onClick={() => set(pickSize(s, z.id))}
                >
                  <span className="pf-chip-n font-mono">
                    <U in={c.main.in} cm={c.main.cm} />
                  </span>{" "}
                  <span className="pf-chip-s">
                    <U in={c.sub.in} cm={c.sub.cm} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="gi-app">
        <div className="gi-main">
          <RoomScene
            room={s.room}
            size={s.size}
            idea={s.idea}
            label={drawingLabel(s.room, s.size, s.idea)}
          />
          <div className="gi-read" aria-live="polite">
            <h3 className="gi-read-t">{a.heading}</h3>
            <p className="gi-fit font-mono">
              <U in={a.fit.in} cm={a.fit.cm} />
            </p>
            <dl className="gi-read-l">
              {a.rows.map((row) => (
                <div key={row.k}>
                  <dt>{row.k}</dt>
                  <dd>
                    <U in={row.v.in} cm={row.v.cm} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="gi-go">
            <a className="fs-btn fs-btn-secondary" href={PLANNER.href}>
              {PLANNER.text}
              <Arrow />
            </a>
            <span>{PLANNER.hint}</span>
          </div>
        </div>

        <div className="gi-side">
          <fieldset className="gi-cards">
            <legend className="mc-label">
              3 · Ideas that fit ({offered.length} of {r.templates.length})
            </legend>
            {offered.map((c) => (
              <label key={c.id} className="gi-card">
                <input
                  type="radio"
                  name={`${uid}-idea`}
                  checked={c.id === s.idea}
                  onChange={() => set({ ...s, idea: c.id })}
                  aria-label={c.radio}
                />
                <RoomScene room={s.room} size={s.size} idea={c.id} thumb decorative />
                <span className="gi-card-t">
                  <span className="gi-card-n">{c.name}</span>
                  <span className="gi-card-s">{c.label}</span>
                  <span className="gi-card-s">
                    <U in={c.size.in} cm={c.size.cm} />
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          {missing.map((n) => (
            <p key={n.name} className="gi-none">
              <Info />
              <span>
                <b>{n.name}</b> does not fit: <U in={n.why.in} cm={n.why.cm} />.
              </span>
            </p>
          ))}
        </div>
      </div>
    </WidgetCard>
  );
}
