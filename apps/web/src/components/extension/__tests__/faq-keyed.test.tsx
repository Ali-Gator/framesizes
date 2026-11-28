// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { COPY } from "../copy";
import { HowToFaq } from "../how-to";

const text = (el: Element | null | undefined) => el?.textContent?.trim() ?? "";

/** {@link openspec/specs/extension-site/spec.md#requirement-each-faq-answer-sits-under-its-own-question} */
describe("X1's FAQ", () => {
  /** {@link openspec/specs/extension-site/spec.md#scenario-the-toolbar-answer-per-store} */
  it.each(Object.entries(COPY))(
    "%s puts every store's toolbar answer under the toolbar question",
    (_code, copy) => {
      const doc = new DOMParser().parseFromString(
        renderToStaticMarkup(<HowToFaq copy={copy} />),
        "text/html",
      );
      const answers = [copy.faq.button.a, copy.edge.faqButton, copy.opera.faqButton];
      const items = [...doc.querySelectorAll("details")];
      const button = items.find((d) => text(d.querySelector("h3")) === copy.faq.button.q);
      expect(text(button?.querySelector(".st-chrome"))).toBe(copy.faq.button.a);
      expect(text(button?.querySelector(".st-edge"))).toBe(copy.edge.faqButton);
      expect(text(button?.querySelector(".st-opera"))).toBe(copy.opera.faqButton);
      for (const item of items.filter((d) => d !== button))
        for (const a of answers) expect(item.textContent).not.toContain(a);
    },
  );
});
