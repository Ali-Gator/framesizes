# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: The browsers question names Chrome and Edge`
- TO: `### Requirement: The browsers question names every store`

## MODIFIED Requirements

### Requirement: The page links to the store in plain text

While the extension page is live, one plain text link to the picked store's page SHALL follow the answer paragraph, in both modes. It opens in a new tab with `rel="noopener"`. Chrome's reads "Get it from the Chrome Web Store". Edge's reads "Get it from Microsoft Edge Add-ons", and only once Edge's store id is set. Opera's reads "Get it from Opera add-ons", and only once Opera's store id and listing address are set. It SHALL be a text link, not a button. While the page is not live, the page SHALL hold no link to any store.

#### Scenario: The store link once live

- **GIVEN** the extension page is live with a store id
- **WHEN** the page is rendered
- **THEN** one `a` element reading "Get it from the Chrome Web Store" follows the answer paragraph, its `href` is the store page, with `target="_blank"` and `rel="noopener"`, and it carries no button styling

#### Scenario: No store link before go-live

- **WHEN** `/extensions/gallery-wall-layout-generator` is requested while the extension page is not live
- **THEN** the response HTML holds no `a` element whose `href` starts with `https://chromewebstore.google.com`, `https://microsoftedge.microsoft.com` or `https://addons.opera.com`

### Requirement: The pin picture shows the two clicks

The pin section SHALL hold one drawing per built store of that browser's toolbar with the Extensions menu open. Chrome's is marked 1 on the puzzle-piece button and 2 on the pin next to "Gallery Wall Layout Generator". Edge's is marked the same way, in Edge's style. Opera's is marked 1 on the cube button and 2 on the pin next to "Gallery Wall Layout Generator", in Opera's style. Only the picked store's drawing SHALL show. Each drawing SHALL be `role="img"`, with an `aria-label` that names both clicks, and the text above it SHALL name the same two clicks.

#### Scenario: The pin picture's name

- **WHEN** the pin section is read by assistive technology
- **THEN** the drawing's accessible name mentions the puzzle piece marked 1 and the pin marked 2 next to Gallery Wall Layout Generator

#### Scenario: Edge's pin picture's name

- **WHEN** the pin section of `?pinned=0&store=edge` is read by assistive technology
- **THEN** exactly one pin picture is exposed, and its accessible name mentions the puzzle piece marked 1 and the pin marked 2 next to Gallery Wall Layout Generator

#### Scenario: Opera's pin picture's name

- **WHEN** the pin section of `?pinned=0&store=opera` is read by assistive technology
- **THEN** exactly one pin picture is exposed, and its accessible name mentions the cube marked 1 and the pin marked 2 next to Gallery Wall Layout Generator

### Requirement: The extension section sits under the widget on G1 and F2

While the extension page is live, G1 and F2 SHALL show one extension section directly after the widget. It holds the extension icon, the store's label, the `h2` "Plan on any shop's page", one sentence naming the store's side panel, an add link to the store's page that opens in a new tab, and a picture of the side panel. Chrome's label is "Chrome extension" and its link "Add to Chrome", "Opens the Chrome Web Store". Edge's, once Edge's store id is set, are "Edge extension", "Add to Edge", "Opens Microsoft Edge Add-ons". Opera's, once Opera's store values are set, are "Opera extension", "Add to Opera", "Opens Opera add-ons". While the page is not live, neither page SHALL hold the section.

#### Scenario: The section while the extension page is live

- **GIVEN** the extension page is live with a store id
- **WHEN** G1 is rendered
- **THEN** the section follows the widget, holds the `h2` "Plan on any shop's page", and its "Add to Chrome" link has the store page as `href`, `target="_blank"` and `rel="noopener"`

#### Scenario: No section before go-live

- **WHEN** `/gallery-wall-planner` or `/frame-sizes-on-wall` is requested while the extension page is not live
- **THEN** the response HTML holds no `h2` "Plan on any shop's page"

#### Scenario: The section in Edge

- **GIVEN** a live extension page and a fixture Edge store id
- **WHEN** G1 is opened in a browser whose user agent holds `Edg/131`
- **THEN** the section reads "Edge extension" and "…in Edge's side panel…", and its visible "Add to Edge" link points to Edge's store page in a new tab

#### Scenario: The section in Opera

