// Sends the sitemap URLs that are new, or whose lastmod changed, since the last run to IndexNow
// (Bing, Yandex and others; Google does not take it). Run daily by .github/workflows/indexnow.yml:
//   node scripts/indexnow.ts <snapshot.json> [--dry-run]
// The snapshot is the last run's sitemap; a missing one sends every URL. It is written only after
// IndexNow answers 200 or 202, so a failed run resends everything next time.
// {@link openspec/specs/seo-base/spec.md#requirement-changed-pages-are-sent-to-indexnow}
import fs from "node:fs";
import path from "node:path";
import { argv, exit, stdout } from "node:process";
import { fileURLToPath } from "node:url";

const SITE = "https://framesizes.app";
/** Public by protocol: apps/web/public/<KEY>.txt serves it. */
export const KEY = "bf35823c57ca150c298c8a16f5522265";
const ENDPOINT = "https://api.indexnow.org/indexnow";
// The protocol's limit per request.
const BATCH = 10_000;

/** url → lastmod, from sitemap XML. */
export function parseSitemap(xml: string): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [, block = ""] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(block)?.[1]?.trim();
    if (loc) entries.set(loc, /<lastmod>([^<]+)<\/lastmod>/.exec(block)?.[1]?.trim() ?? "");
  }
  return entries;
}

/** The URLs that are new or have a new lastmod; every URL when there is no earlier run. */
export function changedUrls(
  previous: ReadonlyMap<string, string> | undefined,
  current: ReadonlyMap<string, string>,
): string[] {
  return [...current].filter(([url, lastmod]) => previous?.get(url) !== lastmod).map(([u]) => u);
}

export function requestBody(urlList: string[]) {
  return { host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList };
}

async function main() {
  const [snapshot, ...flags] = argv.slice(2);
  if (!snapshot) throw new Error("usage: node scripts/indexnow.ts <snapshot.json> [--dry-run]");
  const dryRun = flags.includes("--dry-run");
  const response = await fetch(`${SITE}/sitemap.xml`);
  if (!response.ok) throw new Error(`sitemap.xml answered ${response.status}`);
  const current = parseSitemap(await response.text());
  if (!current.size) throw new Error("sitemap.xml lists no URL");
  const previous = fs.existsSync(snapshot)
    ? new Map(
        Object.entries(JSON.parse(fs.readFileSync(snapshot, "utf8")) as Record<string, string>),
      )
    : undefined;
  const urls = changedUrls(previous, current);
  stdout.write(`${urls.length} of ${current.size} URLs to send\n${urls.join("\n")}\n`);
  if (dryRun) return;
  for (let i = 0; i < urls.length; i += BATCH) {
    const post = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(requestBody(urls.slice(i, i + BATCH))),
    });
    stdout.write(`IndexNow answered ${post.status}\n`);
    if (post.status !== 200 && post.status !== 202) {
      throw new Error(`IndexNow answered ${post.status}: ${await post.text()}`);
    }
  }
  fs.mkdirSync(path.dirname(snapshot), { recursive: true });
  fs.writeFileSync(snapshot, JSON.stringify(Object.fromEntries(current), null, 2));
}

if (argv[1] && path.resolve(argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error);
    exit(1);
  });
}
