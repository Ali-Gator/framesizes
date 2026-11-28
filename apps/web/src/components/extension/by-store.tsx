import type { ReactNode } from "react";

import type { SiteStore } from "./store";

/**
 * One store-dependent spot: each distinct variant among the built stores once, side by side, and
 * CSS on `<html data-ext-store>` hides the others (widgets.css). An `edge` or `opera` of `undefined`
 * means "same as Chrome"; `null` means that store shows nothing here. When every built store shows
 * the same variant it renders once with no class; otherwise each variant carries one class per
 * store that shows it (`st-chrome st-opera`). Variants never carry an id: ids stay on the shared
 * parent.
 * {@link openspec/specs/extension-site/spec.md#requirement-each-stores-lines-sit-in-the-html-once}
 */
export function ByStore({
  chrome,
  edge,
  opera,
  stores,
  as: Tag = "span",
}: {
  chrome: ReactNode;
  edge?: ReactNode;
  opera?: ReactNode;
  stores: readonly SiteStore[];
  as?: "span" | "div";
}) {
  const given = { chrome, edge, opera };
  const groups: { node: ReactNode; stores: SiteStore[] }[] = [];
  for (const store of ["chrome", "edge", "opera"] as const) {
    if (store !== "chrome" && !stores.includes(store)) continue;
    const node = given[store] === undefined ? chrome : given[store];
    const group = groups.find((g) => g.node === node);
    if (group) group.stores.push(store);
    else groups.push({ node, stores: [store] });
  }
  if (groups.length === 1) return <>{chrome}</>;
  return (
    <>
      {groups.map(
        (g) =>
          g.node !== null && (
            <Tag key={g.stores[0]} className={g.stores.map((s) => `st-${s}`).join(" ")}>
              {g.node}
            </Tag>
          ),
      )}
    </>
  );
}
