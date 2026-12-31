import { ImageResponse } from "next/og";

import { SamplePicture } from "@/components/canvas-sizes/sample-picture";
import { canvas } from "@/components/canvas-sizes/state";
import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const C1 = livePage("C1");
const SMALL = canvas("16x20");
const LARGE = canvas("24x36");

/** Pixels per inch: both canvases at one scale. */
const PX = 13;
const RIGHT = 64;
const BOTTOM = 72;

// The guide's alt formula for C1's image.
export const alt = `${SMALL.id} and ${LARGE.id} canvases compared at the same scale`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A canvas from the drawing's shared bottom-left corner, its name on a tag at its top edge. */
function Canvas({ w, h, name }: { w: number; h: number; name: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 1200 - RIGHT - LARGE.w * PX,
        top: 630 - BOTTOM - h * PX,
        width: w * PX,
        height: h * PX,
        display: "flex",
        border: "3px solid #14181c",
      }}
    >
      <svg width={w * PX - 6} height={h * PX - 6} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* Called, not rendered: next/og takes only plain SVG elements inside an svg. */}
        {SamplePicture({ width: w * PX - 6, height: h * PX - 6 })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 12,
          top: 12,
          padding: "2px 12px",
          background: "#ffffff",
          border: "2px solid #14181c",
          fontSize: 30,
        }}
      >
        {name}
      </div>
    </div>
  );
}

/** {@link openspec/specs/canvas-sizes/spec.md#scenario-the-social-image} */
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
      <div style={{ fontSize: 80, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 640 }}>
        {C1.seo.h1}
      </div>
      <div style={{ display: "flex", height: 12, width: 240, background: "#ffc21a" }} />
      <Canvas w={LARGE.w} h={LARGE.h} name={LARGE.id} />
      <Canvas w={SMALL.w} h={SMALL.h} name={SMALL.id} />
    </div>,
    { ...size, fonts: ogFonts },
  );
}
