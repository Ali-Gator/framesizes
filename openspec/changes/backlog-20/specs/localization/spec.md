# Spec Delta

## MODIFIED Requirements

### Requirement: A language version marks its own language

The server HTML of a translated version SHALL set `<html lang>` to that language's hreflang value; every other page, a missing page under a language code included, SHALL have `<html lang="en">`. After an in-app move the document's `lang` SHALL be that of the page now shown. The site's English header and footer SHALL be marked `lang="en"`, and the language button's own words SHALL be marked with the page's language.

The content of a translated version SHALL sit in an element whose `lang` attribute is that language's hreflang value. The element SHALL carry `dir="rtl"` for a right-to-left language; `<html>` SHALL carry no `dir`, so the English header and footer keep their direction. Text left in English inside that content, such as the extension's name, SHALL be marked `lang="en"`.

#### Scenario: The Arabic version's content

- **WHEN** `/ar/extensions/gallery-wall-layout-generator` is requested
- **THEN** the `h1` sits inside an element with `lang="ar"` and `dir="rtl"`

#### Scenario: The document's language

- **WHEN** `/ru/extensions/gallery-wall-layout-generator`, `/zh-hans/extensions/gallery-wall-layout-generator` and `/extensions/gallery-wall-layout-generator` are requested
- **THEN** `<html lang>` is "ru", "zh-Hans" and "en", and `<html>` has no `dir`
- **AND** on all three the header and the footer carry `lang="en"`

#### Scenario: The language button's hidden words

- **WHEN** `/ru/extensions/gallery-wall-layout-generator` is requested
- **THEN** the button's hidden prefix "Язык: " is marked `lang="ru"`

#### Scenario: A missing page under a language code

- **WHEN** `/ru/junk` is opened
- **THEN** it answers 404 with `<html lang="en">`, and `lang` is still "en" once the page is interactive

#### Scenario: An in-app move to an English page

- **GIVEN** `/ru/extensions/gallery-wall-layout-generator` is open with centimetres chosen
- **WHEN** the visitor follows the header's home link
- **THEN** the home page shows without a full page load, `<html lang>` is "en" and `<html data-unit>` is still "cm"
