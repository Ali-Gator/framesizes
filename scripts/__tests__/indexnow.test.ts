import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { SITE_URL } from "../../apps/web/src/lib/seo";
import { changedUrls, KEY, parseSitemap, requestBody, SITE } from "../indexnow";

/** {@link openspec/specs/seo-base/spec.md#requirement-changed-pages-are-sent-to-indexnow} */
describe("IndexNow", () => {
  const before = new Map([
    [SITE, "2026-12-01"],
    [`${SITE}/poster-sizes`, "2026-12-01"],
  ]);

  /** {@link openspec/specs/seo-base/spec.md#scenario-one-page-changed} */
  it("sends the new and changed URLs only, with host, key and key location", () => {
    const now = new Map([
      [SITE, "2026-12-01"],
      [`${SITE}/poster-sizes`, "2026-12-05"],
      [`${SITE}/how-high-to-hang-pictures`, "2026-12-05"],
    ]);
    const urls = changedUrls(before, now);
    expect(urls).toEqual([`${SITE}/poster-sizes`, `${SITE}/how-high-to-hang-pictures`]);
    expect(requestBody(urls)).toEqual({
      host: "framesizes.app",
      key: KEY,
      keyLocation: `${SITE}/${KEY}.txt`,
      urlList: urls,
    });
  });

  it("sends every URL on a first run", () => {
    expect(changedUrls(undefined, before)).toEqual([SITE, `${SITE}/poster-sizes`]);
  });

  /** {@link openspec/specs/seo-base/spec.md#scenario-nothing-changed} */
  it("sends nothing when the sitemap matches the last run", () => {
    expect(changedUrls(before, new Map(before))).toEqual([]);
  });

  it("reads each loc and lastmod from the sitemap", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
<loc>${SITE}</loc>
<lastmod>2026-12-01</lastmod>
</url>
<url>
<loc>${SITE}/poster-sizes</loc>
<lastmod>2026-12-01</lastmod>
</url>
</urlset>`;
    expect(parseSitemap(xml)).toEqual(before);
    const query = `<url><loc>${SITE}/x?a=1&amp;b=2</loc><lastmod>2026-12-05</lastmod></url>`;
    expect([...parseSitemap(query).keys()]).toEqual([`${SITE}/x?a=1&b=2`]);
  });

  it("posts for the site the app is served from", () => {
    expect(SITE).toBe(SITE_URL);
  });

  /** {@link openspec/specs/seo-base/spec.md#scenario-the-key-file} */
  it("ships the key file, whose body is the key", () => {
    expect(KEY).toMatch(/^[0-9a-f]{32}$/);
    const file = path.resolve(import.meta.dirname, `../../apps/web/public/${KEY}.txt`);
    expect(fs.readFileSync(file, "utf8").trim()).toBe(KEY);
  });
});
