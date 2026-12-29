import { DEFAULT_DPI } from "@framesizes/sizes";

import { read, readNewDpi, type State } from "./state";

/*
 * Q3's address: `?dpi=150`, and no query at 300. A picked file never goes in it.
 * {@link openspec/specs/change-dpi/spec.md#requirement-the-dpi-lives-in-the-address}
 */

export const KEYS = ["dpi"] as const;

/** The page's own part of an address; a repeated key is nothing the page writes. */
export function ownQuery(search: string): string {
  const all = new URLSearchParams(search).getAll("dpi");
  return all.map((dpi) => `dpi=${dpi}`).join("&");
}

/** `undefined` while the DPI is in error: the address stays as it was. */
export function writeQuery(state: State): string | undefined {
  const { dpi } = read(state);
  if (dpi === undefined) return undefined;
  return dpi === DEFAULT_DPI ? "" : `dpi=${dpi}`;
}

/**
 * The DPI an address opens; 300 for one it cannot read.
 * {@link openspec/specs/change-dpi/spec.md#scenario-opening-a-shared-link}
 * {@link openspec/specs/change-dpi/spec.md#scenario-a-link-it-cannot-read}
 */
export function readQuery(search: string): Pick<State, "preset" | "other"> {
  const text = new URLSearchParams(search).get("dpi") ?? "";
  const r = /^\d+$/.test(text) ? readNewDpi(text) : undefined;
  if (!r || "error" in r) return { preset: DEFAULT_DPI, other: "" };
  // 96 shows in "Other DPI": its chip is hidden on a phone, and the number presses it on a desktop.
  return [72, 150, 300].includes(r.dpi)
    ? { preset: r.dpi, other: "" }
    : { preset: null, other: String(r.dpi) };
}