- **GIVEN** a live extension page and fixture Opera store values
- **WHEN** G1 is rendered for a browser whose user agent holds `OPR/124`
- **THEN** the section reads "Opera extension" and "…in Opera's side panel…", and its visible "Add to Opera" link points to the fixture Opera listing in a new tab

### Requirement: The section tells phone visitors to use a computer

On a device whose main pointer is coarse and cannot hover, the section SHALL show a computer line in place of the add link. Chrome's is "Chrome on phones doesn't run extensions. Open this page on a computer to add it." Edge's is "This extension runs in Edge on a computer. Open this page on a computer to add it." Opera's is "This extension runs in Opera on a computer. Open this page on a computer to add it." The lines are in the server HTML, and the device and the store decide which one shows, so the section keeps one height per layout.

#### Scenario: The section on a phone

- **GIVEN** the extension page is live
- **WHEN** G1 is opened on a touch phone 390 px wide
- **THEN** the section shows the computer line and no visible "Add to Chrome" link

#### Scenario: Opera on a phone

- **GIVEN** fixture Opera store values and a live extension page
- **WHEN** the section is rendered for a browser whose user agent holds `OPR/` on a touch phone
- **THEN** the visible computer line is "This extension runs in Opera on a computer. Open this page on a computer to add it."

### Requirement: The section knows when the extension is installed

The section SHALL ask each set store id. When any of them answers that it is installed, the section SHALL replace its call to action with the store's "You have it" line, and its height SHALL not change. Chrome's line is "You have it. Click its button in Chrome's toolbar to open the side panel." Edge's is "You have it. Click its button in Edge's toolbar to open the side panel." Opera's is "You have it. Click its button in Opera's toolbar to open the side panel."

#### Scenario: A visitor who has the extension

- **GIVEN** the extension page is live and the extension replies installed
- **WHEN** G1 has loaded
- **THEN** the section reads "You have it. Click its button in Chrome's toolbar to open the side panel.", shows no "Add to Chrome" link, and its height equals its height before the reply

### Requirement: The Arabic pin picture shows right-to-left Chrome

On a right-to-left version, the pin picture SHALL show each store's browser as it looks in that language. The puzzle-piece button (Opera's cube) and the Extensions menu sit at the top left, as the text above it says. Text, the extension's mark, the puzzle-piece and cube icons and the numbers 1 and 2 SHALL NOT be mirrored. Left-to-right versions SHALL keep today's drawing. A page SHALL show one pin picture, and assistive technology SHALL see only that one.

#### Scenario: The Arabic pin picture

- **WHEN** `/ar/extensions/gallery-wall-layout-generator?pinned=0` is opened
- **THEN** the page shows one pin picture, its puzzle-piece button marked 1 and its Extensions menu sit in the drawing's left half, its menu title is Chrome's Arabic "الإضافات", it still names "Gallery Wall Layout Generator", and its accessible name is in Arabic

#### Scenario: A left-to-right version keeps its drawing

- **WHEN** `/de/extensions/gallery-wall-layout-generator?pinned=0` is opened
- **THEN** the page shows one pin picture, and its puzzle-piece button marked 1 sits in the drawing's right half

#### Scenario: The Arabic Edge pin picture

- **WHEN** `/ar/extensions/gallery-wall-layout-generator?pinned=0&store=edge` is opened
- **THEN** the page shows one pin picture, Edge's, with its puzzle-piece button marked 1 and its Extensions menu in the drawing's left half, its labels in English and its accessible name in Arabic

#### Scenario: The Arabic Opera pin picture

- **WHEN** `/ar/extensions/gallery-wall-layout-generator?pinned=0&store=opera` is opened
- **THEN** the page shows one pin picture, Opera's, with its cube button marked 1 and its Extensions menu in the drawing's left half, its labels in English and its accessible name in Arabic

### Requirement: The page picks the visitor's store

The extension page SHALL pick one store before the first paint. `?store=edge` picks Edge and `?store=opera` picks Opera. Otherwise the browser decides: Edge when its brands hold "Microsoft Edge" or its user agent holds `Edg/`, `EdgA/` or `EdgiOS/`; Opera when its brands hold "Opera" or "Opera GX" or its user agent holds `OPR/`. Anything else is Chrome. G1 and F2 SHALL pick by the browser alone. With no script, every page shows Chrome. Any other `store` value is ignored.

