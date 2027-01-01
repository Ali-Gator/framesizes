import { createHash } from "node:crypto";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { type BrowserContext, chromium, expect, type Page, test as base } from "@playwright/test";

import { wallGet, wallHandle } from "./fixtures/wall-db";
import { scalePhoto, storedWall } from "./fixtures/wall-photo";

/*
 * The Chrome extension, loaded unpacked from apps/extension/dist (the root `test:e2e` builds it
 * first) into a fresh persistent Chromium profile per test: a first install every time.
 */
const DIST = path.resolve(import.meta.dirname, "../apps/extension/dist");
const PHOTO = path.resolve(import.meta.dirname, "fixtures/wall-1200x900.png");
const NEW_PHOTO = path.resolve(import.meta.dirname, "fixtures/photo-3024x4032.png");
const HOW_TO = "https://framesizes.app/extensions/gallery-wall-layout-generator";
const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

/** A fresh profile with the extension, Chrome's interface in `lang` (ignored on macOS). */
async function launch(lang: string) {
  const context = await chromium.launchPersistentContext("", {
    // Full Chromium in new headless mode: the headless shell loads no extensions.
    channel: "chromium",
    // Linux Chromium may take its UI language from LANGUAGE as well as --lang.
    env: { ...process.env, LANGUAGE: lang },
    args: [
      `--disable-extensions-except=${DIST}`,
      `--load-extension=${DIST}`,
      // The install tab never reaches the live site, even before the route below is set.
      "--host-resolver-rules=MAP framesizes.app 127.0.0.1:9",
      `--lang=${lang}`,
    ],
  });
  await context.route("https://framesizes.app/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>How to use it</title>" }),
  );
  return context;
}

const test = base.extend<{ context: BrowserContext; extensionId: string }>({
  // eslint-disable-next-line no-empty-pattern
  context: async ({}, use) => {
    const context = await launch("en-US");
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
    await use(new URL(worker.url()).host);
  },
});

/** An extension page, once the planner has read the saved wall. */
async function open(context: BrowserContext, id: string, file: "sidepanel" | "tab", page?: Page) {
  const p = page ?? (await context.newPage());
  if (file === "sidepanel") await p.setViewportSize({ width: 360, height: 800 });
  else await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto(`chrome-extension://${id}/${file}.html`);
  await p.waitForFunction(() => document.documentElement.dataset.galleryReady === "true");
  return p;
}
const planner = (page: Page) => page.locator("main .g");
const frames = (page: Page) => planner(page).locator(".wf-hit");
const field = (page: Page, name: string) => planner(page).getByLabel(name, { exact: true });
const wallSelect = (page: Page) => page.getByRole("combobox", { name: "Wall" });
const units = (page: Page) => page.getByRole("radiogroup", { name: "Units" });
/** The summary's size as shown in the visitor's unit. */
const summarySize = (page: Page) => planner(page).locator(".g-sum-i dd").first();

async function setField(page: Page, name: string, value: string) {
  await field(page, name).fill(value);
  await field(page, name).press("Enter");
}

/** The record IndexedDB holds, read in the page. */
const savedRecord = async (page: Page) =>
  (await wallGet<{ planner?: { gap?: number; template?: string }; photo?: unknown }>(
    page,
    "current",
  ).catch(() => null)) ?? null;

