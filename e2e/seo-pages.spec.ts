import { expect, type Page, test } from "@playwright/test";

import { absoluteUrl, SITE_URL, sitemapEntries } from "../apps/web/src/lib/seo";
import { livePages } from "../apps/web/src/lib/site-map";

const PATHS = sitemapEntries().map((e) => new URL(e.url).pathname);
// Translated X1 versions carry no Related tools by spec: they are checked per page, not counted as link sources.
const ENGLISH = livePages().map((p) => p.path);

/**
 * One sitemap path from the server HTML (no JavaScript runs): its robots metas, canonicals, every
 * same-site `href` as a path (query and hash kept), and the paths `main` links to, breadcrumbs left out.
 */
async function read(page: Page, path: string) {
  const response = await page.request.get(path, { maxRedirects: 0 });
  expect(response.status(), path).toBe(200);
  return page.evaluate(
    ([source, site]) => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      const local = (href: string) => {
        const url = new URL(href, site);
        return url.origin === site ? url : undefined;
      };
      const main = doc.querySelector("main");
      main?.querySelector('nav[aria-label="Breadcrumb"]')?.remove();
      return {
        robots: doc.querySelectorAll('meta[name="robots"], meta[name="googlebot"]').length,
        canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
          l.getAttribute("href"),
        ),
        hrefs: [...doc.querySelectorAll("a[href]")]
          .map((a) => local(a.getAttribute("href") ?? ""))
          .filter((u) => u !== undefined)
          .map((u) => u.pathname + u.search),
        mainLinks: [...(main?.querySelectorAll("a[href]") ?? [])]
          .map((a) => local(a.getAttribute("href") ?? "")?.pathname)
          .filter((p) => p !== undefined),
      };
    },
    [await response.text(), SITE_URL] as const,
  );
}

/** {@link openspec/specs/seo-base/spec.md#scenario-every-sitemap-url-is-checked} */
for (const path of PATHS) {
  test(`${path} answers 200, indexable, with its own canonical`, async ({ page }) => {
    const html = await read(page, path);
    expect(html.robots).toBe(0);
    expect(html.canonicals).toEqual([absoluteUrl(path)]);
  });
}

/** {@link openspec/specs/seo-base/spec.md#scenario-every-sitemap-url-is-checked} */
test("each URL is in the sitemap once", () => {
  expect(PATHS.length).toBeGreaterThan(0);
  expect(new Set(PATHS).size).toBe(PATHS.length);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-every-sitemap-url-is-checked} */
test("no internal link has a trailing slash or points to a redirect", async ({ page }) => {
  test.setTimeout(120_000);
  const targets = new Set<string>();
  for (const path of PATHS) for (const href of (await read(page, path)).hrefs) targets.add(href);
  expect(targets.size).toBeGreaterThan(0);
  for (const href of targets) {
    expect(href.split("?")[0], href).toMatch(/^\/$|[^/]$/);
    expect((await page.request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
  }
});

/** {@link openspec/specs/seo-base/spec.md#scenario-every-hub-page-is-linked-from-three-pages} */
test("every live page with a hub has content links from three other pages", async ({ page }) => {
  test.setTimeout(120_000);
  const sources = new Map<string, Set<string>>();
  for (const path of ENGLISH) {
    for (const target of (await read(page, path)).mainLinks) {
      if (target === path) continue;
      sources.set(target, (sources.get(target) ?? new Set()).add(path));
    }
  }
  const counts = Object.fromEntries(
    livePages()
      .filter((p) => p.hub)
      .map((p) => [p.path, sources.get(p.path)?.size ?? 0]),
  );
  const short = Object.entries(counts).filter(([, n]) => n < 3);
  expect(short, JSON.stringify(counts)).toEqual([]);
  for (const path of [
    "/poster-board-sizes",
    "/gallery-wall-ideas",
    "/extensions/gallery-wall-layout-generator",
  ]) {
    expect(counts[path], path).toBeGreaterThanOrEqual(3);
  }
});
