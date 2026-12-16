"use client";

import { TEMPLATES } from "@framesizes/sizes";
import { useId } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { U } from "@/components/ui/u";
import { WidgetCard } from "@/components/ui/widget-card";
import { useUnit } from "@/lib/unit";
import { replaceSearch, useSearch } from "@/lib/url-state";

import { drawingLabel, FOOT, GAP_OPTIONS, groupOf, PLANNER, readout, WHERE } from "./answer";
import { GuideScene } from "./guide-scene";
import { type Gap, type Picks, readPicks, type Spot, writePicks } from "./picks";

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

/** Thumb box (60 × 40) and the room the group may fill in it. */
const TW = 60;
const TH = 40;
const pct = (n: number, of: number) => `${Math.round((n / of) * 10000) / 100}%`;

/** A template's frames scaled into the card's picture, as percent boxes. */
function thumb(layout: string) {
  const { frames, box } = groupOf({ layout, spot: "sofa", gap: 3 });
  const k = Math.min(52 / box.w, 32 / box.h);
  const ox = (TW - box.w * k) / 2;
  const oy = (TH - box.h * k) / 2;
  const top = box.y + box.h;
  return frames.map(({ rect: f }) => ({
    left: pct(ox + (f.x - box.x) * k, TW),
    top: pct(oy + (top - f.y - f.h) * k, TH),
    width: pct(f.w * k, TW),
    height: pct(f.h * k, TH),
  }));
}
const THUMBS = Object.fromEntries(TEMPLATES.map((t) => [t.id, thumb(t.id)]));

/**
 * G4's mini planner: the planner's five templates, above the 84 in sofa or on an open wall, at a 2 or
 * 3 in gap, drawn at true scale with the group's size, height and share of the sofa. The picks live
 * in the page's query; the server HTML is the default.
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-mini-planner-opens-on-one-big-two-on-each-side-above-the-sofa}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-visitor-picks-a-layout-a-spot-and-a-gap}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-picks-are-kept-in-the-pages-address}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-planner-link-opens-the-planners-start}
 * {@link openspec/specs/gallery-wall-guide/spec.md#requirement-the-mini-planner-fits-a-phone}
 */
export function MiniPlanner() {
  const picks = readPicks(useSearch());
  const unit = useUnit();
  const uid = useId();
  const set = (next: Picks) => replaceSearch(writePicks(next), ["layout", "spot", "gap"]);
  const a = readout(picks);

  return (
    <WidgetCard
      title="Try a layout before you buy"
      level={3}
      className="gg-mini"
      footer={<U in={FOOT.in} cm={FOOT.cm} />}
    >
      <fieldset className="gg-tpls">
        <legend className="gg-label">1 · Layout</legend>
        {TEMPLATES.map((t) => (
          <label key={t.id} className="gg-tpl">
            <input
              type="radio"
              name={`${uid}-layout`}
              value={t.id}
              checked={t.id === picks.layout}
              onChange={() => set({ ...picks, layout: t.id })}
            />
            <span className="gg-thumb" aria-hidden="true">
              {THUMBS[t.id]?.map((b, i) => (
                <i key={i} style={b} />
              ))}
            </span>
            <span className="gg-tpl-n">{t.name}</span>
          </label>
        ))}
      </fieldset>

      <div className="gg-row">
        <div className="gg-step">
          <span className="gg-label">2 · Where</span>
          <SegmentedControl<Spot>
            label="Where"
            className="gg-seg"
            options={[
              { value: "sofa", label: <U in={WHERE.in} cm={WHERE.cm} /> },
              { value: "open", label: <span className="whitespace-nowrap">Open wall</span> },
            ]}
            value={picks.spot}
            onChange={(spot) => set({ ...picks, spot })}
          />
        </div>
        <div className="gg-step">
          <span className="gg-label">3 · Gap between frames</span>
          <SegmentedControl
            label="Gap between frames"
            className="gg-seg"
            options={GAP_OPTIONS.map((g) => ({
              value: String(g.gap),
              label: <U in={g.in} cm={g.cm} />,
            }))}
            value={String(picks.gap)}
            onChange={(v) => set({ ...picks, gap: Number(v) as Gap })}
          />
        </div>
      </div>

      <div className="gg-app">
        <div className="gg-main">
          <GuideScene picks={picks} label={drawingLabel(picks, unit)} />
        </div>
        <div className="gg-side">
          <div className="gg-read" aria-live="polite">
            <p className="gg-read-t">
              <U in={a.heading.in} cm={a.heading.cm} />
            </p>
            <p className={`gg-fit font-mono${a.small ? " gg-small" : ""}`}>
              <U in={a.fit.in} cm={a.fit.cm} />
            </p>
            <dl className="gg-read-l">
              {a.rows.map((row) => (
                <div key={row.k}>
                  <dt>{row.k}</dt>
                  <dd>
                    <U in={row.v.in} cm={row.v.cm} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="gg-note">
              <U in={a.note.in} cm={a.note.cm} />
            </p>
          </div>
          <div className="gg-go">
            <a className="fs-btn fs-btn-secondary" href={PLANNER.href}>
              {PLANNER.text}
              <Arrow />
            </a>
            <span>{PLANNER.hint}</span>
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}
