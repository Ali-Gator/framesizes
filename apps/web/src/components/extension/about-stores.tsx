import { Fragment } from "react";

import { Section } from "@/components/company/company-page";
import { EDGE_EXTENSION_ID, EXTENSION_ID, OPERA, operaId } from "@/lib/extension";
import { storeLinks } from "@/lib/seo";

/**
 * About's extension section: links only the stores whose values are set, and is left out with none.
 * {@link openspec/specs/extension-site/spec.md#requirement-about-links-only-the-stores-whose-values-are-set}
 */
export function AboutStores({
  chrome = EXTENSION_ID,
  edge = EDGE_EXTENSION_ID,
  opera = operaId(OPERA),
}: {
  chrome?: string;
  edge?: string;
  opera?: string;
}) {
  const stores = storeLinks(chrome, edge, opera);
  if (!stores.length) return null;
  return (
    <Section title="The browser extension">
      <p>
        The Gallery Wall Layout Generator extension plans a gallery wall in your browser&apos;s side
        panel. Get it from{" "}
        {stores.map(({ name, url }, i) => (
          <Fragment key={url}>
            {i === 0 ? "" : i === stores.length - 1 ? " or " : ", "}
            {i === 0 && chrome ? "the " : ""}
            <a href={url}>{name}</a>
          </Fragment>
        ))}
        . On a shop page, right-click a print and choose &ldquo;Try on my wall&rdquo; to see it on
        your wall at its real size. Your wall stays on your computer.
      </p>
    </Section>
  );
}
