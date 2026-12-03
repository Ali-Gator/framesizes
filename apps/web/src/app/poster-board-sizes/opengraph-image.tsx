import { boardPanels, POSTER_BOARDS } from "@framesizes/sizes";
import { ImageResponse } from "next/og";

import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const P2 = livePage("P2");

/** Pixels per inch: all eight boards at one scale. */
const PX = 10;
const RIGHT = 64;
const BOTTOM = 72;
const LABELLED = new Set(["14x22", "22x28", "48x36"]);
const WIDEST = Math.max(...POSTER_BOARDS.map((b) => b.w));

// The guide's size chart formula for P2's image.
export const alt = "Poster board sizes chart from 14x22 to 48x36 inches";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A board as an outline from the drawing's shared bottom-left corner; a tri-fold dashed at its folds. */
function Outline({ id, w, h, kind }: (typeof POSTER_BOARDS)[number]) {
  const left = 1200 - RIGHT - WIDEST * PX;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 630 - BOTTOM - h * PX,
        width: w * PX,
        height: h * PX,
        display: "flex",
        border: `3px solid ${id === "22x28" ? "#14181c" : "#8a8f86"}`,
        background: id === "22x28" ? "rgba(255, 194, 26, 0.35)" : "transparent",
        padding: "8px 12px",
        fontSize: 26,
      }}
    >
      {LABELLED.has(id) ? id : ""}
      {kind === "tri-fold"
        ? boardPanels({ w, h, kind })
            .slice(1)
            .map((p) => (
              <div
                key={p.x}
                style={{
                  position: "absolute",
                  left: p.x * PX - 3,
                  top: 0,
                  height: h * PX - 6,
                  borderLeft: "3px dashed #8a8f86",
                }}
              />
            ))
        : null}
    </div>
  );
}

/** {@link openspec/specs/poster-board-sizes/spec.md#scenario-the-head-of-the-page} */
export default function Image() {
  // Largest first, so the smaller outlines sit on top.
  const boards = [...POSTER_BOARDS].sort((a, b) => b.w * b.h - a.w * a.h);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        padding: "72px 64px",
        background: "#f3f4ef",
        color: "#14181c",
        fontFamily: "Schibsted Grotesk",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <LogoMark size={80} />
        <div style={{ fontSize: 48, letterSpacing: "-0.03em" }}>framesizes</div>
      </div>
      <div style={{ fontSize: 64, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 520 }}>
        {P2.seo.h1}
      </div>
      <div style={{ display: "flex", height: 12, width: 240, background: "#ffc21a" }} />
      {boards.map((b) => (
        <Outline key={b.id} {...b} />
      ))}
    </div>,
    { ...size, fonts: ogFonts },
  );
}
