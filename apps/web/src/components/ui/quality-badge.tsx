import type { ReactNode } from "react";

export type QualityLevel = "good" | "fair" | "poor";

/** The design system's icons per level: a tick, a warning triangle, a cross. */
const ICON: Record<QualityLevel, readonly string[]> = {
  good: ["M20 6 9 17l-5-5"],
  fair: [
    "M12 9v4",
    "M12 17h.01",
    "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  ],
  poor: ["M18 6 6 18", "m6 6 12 12"],
};

/**
 * Design system QualityBadge: an icon, the verdict's word and the level's tint (`--good`, `--fair`,
 * `--poor`). The word is the accessible text; the icon is decoration, so a verdict never rests on
 * colour alone.
 * {@link openspec/specs/dpi-checker/spec.md#scenario-every-verdict-has-a-word}
 */
export function QualityBadge({ level, children }: { level: QualityLevel; children: ReactNode }) {
  return (
    <span className={`fs-badge fs-badge-${level}`} data-level={level}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {ICON[level].map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
      {children}
    </span>
  );
}
