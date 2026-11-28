import { Mark, Marker } from "./edge-pin-picture";

/**
 * Opera's own labels, copied from Opera 141 on macOS (2026-11-28, on X1 at framesizes.app). Opera
 * publishes no translations to copy from, so they stay English in every language and are marked
 * `lang="en"` (canvas Q2 A).
 * {@link openspec/specs/extension-site/spec.md#requirement-operas-drawings-keep-operas-english-labels}
 */
export const OPERA_LABELS = {
  extensions: "Extensions",
  access: "Access requested",
  accessText: "To give an extension access to this site, click it.",
  manage: "Manage Extensions",
  copyImage: "Copy Image",
  inspect: "Inspect Element",
} as const;

const W = 880;
const INK = "#1f1f1f";
const GREY = "#4a4f57";

/** Opera's extensions cube, centred on `cx`; symmetric, so it is never mirrored. */
function Cube({ cx }: { cx: number }) {
  return (
    <g
      className="po-cube"
      fill="none"
      stroke={INK}
      strokeWidth="1.5"
      strokeLinejoin="round"
      transform={`translate(${cx - 662} 0)`}
    >
      <path d="M662 52 l8 4.5 v9 l-8 4.5 l-8 -4.5 v-9 z" />
      <path d="M654 56.5 l8 4.5 l8 -4.5 M662 61 v9" />
    </g>
  );
}

/**
 * Opera with its Extensions menu open, from the canvas's boards d3 (left to right) and d5 (right to
 * left): 1 on the cube button, 2 on the pin next to Gallery Wall Layout Generator. The browser's
 * shapes mirror for a right-to-left page; text, the mark, the cube and the numbers do not, each
 * placed at its mirrored spot. Ids carry `po-` so it can sit beside the other stores' drawings.
 * {@link openspec/specs/extension-site/spec.md#requirement-the-pin-picture-shows-the-two-clicks}
 * {@link openspec/specs/extension-site/spec.md#requirement-the-arabic-pin-picture-shows-right-to-left-chrome}
 */
