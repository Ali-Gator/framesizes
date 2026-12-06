import { CENTRE_LINE, hangPlace, MOULDING, WALL_HEIGHT } from "@framesizes/sizes";
import { ImageResponse } from "next/og";

import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const G3 = livePage("G3");

/** Pixels per inch: the wall, floor to an 8 ft ceiling, and the frame at one scale. */
const PX = 5.5;
const FLOOR = 630 - 40;
const CEILING = FLOOR - WALL_HEIGHT * PX;
const WALL_LEFT = 640;
const CENTRE = WALL_LEFT + (1200 - WALL_LEFT) / 2;
/** A 16x20 frame is 18 × 22 in outside. */
const OUTSIDE = { w: 18, h: 22 };
const DASH = 14;

// The guide's alt, distinct from every picture's label on the page.
export const alt = "16x20 frame at true scale on a wall, its centre 57 inches from the floor";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const placed = hangPlace({
  height: OUTSIDE.h,
  width: OUTSIDE.w,
  hanger: { kind: "one", drop: null },
  spot: { kind: "wall" },
  ceiling: WALL_HEIGHT,
});
if (!placed) throw new Error("The 16x20 frame does not hang on an open wall");
const frame = placed;

/** {@link openspec/specs/hanging-height/spec.md#scenario-head-values-in-the-server-html} */
export default function Image() {
  const line = FLOOR - CENTRE_LINE * PX;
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
        {G3.seo.h1}
      </div>
      <div style={{ display: "flex", height: 12, width: 240, background: "#ffc21a" }} />
      <div
        style={{
          position: "absolute",
          left: WALL_LEFT,
          top: CEILING,
          width: 1200 - WALL_LEFT,
          height: FLOOR - CEILING,
          background: "#e6e8e1",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: WALL_LEFT,
          top: FLOOR,
          width: 1200 - WALL_LEFT,
          height: 630 - FLOOR,
          background: "#9c6835",
          opacity: 0.55,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: WALL_LEFT,
          top: line - 2,
          width: 1200 - WALL_LEFT,
          display: "flex",
          gap: DASH,
        }}
      >
        {Array.from({ length: Math.ceil((1200 - WALL_LEFT) / (2 * DASH)) }, (_, i) => (
          <div key={i} style={{ display: "flex", width: DASH, height: 4, background: "#8a9089" }} />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: CENTRE + frame.x * PX,
          top: FLOOR - (frame.y + frame.h) * PX,
          width: frame.w * PX,
          height: frame.h * PX,
          display: "flex",
          background: "#14181c",
          padding: MOULDING * PX,
        }}
      >
        <div style={{ display: "flex", flex: 1, background: "#ffffff" }} />
      </div>
    </div>,
    { ...size, fonts: ogFonts },
  );
}
