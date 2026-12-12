import { DEMO_ROOM, MOULDING, WALL_HEIGHT } from "@framesizes/sizes";
import { ImageResponse } from "next/og";

import { groupOf } from "@/components/gallery-guide/answer";
import { DEFAULT_PICKS } from "@/components/gallery-guide/picks";
import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const G4 = livePage("G4");

/** Pixels per inch: the wall, the sofa and the frames at one scale. */
const PX = 5.5;
const FLOOR = 630 - 40;
const CEILING = FLOOR - WALL_HEIGHT * PX;
const WALL_LEFT = 640;
/** Wall inches to image pixels, the sofa's centre at the wall's centre. */
const { sofa } = DEMO_ROOM;
const CENTRE = WALL_LEFT + (1200 - WALL_LEFT) / 2;
const px = (x: number) => CENTRE + (x - (sofa.x + sofa.w / 2)) * PX;
const py = (y: number) => FLOOR - y * PX;
const { frames } = groupOf(DEFAULT_PICKS);

// Distinct from every picture's label on the page.
export const alt = "One 18x24 and four 8x10 frames at true scale above a sofa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const box = (x: number, y: number, w: number, h: number) => ({
  position: "absolute" as const,
  left: px(x),
  top: py(y + h),
  width: w * PX,
  height: h * PX,
});

/** {@link openspec/specs/gallery-wall-guide/spec.md#scenario-head-values-in-the-server-html} */
export default function Image() {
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
        {G4.seo.h1}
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
      {/* The sofa: seat and back, two arms and two legs. */}
      <div
        style={{
          ...box(sofa.x, 12, sofa.w, sofa.h - 12),
          display: "flex",
          background: "#3b4148",
          borderRadius: 12,
        }}
      />
      <div
        style={{
          ...box(sofa.x, 6, 7, 19),
          display: "flex",
          background: "#3b4148",
          borderRadius: 10,
        }}
      />
      <div
        style={{
          ...box(sofa.x + sofa.w - 7, 6, 7, 19),
          display: "flex",
          background: "#3b4148",
          borderRadius: 10,
        }}
      />
      <div
        style={{
          ...box(sofa.x + 3, 6, sofa.w - 6, 14),
          display: "flex",
          background: "#4a5159",
          borderRadius: 8,
        }}
      />
      <div style={{ ...box(sofa.x + 4, 0, 2.4, 6), display: "flex", background: "#14181c" }} />
      <div
        style={{ ...box(sofa.x + sofa.w - 6.4, 0, 2.4, 6), display: "flex", background: "#14181c" }}
      />
      {frames.map(({ rect: f }) => (
        <div
          key={`${f.x} ${f.y}`}
          style={{
            ...box(f.x, f.y, f.w, f.h),
            display: "flex",
            background: "#14181c",
            padding: MOULDING * PX,
          }}
        >
          <div style={{ display: "flex", flex: 1, background: "#ffffff" }} />
        </div>
      ))}
    </div>,
    { ...size, fonts: ogFonts },
  );
}
