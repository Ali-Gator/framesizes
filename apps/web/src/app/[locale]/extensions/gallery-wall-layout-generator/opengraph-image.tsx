import { TRANSLATED_LOCALES } from "@/lib/locales";

/**
 * The English social image: its text is the English h1, because the OG font lacks glyphs for
 * 9 of the 27 translated h1s. This route serves the PNG; the page names it in its own metadata with
 * the translated h1 as the alt, so the `alt` re-exported here is not sent. Built once per declared
 * language, like the page; any other code answers 404.
 */
export {
  alt,
  contentType,
  default,
  size,
} from "../../../extensions/gallery-wall-layout-generator/opengraph-image";

export const dynamicParams = false;
export const generateStaticParams = () => TRANSLATED_LOCALES.map((l) => ({ locale: l.code }));
