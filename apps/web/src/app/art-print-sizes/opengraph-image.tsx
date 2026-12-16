import { ImageResponse } from "next/og";

import { artPrint } from "@/components/art-prints/copy";
import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const PH2 = livePage("PH2");
const SMALL = artPrint("8x12");
const LARGE = artPrint("24x36");

/** Pixels per inch: both prints at one scale. */
const PX = 14;
const RIGHT = 96;
const BOTTOM = 72;

// The guide's comparison alt formula for PH2's image.
export const alt = `${SMALL.id} and ${LARGE.id} art prints compared at the same scale`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A print from the drawing's shared bottom-left corner, its name at its top edge. */
function Print({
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
        fontSize: 28,
      }}
    >
      {name}
    </div>
  );
}

/**
 * {@link openspec/specs/art-print-sizes/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/art-print-sizes/spec.md#scenario-the-social-image}
 */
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
      <div style={{ fontSize: 68, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 600 }}>
        {PH2.seo.h1}
      </div>
      <div style={{ display: "flex", height: 12, width: 240, background: "#ffc21a" }} />
      <Print w={LARGE.w} h={LARGE.h} name={LARGE.id} fill="#ffe9a8" dashed />
      <Print w={SMALL.w} h={SMALL.h} name={SMALL.id} fill="#ffc21a" />
    </div>,
    { ...size, fonts: ogFonts },
  );
}