/** Picks the fixture photo and sets the scale from the marked sofa. */
async function scaleFromSofa(page: Page) {
  await planner(page).getByRole("button", { name: "Use my wall photo" }).click();
  await planner(page).locator('input[type="file"]').setInputFiles(PHOTO);
  await planner(page)
    .getByRole("radio", { name: /^A sofa/ })
    .check();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Set the scale" }).click();
  await expect(planner(page).locator(".wf-drawing")).toHaveAccessibleName(
    "Gallery wall layout: five frames above a sofa on your wall photo",
  );
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-fresh-install-with-the-button-not-pinned} */
test("a first install opens one how-to tab with pinned=0", async ({ context, extensionId }) => {
  expect(extensionId).toMatch(/^[a-p]{32}$/);
  // Chromium on macOS ignores --lang and follows the system language, so the tab may open on
  // a translated how-to (/ru/, /zh-hans/). CI keeps the exact English match.
  const mac = process.platform === "darwin";
  await expect
    .poll(() =>
      context
        .pages()
        .map((p) => p.url())
        .filter((u) => u.startsWith(mac ? "https://framesizes.app/" : HOW_TO)),
    )
    .toEqual([
      mac
        ? expect.stringMatching(
            /^https:\/\/framesizes\.app\/(?:[a-z]+(?:-[a-z]+)?\/)?extensions\/gallery-wall-layout-generator\?pinned=0$/,
          )
        : `${HOW_TO}?pinned=0`,
    ]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-fresh-install-in-another-language} */
base("a first install in Russian opens the Russian how-to", async () => {
  base.skip(process.platform === "darwin", "Chromium ignores --lang on macOS");
  const context = await launch("ru");
  try {
    const ru = "https://framesizes.app/ru/extensions/gallery-wall-layout-generator";
    await expect
      .poll(() =>
        context
          .pages()
          .map((p) => p.url())
          .filter((u) => u.startsWith("https://framesizes.app/")),
      )
      .toEqual([`${ru}?pinned=0`]);
  } finally {
    await context.close();
  }
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panels-first-state} */
test("the panel opens on the default template in the sample room", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await expect(planner(page).locator(".g-tpl-cur")).toHaveText("One big, two on each side");
  await expect(summarySize(page)).toHaveText(/46 × 27 in/, { useInnerText: true });
  await expect(planner(page).locator(".g-sum-i dd").nth(1)).toHaveText(/69 in/, {
    useInnerText: true,
  });
  await expect(page.getByRole("heading", { name: "Gallery wall layout generator" })).toHaveCount(0);
  const width = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(width.document).toBeLessThanOrEqual(width.viewport);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-toolbar-on-a-first-open} */
test("the toolbar opens on the sample room, inches and no saved line", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await expect(wallSelect(page)).toHaveValue("sample");
  await expect(wallSelect(page).locator("option:checked")).toHaveText("Sample room");
  await expect(units(page).getByRole("radio", { name: "in" })).toBeChecked();
  const full = page.getByRole("button", { name: "Open full size" });
  await expect(full).toBeVisible();
  for (const control of [wallSelect(page), units(page), full]) {
    expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await expect(page.getByText("Your wall is saved on this device")).toHaveCount(0);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-changed-layout-survives-a-reload} */
test("a changed gap and a moved frame survive a reload", async ({ context, extensionId }) => {
  const page = await open(context, extensionId, "sidepanel");
  await setField(page, "Gap between frames", "2");
  await planner(page).getByRole("button", { name: "A · 8×10" }).click();
  const left = Number(await field(page, "Left").inputValue());
  await frames(page).first().focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("Shift+ArrowLeft");
  await expect(field(page, "Left")).toHaveValue(String(left - 4));
  await expect.poll(async () => (await savedRecord(page))?.planner?.gap).toBe(2);
  await page.waitForTimeout(500);
  await open(context, extensionId, "sidepanel", page);
  await expect(field(page, "Gap between frames")).toHaveValue("2");
  await planner(page).getByRole("button", { name: "A · 8×10" }).click();
  await expect(field(page, "Left")).toHaveValue(String(left - 4));
});

/**
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-wall-photo-survives-a-reload}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-request-leaves-the-extension}
 */
test("a scaled wall photo survives a reload and no request leaves the extension", async ({
  context,
  extensionId,
}) => {
  const urls: string[] = [];
  const page = await context.newPage();
  page.on("request", (request) => urls.push(request.url()));
  await open(context, extensionId, "sidepanel", page);
  await scaleFromSofa(page);
  await expect(page.getByText("Your wall is saved on this device")).toBeVisible();
  await open(context, extensionId, "sidepanel", page);
  await expect(planner(page).locator(".wf-drawing")).toHaveAccessibleName(
    "Gallery wall layout: five frames above a sofa on your wall photo",
  );
  await expect(field(page, "Below")).toHaveValue("8");
  await expect(wallSelect(page)).toHaveValue("photo");
  await expect(page.getByText("Your wall is saved on this device")).toBeVisible();

  const tab = await context.newPage();
  tab.on("request", (request) => urls.push(request.url()));
  await open(context, extensionId, "tab", tab);
  await expect(planner(tab).locator(".wf-drawing")).toHaveAccessibleName(
    "Gallery wall layout: five frames above a sofa on your wall photo",
  );
  expect(urls.length).toBeGreaterThan(0);
  expect(urls.filter((url) => !/^(chrome-extension|blob):/.test(url))).toEqual([]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-opening-the-full-size-tab} */
test("Open full size opens the tab on the same wall, desktop layout", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await planner(page).getByRole("radio", { name: "Grid of nine", exact: true }).check();
  await expect.poll(async () => (await savedRecord(page))?.planner?.template).toBe("grid-of-nine");
  const [tab] = await Promise.all([
    context.waitForEvent("page"),
    page.getByRole("button", { name: "Open full size" }).click(),
  ]);
  await tab.setViewportSize({ width: 1280, height: 800 });
  await tab.waitForLoadState();
  expect(tab.url()).toBe(`chrome-extension://${extensionId}/tab.html`);
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("Gallery Wall Layout Generator");
  await expect(frames(tab)).toHaveCount(9);
  expect(
    await frames(tab).evaluateAll((els) =>
      els.map((el) => el.getAttribute("aria-label")?.slice(6, 7)).join(""),
    ),
  ).toBe("ABCDEFGHI");
  const [main, side] = await Promise.all([
    planner(tab).locator(".g-main").boundingBox(),
    planner(tab).locator(".g-side").boundingBox(),
  ]);
  expect(side?.x ?? 0).toBeGreaterThan((main?.x ?? 0) + (main?.width ?? 0) - 1);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-gap-set-in-the-tab-reaches-the-panel} */
test("a gap set in the tab reaches the open panel", async ({ context, extensionId }) => {
  const panel = await open(context, extensionId, "sidepanel");
  const tab = await open(context, extensionId, "tab");
  const before = await frames(panel).evaluateAll((els) =>
    els.map((el) => el.getAttribute("style")),
  );
  await setField(tab, "Gap between frames", "1");
  await expect(field(panel, "Gap between frames")).toHaveValue("1");
  expect(
    await frames(panel).evaluateAll((els) => els.map((el) => el.getAttribute("style"))),
  ).not.toEqual(before);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-to-the-sample-room-and-back} */
test("the wall select goes to the sample room and back to the saved photo", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scaleFromSofa(page);
  await expect.poll(async () => !!(await savedRecord(page))?.photo).toBe(true);
  await wallSelect(page).selectOption("sample");
  await expect(planner(page).locator(".wf-drawing")).toHaveAccessibleName(
    "Gallery wall layout: five frames above a sofa",
  );
  await wallSelect(page).selectOption("photo");
  await expect(planner(page).locator(".wf-drawing")).toHaveAccessibleName(
    "Gallery wall layout: five frames above a sofa on your wall photo",
  );
  await expect(field(page, "Below")).toHaveValue("8");
  await expect(planner(page).locator(".wf-caption")).toHaveText(/scaled from/);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-photo-saved-yet} */
test("My wall photo with nothing saved opens the upload step", async ({ context, extensionId }) => {
  const page = await open(context, extensionId, "sidepanel");
  await wallSelect(page).selectOption("photo");
  await expect(planner(page).locator('input[type="file"]')).toHaveCount(1);
  await expect(
    planner(page).getByRole("button", { name: "Back to the sample room" }),
  ).toBeVisible();
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-centimetres-in-both-pages} */
test("cm picked in the panel shows in the tab and is kept", async ({ context, extensionId }) => {
  const panel = await open(context, extensionId, "sidepanel");
  const tab = await open(context, extensionId, "tab");
  await units(panel).getByRole("radio", { name: "cm" }).click();
  for (const page of [panel, tab]) {
    await expect(summarySize(page)).toHaveText(/117 × 69 cm/, { useInnerText: true });
  }
  await open(context, extensionId, "sidepanel", panel);
  await expect(units(panel).getByRole("radio", { name: "cm" })).toBeChecked();
  await expect(summarySize(panel)).toHaveText(/117 × 69 cm/, { useInnerText: true });
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-detectable-violations} */
test("axe finds nothing on the panel, its Nail marks and the tab", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  const tab = await open(context, extensionId, "tab");
  const check = async (page: Page, name: string) => {
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
    expect(
      violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
      name,
    ).toEqual([]);
  };
  await check(panel, "panel");
  await planner(panel).getByRole("radio", { name: "Nail marks" }).click();
  await expect(planner(panel).getByLabel("Hanger for")).toBeVisible();
  await check(panel, "panel nail marks");
  await check(tab, "tab");
});

const storedGap = async (page: Page) => (await storedWall(page))?.planner.gap;
const setGap = (page: Page, value: string) => setField(page, "Gap between frames", value);

/** The stored photo's file: its size, its SHA-256 and the picture's own size in pixels. */
async function storedFile(page: Page) {
  const file = await wallHandle(page, "photo");
  return file.evaluate(async (value) => {
    const blob = value as Blob;
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
    const { width, height } = await createImageBitmap(blob);
    return { size: blob.size, sha: hash.toHex(), width, height };
  });
}

/**
 * Has the page refuse a wall photo's file over `room` bytes, as a full device does: the whole write
 * is undone. `sizes` lists the files refused, `copies` counts the smaller copies begun, and a copy is
 * not ready while `slow`.
 */
const fillDevice = (page: Page) =>
  page.evaluateHandle(() => {
    const device = { room: 0, slow: false, sizes: [] as number[], copies: 0 };
    const { put } = IDBObjectStore.prototype;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      const request = put.call(this, value, key);
      if (key === "photo" && (value as Blob).size > device.room) {
        device.sizes.push((value as Blob).size);
        this.transaction.abort();
      }
      return request;
    };
    const { convertToBlob } = OffscreenCanvas.prototype;
    OffscreenCanvas.prototype.convertToBlob = async function (options) {
      device.copies += 1;
      while (device.slow) await new Promise((resolve) => setTimeout(resolve, 10));
      return convertToBlob.call(this, options);
    };
    return device;
  });

/** Longer than the 300 ms a change waits for its write, for a write that must not come. */
const pastTheWrite = (page: Page) => page.waitForTimeout(600);

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-room-for-the-wall-photos-file} */
test("a wall photo whose file does not fit is kept as a smaller copy", async ({
  context,
  extensionId,
}, testInfo) => {
  // 40 MB more after the PNG's end: it still draws. Random bytes, so nothing packs them.
  const large = testInfo.outputPath("large.png");
  const noise = Buffer.alloc(40 * 1024 * 1024);
  for (let at = 0; at < noise.length; at += 65536)
    crypto.getRandomValues(noise.subarray(at, at + 65536));
  writeFileSync(large, Buffer.concat([readFileSync(NEW_PHOTO), noise]));

  const page = await open(context, extensionId, "sidepanel");
  // Set before the first write: Chrome keeps the room it found then for some seconds.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Storage.overrideQuotaForOrigin", {
    origin: `chrome-extension://${extensionId}`,
    quotaSize: 30 * 1024 * 1024,
  });
  await scalePhoto(page, large);
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(3024);
  const saved = (await storedWall(page))?.photo;
  expect(saved?.height).toBe(4032);
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  // The same photo as before the layout change.
  expect((await storedWall(page))?.photo).toEqual(saved);
  const caption = await planner(page).locator(".wf-caption").innerText();
  const below = await field(page, "Below").inputValue();

  await open(context, extensionId, "sidepanel", page);
  await expect(wallSelect(page)).toHaveValue("photo");
  await expect(field(page, "Gap between frames")).toHaveValue("2");
  await expect(planner(page).locator(".wf-caption")).toHaveText(caption, { useInnerText: true });
  await expect(field(page, "Below")).toHaveValue(below);
  const file = await storedFile(page);
  expect(file.size).toBeLessThan(statSync(NEW_PHOTO).size + noise.length);
  expect([file.width, file.height]).toEqual([1800, 2400]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("a wall photo that fits is kept byte for byte", async ({ context, extensionId }) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, NEW_PHOTO);
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(3024);
  const sha = createHash("sha256").update(readFileSync(NEW_PHOTO)).digest("hex");
  expect(await storedFile(page)).toMatchObject({ sha, width: 3024, height: 4032 });
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-change-photo-on-a-photo-that-is-not-saved-yet} */
test("Change photo on a photo not saved yet keeps that photo, not the older one", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(1200);
  const older = (await storedWall(page))?.photo;
  const device = await fillDevice(page);
  await scalePhoto(page, NEW_PHOTO);
  await expect.poll(() => device.evaluate((d) => d.sizes.length)).toBeGreaterThan(0);
  await pastTheWrite(page);
  expect((await storedWall(page))?.photo).toEqual(older);

  await device.evaluate((d) => (d.room = Infinity));
  await planner(page).getByRole("button", { name: "Change photo" }).click();
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(3024);
  const now = await storedWall(page);
  expect(now?.planner.wall).toBe("photo");
  expect(now?.photo?.scale).not.toBe(older?.scale);
  expect((await storedFile(page)).size).toBe(statSync(NEW_PHOTO).size);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("Sample room chosen while the smaller copy is made stays the saved wall", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  const device = await fillDevice(page);
  await device.evaluate((d) => (d.slow = true));
  await scalePhoto(page, NEW_PHOTO);
  await expect.poll(() => device.evaluate((d) => d.copies)).toBe(1);

  // Back on the wall as saved: written again, as the photo's save still runs; the copy comes too late.
  await wallSelect(page).selectOption("sample");
  await pastTheWrite(page);
  await device.evaluate((d) => {
    d.room = Infinity;
    d.slow = false;
  });
  await pastTheWrite(page);
  expect(await storedWall(page)).toMatchObject({
    planner: { wall: "sample", gap: 2 },
    photo: null,
  });
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("a photo refused twice is kept whole once there is room, from one copy", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  const device = await fillDevice(page);
  await scalePhoto(page, NEW_PHOTO);
  const sizes = () => device.evaluate((d) => d.sizes);
  await expect.poll(async () => (await sizes()).length).toBe(2);
  await setGap(page, "2");
  await expect.poll(async () => (await sizes()).length).toBe(4);
  // Each save tries the picked file, then the one copy made from it.
  const [original, copy] = await sizes();
  expect(original).toBe(statSync(NEW_PHOTO).size);
  expect(copy).toBeLessThan(original ?? 0);
  expect(await sizes()).toEqual([original, copy, original, copy]);
  expect(await device.evaluate((d) => d.copies)).toBe(1);

  await device.evaluate((d) => (d.room = Infinity));
  await setGap(page, "4");
  await expect.poll(() => storedGap(page)).toBe(4);
  expect((await storedFile(page)).size).toBe(original);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("a smaller copy once saved stands in for the file, and a later save writes the layout alone", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  const device = await fillDevice(page);
  const original = statSync(NEW_PHOTO).size;
  await device.evaluate((d, room) => (d.room = room), original - 1);
  await scalePhoto(page, NEW_PHOTO);
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(3024);
  const saved = (await storedWall(page))?.photo;
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  expect((await storedWall(page))?.photo).toEqual(saved);
  // The picked file was refused once and not tried again.
  expect(await device.evaluate((d) => d.sizes)).toEqual([original]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("a layout on a new photo that cannot be read leaves the older saved photo alone", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await setGap(page, "1");
  await scalePhoto(page, PHOTO);
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(1200);
  const older = await storedWall(page);
  await page.evaluate(() => {
    const real = window.fetch;
    window.fetch = (input, init) =>
      String(input).startsWith("blob:") ? Promise.reject(new TypeError()) : real(input, init);
  });
  await scalePhoto(page, NEW_PHOTO);
  await setGap(page, "2");
  await pastTheWrite(page);
  expect(await storedWall(page)).toMatchObject({ planner: { gap: 1 }, photo: older?.photo });
  await planner(page).getByRole("button", { name: "Change photo" }).click();
  await pastTheWrite(page);
  expect(await storedWall(page)).toMatchObject({ planner: { gap: 1 }, photo: older?.photo });
  expect((await storedFile(page)).size).toBe(statSync(PHOTO).size);
});

const PANEL_SAVED = "Your wall is saved on this device";
const PANEL_UNSAVED = "Your last changes are not saved on this device";
const TAB_SAVED = "Saved on this device";
const TAB_UNSAVED = "Last changes not saved";
/** The toolbar's live region: in the page from the start, with the warning in it after a failed save. */
const warning = (page: Page) => page.locator("header").getByRole("status");
const savedLine = (page: Page, text: string) => page.getByText(text, { exact: true });

/** Has the page refuse every write of the wall, layout and all, while `full`. */
const refuseWall = (page: Page) =>
  page.evaluateHandle(() => {
    const device = { full: true };
    const { put } = IDBObjectStore.prototype;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      if (device.full && key === "current") throw new DOMException("No room", "QuotaExceededError");
      return put.call(this, value, key);
    };
    return device;
  });

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-save-that-fails-in-the-panel} */
test("a failed save in the sample room says so in the panel", async ({ context, extensionId }) => {
  const page = await open(context, extensionId, "sidepanel");
  await expect(warning(page)).toHaveCount(1);
  await expect(warning(page)).toHaveText("");
  await refuseWall(page);
  await setGap(page, "2");
  await expect(warning(page)).toHaveText(PANEL_UNSAVED);
  await expect(savedLine(page, PANEL_UNSAVED)).toBeVisible();
  await expect(savedLine(page, PANEL_SAVED)).toHaveCount(0);
  await expect(field(page, "Gap between frames")).toBeFocused();
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-next-save-lands} */
test("the next save that lands takes the warning away", async ({ context, extensionId }) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await expect(savedLine(page, PANEL_SAVED)).toBeVisible();
  const device = await refuseWall(page);
  await setGap(page, "2");
  await expect(warning(page)).toHaveText(PANEL_UNSAVED);
  await expect(savedLine(page, PANEL_SAVED)).toHaveCount(0);

  await device.evaluate((d) => (d.full = false));
  await setGap(page, "4");
  await expect(savedLine(page, PANEL_SAVED)).toBeVisible();
  await expect(warning(page)).toHaveText("");
  expect(await storedGap(page)).toBe(4);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-save-that-fails-in-the-tab} */
test("a failed save says so in the tab until the wall is as saved again", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "tab");
  await setGap(page, "1");
  await expect.poll(() => storedGap(page)).toBe(1);
  await expect(savedLine(page, TAB_SAVED)).toBeVisible();
  await refuseWall(page);
  await setGap(page, "2");
  await expect(warning(page)).toHaveText(TAB_UNSAVED);
  await expect(savedLine(page, TAB_SAVED)).toHaveCount(0);

  // Back to the saved gap: nothing is left to save.
  await setGap(page, "1");
  await expect(savedLine(page, TAB_SAVED)).toBeVisible();
  await expect(warning(page)).toHaveText("");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-storage-that-cannot-be-read} */
test("the tab claims no saved wall when storage cannot be read", async ({
  context,
  extensionId,
}) => {
  const page = await context.newPage();
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  await open(context, extensionId, "tab", page);
  await expect(frames(page)).toHaveCount(5);
  await expect(savedLine(page, TAB_SAVED)).toHaveCount(0);
  await expect(warning(page)).toHaveText("");

  // A change is then a save that fails.
  await setGap(page, "2");
  await expect(warning(page)).toHaveText(TAB_UNSAVED);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-open-full-size-opens-the-planner-in-its-own-tab} */
test("a wall that cannot be read again leaves the tab's warning", async ({
  context,
  extensionId,
}) => {
  const tab = await open(context, extensionId, "tab");
  const panel = await open(context, extensionId, "sidepanel");
  await refuseWall(tab);
  await setGap(tab, "2");
  await expect(warning(tab)).toHaveText(TAB_UNSAVED);
  const reads = await tab.evaluateHandle(() => {
    const reads = { refused: 0 };
    IDBDatabase.prototype.transaction = () => {
      reads.refused += 1;
      throw new DOMException("Blocked", "UnknownError");
    };
    return reads;
  });
  await setGap(panel, "1");
  // The tab read again, in vain; the refusal is counted before its result is drawn.
  await expect.poll(() => reads.evaluate((r) => r.refused)).toBeGreaterThan(0);
  await pastTheWrite(tab);
  await expect(field(tab, "Gap between frames")).toHaveValue("2");
  await expect(warning(tab)).toHaveText(TAB_UNSAVED);
  await expect(savedLine(tab, TAB_SAVED)).toHaveCount(0);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-not-even-a-smaller-copy-fits} */
test("a new photo that fits in no size warns, and the saved wall stays", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await setGap(page, "1");
  await expect.poll(() => storedGap(page)).toBe(1);
  const device = await fillDevice(page);
  await device.evaluate((d) => (d.slow = true));
  await scalePhoto(page, NEW_PHOTO);
  await expect.poll(() => device.evaluate((d) => d.copies)).toBe(1);
  // The file was refused, and its copy may still fit: too early to warn.
  await pastTheWrite(page);
  await expect(warning(page)).toHaveText("");
  await device.evaluate((d) => (d.slow = false));
  await expect(warning(page)).toHaveText(PANEL_UNSAVED);
  expect(await device.evaluate((d) => d.sizes.length)).toBe(2);

  await open(context, extensionId, "sidepanel", page);
  await expect(field(page, "Gap between frames")).toHaveValue("1");
  await expect(wallSelect(page)).toHaveValue("sample");
  await expect(warning(page)).toHaveText("");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-toolbar-holds-the-wall-the-units-and-open-full-size} */
test("a photo that cannot be read warns, unless the wall was saved since", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await setGap(page, "1");
  await expect.poll(() => storedGap(page)).toBe(1);
  // The photo's bytes are held back, then cannot be read.
  const reading = await page.evaluateHandle(() => {
    const held = { fail: () => {} };
    const failed = new Promise<never>((_, reject) => (held.fail = () => reject(new TypeError())));
    const real = window.fetch;
    window.fetch = (input, init) =>
      String(input).startsWith("blob:") ? failed : real(input, init);
    return held;
  });
  await scalePhoto(page, NEW_PHOTO);
  await pastTheWrite(page);
  await wallSelect(page).selectOption("sample");
  await pastTheWrite(page);
  await reading.evaluate((held) => held.fail());
  await pastTheWrite(page);
  // The sample room is as saved: the photo's late failure is not news.
  await expect(warning(page)).toHaveText("");

  await scalePhoto(page, NEW_PHOTO);
  await expect(warning(page)).toHaveText(PANEL_UNSAVED);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-detectable-violations} */
test("axe finds nothing on the panel and the tab while they warn", async ({
  context,
  extensionId,
}) => {
  for (const [file, text] of [
    ["sidepanel", PANEL_UNSAVED],
    ["tab", TAB_UNSAVED],
  ] as const) {
    const page = await open(context, extensionId, file);
    await refuseWall(page);
    await setGap(page, "2");
    await expect(warning(page)).toHaveText(text);
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
    expect(
      violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
      file,
    ).toEqual([]);
  }
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("Change photo on a saved photo writes nothing", async ({ context, extensionId }) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(1200);
  // Saved by the page itself, then read from the store.
  await page.reload();
  await expect(wallSelect(page)).toHaveValue("photo");
  const saved = await storedWall(page);
  await planner(page).getByRole("button", { name: "Change photo" }).click();
  await pastTheWrite(page);
  expect(await storedWall(page)).toEqual(saved);
});
