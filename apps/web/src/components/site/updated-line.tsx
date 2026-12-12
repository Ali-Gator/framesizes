import { DEFAULT_LOCALE, localeByCode } from "@/lib/locales";
import { builtPage, type PageId } from "@/lib/site-map";

/**
 * "2026-11-21" as a long date in the language ("November 21, 2026" in English): Gregorian, digits
 * 0–9, fixed to UTC so the server and the date agree.
 */
const longDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(
    locale === DEFAULT_LOCALE ? "en-US" : (localeByCode(locale)?.hreflang ?? locale),
    { dateStyle: "long", calendar: "gregory", numberingSystem: "latn", timeZone: "UTC" },
  ).format(new Date(`${iso}T00:00:00Z`));

/**
 * The page's last line: "Updated" and its site map content date, in the page's language. A
 * translated page passes its own `template` (X1's `copy.updated`), with a `{date}` slot.
 * {@link openspec/specs/seo-base/spec.md#requirement-every-live-page-shows-when-it-last-changed}
 * {@link openspec/specs/seo-base/spec.md#requirement-a-translated-version-writes-its-date-in-its-language}
 */
export function UpdatedLine({
  id,
  locale = DEFAULT_LOCALE,
  template = "Updated {date}",
  inline = false,
}: {
  id: PageId;
  locale?: string;
  template?: string;
  /**
   * A guide's byline holds the line: a `span` in place of the `p`, still starting with "Updated".
   * {@link openspec/specs/seo-base/spec.md#scenario-a-guides-date-sits-in-its-byline}
   */
  inline?: boolean;
}) {
  const date = builtPage(id).seo.lastModified;
  const [before, after] = template.split("{date}");
  const line = (
    <>
      {before}
      <time dateTime={date}>{longDate(date, locale)}</time>
      {after}
    </>
  );
  return inline ? <span>{line}</span> : <p className="small text-ink-muted">{line}</p>;
}
