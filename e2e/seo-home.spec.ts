import { expect, type Page, test } from "@playwright/test";

import { livePage } from "../apps/web/src/lib/site-map";
import { KEY } from "../scripts/indexnow";

const HOME = livePage("F1");
const CANONICAL = "https://framesizes.app";

/** Reads the head and links out of raw server HTML (no JavaScript runs). */
async function readHtml(page: Page, html: string) {
  return page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const meta = (key: string) =>
      [...doc.querySelectorAll(`meta[property="${key}"], meta[name="${key}"]`)].map(
        (m) => m.getAttribute("content") ?? "",
      );
    return {
      title: doc.title,
      description: meta("description"),
      canonicals: [...doc.querySelectorAll('link[rel="canonical"]')].map((l) =>
        l.getAttribute("href"),
      ),
      robots: doc.querySelectorAll('meta[name="robots"], meta[name="googlebot"]').length,
      meta,
      tags: Object.fromEntries(
        [
          "og:title",
          "og:description",
          "og:url",
          "og:type",
          "og:site_name",
          "og:locale",
          "og:image",
          "og:image:width",
          "og:image:height",
          "og:image:alt",
          "twitter:card",
        ].map((key) => [key, meta(key)]),
      ),
      h1s: [...doc.querySelectorAll("h1")].map((h) => h.textContent?.trim()),
      jsonLd: [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => s.textContent ?? "",
      ),
      hrefs: [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""),
    };
  }, html);
}

