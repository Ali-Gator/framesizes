# gallery-wall-extension Specification

## Purpose

The Chrome extension "Gallery Wall Layout Generator": G1's gallery wall planner in Chrome's side panel and in a full-size tab, on a wall saved on the visitor's device, usable with no trip to the site.

## Public Interface

```typescript
// apps/extension/public/manifest.json — MV3, minimum_chrome_version "116",
//   permissions ["sidePanel", "contextMenus", "activeTab", "scripting"],
//   side_panel.default_path "sidepanel.html", background.js (module), externally_connectable framesizes.app
// apps/extension/src/background.ts — pure handlers over chrome-shaped Api / MenuApi, wired at the bottom
const HOW_TO = "https://framesizes.app/extensions/gallery-wall-layout-generator";
function howToUrl(uiLanguage: string | undefined, pinned: boolean, store: Store = "chrome"): string; // the how-to in the browser's language, English when the site lacks it; any store but Chrome adds &store=<store>
function onInstalled(api, details: { reason: string }, store: Store = <built STORE>): Promise<void>; // panel behaviour; install: howToUrl(api.i18n?.getUILanguage(), pinned, store)
// Api.i18n?: { getUILanguage(): string } — optional; a Chrome that reports none reads as English
function onStartup(api): Promise<void>;
function onMessageExternal(api, message, sender: { origin? }, reply): boolean; // { type: "status" } only
// reply: { installed: true; pinned: boolean; version: string }
const MENU_ID = "try-on-my-wall";
function registerMenu(menu: MenuApi): Promise<void>; // removeAll, then one item on images and links on http(s) pages
function onMenuClick(menu: MenuApi, io: TryIo, info, tab): Promise<void>;
interface TryIo {
  fetchImage(url): Promise<Blob | null>;
  crop(shot, rect): Promise<Blob | null>;
  saveTry(record: TryRecord): Promise<void>;
  clearTry(): Promise<void>;
  ping(): void;
}

// apps/extension/src/stores.ts — pure; the store is fixed at build time: `STORE=edge vite build` (pnpm zip:edge)
//   builds dist-edge/ and gallery-wall-layout-generator-edge.zip; `STORE=opera vite build` (pnpm zip:opera) builds
//   dist-opera/ and gallery-wall-layout-generator-opera.zip; unset builds Chrome's dist/; any other value stops the build.
//   Every zip leaves out .DS_Store files.
//   vite.config.ts defines import.meta.env.STORE, sets build.minify from STORES[store].minify, and its "store-locales"
//   plugin rewrites <outDir>/_locales through packageMessages.
type Store = "chrome" | "edge" | "opera";
const STORES: Record<Store, { locales: string[] | null; shortDesc?: string; dropStoreDesc: boolean; minify: boolean }>; // minify false for Opera only
function storeOf(value: string | undefined): Store; // "edge" or "opera", else "chrome"
function packageMessages(store: Store, locale: string, messages: Messages): Messages | null; // null leaves the locale out; Chrome gets messages back as is

// apps/extension/src/read-page.ts — readPage(srcUrl, linkUrl) injected by scripting.executeScript (self-contained)
interface PageRead {
  text: string; // body innerText, or for a link to another page that link's own words; ≤ 100,000 chars, never stored
  title: string; // for a link to another page its own name, else a heading in the wider card; else first h1, og:title, document.title; ≤ 80 chars
  url: string | null; // the picture: the clicked img, or the largest img / background-image in the largest link to linkUrl
  rect: { x; y; w; h; dpr } | null; // that picture's box
  shape: { w; h } | null; // its natural size
}
function fetchImage(url): Promise<Blob | null>; // http, https, data: only; image content-type only
function cropShot(shot: string, rect): Promise<Blob | null>; // OffscreenCanvas PNG

// apps/extension/src/find-sizes.ts — pure
interface FoundSize {
  w: number;
  h: number;
  unit: "in" | "cm" | "mm";
  label: string;
} // inches, as written
function findSizes(text: string): FoundSize[]; // ≤ 8, deduped either way round, 3–120 in sides

// apps/extension/src/store.ts — IndexedDB "gallery-wall", store "wall", one connection kept per page
// keys: "current" (StoredRecord), "photo" (Blob), "art:<frame id>" (Blob), "try" (TryRecord)
interface TryRecord {
  v: 1;
  id;
  at: number;
  image: Blob | null;
  shape: { w; h } | null;
  title;
  host;
  sizes: FoundSize[];
}
interface EndedTry {
  id: string;
  frame?: string; // the frame "Add" made
} // localStorage "gallery-wall-ended-try": the last try ended
function endTry(id: string, frame?: string, lost?: string): EndedTry; // written at once; lost: a frame found on no saved wall, not carried over
function endedTry(): EndedTry | null;
function isOver(ended: EndedTry, journal: unknown, current: unknown): boolean; // no frame, or its frame is on the wall a page loading now shows
function readTry(): Promise<{ tried: TryRecord | null; lost?: string }>; // null for a try that is over
function finishEndedTry(own?: EndedTry): Promise<void>; // puts a missing picture under the frame, deletes the ended try; never throws
const JOURNAL = "gallery-wall-closing"; // localStorage: a closing page's last StoredRecord
function journalWins(journal: unknown, current: unknown): boolean; // newer than the stored wall
const CHANNEL = "gallery-wall"; // { from: <page id>, added?: boolean } after a write, added: the one "Add" makes; { from: "worker", try: true } after a try

// apps/extension/src/saved-wall.ts
interface StoredRecord {
  v: 2;
  planner: SavedPlanner;
  photo: PhotoMeta | null;
  at?: number;
}
type PhotoMeta = Omit<SavedPhoto, "blob" | "stamp"> & { stamp: string }; // stamp changes with the bytes
type SavedPlanner = Pick<
  PlannerState,
  | "view"
  | "template"
  | "sizes"
  | "gap"
  | "moved"
  | "group"
  | "added" // a print's picture URL stripped
  | "removed"
  | "hangers"
  | "lastType"
  | "nextId"
> & { wall: "sample" | "photo" };
function toSaved(state): SavedPlanner;
function holdsPhoto(state): boolean; // a photo with its scale, on screen or behind "Change photo"
function savedPhoto(state, kept, blob, fromStore?): SavedPhoto | null; // the held photo with its own bytes (`blob`; kept's only without one), else kept; kept itself in "Change photo" on the stored photo unchanged, its file the same object
function fromSaved(record: unknown, makeUrl, blobs?: StoredBlobs, artUrl?, held?): PlannerState | null; // v1 or v2; held: the URL the page already has for a print whose bytes were not read
function toStored(
  next: WallRecord,
  before: WallRecord | null,
): { current; photo; putPhoto: Blob | null };
function artChanges(keys, planner, pending): { put: [id, Blob][]; remove: string[] };
function photoToKeep(current: StoredRecord, stored: unknown): PhotoMeta | null; // the stored photo, when its stamp is not the one being written
function readWall(known?: ReadonlySet<string>): Promise<{ record: unknown; blobs: StoredBlobs }>; // skips the art bytes of ids in known
function writeWall(current: StoredRecord, putPhoto: Blob | null): Promise<boolean>; // no print pictures; true: the other page's photo was kept
function writeArt(frameId: string, picture: Blob): Promise<boolean | null>; // after writeWall; true: put, null: the stored wall does not hold the frame

// apps/extension/src/smaller-copy.ts
function copySize(size: { width; height }): { width; height }; // pure; longer side at most 2,400 px, never enlarged
function smallerCopy(photo: Blob): Promise<Blob | null>; // WebP; null when it cannot be drawn or is no smaller

// apps/extension/src/use-wall.ts — useWall(): { planner, ready, hasPhoto, save, wall: "sample" | "photo" | "new",
//   dispatch, chooseWall, addPrint(print, picture) }; addPrint returns { frame, saved: Promise<boolean> }, or nothing
//   when the wall refuses the print; saved: a saved wall holds the frame, its picture stored or not
type SaveState = "unknown" | "saved" | "failed"; // useWall's save: unknown until the wall is read, or when it cannot be
// apps/extension/src/try/ — useTry(): { record, image, clear(added?) }, tryReducer, hang.ts (turnSize, turnLabel, hangPrint, distancesOf,
//   withDistance, dragPrint, tipOf), SizeStep, HangView
// apps/extension/src/panel.tsx, tab.tsx — the two pages; toolbar.tsx — WallSelect, OpenFull, SavedLine({ save, saved?, failed })
// apps/extension/src/shims/ — next/dynamic (React.lazy in Suspense) and next/link (a plain <a>)
```

