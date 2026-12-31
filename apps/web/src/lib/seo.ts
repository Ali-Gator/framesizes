import type { Metadata, MetadataRoute } from "next";

import {
  localeByCode,
  LOCALES,
  localizedPath,
  TRANSLATED_LOCALES,
  translatedPage,
} from "./locales";
import { COMPANY } from "./company";
import { EDGE_EXTENSION_ID, EXTENSION_ID, OPERA, operaId, STORES } from "./extension";
import {
  BRAND,
  type BuiltPage,
  fullTitle,
  HUBS,
  type LivePage,
  livePages,
  page,
  PAGES,
  type SitePage,
} from "./site-map";

export const SITE_URL = "https://framesizes.app";

/** The site's one-line description: the layout's default and the summary of `llms.txt`. */
export const SITE_DESCRIPTION = "Standard frame sizes, shown at true scale on a real wall.";

/**
 * The one URL builder for canonical, og:url, sitemap and JSON-LD, so they always agree.
 * The home page is the bare origin, as Next renders a canonical of "/".
 */
export function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/**
 * Head tags for a built page, from its site map entry. Pages export `metadata = pageMetadata(livePage(id))`,
 * or `builtPage(id)` for a page built ahead of go-live, which also gets `noindex` until its entry is live.
 * One helper because Next merges metadata shallowly and a page-level `openGraph` would drop the rest.
 *
 * {@link openspec/specs/seo-base/spec.md#requirement-each-live-page-declares-its-own-title-and-description}
 * {@link openspec/specs/seo-base/spec.md#requirement-each-page-has-one-self-referencing-canonical}
 * {@link openspec/specs/seo-base/spec.md#requirement-each-page-sends-the-nine-social-tags-with-its-own-image}
 * {@link openspec/specs/seo-base/spec.md#requirement-a-built-page-that-is-not-live-stays-out-of-the-index}
 */
export function pageMetadata(target: BuiltPage): Metadata {
  return headTags(target, target.path, target.seo, LOCALES[0]?.ogLocale ?? "en_US");
}

/**
 * Head tags for one translated version of a page with translations: its own title and description
 * from the translation, its own canonical and `og:url` under `/<code>`, its language's `og:locale`.
 * `noindex` follows the page's `live` flag, as for the English version.
 * {@link openspec/specs/seo-base/spec.md#requirement-a-translated-version-takes-its-head-values-from-its-translation}
 * {@link openspec/specs/extension-site/spec.md#requirement-translated-versions-go-live-with-the-english-page}
 */
export function localizedMetadata(
  target: BuiltPage,
  code: string,
  seo: { title: string; description: string },
): Metadata {
  const locale = localeByCode(code);
  if (!locale) throw new Error(`Unknown locale ${code}`);
  return headTags(target, localizedPath(code, target.path), seo, locale.ogLocale);
}

/**
 * The 28 language versions of a page with translations, plus `x-default` (English), each at its
 * canonical URL; nothing for a page without translations.
 * {@link openspec/specs/seo-base/spec.md#requirement-every-language-version-names-all-the-others}
 */
export function languageAlternates(path: string): Record<string, string> | undefined {
  if (!translatedPage(path)) return undefined;
  return {
    ...Object.fromEntries(
      LOCALES.map((l) => [l.hreflang, absoluteUrl(localizedPath(l.code, path))]),
    ),
    "x-default": absoluteUrl(path),
  };
}

/** A site map date with a time and zone. Noon UTC, because midnight is the day before in US time zones. */
const noonUtc = (date: string) => `${date}T12:00:00Z`;

function headTags(
  target: BuiltPage,
  path: string,
  { title, description }: { title: string; description: string },
  locale: string,
): Metadata {
  const url = absoluteUrl(path);
  const languages = languageAlternates(target.path);
  const { published, lastModified } = target.seo;
  // {@link openspec/specs/seo-base/spec.md#requirement-a-guide-describes-itself-as-an-article}
  const kind = published
    ? {
        type: "article" as const,
        publishedTime: noonUtc(published),
        modifiedTime: noonUtc(lastModified),
      }
    : { type: "website" as const };
  return {
    ...(target.live ? {} : { robots: { index: false } }),
    // A title without the brand gets the layout's "%s | Frame Sizes" template.
    title: fullTitle(title) === title ? { absolute: title } : title,
    description,
    alternates: languages ? { canonical: url, languages } : { canonical: url },
    openGraph: { title, description, url, ...kind, siteName: BRAND, locale },
    twitter: { card: "summary_large_image" },
  };
}

/**
 * The extension's live store listings, Chrome, Edge then Opera: a store whose id is "" is left out,
 * so a go-live that sets the id adds the listing.
 * {@link openspec/specs/seo-base/spec.md#requirement-the-home-page-describes-the-site-in-structured-data}
 */
export function storeListings(
  chrome = EXTENSION_ID,
  edge = EDGE_EXTENSION_ID,
  opera = operaId(OPERA),
): string[] {
  return storeLinks(chrome, edge, opera).map((store) => store.url);
}

/**
 * `storeListings` with each store's name, for About's extension section.
 * {@link openspec/specs/extension-site/spec.md#requirement-about-links-only-the-stores-whose-values-are-set}
 */
export function storeLinks(
  chrome = EXTENSION_ID,
  edge = EDGE_EXTENSION_ID,
  opera = operaId(OPERA),
): { name: string; url: string }[] {
  return [
    chrome && { name: STORES.chrome.name, url: STORES.chrome.pageUrl(chrome) },
    edge && { name: STORES.edge.name, url: STORES.edge.pageUrl(edge) },
    opera && { name: STORES.opera.name, url: STORES.opera.pageUrl() },
  ].filter((store) => store !== "");
}

