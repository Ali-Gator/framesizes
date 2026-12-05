import { MOULDING, type Rect, roomIdeas } from "@framesizes/sizes";
import { ImageResponse } from "next/og";

import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const G2 = livePage("G2");

/** Pixels per inch: the sofa and the frames at one scale. */
const PX = 6;
const FLOOR = 630 - 72;
const CENTRE = 1200 - 64 - 252;

// The guide's true-scale formula, distinct from every picture's label on the page.
export const alt = "Three 16x20 frames at true scale above a three-seat sofa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const room = roomIdeas("living", "sofa");
const row = room?.ideas.find((i) => i.template === "row3");
if (!room?.piece || !row) throw new Error("The living room has no Row of three");
const SOFA = room.piece;
const FRAMES = row.frames.map((f) => f.rect);

/** An engine rect (inches, `y` up from the floor) as absolute pixels. */
const place = ({ x, y, w, h }: Rect) => ({
  position: "absolute" as const,
  left: CENTRE + x * PX,
  top: FLOOR - (y + h) * PX,
  width: w * PX,
  height: h * PX,
});

/** {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-head-values-in-the-server-html} */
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
      <div style={{ fontSize: 64, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 480 }}>
        {G2.seo.h1}
      </div>
      <div style={{ display: "flex", height: 12, width: 240, background: "#ffc21a" }} />
      <div
        style={{
          position: "absolute",
          left: 600,
          top: FLOOR,
          width: 600,
          height: 630 - FLOOR,
          background: "#9c6835",
          opacity: 0.55,
        }}
      />
      <div style={{ ...place(SOFA), background: "#7e847c", borderRadius: 18 }} />
      {FRAMES.map((r) => (
        <div
          key={r.x}
          style={{
            ...place(r),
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
