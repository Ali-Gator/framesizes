import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

/**
 * Our last write, until the address bar shows it: a browser may drop `replaceState` calls when
 * they come too fast (Chrome throttles, Safari throws), and the widget must still follow.
 */
let pending: string | null = null;
let watching = false;

/**
 * Notices every history change, not only `popstate`: Next's soft navigation (the logo link back to
 * `/`) calls `history.pushState`. Installed once and never removed, so it composes with Next's own
 * patch whichever is installed first.
 */
function watchHistory() {
  if (watching) return;
  watching = true;
  const push = window.history.pushState;
  window.history.pushState = function pushState(this: History, ...args) {
    push.apply(this, args);
    pending = null;
    queueMicrotask(notify);
  };
  window.addEventListener("popstate", () => {
    pending = null;
    notify();
  });
}

function subscribe(listener: () => void) {
  watchHistory();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The query string as the widget sees it right now (a write the browser dropped included). */
export function currentSearch() {
  if (pending !== null && window.location.search === pending) pending = null;
  return pending ?? window.location.search;
}
/** The prerendered page has no query string: the server, and hydration, see the defaults. */
const serverSnapshot = () => "";

/**
 * The page's query string (`?…` or `""`). Hydration renders with `""`, matching the static HTML,
 * then React re-renders once with the real query string.
 * {@link openspec/specs/frame-size-chart/spec.md#requirement-the-widgets-state-lives-in-the-url}
 */
export function useSearch(): string {
  return useSyncExternalStore(subscribe, currentSearch, serverSnapshot);
}

/**
 * Replaces the caller's own `keys` in the query string with `search` (without `?`; `""` deletes
 * them all), without a history entry. Every other key stays, before the caller's keys.
 * {@link openspec/specs/frame-size-chart/spec.md#requirement-the-widgets-state-lives-in-the-url}
 */
export function replaceSearch(search: string, keys: readonly string[]) {
  // Pairs kept as written: URLSearchParams would re-encode them (`4:5` as `4%3A5`).
  const pairs = currentSearch().replace(/^\?/, "").split("&").filter(Boolean);
  const own = (pair: string) => keys.includes(new URLSearchParams(pair).keys().next().value ?? "");
  // Own pairs already as `search` asks: nothing to write, wherever they sit among other keys.
  if (pairs.filter(own).join("&") === search) return;
  const kept = pairs.filter((pair) => !own(pair));
  const query = [...kept, search].filter(Boolean).join("&");
  const next = query ? `?${query}` : "";
  if (next === currentSearch()) return;
  const { pathname, hash } = window.location;
  try {
    // Next's docs name native replaceState as supported and router-aware.
    window.history.replaceState(null, "", `${pathname}${next}${hash}`);
  } catch {
    // Too many calls (Safari): the state still applies through `pending`.
  }
  pending = next;
  notify();
}
