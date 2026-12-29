import type { Size } from "@framesizes/sizes";
import { ImageResponse } from "next/og";

import { FACTS } from "@/components/change-dpi/copy";
import { SAMPLE } from "@/components/dpi-checker/state";
import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const Q3 = livePage("Q3");
const at = (dpi: number): Size => ({ w: SAMPLE.width / dpi, h: SAMPLE.height / dpi });
const AT_72 = { ...at(72), label: `72 DPI · ${FACTS.at72.in}` };
const AT_300 = { ...at(300), label: `300 DPI · ${FACTS.at300.in}` };

/** Pixels per inch: both prints at one scale. */
const PX = 9;
const RIGHT = 72;
const BOTTOM = 72;
const LEFT = 1200 - RIGHT - AT_72.w * PX;
const BASE = 630 - BOTTOM;

export const alt =
  "A 4032 × 3024 px photo as a print at 72 DPI and at 300 DPI, compared at the same scale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A print from the drawing's shared bottom-left corner. */
function Print({ w, h, fill, dashed }: Size & { fill: string; dashed?: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        left: LEFT,
        top: BASE - h * PX,
        width: w * PX,
        height: h * PX,
        display: "flex",
        background: fill,
        border: `3px ${dashed ? "dashed" : "solid"} #14181c`,
      }}
    />
  );
}

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", fontSize: 26 }}>
      {children}
    </div>
  );
}

/**
 * {@link openspec/specs/change-dpi/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/change-dpi/spec.md#scenario-the-social-image}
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
      <div style={{ fontSize: 68, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 500 }}>
        {Q3.seo.h1}
      </div>
      <div style={{ display: "flex", height: 12, width: 240, background: "#ffc21a" }} />
      <Print w={AT_72.w} h={AT_72.h} fill="#ffe9a8" dashed />
      <Print w={AT_300.w} h={AT_300.h} fill="#ffc21a" />
      <Label x={LEFT + 16} y={BASE - AT_72.h * PX + 12}>
        {AT_72.label}
      </Label>
      <Label x={LEFT + AT_300.w * PX + 16} y={BASE - AT_300.h * PX + 8}>
        {AT_300.label}
      </Label>
    </div>,
    { ...size, fonts: ogFonts },
  );
}
