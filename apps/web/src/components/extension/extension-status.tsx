"use client";

import { useEffect, useLayoutEffect, useState } from "react";

import {
  askExtensions,
  EDGE_EXTENSION_ID,
  knownIds,
  OPERA,
  type OperaValues,
  operaId,
  STORES,
} from "@/lib/extension";

import { ByStore } from "./by-store";
import { applyStore, type SiteStore } from "./store";

const C = STORES.chrome.section;
const E = STORES.edge.section;

/**
 * The section's call to action: "Add to Chrome" (or, on a touch phone, the computer line) and the
 * "You have it" line share one grid cell (widgets.css `ext-sec-cta`). The hidden one is
 * `visibility: hidden`, never removed, so the cell keeps the taller line's height when the
 * extension answers that it is installed. Asks every known store id once after hydration, and
 * sets `<html data-ext-store>` from the browser for a client-side visit. Edge's lines are built
 * only with Edge's id, Opera's only with Opera's id and listing address; until then Opera shares
 * Chrome's.
 * {@link openspec/specs/extension-site/spec.md#requirement-the-section-knows-when-the-extension-is-installed}
 * {@link openspec/specs/extension-site/spec.md#requirement-the-section-tells-phone-visitors-to-use-a-computer}
 */
export function ExtensionStatus({
  extensionId,
  edgeId = EDGE_EXTENSION_ID,
  opera = OPERA,
}: {
  extensionId: string;
  edgeId?: string;
  opera?: OperaValues;
}) {
  const oId = operaId(opera);
  const O = oId ? STORES.opera.section : undefined;
  const [installed, setInstalled] = useState(false);
  // Before paint, so a client-side visit never shows the other store's lines first.
  useLayoutEffect(() => {
    applyStore(false);
    return () => {
      delete document.documentElement.dataset.extStore;
    };
  }, []);
  useEffect(() => {
    let live = true;
    void askExtensions(knownIds(extensionId, edgeId, oId)).then((status) => {
      if (live) setInstalled(status.installed);
    });
    return () => {
      live = false;
    };
  }, [extensionId, edgeId, oId]);
  // Every store, built or not: an unbuilt one (`undefined`) shares Chrome's variant and class.
  const stores: SiteStore[] = ["chrome", "edge", "opera"];
  const Ed = edgeId ? E : undefined;
  const add = (href: string, label: string) => (
    <a className="fs-btn fs-btn-primary" href={href} target="_blank" rel="noopener">
      {label}
    </a>
  );
  return (
    <div className="ext-sec-cta">
      <div style={installed ? { visibility: "hidden" } : undefined}>
        <span className="ext-sec-add">
          <ByStore
            stores={stores}
            chrome={add(STORES.chrome.pageUrl(extensionId), C.add)}
            edge={Ed && add(STORES.edge.pageUrl(edgeId), Ed.add)}
            opera={O && add(opera.url, O.add)}
          />
          <span className="small text-ink-muted">
            <ByStore stores={stores} chrome={C.opens} edge={Ed?.opens} opera={O?.opens} />
          </span>
        </span>
        <p className="ext-sec-phone">
          <ByStore stores={stores} chrome={C.phone} edge={Ed?.phone} opera={O?.phone} />
        </p>
      </div>
      <p className="ext-sec-have" style={installed ? undefined : { visibility: "hidden" }}>
        <ByStore stores={stores} chrome={C.have} edge={Ed?.have} opera={O?.have} />
      </p>
    </div>
  );
}