## Behavior

- The extension renders G1's own `GalleryWall` and reducer, imported from `apps/web/src` through the `@/` alias; Vite builds the two pages and the worker into `apps/extension/dist`. The worker bundle imports nothing from G1.
- A page reads the wall on start and renders the planner once it has. A visitor's change is written 300 ms after the last one, or at once when the page is hidden or a print is added; a write that changes nothing saved is skipped, unless another write is under way: the saved wall is not settled then.
- A write puts `current`, the photo's bytes only when their `stamp` changes, and deletes `art:` keys whose print is gone, in one transaction. Once it has committed, each new print's picture follows in a write of its own, put only while the stored wall holds its frame; then the page posts on the channel again. A picture that fails is tried again after the next layout write. A v1 record is read as it is and split into keys on the next write. The bytes are always those of the photo on screen: each object URL has its own file, one made from the stored photo included.
- A write that names no new photo bytes reads the stored photo first, in the same transaction. When the `photo` key holds bytes and the stored `stamp` is not the one being written, that photo stays with its own meta and only the layout is written. The page then owes a read (below).
- When a write with new photo bytes fails, the page makes one smaller copy from the picked file (`smallerCopy`) and tries the write once more with it, unless the other page's "Add" was read or a newer write started here meanwhile. When the write before it has stored that very file by then, it makes no copy and writes only the layout. A photo has one copy, whatever URL shows it. The copy takes the file's place only once it is saved; until then each save tries the file first. The photo's `width`, `height` and marks stay those of the picked file.
- `save` follows the last write: `saved` after a read of storage, a write that landed or one with nothing to save; `failed` after a write whose last try failed, or a new photo whose bytes could not be read. A stale or overtaken write, and a print's picture that does not fit, change nothing. After a read that failed with a wall on screen it is `unknown`, or stays `failed`.
- After a write the page posts on the channel; the other page reads the wall again and keeps its selection. With a change of its own waiting or a photo step open, it owes that read instead. A read that ends while a write of this page is under way, a change waits or a photo step is open, or after a write failed meanwhile, is not shown, and is owed too. So is a read that fails with a wall on screen, which stays there. An owed read is made when a write is over, even one with nothing to save, once no other write is under way, no change waits and no photo step is open. After a failed save it waits for the next save that lands. Only the other page's "Add" is shown at once: a write still on its way to the store is then dropped, also when that "Add" cannot be read, and one that lands after it makes the page owe a read. The last write wins, on the photo saved last. Two exceptions keep that true when "Add" is written at the click: its message (`added`) wins over a change waiting in the other page, which is given up; and a page that hears of another write in the 300 ms after its own "Add" writes its wall once more, in a photo step opened since too.
- Chrome drops an IndexedDB write started while a page closes, so the hide flush also journals `current` in `localStorage` with its time. The next page to read the wall, or an open page on the `storage` event, writes it when the stored `current` is older, then drops it. A write with new photo bytes is not journaled.
- "Add" and "Back" note the ended try in `localStorage` at once, with the added frame. "Back" deletes the stored try at once. After "Add" the panel deletes it only when the wall's write has saved the frame and the picture's write has settled, stored or not; when no saved wall holds the frame the try stays. An action that takes the added frame off the wall (remove, a template switch, the "Wall" select) drops the frame from the note and deletes the try. A page that loads later hides a try that is over and, after replaying the journal and before reading the wall, puts its picture under the frame when missing and deletes it, in one transaction. A try whose frame is on no saved wall and in no newer journal is not over: it is offered again.
- "Sample room" dispatches `toSample`; "My wall photo" dispatches `restorePhoto` on a fresh object URL of this page's new photo while a write is putting it, else of the stored photo, or `upload` with neither. In the upload and scale steps the select reads a disabled "New wall photo".
- "Try on my wall": the worker injects `readPage` with the clicked image's and link's addresses (a link to another page gives its own words and name in place of the page's; with no name there, a heading from a wider card around it, past links to its variants, "Add to cart" and other pages, up to any other picture), captures the tab (main frame only) and opens the panel in the click's own tick, and clears the last try. It then keeps the picture (fetch, else the screenshot cropped to the image's box, else none), the title, the host, the image's natural size and `findSizes` of the text as the `try` record, unless a newer click's try is stored, and pings the channel.
- The panel shows the try while one is stored and the planner is not in a photo flow step. The try's own state is in memory: a reload returns to the size step. The print hangs by `hangPrint` on `placeOf(planner)`'s wall, turned to the picture's shape, with the visitor's move on top; "Add to my layout" dispatches G1's `addPrint` and ends the try, "Back to my layout" ends it. The tab ignores the try.
- Units reuse the site's `localStorage["unit"]`; each page sets `<html data-unit>` before its first render. A typed print size keeps the unit it was typed in.
- One build per store from the same code and manifest. `pnpm --filter extension zip` builds Chrome's `dist/` with `public/` copied as it is. `pnpm --filter extension zip:edge` builds `dist-edge/` with `_locales/en` only, holding `appName` and the Edge `shortDesc`, and its worker opens the how-to with `&store=edge`. `pnpm --filter extension zip:opera` builds `dist-opera/` the same way with the Opera `shortDesc` and `&store=opera`, and leaves its scripts unminified so Opera's reviewers can read them.

## Edge Cases

- `STORE` set to a value `STORES` lacks, an inherited key such as `constructor` included, stops the build, so a typo never overwrites `dist/` with Chrome's package. Anything in `_locales` that is not a folder is left as it is.
- A record of another version, or none, starts the planner fresh. Storage that cannot be read starts it fresh, with no saved line, on a page's first read only: a later read that fails keeps the wall on screen; a save that fails shows the warning until one lands or the wall is read again.
- A wall photo of which not even the smaller copy fits, or whose file cannot be read, is not saved, nor is a layout made on it: the last saved wall stays whole.
- A page closed in the upload or a scale step comes back on the wall it came from: the scaled photo after "Change photo", else the sample room.
- A stored photo with no bytes, size or scale lays the template out again in the sample room. A print whose picture is missing, or did not fit on the device, hangs as a plain frame.
- If Chrome's settings call fails, the worker treats the button as not pinned and still opens the how-to tab and answers the site.
- A page Chrome will not let the extension read (Web Store, PDF viewer) gives a try with no sizes, the tab's title and no crop. An image in a subframe is never cropped. A `blob:` image falls back to the crop.
- With no shape known (no image found on the page and no picture), the size hangs as written.

## Requirements

### Requirement: The extension asks only for what it uses

The extension SHALL be a Manifest V3 extension for Chrome 116 or later. Its permissions SHALL be exactly `sidePanel`, `contextMenus`, `activeTab` and `scripting`. It SHALL declare no host permissions, no optional permissions and no content scripts. Only pages on `https://framesizes.app` SHALL be able to message it.

#### Scenario: The built manifest

- **WHEN** the built `manifest.json` is read
- **THEN** `manifest_version` is 3, `minimum_chrome_version` is "116", `permissions` is `["sidePanel", "contextMenus", "activeTab", "scripting"]`, there is no `host_permissions`, `optional_permissions` or `content_scripts` key, and `externally_connectable.matches` is `["https://framesizes.app/*"]`

### Requirement: The extension carries its name and icons

The extension SHALL be named "Gallery Wall Layout Generator" in English and by its translated name in every language it ships, in the manifest and on the toolbar button's tooltip. It SHALL ship the canvas's icon as PNG files at 16, 32, 48 and 128 px, for the toolbar and the store.

#### Scenario: Name and icons in the build

- **WHEN** the build is read
- **THEN** the manifest's `name` and `action.default_title` are both `__MSG_appName__`, the English `appName` message is "Gallery Wall Layout Generator", and `icons` and `action.default_icon` name PNG files at 16, 32, 48 and 128 px that exist with those pixel sizes

#### Scenario: Every language names the extension

- **WHEN** the build's `_locales` folders are read
- **THEN** every one defines a non-empty `appName` message

### Requirement: The toolbar button opens the side panel

Clicking the extension's toolbar button SHALL open Chrome's side panel on the extension's panel page. It SHALL open no popup.

#### Scenario: Install and browser start set the panel behaviour

- **WHEN** the extension is installed, updated, or Chrome starts with it installed
- **THEN** the side panel is set to open when the toolbar button is clicked, and the manifest declares no `action.default_popup`

### Requirement: The side panel holds the gallery wall planner

The panel SHALL hold G1's gallery wall layout generator, with its views, templates, gap, sizes, moves, warnings, nail marks and photo flow, laid out as at 360 px. It SHALL show no card edges and no widget title.

#### Scenario: The panel's first state

- **GIVEN** no saved wall
- **WHEN** the panel page opens at 360 × 800
- **THEN** it shows "One big, two on each side" in the sample room with the summary reading a group of 46 × 27 in, its top edge 69 in up, and no heading "Gallery wall layout generator"
- **AND** the page does not scroll sideways

### Requirement: The panel toolbar holds the wall, the units and "Open full size"

Above the planner the panel SHALL show a native select labelled "Wall" with "Sample room" and "My wall photo", an in | cm control labelled "Units", and an icon button named "Open full size". While a wall photo is saved, a line SHALL read "Your wall is saved on this device".

After a save that failed, that line's place SHALL hold a warning icon and "Your last changes are not saved on this device" instead, with or without a wall photo, until a save lands or the saved wall is read again. A screen reader SHALL be told when the warning appears, without losing focus. While the saved wall has not been read, or cannot be, and no save has failed, neither line SHALL show.

#### Scenario: The toolbar on a first open

- **GIVEN** no saved wall
- **WHEN** the panel page opens
- **THEN** the "Wall" select reads "Sample room", "Units" reads "in", the "Open full size" button is present, each control is at least 44 px tall, and the saved line is not shown

#### Scenario: A save that fails in the panel

- **GIVEN** the panel on the sample room, and storage that refuses the wall
- **WHEN** the gap is set to 2 in
- **THEN** the line under the toolbar reads "Your last changes are not saved on this device", in a live region, and "Your wall is saved on this device" is not shown

#### Scenario: The next save lands

- **GIVEN** the panel on a saved wall photo, showing the warning after a failed save
- **WHEN** storage takes the wall again and the gap is changed
- **THEN** the line reads "Your wall is saved on this device" and the warning is gone

### Requirement: The wall is saved on this device

The extension SHALL keep the planner's wall on the device: the template, the gap, the sizes, hand moves, added and removed frames, prints added from shops with their pictures, the group's move, the hangers, the view, and the wall photo with its scale, marks and floor line. Reopening the panel or the tab, or restarting Chrome, SHALL bring back the same wall. Open dialogs and pickers SHALL NOT be kept.

A change undone while a save is still running SHALL be saved too: once every save is over and no change waits, the stored wall is the one on screen.

When the device has no room for an added print's picture, the wall SHALL be saved without that picture: the print's frame and every later change are kept, and after a reload the frame hangs plain, at its size.

A wall photo SHALL be kept as the file the visitor picked. The stored scale, marks and floor line SHALL always be the ones made on the stored file. When the device has no room for that file, the extension SHALL keep a smaller copy of the same photo instead, its longer side at most 2,400 px, with the scale, the marks and the floor line unchanged. When not even the copy fits, the last saved wall SHALL stay as it was, whole, and the panel and the tab SHALL say that the last changes are not saved.

A page SHALL NOT store a layout made on its own new photo with an older saved photo: not when "Change photo" is pressed, and not when the new photo's file cannot be read, where nothing is written and the save counts as failed. The one layout stored on a photo it was not made on is a change made after the other page saved a new photo ("The panel and the tab show one wall").

#### Scenario: A changed layout survives a reload

- **GIVEN** the panel with the gap set to 2 in and frame A moved 4 in left
- **WHEN** the panel page is reloaded
- **THEN** the gap reads 2 in and frame A sits 4 in left of where the template puts it

#### Scenario: A wall photo survives a reload

- **GIVEN** the panel on a wall photo scaled from a marked sofa
- **WHEN** the panel page is reloaded
- **THEN** the photo is shown with the same scale and layout, the "Wall" select reads "My wall photo", and the saved line reads "Your wall is saved on this device"

#### Scenario: An added print survives a reload

- **GIVEN** the default layout with a 24 × 36 in unframed print added as frame F
- **WHEN** the panel page is reloaded
- **THEN** frame F is there at 24 × 36 in, drawn with the print's picture

#### Scenario: No room for a print's picture

- **GIVEN** a print with a picture hanging, and storage with room for the wall but not for a second copy of the picture
- **WHEN** "Add to my layout" is pressed, the gap is then set to 2 in, and the panel page is reloaded
- **THEN** the planner shows the print as frame F at its size with no picture, the gap reads 2 in, and no try is offered

#### Scenario: No room for the wall photo's file

- **GIVEN** storage with room for the wall but not for the picked photo's file
- **WHEN** the photo is scaled from a marked sofa, the gap is set to 2 in, and the panel page is reloaded
- **THEN** the photo is shown with the same scale and marks, the gap reads 2 in, and the stored photo is smaller than the picked file, its longer side at most 2,400 px

#### Scenario: Not even a smaller copy fits

- **GIVEN** a saved wall with the gap at 1 in, and storage that refuses every write of a new wall photo
- **WHEN** a new photo is scaled from a marked sofa and the panel page is reloaded
- **THEN** before the reload the panel says the last changes are not saved, and after it the saved wall is back with the gap at 1 in

#### Scenario: "Change photo" on a photo that is not saved yet

- **GIVEN** an older wall photo saved, and a new photo scaled whose saves have failed
- **WHEN** storage takes the wall again and "Change photo" is pressed
- **THEN** the stored wall holds the new photo with its own scale, not the older photo

#### Scenario: Leaving "Change photo" while the new photo is still saving

- **GIVEN** an older wall photo saved, and a new photo scaled whose save is still running
- **WHEN** "Change photo" is pressed, the "Wall" select is set to "My wall photo", and the save then lands
- **THEN** the stored file is the new photo's, with the new photo's size, scale and marks

#### Scenario: A change undone while its save is running

- **GIVEN** the panel and the full-size tab open on a saved wall with the gap at 1 in
- **WHEN** the gap is set to 2 in in the panel, and back to 1 in while the save of 2 in is still running
- **THEN** once the saves are over the stored gap is 1 in, both pages read 1 in, and the panel still reads 1 in after a reload

#### Scenario: Back to the sample room while the first photo is saving

- **GIVEN** a saved sample-room wall, and a first wall photo scaled whose save is still running
- **WHEN** the "Wall" select is set to "Sample room" and the saves then land
- **THEN** the panel shows the sample room before and after a reload, and "My wall photo" brings the photo back with its scale

### Requirement: The extension works offline and sends nothing

The panel and the full-size tab SHALL load their code, styles and fonts from the extension itself and SHALL make no network request. The only request the extension SHALL make is reading the right-clicked image once, on the "Try on my wall" click. The wall photo, the layout, the print pictures and the page text SHALL never leave the device, and the page text SHALL NOT be stored.

#### Scenario: No request leaves the extension

- **GIVEN** the panel page opened, a wall photo picked and scaled, and the full-size tab opened
- **WHEN** every request the two pages made is listed
- **THEN** each one is a `chrome-extension:` or `blob:` URL

#### Scenario: A try keeps only what the panel shows

- **GIVEN** a right-click on a print on a page whose text holds "24 x 36 in"
- **WHEN** the try is stored on the device
- **THEN** it holds the print's picture, the title, the host name and the sizes found, and no page text

### Requirement: "Open full size" opens the planner in its own tab

"Open full size" SHALL open the extension's tab page with G1's desktop widget on the same saved wall. The tab's top bar SHALL hold the icon, the `h1` "Gallery Wall Layout Generator", the saved line, the "Wall" select and "Units".

The saved line SHALL read "Saved on this device" once the saved wall has been read. After a save that failed it SHALL be a warning icon and "Last changes not saved" instead, until a save lands or the saved wall is read again. A screen reader SHALL be told when the warning appears, without losing focus. While the saved wall has not been read, or cannot be, and no save has failed, the line SHALL NOT show.

#### Scenario: Opening the full-size tab

- **GIVEN** the panel with "Grid of nine" picked
- **WHEN** "Open full size" is pressed
- **THEN** a new tab opens on the extension's tab page, its `h1` reads "Gallery Wall Layout Generator", and its widget shows nine frames, A to I, in the desktop layout

#### Scenario: A save that fails in the tab

- **GIVEN** the full-size tab reading "Saved on this device", and storage that refuses the wall
- **WHEN** the gap is set to 2 in
- **THEN** the top bar reads "Last changes not saved", in a live region, and no longer reads "Saved on this device"

#### Scenario: Storage that cannot be read

- **GIVEN** a browser that lets the extension store nothing
- **WHEN** the full-size tab opens
- **THEN** the planner starts fresh and the top bar shows neither line

### Requirement: The panel and the tab show one wall

A change made in the panel SHALL show in an open full-size tab without a reload, and a change in the tab SHALL show in the panel.

When one page saves a new wall photo and the other, which has not read it yet, then saves a change of its own, the new photo SHALL stay saved with its own scale, marks and floor line. The later change's layout SHALL be kept on that photo, and the page that made it SHALL then show the wall as saved. This holds for a change saved as a page closes, too.

A page that hears of the other page's save while a save of its own is still running, or while a change of its own waits to be saved, SHALL finish its own first, and the last save wins. A change made while the other page's wall is being read SHALL win over that wall in the same way, and a photo step opened then SHALL stay open. A new wall photo that is still being made smaller to fit SHALL NOT be given up for a change saved in the other page meanwhile: it is saved with the layout of the page it was scaled in. Only a print added in the other page meanwhile SHALL win over it, as it wins over a change made before it or while the wall with that print is being read. Once saves of the two pages that overlapped have landed, with no change waiting and no photo step open, both pages SHALL show the wall that is stored. A waiting change that is put back, or that alters nothing saved, SHALL NOT keep the other page's wall off the screen once its wait is over.

A page in a photo step SHALL NOT show the other page's wall, a print added there included, until the step is left. Leaving the step with the layout as it was SHALL save nothing, on a wall photo too, and the page SHALL then show the stored wall. Picking or scaling a new photo, or leaving the step in a way that changes the layout, is a change of this page and SHALL be saved as one: added frames and prints go, the other page's included, as they do within one page.

When the page's own save fails, it SHALL keep its unsaved wall on screen under the warning, and SHALL NOT replace it with a wall the other page saved while that save was running.

When the saved wall cannot be read again, a page that already shows a wall SHALL keep it on screen, with its added frames and their pictures, and SHALL NOT show the default wall. It SHALL NOT claim that the wall is saved: with no save failed neither line shows, and a warning that shows SHALL stay. The page SHALL read the wall again after its next save, or when the other page saves. When it is a print added in the other page that cannot be read, a save of this page still running SHALL be given up as when it can be read, so that it does not take the print off the stored wall.

#### Scenario: A gap set in the tab reaches the panel

- **GIVEN** the panel and the full-size tab open on the same wall
- **WHEN** the gap is set to 1 in in the tab
- **THEN** the panel's gap reads 1 in and its frames are laid out again

#### Scenario: A change made over a photo the other page replaced

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo"
- **WHEN** a new photo is scaled in the panel, and the tab then goes back to the old photo and sets the gap to 2 in
- **THEN** the stored photo is the panel's, with the panel's scale and marks, the stored gap is 2 in, and both pages show that photo

#### Scenario: A change saved while the other page's wall is being read

- **GIVEN** the panel and the tab open, and the panel still reading the wall the tab has just saved
- **WHEN** the gap is set to 2 in in the panel and its save starts before that read ends
- **THEN** the panel and the tab read 2 in, and so does the stored wall

#### Scenario: A new photo saved while the other page's wall is being read

- **GIVEN** an older wall photo saved, and the panel still reading a wall the tab has just saved
- **WHEN** a new photo is scaled in the panel and its save starts before that read ends
- **THEN** the panel shows the new photo, and after the gap is then changed the stored file is still the new photo's, with the new photo's scale

#### Scenario: The other page saves while a new photo is made smaller

- **GIVEN** storage with no room for the picked photo's file, and a new photo scaled in the tab whose smaller copy is still being made
- **WHEN** the gap is set in the panel, and the smaller copy is then ready
- **THEN** the new photo stays on screen in the tab, its smaller copy is stored with its own scale and the tab's gap, and both pages show it

#### Scenario: The other page saves while a new photo fits in no size

- **GIVEN** storage that refuses every write of a new wall photo, and a new photo scaled in the tab whose smaller copy is still being made
- **WHEN** the gap is set in the panel, and the smaller copy is then refused too
- **THEN** the tab still shows the new photo and reads "Last changes not saved", and the stored wall is the panel's

#### Scenario: A print added just as the other page's new photo arrives

- **GIVEN** the panel and the tab on one saved wall photo, and a print hanging in the panel
- **WHEN** a new photo is scaled in the tab, and "Add to my layout" is pressed in the panel just after it has read that wall and before it has drawn it
- **THEN** the older photo's file is never stored again, and both pages show the print on the new photo

#### Scenario: A change waiting when the other page saves, then put back

- **GIVEN** the panel and the tab on one wall with the gap at 1 in, and the gap just set to 3 in in the panel and not saved yet
- **WHEN** the tab saves a gap of 2 in, and the panel's gap is then put back to 1 in before it was saved
- **THEN** the panel, the tab and the stored wall read 2 in

#### Scenario: A change not saved yet when the other page's wall has been read

- **GIVEN** the panel and the tab open, and the panel reading the wall the tab has just saved
- **WHEN** the gap is set to 2 in in the panel, and that read ends before the change is saved
- **THEN** the panel, the tab and the stored wall read 2 in, and a photo the tab saved is still the stored one

#### Scenario: A photo step opened while the other page's wall is being read

- **GIVEN** the panel reading the wall the tab has just saved with a gap of 4 in
- **WHEN** "Use my wall photo" is pressed in the panel before that read ends
- **THEN** the upload step stays open, and after "Sample room" is picked the panel's gap reads 4 in

#### Scenario: Out of the upload step after the other page saved

- **GIVEN** the panel and the tab in the sample room, the tab in its upload step
- **WHEN** the gap is set to 2 in in the panel, and the tab then goes back to the sample room
- **THEN** the tab's gap reads 2 in, and the stored gap is still 2 in

#### Scenario: Back to my photo after the other page saved

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo"
- **WHEN** the gap is set to 2 in in the panel, and "Back to my photo" is pressed in the tab
- **THEN** the stored gap is still 2 in, and both pages read 2 in

#### Scenario: A print added while the other page is in a photo step

- **GIVEN** the full-size tab in a photo step, and a print hanging in the panel
- **WHEN** "Add to my layout" is pressed in the panel, the tab leaves the step with its layout as it was, and its gap is set to 2 in once it shows the print
- **THEN** both pages show the print with its picture and a gap of 2 in, and so they do after a reload

#### Scenario: To the sample room after a print was added to the photo wall

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo", and a print hanging in the panel
- **WHEN** "Add to my layout" is pressed in the panel, and "Sample room" is then picked in the tab
- **THEN** both pages show the template in the sample room without the print, and the photo is still stored with its scale

#### Scenario: The saved wall cannot be read again

- **GIVEN** the full-size tab on a saved wall with a gap of 1 in and an added frame, and storage that refuses the next read
- **WHEN** the tab hears that the other page saved
- **THEN** the tab keeps its gap of 1 in and the added frame and shows neither line, and after the gap is then set to 2 in with storage working again the stored wall still holds the frame and the line reads "Saved on this device"

### Requirement: The wall select switches walls without losing the photo

"Sample room" SHALL lay the template out in the sample room and keep any saved wall photo with its scale, one the other page saved meanwhile included. "My wall photo" SHALL return to the saved photo, or to a newer one scaled on this page while its save is still running, and lay the template out on it. With neither, it SHALL open the upload step.

"Sample room" picked in the upload step, before a photo is picked there, only leaves the step: the layout stays as it was. When the other page has saved meanwhile, the page then shows that wall, on its photo if it is on one ("The panel and the tab show one wall"). In the same way, "My wall photo" picked in "Change photo" with the layout unchanged shows the sample room when the other page has switched to it meanwhile; picked again, it stays on the photo.

#### Scenario: To the sample room and back

- **GIVEN** a wall photo scaled from a marked sofa
- **WHEN** the "Wall" select is set to "Sample room" and then to "My wall photo"
- **THEN** the photo is back with the same scale, and "One big, two on each side" sits 8 in above the sofa

#### Scenario: No photo saved yet

- **GIVEN** no saved wall photo
- **WHEN** the "Wall" select is set to "My wall photo"
- **THEN** the planner shows its upload step

#### Scenario: Back to the sample room after the other page saved the first photo

- **GIVEN** no saved wall photo, and the tab in its upload step
- **WHEN** a photo is scaled in the panel, and the tab then goes back to the sample room and at once sets the gap to 2 in
- **THEN** the panel's photo is still stored with its scale, and "My wall photo" shows it in both pages

#### Scenario: Out of the upload step after the other page saved the first photo

- **GIVEN** no saved wall photo, and the tab in its upload step
- **WHEN** a photo is scaled in the panel, the tab then goes back to the sample room, and nothing else is changed
- **THEN** the tab shows the panel's photo wall, the photo is still stored with its scale, and "Sample room" picked again in the tab puts both pages in the sample room

#### Scenario: Back to the photo after the other page went to the sample room

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo"
- **WHEN** "Sample room" is picked in the panel, and "My wall photo" is then picked in the tab, twice
- **THEN** after the first pick the tab shows the sample room, and after the second both pages and the stored wall are on the photo with its scale

#### Scenario: Back to a new photo that is still saving

- **GIVEN** an older wall photo saved, and a new photo scaled whose save is still running
- **WHEN** the "Wall" select is set to "Sample room" and then to "My wall photo", the save lands, the gap is set to 2 in, and the page is reloaded
- **THEN** before and after the reload the new photo is shown with its own scale and marks, and the gap reads 2 in

### Requirement: Units are shared and kept

"Units" SHALL switch every number in the planner between inches and centimetres, by G1's rounding. The choice SHALL apply to the panel and the tab together and SHALL be kept between visits.

#### Scenario: Centimetres in both pages

- **GIVEN** the panel and the full-size tab open on the default wall
- **WHEN** "cm" is picked in the panel
- **THEN** both summaries read 117 × 69 cm, and after the panel page is reloaded "Units" still reads "cm"

### Requirement: The first install opens the how-to page

On a first install, and only then, the extension SHALL open one tab on the how-to page in the browser's interface language, with `?pinned=1` when its toolbar button is pinned and `?pinned=0` when it is not. The English page is `https://framesizes.app/extensions/gallery-wall-layout-generator`; a translated one sits under its site language code, such as `/ru/extensions/gallery-wall-layout-generator`. A language the site lacks, or one the browser does not report, SHALL open the English page. The Edge package SHALL add `&store=edge` and the Opera package `&store=opera` after `pinned`; the Chrome package SHALL add nothing.

#### Scenario: A fresh install with the button not pinned

- **GIVEN** the toolbar button is not pinned and Chrome's interface language is English
- **WHEN** the extension is installed
- **THEN** one tab opens on `https://framesizes.app/extensions/gallery-wall-layout-generator?pinned=0`

#### Scenario: An update opens nothing

- **WHEN** the extension is updated or Chrome is updated
- **THEN** no tab opens

#### Scenario: A fresh install in another language

- **GIVEN** the toolbar button is pinned
- **WHEN** the extension is installed in Chrome whose interface language is `ru`, `de-AT`, `fil`, `zh-CN`, `pt-BR`, `pt-PT` or `nb`
- **THEN** one tab opens on `https://framesizes.app/<code>/extensions/gallery-wall-layout-generator?pinned=1`, where `<code>` is `ru`, `de`, `tl`, `zh-hans`, `pt-br`, `pt-pt` or `no` in that order

#### Scenario: A fresh install in a language the site lacks

- **WHEN** the extension is installed in Chrome whose interface language is `zh-TW`, `ca` or `en-GB`, or Chrome reports no language
- **THEN** the tab opens on the English page, `https://framesizes.app/extensions/gallery-wall-layout-generator`, with its `pinned` query

#### Scenario: A fresh install from Microsoft Edge Add-ons

- **GIVEN** the Edge package, its toolbar button not pinned
- **WHEN** it is installed in Edge whose interface language is `de`
- **THEN** one tab opens on `https://framesizes.app/de/extensions/gallery-wall-layout-generator?pinned=0&store=edge`

#### Scenario: A fresh install from Opera add-ons

- **GIVEN** the Opera package, its toolbar button not pinned
- **WHEN** it is installed in Opera whose interface language is `fr`
- **THEN** one tab opens on `https://framesizes.app/fr/extensions/gallery-wall-layout-generator?pinned=0&store=opera`

### Requirement: The site can ask whether the extension is installed and pinned

A message `{ "type": "status" }` from a page on `https://framesizes.app` SHALL get the reply `{ "installed": true, "pinned": <boolean>, "version": "<manifest version>" }`, with `pinned` read when the message arrives. Any other message SHALL get no reply.

#### Scenario: The how-to page asks after the visitor pins the button

- **GIVEN** the toolbar button was pinned after install
- **WHEN** the site sends `{ "type": "status" }`
- **THEN** the reply is `{ "installed": true, "pinned": true, "version": "<manifest version>" }`

#### Scenario: An unknown message

- **WHEN** the site sends `{ "type": "hello" }`
- **THEN** the extension sends no reply

### Requirement: The panel and the tab are accessible

The panel and the tab SHALL keep G1's accessibility: named drawings, radio groups, a native "Hanger for" select, a live region, and controls at least 44 px. The toolbar's "Wall" control SHALL be a native select and "Open full size" an icon button with that accessible name.

#### Scenario: No detectable violations

- **WHEN** axe runs on the panel's first state, the panel's Nail marks view, and the full-size tab
- **THEN** it reports no violations

### Requirement: The 128 px icon has a clear border

The 128 px icon that the manifest names SHALL be the canvas's icon drawn 96 px wide and 96 px high, centred, with a fully transparent 16 px border on every side, as Chrome's install dialog and extensions page expect. The 16, 32 and 48 px icons keep the art edge to edge.

#### Scenario: The 128 px icon in the build

- **WHEN** the manifest's 128 px icon is read
- **THEN** every pixel within 16 px of an edge is fully transparent, and the art reaches the 96 px square inside that border

### Requirement: Right-clicking an image offers "Try on my wall"

The extension SHALL add one context-menu item, "Try on my wall", shown for images and for links on `http` and `https` pages only, so a print drawn as a CSS background inside a link is offered too. Choosing it SHALL open the side panel in that window on the try for that image. Chosen on a link, the try SHALL take the picture inside the link: an image, or a CSS background image of the link or of an element inside it. A link with no picture SHALL still open the try, with no picture.

#### Scenario: The menu item on an image

- **WHEN** the extension is installed or updated
- **THEN** one menu item titled "Try on my wall" exists, for the `image` and `link` contexts, on `http://*/*` and `https://*/*` pages

#### Scenario: Choosing it opens the panel on the print

- **GIVEN** a shop page with a print image that is in no link to another page, and the panel closed
- **WHEN** "Try on my wall" is chosen on the image
- **THEN** the side panel opens in that window and shows "What size is it?" with the print's picture, "From <the page's host>" and the page's title

#### Scenario: A print drawn as a link's background

- **GIVEN** a shop page whose print is a CSS background image on an element inside a link that holds no words, and the panel closed
- **WHEN** "Try on my wall" is chosen on the link
- **THEN** the side panel opens on the try with that background image as the print's picture, "From <the page's host>" and the page's title

#### Scenario: A link with no picture

- **GIVEN** a page with a text link that holds no image and no background image
- **WHEN** "Try on my wall" is chosen on the link
- **THEN** the side panel opens on the try with no picture, and the sizes come from the link's own words

### Requirement: The page is read only on the click

The extension SHALL read a page only when "Try on my wall" is chosen on it, and only that page's frame. It SHALL take the image, the print's title, the host name and the print sizes, and nothing else. The title SHALL be the page's own title, unless the click was on a link to another page, or on a picture inside one: then it SHALL come from the words of the links to that address, query included, in this order: a heading in the link or beside it in its card (the box around it with no link elsewhere), the link's text, its `aria-label`, its picture's alternative text. Words that name no print SHALL be passed over: a price, a size alone, a file name, a button's words such as "Quick view" or "Shop now", and words that links to other pages carry too. A link to the same path is never another page's here, whatever its query. Nor is another address on the same site whose last path part and query are the same, a variant's query aside. Where that last part is a fixed word ("p", "detail" or "details") and the address has no query but a variant's, the part before it SHALL be the same too.

With none left, the title SHALL be a heading from a wider card around the link, if there is one. The wider card may also hold links to this print's variants (the same path, only `variant` differing), "Add to cart" links (`add-to-cart` as the only query), and links to other pages. It ends before the first box that holds a picture outside a link to this print or its variants, a link to the same path or to this page with any other query, or the page's own heading, or that is a section of the page. With no heading there either, the title SHALL be the page's. A link to the page itself (its canonical address counts), to the clicked picture's own file or to any image file is not a link to another page. When the page cannot be read, the try SHALL still open with no size found.

#### Scenario: A page that cannot be read

- **GIVEN** an image on a page where Chrome blocks extensions from reading it
- **WHEN** "Try on my wall" is chosen
- **THEN** the panel opens on the try with no size found and the width and height fields open

#### Scenario: A print in a shop's grid

- **GIVEN** a page headed "Wall Art" whose prints each link to their own page, one link holding the heading "Blue Hour", the text "From $24" and the text "18 x 24 in"
- **WHEN** "Try on my wall" is chosen on that print's picture or on its link
- **THEN** the try is titled "Blue Hour", and its only size is "18 × 24 in"

#### Scenario: A print's name beside its link

- **GIVEN** a page headed "Wall Art" with cards whose link holds only the picture, the name "Blue Hour" being a heading in the same card outside the link
- **WHEN** "Try on my wall" is chosen on that picture
- **THEN** the try is titled "Blue Hour"

#### Scenario: Links that differ only in their query

- **GIVEN** a page linking to "/product?id=1" with the words "Blue Hour, 18 x 24 in" and to "/product?id=2" with the words "Red Dune, 24 x 36 in"
- **WHEN** "Try on my wall" is chosen on the first link
- **THEN** the try is titled from the first link's words, and its only size is "18 × 24 in"

#### Scenario: A link with no words of its own

- **GIVEN** a page headed "Blue Hour Print" with a link to another page that reads only "See the print"
- **WHEN** "Try on my wall" is chosen on the link
- **THEN** the try is titled "Blue Hour Print" and has no size found

#### Scenario: A picture linked to its own full-size file

- **GIVEN** a product page whose picture links to that picture's image file
- **WHEN** "Try on my wall" is chosen on the picture
- **THEN** the try takes the page's title and the sizes in the page text

#### Scenario: A swatch or an artist link in the print's card

- **GIVEN** a page headed "Wall Art" with cards whose link holds only a picture with no alternative text, each card also holding the heading "Blue Hour" and a link to the same print with `?variant=2`, a text link to the artist's page, or an "Add to cart" link with `?add-to-cart=7`
- **WHEN** "Try on my wall" is chosen on that picture
- **THEN** the try is titled "Blue Hour"

#### Scenario: The name of the print next to it

- **GIVEN** a page headed "Wall Art" where a link holding only a picture sits in one box with another print's picture and its heading "Red Dune", or with "/product?id=2" and "Red Dune" when the click was on "/product?id=1"
- **WHEN** "Try on my wall" is chosen on the first picture
- **THEN** the try is titled "Wall Art"

#### Scenario: One print at two addresses

- **GIVEN** a page headed "Wall Art" linking to "/collections/art/products/blue-hour" and, under "Recently viewed", to "/products/blue-hour", both links reading "Blue Hour"
- **WHEN** "Try on my wall" is chosen on either link
- **THEN** the try is titled "Blue Hour"

#### Scenario: The picture and the name at two addresses

- **GIVEN** a card whose picture links to "/collections/art/products/blue-hour" with no words, and whose heading "Blue Hour" links to "/products/blue-hour"
- **WHEN** "Try on my wall" is chosen on the picture
- **THEN** the try is titled "Blue Hour"

#### Scenario: Prints whose addresses end in the same word

- **GIVEN** a page headed "Wall Art" linking to "/blue-hour/p" and "/red-dune/p", each link reading "Limited edition" and then its print's name
- **WHEN** "Try on my wall" is chosen on the first link
- **THEN** the try is titled "Blue Hour"

#### Scenario: The next print's name where addresses end in the same word

- **GIVEN** a page headed "Wall Art" where a link to "/blue-hour/p" holds only a picture with no alternative text, in one box with the heading "Red Dune" linked to "/red-dune/p"
- **WHEN** "Try on my wall" is chosen on that picture
- **THEN** the try is titled "Wall Art"

### Requirement: The sizes come from the page text

The try SHALL list each print size in the page text once, in page order, up to eight. When the click was on a link to another page, or on a picture inside one, it SHALL read only that link's own words in place of the page text, because the rest of the page lists other prints; a file name is not read. It SHALL read W × H in inches, centimetres or millimetres, written with "x", "×" or "by", with or without unit marks; a size with no unit SHALL count as inches. Sides under 3 in or over 120 in, and sizes in pixels, SHALL be left out.

#### Scenario: The forms the canvas names

- **WHEN** the page text holds "24 x 36 in", "60 × 90 cm" and "24x36"
- **THEN** the chips read "24 × 36 in" and "60 × 90 cm", and "24x36" is the same size as the first

#### Scenario: Numbers that are not print sizes

- **WHEN** the page text holds "1920x1080", "1920 x 1080 px" and "2 x 2 in"
- **THEN** no size is found

#### Scenario: Other prints' sizes on the page

- **GIVEN** a grid of prints whose clicked link holds no size, while other prints on the page list "24 x 36 in" and "12 x 16 in"
- **WHEN** "Try on my wall" is chosen on that link
- **THEN** no size is found

### Requirement: The size step asks for the size the visitor would buy

"What size is it?" SHALL show the sizes found as chips, then "Other size", a Frame choice of Unframed or a 1 in frame (Unframed first), and "Hang it on my wall". One size found SHALL be picked. With several, none SHALL be picked and the button SHALL wait, saying why. With none, the step SHALL say "No size found for this print. Type the one you'd buy." With none, or with "Other size", width and height fields SHALL open.

#### Scenario: Several sizes found

- **GIVEN** a page listing 12 × 16 in, 18 × 24 in and 24 × 36 in
- **WHEN** the try opens
- **THEN** no chip is pressed, "Hang it on my wall" is disabled, and the line beside it reads "Pick a size first: this page lists three."
- **AND** pressing "24 × 36 in" enables the button

#### Scenario: One size found

- **GIVEN** a page listing only 24 × 36 in
- **WHEN** the try opens
- **THEN** "24 × 36 in" is pressed and "Hang it on my wall" is enabled

#### Scenario: No size found

- **GIVEN** a print with no size found
- **WHEN** the try opens
- **THEN** the step reads "No size found for this print. Type the one you'd buy.", the width and height fields are open and "Hang it on my wall" waits until both hold a length

### Requirement: The print hangs at true size on the saved wall

"Hang it on my wall" SHALL show the print alone, at the picked size, on the saved wall photo, or in the sample room with no photo saved. The layout's frames SHALL be hidden. A landscape picture SHALL hang its longer side across. The print SHALL hang 8 in above a sofa or bed when one is marked, else centred at 57 in, centred between the known wall edges.

#### Scenario: Unframed in the sample room

- **GIVEN** no saved wall photo and a 24 × 36 in portrait print picked, Unframed
- **WHEN** "Hang it on my wall" is pressed
- **THEN** the print hangs 18 in from the ceiling, 8 in above the sofa, and 60 in from each side of the wall, and no layout frame is drawn

#### Scenario: With a 1 in frame

- **GIVEN** the same print hanging
- **WHEN** Frame is set to "1 in frame"
- **THEN** the size line reads "24 × 36 in · 26 × 38 framed" and the print hangs 16 in from the ceiling, 8 in above the sofa, and 59 in from each side

#### Scenario: A landscape picture

- **GIVEN** a picture wider than it is tall and "24 × 36 in" picked
- **WHEN** it hangs
- **THEN** it is 36 in wide and 24 in tall

### Requirement: The print's distances and tip follow F2

The print SHALL show and set its four distances as a frame does on F2, in the visitor's unit, and SHALL drag inside the wall. When a sofa or bed is on the wall, a tip SHALL name the art width that fills it: two-thirds of the furniture's width.

#### Scenario: The tip over the sample sofa

- **GIVEN** the print hanging in the sample room
- **WHEN** the try view is shown
- **THEN** a line reads "Art about two-thirds of the sofa's width fills this wall: 56 in over the 84 in sofa."

#### Scenario: Setting a distance

- **GIVEN** the 24 × 36 in print hanging unframed in the sample room
- **WHEN** "To the sofa" is set to 10 in
- **THEN** the print's bottom edge sits 10 in above the sofa and "To the ceiling" reads 16 in

### Requirement: The try ends by adding the print or going back

The try view SHALL offer "Add to my layout", which adds the print to the planner as the next lettered frame with its picture, size and frame, placed beside the layout; "Back to my layout", which leaves the print out; and "Change size", which returns to the size step. Both of the first two SHALL return to the planner as it was, with the print added or not. Once ended, a try SHALL NOT come back, and an added print SHALL keep its picture, even when the panel closes right after the click. The one picture it may lose is one the device has no room for ("The wall is saved on this device").

The stored try of an added print SHALL be deleted only once a saved wall holds its frame. A try still stored whose added frame is on no saved wall and in no newer journal SHALL be offered again, since it is all that is left of the print. A print whose frame the visitor removed SHALL NOT be offered again, saved or not.

A change made in the other page before the print was added, and not saved yet, SHALL NOT take the added print away: the later action wins.

#### Scenario: Adding the print

- **GIVEN** the default layout of five frames and a 24 × 36 in print hanging unframed
- **WHEN** "Add to my layout" is pressed
- **THEN** the planner shows six frames, frame F is the print at 24 × 36 in with its picture and is selected, and frames A to E are where they were

#### Scenario: Going back

- **GIVEN** the print hanging
- **WHEN** "Back to my layout" is pressed
- **THEN** the planner shows the layout as it was and the print is gone

#### Scenario: A full layout

- **GIVEN** a layout of 12 frames
- **WHEN** the try view is shown
- **THEN** "Add to my layout" is disabled and reads beside it "That's 12 frames, the most the planner holds."

#### Scenario: The panel closed right after adding

- **GIVEN** a print with a picture hanging, and a browser that drops the panel's last writes when it closes
- **WHEN** "Add to my layout" is pressed, the panel closes at once and is opened again
- **THEN** the planner shows the print as frame F with its picture, and no try

#### Scenario: The panel closed right after going back

- **GIVEN** a print hanging, and a browser that drops the panel's last writes when it closes
- **WHEN** "Back to my layout" is pressed, the panel closes at once and is opened again
- **THEN** the planner shows the layout as it was, and no try

#### Scenario: The panel closed before the wall could be saved

- **GIVEN** a print hanging on a wall photo whose bytes are not saved yet, and a browser that drops the panel's last writes when it closes
- **WHEN** "Add to my layout" is pressed, the panel closes at once and is opened again
- **THEN** the print is offered as a try again, with its picture, since no saved wall holds its frame

#### Scenario: The wall could not be saved after adding

- **GIVEN** a print with a picture hanging on a wall photo whose bytes are not saved yet, and a device that refuses to save the wall
- **WHEN** "Add to my layout" is pressed, the panel closes and is opened again
- **THEN** the print is offered as a try again, with its picture

#### Scenario: The frame removed right after adding

- **GIVEN** a print hanging
- **WHEN** "Add to my layout" is pressed, frame F is removed at once, and the panel is reloaded
- **THEN** the planner shows the layout without the print, and no try is offered

#### Scenario: The frame removed after a failed save

- **GIVEN** a print hanging, and a device that refuses to save the wall
- **WHEN** "Add to my layout" is pressed, frame F is removed, and the panel is opened again
- **THEN** the planner shows the layout without the print, and no try is offered

#### Scenario: A change waiting in the tab when the print is added

- **GIVEN** the panel and the full-size tab open on the same wall, a print hanging, and the gap just changed in the tab and not saved yet
- **WHEN** "Add to my layout" is pressed in the panel
- **THEN** both pages show the print as frame F with its picture, and it is still there after a reload

### Requirement: The try uses the wall select and a new wall photo

The panel's "Wall" select and in | cm SHALL apply to the hanging print. With no wall photo saved, the try view SHALL offer "Use my wall photo", which runs G1's upload and scale steps and then shows the print on the new photo. Leaving the upload with no photo picked SHALL return to the print in the sample room.

#### Scenario: Trying on a new wall photo

- **GIVEN** no saved wall photo and the print hanging in the sample room
- **WHEN** "Use my wall photo" is pressed and a photo is picked and scaled from a marked sofa
- **THEN** the print hangs 8 in above the marked sofa on the photo, and the "Wall" select reads "My wall photo"

### Requirement: A try waits for the visitor

A try SHALL stay until the visitor adds the print or goes back. Closing and reopening the panel SHALL return to its size step. A new "Try on my wall" SHALL replace it. The full-size tab SHALL show the planner, not the try.

#### Scenario: The panel closed during a try

- **GIVEN** a try at its size step with "24 × 36 in" pressed
- **WHEN** the panel page is reloaded
- **THEN** it shows "What size is it?" for the same print

### Requirement: The wall select names the upload step

While the planner is in the upload or a scale step, the "Wall" select SHALL read a disabled "New wall photo", so that picking "My wall photo" or "Sample room" acts from there.

#### Scenario: Back to the saved photo from the upload step

- **GIVEN** a saved wall photo, and the planner in the upload step after "Change photo"
- **WHEN** the "Wall" select is set to "My wall photo"
- **THEN** the saved photo is back with its scale

### Requirement: The try's new parts are accessible

The size chips SHALL be buttons with `aria-pressed` in a group labelled "Print size". A waiting "Hang it on my wall" or "Add to my layout" SHALL be described by the line that says why, SHALL be exposed as disabled to assistive technology, SHALL stay in the Tab order, and SHALL do nothing when pressed. The print's drawing SHALL be `role="img"` named by the print, its size and where it hangs. Every new control SHALL be at least 44 px tall.

#### Scenario: No detectable violations in the try

- **WHEN** axe runs on the size step with several sizes found and on the try view in the sample room
- **THEN** it reports no violations

#### Scenario: A waiting button keeps focus and says why

- **GIVEN** the size step with several sizes found and none picked
- **WHEN** the keyboard moves focus to "Hang it on my wall" and Enter is pressed
- **THEN** the button has focus, is reported disabled, is described by "Pick a size first: this page lists three.", and the size step is still shown

#### Scenario: A full layout's button does nothing

- **GIVEN** the try view on a layout that already holds 12 frames
- **WHEN** focus moves to "Add to my layout" and Enter is pressed
- **THEN** the button has focus, is reported disabled, is described by "That's 12 frames, the most the planner holds.", the try is still shown, and the layout still holds 12 frames

### Requirement: Two pages never share a print

Each print added from a try SHALL get a frame id that no other page of the extension can give, even one that has not yet reloaded the saved wall. A print's picture SHALL be stored and shown under its own id only, so one page's print never shows or overwrites another page's picture. Walls saved with earlier ids SHALL keep loading with their pictures.

#### Scenario: A stale page adds a print

- **GIVEN** two extension pages on one wall, both before any print, and the second page not told of the first page's save
- **WHEN** the first page adds print P1, and the second page, still on the wall without P1, adds print P2 from a try
- **THEN** P1 and P2 have different frame ids; the second page's write wins, so the store holds P2's picture under `art:<P2's id>` only, and after both pages reload, each shows P2 with P2's picture, never P1's

#### Scenario: An older saved print

- **GIVEN** a wall saved with a print under the id `a1` and its picture under `art:a1`
- **WHEN** the panel opens
- **THEN** the print shows with its picture

### Requirement: Two pages never share an added frame

Each frame added with "Add a frame" in the panel or the tab SHALL get a frame id that no other page of the extension can give, even one that has not yet reloaded the saved wall, so a kept selection or a hanger never lands on another page's frame. Walls saved with earlier ids SHALL keep loading.

#### Scenario: A stale page adds a frame

- **GIVEN** two extension pages on one wall with the same frames, and the second page not told of the first page's save
- **WHEN** the first page adds a frame with "Add a frame", and the second page, still on the wall without it, adds a frame with "Add a frame"
- **THEN** the two added frames have different frame ids

#### Scenario: An older saved frame

- **GIVEN** a wall saved with a frame added under the id `a1`
- **WHEN** the panel opens
- **THEN** the frame shows, and selecting it selects that frame

### Requirement: Each store gets its own package

The extension SHALL build one package per store from the same code and manifest. The Chrome Web Store package SHALL stay as it was. The Microsoft Edge Add-ons and Opera add-ons packages SHALL each declare English only. Each one's name and short description SHALL be what its store shows, and SHALL name no other browser. Each store's short description SHALL differ from every other store's. The Opera package's JavaScript SHALL not be minified.

#### Scenario: The Chrome package is unchanged

- **WHEN** the Chrome package is built
- **THEN** its manifest and its 28 `_locales` folders are the ones in `apps/extension/public`, and every `messages.json` keeps its `appName`, `shortDesc` and `storeDesc`

#### Scenario: The Edge package is English only

- **WHEN** the Edge package is built
- **THEN** its manifest equals the Chrome package's, `_locales` holds only `en`, and that `messages.json` holds exactly `appName` and `shortDesc`
- **AND** `appName` is "Gallery Wall Layout Generator"

#### Scenario: The Edge short description

- **WHEN** the Edge package's `shortDesc` is read
- **THEN** it is 132 characters or fewer, differs from the Chrome package's English `shortDesc`, and contains neither "Chrome" nor "Google"

#### Scenario: The Opera package is English only

- **WHEN** the Opera package is built
- **THEN** its manifest equals the Chrome package's, `_locales` holds only `en`, and that `messages.json` holds exactly `appName` and `shortDesc`
- **AND** `appName` is "Gallery Wall Layout Generator"

#### Scenario: The Opera short description

- **WHEN** the Opera package's `shortDesc` is read
- **THEN** it is 132 characters or fewer, differs from the Chrome package's English `shortDesc` and from the Edge package's `shortDesc`, and contains none of "Chrome", "Google" or "Edge"

#### Scenario: Only the Opera package is unminified

- **WHEN** the three packages are built
- **THEN** the Opera package's scripts are not minified, and the Chrome and Edge packages' scripts are minified as before
