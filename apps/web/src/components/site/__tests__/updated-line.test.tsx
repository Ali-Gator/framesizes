import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { COPY } from "@/components/extension/copy";

import { UpdatedLine } from "../updated-line";

// A fixed content date, so a page's next edit does not move this test.
vi.mock("@/lib/site-map", async (original) => ({
  ...(await original<typeof import("@/lib/site-map")>()),
  builtPage: () => ({ seo: { lastModified: "2026-11-23" } }),
}));

const text = (html: string) => html.replace(/<[^>]+>/g, "");

describe("UpdatedLine", () => {
  /** {@link openspec/specs/seo-base/spec.md#scenario-a-tool-pages-date} */
  it("writes the English date as Month D, YYYY in a time element", () => {
    const html = renderToStaticMarkup(<UpdatedLine id="F5" />);
    expect(html).toContain('<time dateTime="2026-11-23">November 23, 2026</time>');
    expect(text(html)).toBe("Updated November 23, 2026");
    expect(html).toMatch(/^<p class="small text-ink-muted">/);
  });

  /** {@link openspec/specs/seo-base/spec.md#scenario-a-translated-versions-date} */
  it("gives Thai the Gregorian year", () => {
    const date = text(
      renderToStaticMarkup(<UpdatedLine id="X1" locale="th" template={COPY.th?.updated} />),
    );
    expect(date).toContain("2026");
    expect(date).not.toContain("2569");
    expect(date).toMatch(/^อัปเดตเมื่อ /);
  });

  /** {@link openspec/specs/seo-base/spec.md#scenario-a-translated-versions-date} */
  it("gives Arabic the digits 0–9 only", () => {
    const html = renderToStaticMarkup(
      <UpdatedLine id="X1" locale="ar" template={COPY.ar?.updated} />,
    );
    const date = html.match(/<time[^>]*>([^<]*)<\/time>/)?.[1] ?? "";
    expect(date).toContain("2026");
    expect(date).not.toMatch(/[٠-٩۰-۹]/);
    expect(text(html)).toMatch(/^آخر تحديث: /);
  });
});

describe("UpdatedLine inline", () => {
  /** {@link openspec/specs/seo-base/spec.md#scenario-a-guides-date-sits-in-its-byline} */
  it("writes the date in a span that starts with Updated, for a byline", () => {
    const html = renderToStaticMarkup(<UpdatedLine id="G4" inline />);
    expect(html).toBe('<span>Updated <time dateTime="2026-11-23">November 23, 2026</time></span>');
  });
});
