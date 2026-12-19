import { ImageResponse } from "next/og";

import { bothUnits } from "@/components/pixels-inches/copy";
import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const Q1 = livePage("Q1");
const FILE = { w: 1800, h: 600 };
const AT_300 = { w: FILE.w / 300, h: FILE.h / 300, label: `300 DPI · ${bothUnits(FILE, 300).in}` };
const AT_72 = { w: FILE.w / 72, h: FILE.h / 72, label: `72 DPI · ${bothUnits(FILE, 72).in}` };

/** Pixels per inch: both prints at one scale. */
const PX = 22;
const RIGHT = 96;
const BOTTOM = 72;
const LEFT = 1200 - RIGHT - AT_72.w * PX;
const BASE = 630 - BOTTOM;

export const alt = "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A print from the drawing's shared bottom-left corner. */
function Print({ w, h, fill, dashed }: { w: number; h: number; fill: string; dashed?: boolean }) {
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
 * {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-social-image}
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
      <div style={{ fontSize: 68, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 640 }}>
        {Q1.seo.h1}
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