#### Scenario: The Edge install tab

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0&store=edge` is opened in Chrome
- **THEN** the page shows the Edge lines and the Edge pin picture, and no Chrome line

#### Scenario: A Chrome Web Store install opened in Edge

- **GIVEN** a browser whose user agent holds `Edg/131`
- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0` is opened
- **THEN** the page shows the Edge lines

#### Scenario: The Opera install tab

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0&store=opera` is opened in Chrome
- **THEN** the page shows the Opera lines and the Opera pin picture, and no Chrome or Edge line

#### Scenario: Opera by its browser

- **GIVEN** a browser whose user agent holds `OPR/124`, or whose brands hold "Opera" or "Opera GX"
- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0` is opened
- **THEN** the page shows the Opera lines

#### Scenario: Chrome and every other browser

- **WHEN** the page is opened in Chrome with no `store`, or with `?store=firefox`, or in Firefox or Safari
- **THEN** the page shows the Chrome lines

#### Scenario: Edge on a phone

- **GIVEN** the user agent holds `EdgA/131`, Edge's id is set, and the extension page is live
- **WHEN** `/gallery-wall-planner` is opened
- **THEN** the extension section shows Edge's phone line

#### Scenario: No script

- **WHEN** the page is opened with JavaScript off and `?store=edge` or `?store=opera`
- **THEN** the page shows the Chrome lines

### Requirement: Each store's lines sit in the HTML once

Every line, link and drawing that differs by store SHALL sit in the server HTML once for each distinct text among the built stores, inside the same parent element, with only the picked store's shown. Stores that share a text SHALL share one copy of it. A line shared by every store SHALL sit once. The page's outline SHALL not change by store: the same headings, sections and order. Picking a store SHALL not move any block after the first paint. Where another requirement quotes a line, it quotes the Chrome line.

#### Scenario: One heading, two texts

- **WHEN** `/extensions/gallery-wall-layout-generator` is requested
- **THEN** the pin section holds one `h2` "Pin it to your toolbar", shared by both stores, and one text paragraph under it, which holds Chrome's text and Edge's text; only the Chrome text is visible in Chrome

#### Scenario: Opera's text beside them

- **WHEN** `/extensions/gallery-wall-layout-generator` is requested
- **THEN** the pin section's text paragraph holds Chrome's, Edge's and Opera's texts, each once, and only Opera's is visible with `?store=opera`

#### Scenario: Two stores share a text

- **WHEN** a line is the same for Chrome and Opera but differs for Edge
- **THEN** it sits in the HTML twice: once for Chrome and Opera, visible in both, and once for Edge

#### Scenario: No shift on pick

- **WHEN** `/extensions/gallery-wall-layout-generator?store=edge` or `?store=opera` loads
- **THEN** the page's cumulative layout shift is 0

### Requirement: The browsers question names every store

For every store, the FAQ "Which browsers does it run on?" SHALL answer "Chrome 116 or newer, Microsoft Edge 116 or newer, or Opera 102 or newer, on a computer. It opens in the browser's side panel." Opera 102 is the first Opera on Chromium 116. Every language SHALL say the same in its own words.

#### Scenario: The browsers answer in Chrome

- **WHEN** `/extensions/gallery-wall-layout-generator` is opened in Chrome
- **THEN** the answer to "Which browsers does it run on?" names Chrome 116, Microsoft Edge 116, Opera 102 and "the browser's side panel"

## ADDED Requirements

### Requirement: Opera visitors get Opera's how-to

For Opera, the page SHALL name Opera where it names Chrome. Opera pins an extension from the menu of its cube button (checked in Opera 141 on 2026-11-28). The answer names Opera's toolbar, the pin text names the cube (1) at the top right of Opera and then the pin (2), and the FAQ "Why isn't the button in my toolbar?" answer names Opera's cube button. The pin `h2`, the links between modes and "Already pinned?" are shared with Chrome. Every language SHALL say the same in its own words.

#### Scenario: Opera's FAQ answer

- **WHEN** `/extensions/gallery-wall-layout-generator?store=opera` is opened
- **THEN** the visible answer to "Why isn't the button in my toolbar?" is "Opera puts new extensions behind the cube button. Pin it once and it stays in the toolbar."

#### Scenario: Opera's pin mode

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0&store=opera` is opened
- **THEN** the heading "Pin it to your toolbar" is visible, the text above the pin picture reads "Opera keeps new extensions behind the cube button. Click the cube (1) at the top right of Opera, then the pin (2) next to Gallery Wall Layout Generator. Its button then stays in the toolbar.", and the section ends with "Already pinned? See how to use it", linking to `#usage`

