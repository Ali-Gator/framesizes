import fs from "node:fs";
import path from "node:path";

import { loadConfigFromFile } from "vite";
import { afterEach, describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const STORE_ENV = process.env.STORE;

afterEach(() => {
  if (STORE_ENV === undefined) delete process.env.STORE;
  else process.env.STORE = STORE_ENV;
});

/** The `build.minify` Vite resolves from `vite.config.ts` for one store's build. */
async function minifyFor(store: string | undefined) {
  if (store === undefined) delete process.env.STORE;
  else process.env.STORE = store;
  const loaded = await loadConfigFromFile(
    { command: "build", mode: "production" },
    path.join(ROOT, "vite.config.ts"),
  );
  return loaded?.config.build?.minify;
}

describe("the store builds", () => {
  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-only-the-opera-package-is-unminified} */
  it("leaves only Opera's scripts unminified", async () => {
    expect(await minifyFor(undefined)).toBe(true);
    expect(await minifyFor("edge")).toBe(true);
    expect(await minifyFor("opera")).toBe(false);
  });
});

/** A PNG's width, height and interlace flag, from its IHDR chunk. */
function ihdr(file: string) {
  const bytes = fs.readFileSync(file);
  expect(bytes.subarray(1, 4).toString("ascii")).toBe("PNG");
  expect(bytes.subarray(12, 16).toString("ascii")).toBe("IHDR");
  return { size: [bytes.readUInt32BE(16), bytes.readUInt32BE(20)], interlaced: bytes[28] !== 0 };
}

describe("the Opera store graphics", () => {
  const dir = path.join(ROOT, "store/opera");
  const screenshots = fs.readdirSync(dir).filter((f) => f.startsWith("screenshot-"));

  // Opera's form takes 612 × 408 screenshots (at most 800 × 600), non-interlaced.
  it("holds three 612 × 408 non-interlaced screenshots", () => {
    expect(screenshots).toHaveLength(3);
    for (const f of screenshots) {
      expect(ihdr(path.join(dir, f)), f).toEqual({ size: [612, 408], interlaced: false });
    }
  });

  it("holds a 300 × 188 non-interlaced promo tile", () => {
    expect(ihdr(path.join(dir, "promo-small-300x188.png"))).toEqual({
      size: [300, 188],
      interlaced: false,
    });
  });
});