/** The home page's `Organization`; About and Contact extend it (`organizationJsonLd`). */
function organizationNode(sameAs = storeListings()) {
  const url = absoluteUrl("/");
  return {
    "@type": "Organization",
    "@id": `${url}#organization`,
    name: BRAND,
    url,
    logo: absoluteUrl("/brand/logo-mark-512.png"),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** {@link openspec/specs/seo-base/spec.md#requirement-the-home-page-describes-the-site-in-structured-data} */
export function siteJsonLd(sameAs = storeListings()) {
  const url = absoluteUrl("/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${url}#website`, name: BRAND, url },
      organizationNode(sameAs),
    ],
  };
}

/**
 * The home page's `Organization` (same `@id`) with the operator's legal name, email and address.
 * {@link openspec/specs/company-pages/spec.md#requirement-about-and-contact-describe-the-organization-in-structured-data}
 */
export function organizationJsonLd() {
  const { address } = COMPANY;
  return {
    ...organizationNode(),
    legalName: COMPANY.legalName,
    email: COMPANY.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street,
      addressLocality: address.locality,
      addressRegion: address.region,
      addressCountry: address.countryCode,
    },
  };
}

/**
 * About or Contact: the page, its `BreadcrumbList` and the organization in one `@graph`.
 * {@link openspec/specs/company-pages/spec.md#requirement-about-and-contact-describe-the-organization-in-structured-data}
 */
export function companyPageJsonLd(target: LivePage, type: "AboutPage" | "ContactPage") {
  const org = organizationJsonLd();
  const { "@context": _context, ...breadcrumbs } = breadcrumbJsonLd(target);
  const link = { "@id": org["@id"] };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        name: target.seo.h1,
        url: absoluteUrl(target.path),
        ...(type === "AboutPage" ? { about: link } : { mainEntity: link }),
      },
      breadcrumbs,
      org,
    ],
  };
}

/**
 * Every live page, then every translated version of a live page, with the page's content date.
 * {@link openspec/specs/seo-base/spec.md#requirement-the-sitemap-lists-exactly-the-live-pages}
 */
export function sitemapEntries(pages: readonly SitePage[] = PAGES): MetadataRoute.Sitemap {
  return livePages(pages).flatMap((p) =>
    [
      p.path,
      ...(translatedPage(p.path) ? TRANSLATED_LOCALES : []).map((l) =>
        localizedPath(l.code, p.path),
      ),
    ].map((path) => ({ url: absoluteUrl(path), lastModified: p.seo.lastModified })),
  );
}

/**
 * `/llms.txt` (llmstxt.org): the site's name and summary, then each live page as a Markdown link
 * with its SEO description, one section per hub with a live page, in header order, then the pages
 * with no hub. English only: the translated versions repeat X1.
 * {@link openspec/specs/seo-base/spec.md#requirement-llmstxt-lists-the-live-pages}
 */
export function llmsText(pages: readonly SitePage[] = PAGES): string {
  const live = livePages(pages);
  const sections = [
    ...HUBS.map((hub) => ({ name: hub.name, pages: live.filter((p) => p.hub === hub.id) })),
    { name: "Company", pages: live.filter((p) => !p.hub) },
  ].filter((s) => s.pages.length);
  return [
    `# ${BRAND}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    ...sections.flatMap((s) => [
      "",
      `## ${s.name}`,
      "",
      ...s.pages.map((p) => `- [${p.name}](${absoluteUrl(p.path)}): ${p.seo.description}`),
    ]),
    "",
  ].join("\n");
}

export interface Crumb {
  name: string;
  path: string;
}

/**
 * Home, then the hub head when the page is not that head and the head is live and not the home page, then
 * the page. The visible `Breadcrumbs` and the `BreadcrumbList` both come from it.
 * {@link openspec/specs/seo-base/spec.md#requirement-pages-below-the-home-page-carry-breadcrumbs}
 */
export function breadcrumbTrail(target: SitePage, pages?: readonly SitePage[]): Crumb[] {
  const home = { name: "Home", path: "/" };
  const hub = HUBS.find((h) => h.id === target.hub);
  const head = hub && page(hub.head, pages);
  const middle =
    hub && head?.live && head.id !== target.id && head.path !== "/"
      ? [{ name: hub.name, path: head.path }]
      : [];
  return [home, ...middle, { name: target.name, path: target.path }];
}

/**
 * The breadcrumb trail as a `BreadcrumbList`, with absolute URLs. A translated version passes its
 * trail with translated names, its last crumb at its own localized path.
 * {@link openspec/specs/seo-base/spec.md#requirement-pages-below-the-home-page-carry-breadcrumbs}
 * {@link openspec/specs/extension-site/spec.md#requirement-a-translated-versions-breadcrumbs-are-translated}
 */
export function breadcrumbJsonLd(
  target: SitePage,
  crumbs: readonly Crumb[] = breadcrumbTrail(target),
) {
  const items = crumbs.map((c) => ({ name: c.name, url: absoluteUrl(c.path) }));
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * A guide's `Article`: its `h1`, its social image, its two site map dates, and the organization as
 * author and publisher.
 * {@link openspec/specs/seo-base/spec.md#requirement-a-guide-describes-itself-as-an-article}
 */
export function articleJsonLd(target: LivePage) {
  const { h1, published, lastModified } = target.seo;
  if (!published) throw new Error(`${target.id} has no published date`);
  const org = { "@type": "Organization", name: BRAND, url: absoluteUrl("/") };
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: h1,
    image: absoluteUrl(`${target.path}/opengraph-image`),
    datePublished: noonUtc(published),
    dateModified: noonUtc(lastModified),
    author: org,
    publisher: org,
  };
}

/** JSON for a `<script type="application/ld+json">`, `<` escaped so it can never close the element. */
export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