async function home(page: Page, path = "/") {
  const response = await page.request.get(path);
  expect(response.status()).toBe(200);
  return { response, html: await readHtml(page, await response.text()) };
}

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-title} */
test("title and description come from the site map", async ({ page }) => {
  const { html } = await home(page);
  expect(html.title).toBe("Standard Picture Frame Sizes Chart (Inches & cm)");
  expect(html.description).toEqual([HOME.seo.description]);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-page-is-opened-with-widget-state-in-the-url} */
test("one canonical, without the query string", async ({ page }) => {
  const { html } = await home(page, "/?size=11x14");
  expect(html.canonicals).toEqual([CANONICAL]);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-robots-directives} */
test("no robots meta tag and no X-Robots-Tag header", async ({ page }) => {
  const { response, html } = await home(page);
  expect(html.robots).toBe(0);
  expect(response.headers()["x-robots-tag"]).toBeUndefined();
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-social-tags} */
test("the nine social tags", async ({ page }) => {
  const { html } = await home(page);
  const one = (key: string) => {
    expect(html.tags[key], key).toHaveLength(1);
    return html.tags[key]?.[0];
  };
  expect(one("og:title")).toBe(HOME.seo.title);
  expect(one("og:description")).toBe(HOME.seo.description);
  expect(one("og:url")).toBe(CANONICAL);
  expect(one("og:type")).toBe("website");
  expect(one("og:site_name")).toBe("Frame Sizes");
  expect(one("og:locale")).toBe("en_US");
  // `next dev` points file-based images at localhost; the production build uses metadataBase.
  expect(one("og:image")).toMatch(process.env.CI ? /^https:\/\/framesizes\.app\// : /^https?:\/\//);
  expect(one("og:image:width")).toBe("1200");
  expect(one("og:image:height")).toBe("630");
  expect(one("og:image:alt")).not.toBe("");
  expect(one("twitter:card")).toBe("summary_large_image");
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-social-image} */
test("the social image is a small PNG", async ({ page }) => {
  const { html } = await home(page);
  const image = new URL(html.tags["og:image"]?.[0] ?? "");
  const response = await page.request.get(image.pathname + image.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  expect((await response.body()).length).toBeLessThan(300 * 1024);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-h1} */
test("one h1 from the site map", async ({ page }) => {
  const { html } = await home(page);
  expect(html.h1s).toEqual(["Standard Frame Sizes"]);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-json-ld} */
test("JSON-LD describes the site", async ({ page }) => {
  const { html } = await home(page);
  expect(html.jsonLd).toHaveLength(1);
  const data = JSON.parse(html.jsonLd[0] ?? "") as { "@graph": Record<string, string>[] };
  expect(data["@graph"].map((node) => node["@type"])).toEqual(["WebSite", "Organization"]);
  expect(data["@graph"][1]?.logo).toBe("https://framesizes.app/brand/logo-mark-512.png");
  expect(JSON.stringify(data)).not.toMatch(/FAQPage|HowTo/);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-organization-names-the-live-store-listings} */
test("the Organization names the three store listings", async ({ page }) => {
  const { html } = await home(page);
  const data = JSON.parse(html.jsonLd[0] ?? "") as { "@graph": { sameAs?: string[] }[] };
  expect(data["@graph"][1]?.sameAs).toEqual([
    "https://chromewebstore.google.com/detail/khapjkonaofjfljdakdcmodaclkmffgn",
    "https://microsoftedge.microsoft.com/addons/detail/jahhnnkmhgjkcmnkkclanlhlngmjhfmn",
    "https://addons.opera.com/extensions/details/gallery-wall-layout-generator/",
  ]);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-icons} */
test("the head links an SVG icon and a PNG icon of 48 px or more", async ({ page }) => {
  const response = await page.request.get("/");
  const icons = await page.evaluate(
    (source) => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      return [...doc.querySelectorAll('link[rel="icon"]')].map((l) => ({
        href: l.getAttribute("href") ?? "",
        type: l.getAttribute("type"),
        sizes: l.getAttribute("sizes") ?? "",
      }));
    },
    await response.text(),
  );
  expect(icons.map((i) => i.type)).toContain("image/svg+xml");
  const png = icons.find((i) => i.type === "image/png");
  expect(png, JSON.stringify(icons)).toBeDefined();
  const [w, h] = (png?.sizes ?? "").split("x").map(Number);
  expect(w).toBe(h);
  expect(w).toBeGreaterThanOrEqual(48);
  const file = await page.request.get(png?.href ?? "", { maxRedirects: 0 });
  expect(file.status()).toBe(200);
  expect(file.headers()["content-type"]).toBe("image/png");
});

/** {@link openspec/specs/seo-base/spec.md#scenario-llmstxt-is-requested} */
test("llms.txt is plain text that lists the live pages", async ({ request }) => {
  const response = await request.get("/llms.txt", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^text\/plain/);
  const body = await response.text();
  expect(body.split("\n")[0]).toBe("# Frame Sizes");
  expect(body).toContain(
    `- [Poster sizes](https://framesizes.app/poster-sizes): ${livePage("P1").seo.description}`,
  );
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-key-file} */
test("the IndexNow key file holds the key", async ({ request }) => {
  const response = await request.get(`/${KEY}.txt`, { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect((await response.text()).trim()).toBe(KEY);
});

/** {@link openspec/specs/seo-base/spec.md#scenario-every-link-on-a-page-resolves} */
test("every internal link answers 200", async ({ page }) => {
  const { html } = await home(page);
  const internal = html.hrefs.filter((href) => href.startsWith("/") && !href.startsWith("//"));
  expect(internal.length).toBeGreaterThan(0);
  for (const href of new Set(internal)) {
    expect((await page.request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
  }
});

/** {@link openspec/specs/seo-base/spec.md#scenario-robotstxt-is-requested} */
test("robots.txt allows everything and names the sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).not.toMatch(/^Disallow:\s*\S/im);
  expect(body).toContain("Sitemap: https://framesizes.app/sitemap.xml");
});

/** {@link openspec/specs/seo-base/spec.md#scenario-robotstxt-states-content-signals} */
test("robots.txt states content signals inside the User-Agent: * group", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const lines = (await response.text()).split("\n").map((line) => line.trim());
  const start = lines.indexOf("User-Agent: *");
  expect(start, "User-Agent: * line").toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line === "" || /^(User-Agent|Sitemap):/i.test(line));
  const group = end === -1 ? rest : rest.slice(0, end);
  expect(group).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=yes");
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-link-header} */
test("the home page sends a Link header to llms.txt", async ({ request }) => {
  const response = await request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  // next/font preloads share the Link field, merged or as separate lines: read every link-value.
  const links = response
    .headersArray()
    .filter(({ name }) => name.toLowerCase() === "link")
    .flatMap(({ value }) => value.split(/,\s*(?=<)/))
    .map((value) => value.trim());
  expect(links).toContain('</llms.txt>; rel="describedby"; type="text/plain"');
  expect(response.headers()["x-robots-tag"]).toBeUndefined();
});

/** {@link openspec/specs/seo-base/spec.md#scenario-the-live-tools-with-f3-f4-f5-f6-f7-p1-p2-ph1-ph2-c1-q1-q2-q3-g2-g3-g4-and-the-company-pages} */
test("sitemap.xml lists the home page, F2, F3, F4, F5, F6, F7, P1, P2, PH1, PH2, C1, Q1, Q2, Q3, G1, G2, G3, G4, X1 with its translations and the company pages", async ({
  request,
}) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body.match(/<url>/g)).toHaveLength(52);
  expect(body).toContain(`<loc>${CANONICAL}/canvas-sizes</loc>`);
  expect(body).toContain(`<loc>${CANONICAL}/dpi-checker</loc>`);
  expect(body).toContain(`<loc>${CANONICAL}/change-dpi</loc>`);
  const x1 = livePage("X1");
  for (const prefix of ["", "/ru"]) {
    expect(body).toContain(
      `<url>\n<loc>${CANONICAL}${prefix}${x1.path}</loc>\n<lastmod>${x1.seo.lastModified}</lastmod>`,
    );
  }
  for (const id of ["A1", "A2", "A3", "A4", "A5"] as const) {
    const company = livePage(id);
    expect(body).toContain(
      `<url>\n<loc>${CANONICAL}${company.path}</loc>\n<lastmod>${company.seo.lastModified}</lastmod>`,
    );
  }
  expect(body).toContain(`<loc>${CANONICAL}</loc>`);
  expect(body).toContain(`<lastmod>${HOME.seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/frame-sizes-on-wall</loc>`);
  expect(body).toContain(`<lastmod>${livePage("F2").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/how-big-is-8x10</loc>`);
  expect(body).toContain(`<lastmod>${livePage("F3").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/measure-picture-frame</loc>`);
  expect(body).toContain(`<lastmod>${livePage("F4").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/frame-mat-calculator</loc>`);
  expect(body).toContain(`<lastmod>${livePage("F5").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/poster-frame-sizes</loc>`);
  expect(body).toContain(`<lastmod>${livePage("F6").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/frame-mockup</loc>`);
  expect(body).toContain(`<lastmod>${livePage("F7").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/poster-sizes</loc>`);
  expect(body).toContain(`<lastmod>${livePage("P1").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/poster-board-sizes</loc>`);
  expect(body).toContain(`<lastmod>${livePage("P2").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/photo-print-sizes</loc>`);
  expect(body).toContain(`<lastmod>${livePage("PH1").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/art-print-sizes</loc>`);
  expect(body).toContain(`<lastmod>${livePage("PH2").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/pixels-to-inches</loc>`);
  expect(body).toContain(`<lastmod>${livePage("Q1").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/gallery-wall-planner</loc>`);
  expect(body).toContain(`<lastmod>${livePage("G1").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/gallery-wall-ideas</loc>`);
  expect(body).toContain(`<lastmod>${livePage("G2").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/how-high-to-hang-pictures</loc>`);
  expect(body).toContain(`<lastmod>${livePage("G3").seo.lastModified}</lastmod>`);
  expect(body).toContain(`<loc>${CANONICAL}/guides/how-to-make-a-gallery-wall</loc>`);
  expect(body).toContain(`<lastmod>${livePage("G4").seo.lastModified}</lastmod>`);
  expect(body).not.toMatch(/<priority>|<changefreq>/);
});
