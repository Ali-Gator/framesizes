import { ImageResponse } from "next/og";

import { chartPoster } from "@/components/poster-sizes/state";
import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const P1 = livePage("P1");
const SMALL = chartPoster("18x24");
const LARGE = chartPoster("24x36");

/** Pixels per inch: both posters at one scale. */
const PX = 13;
const RIGHT = 64;
const BOTTOM = 72;

// The guide's alt formula for P1's image.
export const alt = `${SMALL.id} and ${LARGE.id} posters compared at the same scale`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A poster from the drawing's shared bottom-left corner, its name at its top edge. */
function Poster({
  w,
  h,
  name,
  fill,
  dashed,
}: {
  w: number;
  h: number;
  name: string;
  fill: string;
  dashed?: boolean;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 1200 - RIGHT - LARGE.w * PX,
        top: 630 - BOTTOM - h * PX,
        width: w * PX,
        height: h * PX,
        display: "flex",
        padding: "12px 16px",
        background: fill,
        border: `3px ${dashed ? "dashed" : "solid"} #14181c`,
        fontSize: 32,
      }}
    >
      {name}
    </div>
  );
}

/** {@link openspec/specs/poster-sizes/spec.md#scenario-the-head-of-the-page} */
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
      <div style={{ fontSize: 68, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 640 }}>
        {P1.seo.h1}
      </div>
      <div style={{ display: "flex", height: 12, width: 240, background: "#ffc21a" }} />
      <Poster w={LARGE.w} h={LARGE.h} name={LARGE.id} fill="#ffe9a8" dashed />
      <Poster w={SMALL.w} h={SMALL.h} name={SMALL.id} fill="#ffc21a" />
    </div>,
    { ...size, fonts: ogFonts },
  );
}
