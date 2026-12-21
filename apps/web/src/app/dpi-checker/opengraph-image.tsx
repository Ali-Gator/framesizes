import { printDpi, type Verdict, VERDICTS, writeDpi } from "@framesizes/sizes";
import { ImageResponse } from "next/og";

import { LogoMark } from "@/components/site/logo-mark";
import { ogFonts } from "@/lib/og-font";
import { livePage } from "@/lib/site-map";

const Q2 = livePage("Q2");
const PHOTO = { w: 4032, h: 3024 };
/** The badge tokens (globals.css), as ImageResponse reads no CSS variables. */
const INK: Record<Verdict, { line: string; fill: string }> = {
  close: { line: "#0b6e80", fill: "#ddf1f4" },
  far: { line: "#8a5a00", fill: "#fcefd2" },
  soft: { line: "#a93a0b", fill: "#fce6da" },
};

/** 8x10, 16x20 and 24x36 turned landscape like the photo, largest first, each with its DPI. */
const PRINTS = [
  { w: 24, h: 36 },
  { w: 16, h: 20 },
  { w: 8, h: 10 },
].map((size) => {
  const r = printDpi(PHOTO, size);
  if (!r) throw new Error("no DPI for the social image");
  return {
    w: r.print.w,
    h: r.print.h,
    dpi: writeDpi(r.dpi),
    word: VERDICTS.find((v) => v.id === r.verdict)?.word ?? "",
    ink: INK[r.verdict],
  };
});

/** Pixels per inch: all three prints at one scale, from one bottom-left corner. */
const PX = 16;
const RIGHT = 56;
const BOTTOM = 56;
const LEFT = 1200 - RIGHT - (PRINTS[0]?.w ?? 0) * PX;
const BASE = 630 - BOTTOM;

export const alt = "A 4032 × 3024 px photo at 8x10, 16x20 and 24x36: 378, 189 and 112 DPI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * {@link openspec/specs/dpi-checker/spec.md#scenario-the-head-of-the-page}
 * {@link openspec/specs/dpi-checker/spec.md#scenario-the-social-image}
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
        padding: "64px 56px",
        background: "#f3f4ef",
        color: "#14181c",
        fontFamily: "Schibsted Grotesk",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <LogoMark size={80} />
        <div style={{ fontSize: 48, letterSpacing: "-0.03em" }}>framesizes</div>
      </div>
      <div style={{ fontSize: 68, lineHeight: 1.04, letterSpacing: "-0.03em", maxWidth: 440 }}>
        {Q2.seo.h1}
      </div>
      <div style={{ display: "flex", fontSize: 26, color: "#5b6168" }}>
        A 4032 × 3024 px phone photo
      </div>
      {PRINTS.map((p) => (
        <div
          key={p.w}
          style={{
            position: "absolute",
            left: LEFT,
            top: BASE - p.h * PX,
            width: p.w * PX,
            height: p.h * PX,
            display: "flex",
            flexDirection: "column",
            padding: "10px 12px",
            background: p.ink.fill,
            border: `4px solid ${p.ink.line}`,
            color: p.ink.line,
            fontSize: 18,
            lineHeight: 1.2,
          }}
        >
          <div style={{ display: "flex", fontSize: 22 }}>{p.dpi}</div>
          <div style={{ display: "flex" }}>{p.word}</div>
        </div>
      ))}
    </div>,
    { ...size, fonts: ogFonts },
  );
}