#### Scenario: Opera's usage mode

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=1&store=opera` is opened
- **THEN** the answer paragraph reads "Click the extension's button in Opera's toolbar to open the side panel and plan a gallery wall. On any shop, right-click a print and pick “Try on my wall” to hang it on your wall at true size.", and the link under it reads "Show how to pin it" and points to `#pin`

#### Scenario: Opera's pin mode in German

- **WHEN** `/de/extensions/gallery-wall-layout-generator?pinned=0&store=opera` is opened
- **THEN** the pin section's visible heading and text are German, and the visible text names Opera

### Requirement: Opera's drawings keep Opera's English labels

The Opera pin picture and the Opera right-click figure SHALL draw Opera's own labels in English in every language, each marked `lang="en"`, as Opera 141 shows them. The pin picture reads "Extensions", "Access requested", "To give an extension access to this site, click it." and "Manage Extensions". The right-click figure reads "Copy Image" and "Inspect Element". The extension's name and "Try on my wall" stay English as everywhere. Each drawing's accessible name SHALL be in the page's language.

#### Scenario: The Opera pin picture's labels

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0&store=opera` is opened
- **THEN** the visible pin picture is marked 1 on the cube button and 2 on the pin next to "Gallery Wall Layout Generator", and its menu reads "Extensions" and "Manage Extensions"

#### Scenario: The Opera right-click figure's labels

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=1&store=opera` is opened
- **THEN** the visible right-click figure reads "Copy Image", "Try on my wall" and "Inspect Element"

#### Scenario: The Opera pin picture in French

- **WHEN** `/fr/extensions/gallery-wall-layout-generator?pinned=0&store=opera` is opened
- **THEN** the visible pin picture's menu title is "Extensions" and holds "Manage Extensions", both marked `lang="en"`, and its accessible name is in French and names the cube marked 1 and the pin marked 2

### Requirement: Opera appears only with its store values

Opera's store id SHALL be empty or 32 letters from a to p, and Opera's listing address SHALL be empty or start with `https://addons.opera.com/`. Both SHALL be set together or both left empty. While they are empty, no page SHALL link to Opera add-ons. The extension page SHALL still show Opera's how-to to Opera visitors, but with no store link. G1 and F2 SHALL show the Chrome section in Opera, and no page SHALL ask an Opera id.

#### Scenario: The Opera gate

- **WHEN** the unit suite reads Opera's store id and listing address
- **THEN** both are empty, or the id matches `^[a-p]{32}$` and the address starts with `https://addons.opera.com/`

#### Scenario: Opera before its values

- **GIVEN** Opera's store values are empty
- **WHEN** `/extensions/gallery-wall-layout-generator?store=opera` is opened
- **THEN** the page shows the Opera lines, holds no `a` element whose `href` starts with `https://addons.opera.com`, and shows no store link

#### Scenario: The section in Opera before its values

- **GIVEN** Opera's store values are empty and the extension page is live
- **WHEN** `/gallery-wall-planner` is opened in a browser whose user agent holds `OPR/124`
- **THEN** the section shows "Chrome extension" and a visible "Add to Chrome" link

#### Scenario: Opera with its values

- **GIVEN** fixture Opera store values and a live extension page
- **WHEN** the page's store link and the section are rendered for Opera
- **THEN** the link reads "Get it from Opera add-ons" and the section's button reads "Add to Opera", both pointing to the fixture listing address

#### Scenario: The Opera package pins its button

- **GIVEN** a fixture Opera store id, the page open at `?pinned=0&store=opera`, and only the Opera id replying, not pinned
- **WHEN** the Opera id's next reply says pinned
- **THEN** within 2 seconds the page is in usage mode and the address's query is `?store=opera`

### Requirement: Each FAQ answer sits under its own question

On the extension page, every language's FAQ answer SHALL be tied to its question, not to its place in the list. Each store's "Why isn't the button in my toolbar?" answer SHALL sit under that question in every language, whatever order the questions come in.

#### Scenario: The toolbar answer per store

- **WHEN** the unit suite renders X1's FAQ for each of the 28 languages
- **THEN** the item whose question is that language's "Why isn't the button in my toolbar?" holds Chrome's, Edge's and Opera's toolbar answers, and no other item holds any of them
