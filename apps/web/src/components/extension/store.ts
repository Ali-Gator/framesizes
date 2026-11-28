/**
 * Which store's lines the page shows, kept on `<html data-ext-store>` so CSS (extension.css,
 * widgets.css) hides the other stores' variants (`ByStore`). Chrome is the default: no script,
 * crawlers and every other browser, Opera on iOS (`OPT/`, no extensions) included.
 * {@link openspec/specs/extension-site/spec.md#requirement-the-page-picks-the-visitors-store}
 */
export type SiteStore = "chrome" | "edge" | "opera";

const EDGE_UA = /\bEdg(A|iOS)?\//;
const OPERA_UA = /\bOPR\//;

/**
 * `?store=edge` or `?store=opera` (only with `fromQuery`), then Edge's brands or user agent, then
 * Opera's ("Opera", "Opera GX", `OPR/`), else Chrome.
 */
export function pickStore(
  { search, brands, ua }: { search: string; brands?: readonly { brand: string }[]; ua: string },
  fromQuery = true,
): SiteStore {
  const query = fromQuery ? new URLSearchParams(search).get("store") : null;
  if (query === "edge" || query === "opera") return query;
  if (brands?.some((b) => b.brand === "Microsoft Edge") || EDGE_UA.test(ua)) return "edge";
  if (brands?.some((b) => b.brand === "Opera" || b.brand === "Opera GX") || OPERA_UA.test(ua))
    return "opera";
  return "chrome";
}

/**
 * `pickStore` as an inline script that runs before the first paint, like `MODE_SCRIPT`. X1 reads
 * `?store=` (`fromQuery`); G1 and F2 read the browser alone. store.test.ts runs it against
 * `pickStore` so the two cannot drift.
 */
export const storeScript = (fromQuery: boolean) =>
  `try{var n=navigator,b=n.userAgentData&&n.userAgentData.brands,u=n.userAgent,q=${fromQuery ? 'new URLSearchParams(location.search).get("store")' : "null"},s=q==="edge"||q==="opera"?q:(b&&b.some(function(x){return x.brand==="Microsoft Edge"}))||${EDGE_UA}.test(u)?"edge":(b&&b.some(function(x){return x.brand==="Opera"||x.brand==="Opera GX"}))||${OPERA_UA}.test(u)?"opera":"chrome";document.documentElement.dataset.extStore=s}catch(e){}`;

/**
 * Sets `<html data-ext-store>` after a client-side visit, which runs no inline script. Called from
 * a layout effect, so it lands before the browser paints. A `navigator` that throws (a hardened
 * browser) falls back to Chrome, as the inline script leaves the page on Chrome.
 */
export function applyStore(fromQuery: boolean): SiteStore {
  let store: SiteStore = "chrome";
  try {
    const nav = navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } };
    store = pickStore(
      { search: location.search, brands: nav.userAgentData?.brands, ua: nav.userAgent },
      fromQuery,
    );
  } catch {
    // Chrome, as with no script.
  }
  document.documentElement.dataset.extStore = store;
  return store;
}