export function OperaPinPicture({ label, dir = "ltr" }: { label: string; dir?: "ltr" | "rtl" }) {
  const rtl = dir === "rtl";
  /** A left edge `x` of something `w` wide, at its mirrored place on a right-to-left page. */
  const at = (x: number, w = 0) => (rtl ? W - x - w : x);
  const start = rtl ? "end" : "start";
  const url = rtl
    ? "framesizes.app/ar/extensions/gallery-wall-layout-generator"
    : "framesizes.app/extensions/gallery-wall-layout-generator";
  return (
    <svg viewBox="0 0 880 400" role="img" aria-label={label} className="ext-pin-picture">
      <defs>
        <clipPath id="po-win">
          <rect width="880" height="400" rx="10" />
        </clipPath>
        <marker
          id="po-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" className="pp-ink" />
        </marker>
        <filter id="po-shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.18" />
        </filter>
      </defs>
      <g clipPath="url(#po-win)" fontFamily="system-ui, 'Segoe UI', sans-serif">
        <g transform={rtl ? "translate(880 0) scale(-1 1)" : undefined}>
          {/* Tab strip */}
          <rect width="880" height="400" fill="#e4e7ec" />
          <circle cx="22" cy="20" r="8" fill="none" stroke="#7c8590" strokeWidth="3" />
          <rect x="48" y="7" width="248" height="28" rx="8" fill="#fff" />
          <path
            d="M274 18 l6 6 M280 18 l-6 6"
            stroke={GREY}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d="M310 21 h12 M316 15 v12" stroke={GREY} strokeWidth="1.5" strokeLinecap="round" />
          <g fill="none" stroke={GREY} strokeWidth="1.2">
            <path d="M760 20 h12" />
            <rect x="806" y="14" width="11" height="11" />
            <path d="M848 14 l11 11 M859 14 l-11 11" />
          </g>
          {/* Toolbar */}
          <g
            fill="none"
            stroke={GREY}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M28 62 h-12 M21 56 l-6 6 l6 6" />
            <path d="M44 62 h12 M51 56 l6 6 l-6 6" stroke="#a5abb3" />
            <path d="M88 60 a8 8 0 1 0 -2 7 M88 54 v6 h-6" />
          </g>
          <rect x="104" y="47" width="522" height="30" rx="8" fill="#fff" />
          <g fill="none" stroke={GREY} strokeWidth="1.4">
            <rect x="117" y="60" width="10" height="8" rx="1.5" />
            <path d="M119 60 v-3 a3 3 0 0 1 6 0 v3" />
          </g>
          <path
            d="M604 54 l3 6 l6.5 0.8 l-4.8 4.4 l1.3 6.5 l-6 -3.3 l-6 3.3 l1.3 -6.5 l-4.8 -4.4 l6.5 -0.8 z"
            fill="none"
            stroke={GREY}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <rect x="645" y="46" width="34" height="32" rx="8" fill="#d3d8df" />
          <g fill="none" stroke={GREY} strokeWidth="1.5" strokeLinecap="round">
            <path d="M693 56 h16 M693 62 h16 M693 68 h16" />
            <circle cx="698" cy="56" r="2" fill="#e4e7ec" />
            <circle cx="705" cy="62" r="2" fill="#e4e7ec" />
            <circle cx="700" cy="68" r="2" fill="#e4e7ec" />
          </g>
          <circle cx="736" cy="62" r="10" fill="#9aa6b2" />
          {/* Opera's sidebar */}
          <g fill="none" stroke="#7c8590" strokeWidth="1.5">
            <rect x="13" y="104" width="18" height="18" rx="5" />
            <rect x="13" y="140" width="18" height="18" rx="5" />
            <rect x="13" y="176" width="18" height="18" rx="5" />
            <rect x="13" y="212" width="18" height="18" rx="5" />
          </g>
          <g fill="#7c8590">
            <circle cx="16" cy="380" r="1.6" />
            <circle cx="22" cy="380" r="1.6" />
            <circle cx="28" cy="380" r="1.6" />
          </g>
          {/* Page */}
          <rect x="44" y="86" width="836" height="314" rx="10" fill="#f3f4ef" />
          <rect x="84" y="124" width="240" height="20" rx="4" fill="#dfe2db" />
          <rect x="84" y="158" width="230" height="10" rx="3" fill="#e5e7e1" />
          <rect x={rtl ? 114 : 84} y="176" width="200" height="10" rx="3" fill="#e5e7e1" />
          <rect x="84" y="208" width="240" height="150" rx="10" fill="#e7e9e2" />
          {/* Extensions menu */}
          <rect
            x="360"
            y="82"
            width="340"
            height="214"
            rx="12"
            fill="#fff"
            filter="url(#po-shadow)"
          />
          <path
            d="M671 104 l10 10 M681 104 l-10 10"
            stroke={GREY}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="636" cy="202" r="14" fill="#f1f3f6" />
          <path
            d="M636 207 v6 M632 192 h8 l-1.2 6 l3.4 3 v2 h-12.4 v-2 l3.4 -3 z"
            fill="none"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <g fill={GREY}>
            <circle cx="674" cy="196" r="1.6" />
            <circle cx="674" cy="202" r="1.6" />
            <circle cx="674" cy="208" r="1.6" />
          </g>
          <rect x="360" y="234" width="340" height="1" fill="#e3e6ea" />
          <rect x="376" y="246" width="308" height="34" rx="8" fill="#f1f3f6" />
          <g
            fill="none"
            stroke={GREY}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M662 258 h-5 v12 h12 v-5" />
            <path d="M665 255 h7 v7 M672 255 l-8 8" />
          </g>
          {/* The two clicks */}
          <circle cx="662" cy="62" r="21" fill="none" className="pp-tape-stroke" strokeWidth="3" />
          <circle cx="636" cy="202" r="18" fill="none" className="pp-tape-stroke" strokeWidth="3" />
          <path
            d="M748 126 Q 724 92 686 74"
            fill="none"
            className="pp-ink-stroke"
            strokeWidth="2.5"
            markerEnd="url(#po-arrow)"
          />
          <path
            d="M746 266 Q 700 262 654 218"
            fill="none"
            className="pp-ink-stroke"
            strokeWidth="2.5"
            markerEnd="url(#po-arrow)"
          />
        </g>
        {/* Never mirrored: text, marks, the cube and the numbers */}
        <Mark x={at(60, 16)} y={13} s={16} />
        <text x={at(84)} y="26" fontSize="12.5" fill={INK} textAnchor={start} lang="en">
          Gallery Wall Layout Generator
        </text>
        <text x={at(138)} y="66.5" fontSize="13.5" fill={INK} textAnchor={start}>
          {url}
        </text>
        <Cube cx={at(662)} />
        <text
          x={at(380)}
          y="114"
          fontSize="15"
          fontWeight="600"
          fill={INK}
          textAnchor={start}
          lang="en"
        >
          {OPERA_LABELS.extensions}
        </text>
        <text
          x={at(380)}
          y="146"
          fontSize="13"
          fontWeight="600"
          fill={INK}
          textAnchor={start}
          lang="en"
        >
          {OPERA_LABELS.access}
        </text>
        <text x={at(380)} y="166" fontSize="11.5" fill="#5a6069" textAnchor={start} lang="en">
          {OPERA_LABELS.accessText}
        </text>
        <Mark x={at(380, 20)} y={192} s={20} />
        <text x={at(410)} y="207" fontSize="13" fill={INK} textAnchor={start} lang="en">
          Gallery Wall Layout Generator
        </text>
        <text x={at(392)} y="268" fontSize="13" fill={INK} textAnchor={start} lang="en">
          {OPERA_LABELS.manage}
        </text>
        <Marker x={at(764)} y={140} n={1} />
        <Marker x={at(764)} y={276} n={2} />
      </g>
    </svg>
  );
}
