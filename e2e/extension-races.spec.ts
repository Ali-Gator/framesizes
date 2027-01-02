import { readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

import { type BrowserContext, chromium, expect, type Page, test as base } from "@playwright/test";

import { CHANNEL, JOURNAL } from "../apps/extension/src/store";
import { holdRender } from "./fixtures/hold-render";
import { refuseReads } from "./fixtures/refuse-reads";
import { stopHearing } from "./fixtures/stop-hearing";
import { wallDelete, wallGet, wallHandle, wallPut } from "./fixtures/wall-db";
import { markPhoto, scalePhoto, storedWall } from "./fixtures/wall-photo";

/*
 * The saved wall's write races (BL-59) and the Wall select in the upload step (BL-56): a panel
 * closed before its 300 ms write, two pages edited at once, and back to the saved photo from
 * "Change photo". And a save that knows nothing of the photo the other page saved (BL-227), and a
 * save that overlaps a read or another save (BL-229, BL-232, BL-242, BL-243). And a read that fails
 * (BL-248), and a change or a photo step that the other page's save meets (BL-228, BL-230, BL-247).
 */
const DIST = path.resolve(import.meta.dirname, "../apps/extension/dist");
const PHOTO = path.resolve(import.meta.dirname, "fixtures/wall-1200x900.png");
const NEW_PHOTO = path.resolve(import.meta.dirname, "fixtures/photo-3024x4032.png");

const test = base.extend<{ context: BrowserContext; extensionId: string }>({
  // eslint-disable-next-line no-empty-pattern
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      args: [
        `--disable-extensions-except=${DIST}`,
        `--load-extension=${DIST}`,
        "--host-resolver-rules=MAP framesizes.app 127.0.0.1:9",
      ],
    });
    await context.route("https://framesizes.app/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>How to use it</title>" }),
    );
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
    await use(new URL(worker.url()).host);
  },
});

async function open(context: BrowserContext, id: string, file: "sidepanel" | "tab") {
  const page = await context.newPage();
  await page.setViewportSize(
    file === "sidepanel" ? { width: 360, height: 800 } : { width: 1280, height: 800 },
  );
  await page.goto(`chrome-extension://${id}/${file}.html`);
  await page.waitForFunction(() => document.documentElement.dataset.galleryReady === "true");
  return page;
}
const planner = (page: Page) => page.locator("main .g");
const field = (page: Page, name: string) => planner(page).getByLabel(name, { exact: true });
const gap = (page: Page) => field(page, "Gap between frames");
const wallSelect = (page: Page) => page.getByRole("combobox", { name: "Wall" });

/** The stored gap, read in the page. */
const storedGap = async (page: Page) =>
  (await wallGet<{ planner?: { gap?: number } }>(page, "current"))?.planner?.gap ?? null;

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-changed-layout-survives-a-reload} */
test("a panel closed inside 300 ms keeps its change", async ({ context, extensionId }) => {
  const panel = await open(context, extensionId, "sidepanel");
  await gap(panel).fill("2");
  await gap(panel).press("Enter");
  // Two frames for the change to render and queue its write, still well inside 300 ms.
  const waited = await panel.evaluate(() => {
    const start = performance.now();
    return new Promise<number>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - start))),
    );
  });
  expect(waited).toBeLessThan(300);
  // Closed before the 300 ms write, running unload events as a closing side panel does: the
  // flush on pagehide writes it.
  await panel.close({ runBeforeUnload: true });
  await expect.poll(() => panel.isClosed()).toBe(true);
  const again = await open(context, extensionId, "sidepanel");
  await expect(gap(again)).toHaveValue("2");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("the panel and the tab edited at once end on the same last write", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  const tab = await open(context, extensionId, "tab");
  await Promise.all([
    gap(panel)
      .fill("1")
      .then(() => gap(panel).press("Enter")),
    gap(tab)
      .fill("3")
      .then(() => gap(tab).press("Enter")),
  ]);
  // Both settle on what is stored, whichever write came last.
  await expect
    .poll(async () => {
      const [p, t, stored] = await Promise.all([
        gap(panel).inputValue(),
        gap(tab).inputValue(),
        storedGap(panel),
      ]);
      return p === t && String(stored) === p ? p : `${p}/${t}/${stored}`;
    })
    .toMatch(/^[13]$/);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-the-saved-photo-from-the-upload-step} */
test("the Wall select reads New wall photo in the upload step and goes back", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await planner(page).getByRole("button", { name: "Use my wall photo" }).click();
  await expect(wallSelect(page)).toHaveValue("new");
  await expect(wallSelect(page).locator("option:checked")).toHaveText("New wall photo");
  await expect(wallSelect(page).locator('option[value="new"]')).toBeDisabled();
  await planner(page).locator('input[type="file"]').setInputFiles(PHOTO);
  await planner(page)
    .getByRole("radio", { name: /^A sofa/ })
    .check();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Set the scale" }).click();
  await expect(wallSelect(page)).toHaveValue("photo");
  await expect(page.getByText("Your wall is saved on this device")).toBeVisible();

  await planner(page).getByRole("button", { name: "Change photo" }).click();
  await expect(wallSelect(page)).toHaveValue("new");
  await wallSelect(page).selectOption("photo");
  await expect(planner(page).locator(".wf-drawing")).toHaveAccessibleName(
    "Gallery wall layout: five frames above a sofa on your wall photo",
  );
  await expect(field(page, "Below")).toHaveValue("8");
});

/** The saved wall's added frames: each frame id and size, read in the page; null before any write. */
const storedAdded = async (page: Page) => {
  const current = await wallGet<{ planner?: { added?: { id: string; size: string }[] } }>(
    page,
    "current",
  );
  // No record yet: null, so a wait for the first write can tell.
  return current?.planner?.added?.map(({ id, size }) => ({ id, size })) ?? null;
};

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-stale-page-adds-a-frame} */
test("a stale page's added frame gets its own id", async ({ context, extensionId }) => {
  const first = await open(context, extensionId, "sidepanel");
  const second = await open(context, extensionId, "sidepanel");
  await stopHearing(second);
  await planner(second).getByRole("button", { name: "Use my wall photo" }).click();
  // The second page's first write lands before the first page adds anything.
  await expect.poll(() => storedAdded(first)).toEqual([]);

  // F1: the picker's first size, added on the first page.
  await planner(first).getByRole("button", { name: "Add a frame" }).click();
  await planner(first)
    .getByRole("button", { name: /^Add \d/ })
    .click();
  await expect.poll(() => storedAdded(first)).toHaveLength(1);
  const [f1] = (await storedAdded(first)) ?? [];

  // F2: the second page, whose wall is stale since it did not hear of F1, backs out of the upload
  // and adds another size, so its write is told apart from the first page's.
  await wallSelect(second).selectOption("sample");
  await planner(second).getByRole("button", { name: "Add a frame" }).click();
  await planner(second)
    .getByRole("group", { name: "Frame size" })
    .getByRole("button")
    .last()
    .click();
  await planner(second)
    .getByRole("button", { name: /^Add \d/ })
    .click();
  await expect
    .poll(async () => (await storedAdded(second))?.map((a) => a.size !== f1?.size))
    .toEqual([true]);
  const [f2] = (await storedAdded(second)) ?? [];
  expect(f2?.id).not.toBe(f1?.id);
});

/** The stored photo, scale and marks included, with its file's size, once it is `width` px wide. */
async function storedPhoto(page: Page, width: number) {
  await expect.poll(async () => (await storedWall(page))?.photo?.width).toBe(width);
  const bytes = await wallHandle(page, "photo");
  return {
    meta: (await storedWall(page))?.photo,
    size: await bytes.evaluate((blob) => (blob as Blob | undefined)?.size),
  };
}

/** The width of the wall photo on screen, in its own pixels. */
const shownWidth = (page: Page) =>
  planner(page)
    .getByAltText("Your wall photo")
    .first()
    .evaluate((img) => (img as HTMLImageElement).naturalWidth);

async function setGap(page: Page, value: string) {
  await gap(page).fill(value);
  await gap(page).press("Enter");
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-made-over-a-photo-the-other-page-replaced} */
test("a change made over a photo the other page replaced keeps the new photo", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  await scalePhoto(panel, PHOTO);
  const old = await storedPhoto(panel, 1200);
  const tab = await open(context, extensionId, "tab");
  await planner(tab).getByRole("button", { name: "Change photo" }).click();

  await scalePhoto(panel, NEW_PHOTO);
  const theirs = await storedPhoto(panel, 3024);
  expect(theirs.size).toBe(statSync(NEW_PHOTO).size);
  expect(theirs.meta?.scale).not.toBe(old.meta?.scale);

  // In a photo step the tab took no notice: it goes back to the photo it knows.
  await wallSelect(tab).selectOption("photo");
  await setGap(tab, "2");
  await expect.poll(() => storedGap(tab)).toBe(2);
  expect(await storedPhoto(tab, 3024)).toEqual(theirs);
  for (const page of [tab, panel]) {
    await expect.poll(() => shownWidth(page)).toBe(3024);
    await expect(gap(page)).toHaveValue("2");
  }
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-the-sample-room-after-the-other-page-saved-the-first-photo} */
test("back to the sample room keeps the first photo, saved by the other page", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  const tab = await open(context, extensionId, "tab");
  await planner(tab).getByRole("button", { name: "Use my wall photo" }).click();
  // The tab's own write of the step lands first.
  await expect.poll(() => storedGap(tab)).not.toBeNull();

  await scalePhoto(panel, PHOTO);
  const theirs = await storedPhoto(panel, 1200);

  // Both inside the 300 ms write: left alone in the sample room, the tab would show the photo wall.
  const waited = await wallSelect(tab).evaluate(async (el) => {
    const start = performance.now();
    (el as HTMLSelectElement).value = "sample";
    el.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    // The layout is back, and its gap field with it.
    const label = [...document.querySelectorAll<HTMLLabelElement>("main .g label")].find(
      (l) => l.textContent?.trim() === "Gap between frames",
    );
    const input = label?.control as HTMLInputElement;
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "2");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.blur();
    return performance.now() - start;
  });
  expect(waited).toBeLessThan(300);
  await expect.poll(() => storedGap(tab)).toBe(2);
  expect(await storedPhoto(tab, 1200)).toEqual(theirs);
  await expect(gap(panel)).toHaveValue("2");
  for (const page of [tab, panel]) {
    await expect(wallSelect(page)).toHaveValue("sample");
    await wallSelect(page).selectOption("photo");
    await expect.poll(() => shownWidth(page)).toBe(1200);
    // The other page follows, so it starts from the sample room as well.
    await wallSelect(page).selectOption("sample");
    for (const other of [tab, panel]) await expect(wallSelect(other)).toHaveValue("sample");
  }
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a closing page's change on an older photo keeps the newer photo", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await storedPhoto(page, 1200);
  const old = await storedWall(page);
  await scalePhoto(page, NEW_PHOTO);
  const theirs = await storedPhoto(page, 3024);

  // What a page still on the older photo leaves when it closes: its layout, with that photo's meta.
  await page.evaluate(
    ([key, wall]) =>
      localStorage.setItem(
        key,
        JSON.stringify({ ...wall, planner: { ...wall?.planner, gap: 2 }, at: Date.now() }),
      ),
    [JOURNAL, old] as const,
  );
  await page.reload();
  await expect(gap(page)).toHaveValue("2");
  expect(await storedGap(page)).toBe(2);
  expect(await storedPhoto(page, 3024)).toEqual(theirs);
  await expect.poll(() => shownWidth(page)).toBe(3024);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a stored photo whose file is gone holds no later change", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await storedPhoto(page, 1200);
  await wallDelete(page, "photo");
  await page.reload();
  await expect(wallSelect(page)).toHaveValue("sample");
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  expect((await storedWall(page))?.photo).toBeNull();
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a change made while the other page's kept photo is read is saved", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  await scalePhoto(panel, PHOTO);
  await storedPhoto(panel, 1200);
  const tab = await open(context, extensionId, "tab");
  await planner(tab).getByRole("button", { name: "Change photo" }).click();
  await scalePhoto(panel, NEW_PHOTO);
  const theirs = await storedPhoto(panel, 3024);

  await wallSelect(tab).selectOption("photo");
  await gap(tab).evaluate((el) => {
    // Types 5 while the tab reads the wall after its write that kept the panel's photo.
    const input = el as HTMLInputElement;
    const { put, getAllKeys } = IDBObjectStore.prototype;
    let kept = false;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      const wall = value as { photo?: { width: number } | null };
      if (key === "current" && wall.photo?.width === 3024) kept = true;
      return put.call(this, value, key);
    };
    IDBObjectStore.prototype.getAllKeys = function (...args) {
      if (kept && this.transaction.mode === "readonly") {
        IDBObjectStore.prototype.put = put;
        IDBObjectStore.prototype.getAllKeys = getAllKeys;
        input.focus();
        const value = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
        value?.set?.call(input, "5");
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.blur();
        document.documentElement.dataset.typed = "5";
      }
      return getAllKeys.apply(this, args);
    };
  });
  await setGap(tab, "2");
  await expect(tab.locator("html")).toHaveAttribute("data-typed", "5");
  await expect.poll(() => storedGap(tab)).toBe(5);
  expect(await storedPhoto(tab, 3024)).toEqual(theirs);
  for (const page of [tab, panel]) {
    await expect.poll(() => shownWidth(page)).toBe(3024);
    await expect(gap(page)).toHaveValue("5");
  }
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("a photo saved while the next one's file is read stays saved", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await storedPhoto(page, 1200);
  // Writes wait behind a transaction kept busy, and the third photo's file is slow to read.
  const held = await page.evaluateHandle(async () => {
    const hold = { store: true, file: false, reading: false };
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open("gallery-wall");
      open.onsuccess = () => resolve(open.result);
    });
    const store = db.transaction("wall", "readwrite").objectStore("wall");
    const spin = () => {
      if (hold.store) store.count().onsuccess = spin;
      else db.close();
    };
    spin();
    const { fetch } = window;
    window.fetch = async (...args) => {
      hold.reading = hold.file;
      while (hold.file) await new Promise((resolve) => setTimeout(resolve, 10));
      return fetch(...args);
    };
    return hold;
  });
  await scalePhoto(page, NEW_PHOTO);
  await page.waitForTimeout(600);
  await held.evaluate((hold) => (hold.file = true));
  await planner(page).getByRole("button", { name: "Change photo" }).click();
  await planner(page).locator('input[type="file"]').setInputFiles(PHOTO);
  await expect.poll(() => held.evaluate((hold) => hold.reading)).toBe(true);
  await page.waitForTimeout(600);
  await held.evaluate((hold) => (hold.store = false));
  const second = await storedPhoto(page, 3024);
  await held.evaluate((hold) => (hold.file = false));
  await page.waitForTimeout(600);
  expect((await storedWall(page))?.photo?.width).toBe(3024);
  expect((await storedPhoto(page, 3024)).size).toBe(second.size);
});

/** Keeps the wall's store busy, so every write and read of it waits while `store` is true. */
const holdStore = (page: Page) =>
  page.evaluateHandle(async () => {
    const hold = { store: true };
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open("gallery-wall");
      open.onsuccess = () => resolve(open.result);
    });
    const store = db.transaction("wall", "readwrite").objectStore("wall");
    const spin = () => {
      if (hold.store) store.count().onsuccess = spin;
      else db.close();
    };
    spin();
    return hold;
  });

/** The panel with the 1200 px photo saved, and the save of the 3024 px one waiting for the store. */
async function savingNewPhoto(context: BrowserContext, extensionId: string) {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  const old = await storedPhoto(page, 1200);
  const held = await holdStore(page);
  await scalePhoto(page, NEW_PHOTO);
  await page.waitForTimeout(600);
  return { page, old, held };
}

/** The stored photo's width beside its file's size: a photo saved with another one's file differs. */
async function storedPair(page: Page) {
  const width = (await storedWall(page))?.photo?.width;
  return { width, size: (await storedPhoto(page, width ?? 0)).size };
}
const NEW_PAIR = { width: 3024, size: statSync(NEW_PHOTO).size };

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-a-new-photo-that-is-still-saving} */
for (const [name, between] of [
  ["at once", 0],
  ["after the sample room's own write", 600],
] as const) {
  test(`back ${name} to a new photo still saving brings it back`, async ({
    context,
    extensionId,
  }) => {
    const { page, old, held } = await savingNewPhoto(context, extensionId);
    if (between) {
      await wallSelect(page).selectOption("sample");
      await page.waitForTimeout(between);
      await wallSelect(page).selectOption("photo");
      await expect.poll(() => shownWidth(page)).toBe(3024);
      await held.evaluate((hold) => (hold.store = false));
    } else {
      // Released in the same task: the new photo lands before the write of the photo shown next.
      await wallSelect(page).evaluate((el, hold) => {
        for (const wall of ["sample", "photo"]) {
          (el as HTMLSelectElement).value = wall;
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }
        hold.store = false;
      }, held);
      await expect.poll(() => shownWidth(page)).toBe(3024);
    }
    await setGap(page, "2");
    await expect.poll(() => storedGap(page)).toBe(2);
    expect(await storedPair(page)).toEqual(NEW_PAIR);
    const saved = (await storedWall(page))?.photo;
    expect(saved?.scale).not.toBe(old.meta?.scale);

    await page.reload();
    await expect(gap(page)).toHaveValue("2");
    await expect.poll(() => shownWidth(page)).toBe(3024);
    expect((await storedWall(page))?.photo).toEqual(saved);
  });
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-leaving-change-photo-while-the-new-photo-is-still-saving} */
test("leaving Change photo while the new photo is still saving keeps its file and scale", async ({
  context,
  extensionId,
}) => {
  const { page, old, held } = await savingNewPhoto(context, extensionId);
  await planner(page).getByRole("button", { name: "Change photo" }).click();
  // Released in the same task: the new photo lands before the write of the photo shown next.
  await wallSelect(page).evaluate((el, hold) => {
    (el as HTMLSelectElement).value = "photo";
    el.dispatchEvent(new Event("change", { bubbles: true }));
    hold.store = false;
  }, held);
  // Past the write of the photo shown.
  await page.waitForTimeout(600);
  expect(await storedPair(page)).toEqual(NEW_PAIR);
  const saved = (await storedWall(page))?.photo;
  expect(saved?.scale).not.toBe(old.meta?.scale);
  await expect.poll(() => shownWidth(page)).toBe(3024);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a gap set in the tab and then in the panel leaves the photo's file alone", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  await scalePhoto(panel, PHOTO);
  const { stamp } = (await storedPhoto(panel, 1200)).meta ?? {};
  expect(stamp).toBeTruthy();
  // Read from the store, as the tab's: only such a photo keeps its URL when the wall is read again.
  await panel.reload();
  await expect(wallSelect(panel)).toHaveValue("photo");
  const tab = await open(context, extensionId, "tab");
  for (const [page, other, value] of [
    [tab, panel, "2"],
    [panel, tab, "1"],
  ] as const) {
    await setGap(page, value);
    await expect(gap(other)).toHaveValue(value);
    expect((await storedWall(page))?.photo?.stamp).toBe(stamp);
  }
});

/**
 * Has the page refuse a wall photo's file over `room` bytes, or any put beside one already stored,
 * as a nearly full device does. `copies` counts the smaller copies begun; none is ready while `slow`.
 */
const nearlyFull = (page: Page, room: number, slow = false) =>
  page.evaluateHandle(
    ([room, slow]) => {
      const device = { slow, stored: false, copies: 0 };
      const { put } = IDBObjectStore.prototype;
      IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
        const request = put.call(this, value, key);
        if (key !== "photo") return request;
        if (device.stored || (value as Blob).size > room) this.transaction.abort();
        else this.transaction.addEventListener("complete", () => (device.stored = true));
        return request;
      };
      const { convertToBlob } = OffscreenCanvas.prototype;
      OffscreenCanvas.prototype.convertToBlob = async function (options) {
        device.copies += 1;
        while (device.slow) await new Promise((resolve) => setTimeout(resolve, 10));
        return convertToBlob.call(this, options);
      };
      return device;
    },
    [room, slow] as const,
  );

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-room-for-the-wall-photos-file} */
test("back to a new photo whose smaller copy is being made: that copy serves, and saving goes on", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  const device = await nearlyFull(page, NEW_PAIR.size - 1, true);
  await scalePhoto(page, NEW_PHOTO);
  await expect.poll(() => device.evaluate((d) => d.copies)).toBe(1);
  // The copy lands before the write of the photo shown next.
  await wallSelect(page).evaluate((el, d) => {
    for (const wall of ["sample", "photo"]) {
      (el as HTMLSelectElement).value = wall;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    d.slow = false;
  }, device);
  await expect.poll(() => shownWidth(page)).toBe(3024);
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  expect((await storedPair(page)).size).toBeLessThan(NEW_PAIR.size);
  expect(await device.evaluate((d) => d.copies)).toBe(1);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("a file stored by the first of two writes is not replaced by a smaller copy", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  const device = await nearlyFull(page, NEW_PAIR.size);
  const held = await holdStore(page);
  await scalePhoto(page, NEW_PHOTO);
  await page.waitForTimeout(600);
  // The sample room's own write queues between the two: the read after it must not win either.
  await wallSelect(page).selectOption("sample");
  await page.waitForTimeout(600);
  await wallSelect(page).selectOption("photo");
  await page.waitForTimeout(600);
  await held.evaluate((hold) => (hold.store = false));
  await page.waitForTimeout(600);
  await expect(wallSelect(page)).toHaveValue("photo");
  expect(await shownWidth(page)).toBe(3024);
  expect((await storedWall(page))?.planner?.wall).toBe("photo");
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  expect(await storedPair(page)).toEqual(NEW_PAIR);
  expect(await device.evaluate((d) => d.copies)).toBe(0);
});

/** Past the 300 ms write of a change, or past a render and a save once the store is free. */
const settle = (page: Page) => page.waitForTimeout(600);

/** Tells every page that another one saved the wall. */
const otherPageSaved = (page: Page, added = false) =>
  page.evaluate(
    ([channel, added]) => {
      const bus = new BroadcastChannel(channel);
      bus.postMessage({ from: "another page", added });
      bus.close();
    },
    [CHANNEL, added] as const,
  );

/** Runs `act` and waits until the page has queued a transaction of that mode, behind any held one. */
async function queues(page: Page, mode: IDBTransactionMode, act: () => Promise<unknown>) {
  const seen = await page.evaluateHandle((mode) => {
    const seen = { queued: false };
    const { transaction } = IDBDatabase.prototype;
    IDBDatabase.prototype.transaction = function (...args) {
      const opened = transaction.apply(this, args);
      if (opened.mode === mode) seen.queued = true;
      return opened;
    };
    return seen;
  }, mode);
  await act();
  await expect.poll(() => seen.evaluate((s) => s.queued)).toBe(true);
}

for (const [name, message] of [
  ["", false],
  [", though the other page's save is heard of too", true],
] as const) {
  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-undone-while-its-save-is-running} */
  test(`a gap put back while its save is running is saved${name}`, async ({
    context,
    extensionId,
  }) => {
    const panel = await open(context, extensionId, "sidepanel");
    await setGap(panel, "1");
    await expect.poll(() => storedGap(panel)).toBe(1);
    const tab = await open(context, extensionId, "tab");
    const held = await holdStore(panel);
    await setGap(panel, "2");
    await settle(panel);
    await setGap(panel, "1");
    if (message) await otherPageSaved(panel);
    await settle(panel);
    await held.evaluate((hold) => (hold.store = false));
    await settle(panel);
    expect(await storedGap(panel)).toBe(1);
    await expect(gap(panel)).toHaveValue("1");
    await expect(gap(tab)).toHaveValue("1");
    await panel.reload();
    await expect(gap(panel)).toHaveValue("1");
  });
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-the-sample-room-while-the-first-photo-is-saving} */
test("back to the sample room while the first photo is saving keeps both", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await setGap(page, "1");
  await expect.poll(() => storedGap(page)).toBe(1);
  const held = await holdStore(page);
  await scalePhoto(page, PHOTO);
  await settle(page);
  await wallSelect(page).selectOption("sample");
  await settle(page);
  await held.evaluate((hold) => (hold.store = false));
  await settle(page);
  const { meta } = await storedPhoto(page, 1200);
  expect((await storedWall(page))?.planner.wall).toBe("sample");
  await expect(wallSelect(page)).toHaveValue("sample");

  await page.reload();
  await expect(wallSelect(page)).toHaveValue("sample");
  await wallSelect(page).selectOption("photo");
  await expect.poll(() => shownWidth(page)).toBe(1200);
  await expect.poll(async () => (await storedWall(page))?.planner.wall).toBe("photo");
  expect((await storedWall(page))?.photo?.scale).toBe(meta?.scale);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-saved-while-the-other-pages-wall-is-being-read} */
test("a gap saved while the other page's wall is read stays on screen", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  await setGap(panel, "1");
  await expect.poll(() => storedGap(panel)).toBe(1);
  const tab = await open(context, extensionId, "tab");
  const held = await holdStore(panel);
  await queues(panel, "readonly", () => otherPageSaved(panel));
  await setGap(panel, "2");
  await settle(panel);
  await held.evaluate((hold) => (hold.store = false));
  await settle(panel);
  expect(await storedGap(panel)).toBe(2);
  await expect(gap(panel)).toHaveValue("2");
  await expect(gap(tab)).toHaveValue("2");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-new-photo-saved-while-the-other-pages-wall-is-being-read} */
test("a new photo saved while the other page's wall is read stays", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  const old = await storedPhoto(page, 1200);
  const held = await holdStore(page);
  await queues(page, "readonly", () => otherPageSaved(page));
  await scalePhoto(page, NEW_PHOTO);
  await settle(page);
  await held.evaluate((hold) => (hold.store = false));
  await settle(page);
  expect(await storedPair(page)).toEqual(NEW_PAIR);
  expect(await shownWidth(page)).toBe(3024);
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  expect(await storedPair(page)).toEqual(NEW_PAIR);
  expect((await storedWall(page))?.photo?.scale).not.toBe(old.meta?.scale);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-new-photo-saved-while-the-other-pages-wall-is-being-read} */
test("a new photo's smaller copy saved while the other page's wall is read stays", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await storedPhoto(page, 1200);
  const device = await nearlyFull(page, NEW_PAIR.size - 1, true);
  await scalePhoto(page, NEW_PHOTO);
  await expect.poll(() => device.evaluate((d) => d.copies)).toBe(1);
  const held = await holdStore(page);
  await queues(page, "readonly", () => otherPageSaved(page));
  await queues(page, "readwrite", () => device.evaluate((d) => (d.slow = false)));
  await held.evaluate((hold) => (hold.store = false));
  await settle(page);
  expect((await storedPair(page)).width).toBe(3024);
  // The copy's own width, read back from the store.
  expect(await shownWidth(page)).toBe(1800);
  await setGap(page, "2");
  await expect.poll(() => storedGap(page)).toBe(2);
  const { width, size } = await storedPair(page);
  expect(width).toBe(3024);
  expect(size).toBeLessThan(NEW_PAIR.size);
});

/** Both pages on a saved gap of 1 in, and a new photo in the tab whose smaller copy is being made. */
async function shrinkingInTab(context: BrowserContext, extensionId: string, room: number) {
  const panel = await open(context, extensionId, "sidepanel");
  await setGap(panel, "1");
  await expect.poll(() => storedGap(panel)).toBe(1);
  const tab = await open(context, extensionId, "tab");
  const device = await nearlyFull(tab, room, true);
  await scalePhoto(tab, NEW_PHOTO);
  await expect.poll(() => device.evaluate((d) => d.copies)).toBe(1);
  return { panel, tab, device };
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-is-made-smaller} */
test("a new photo being made smaller is kept over the other page's gap", async ({
  context,
  extensionId,
}) => {
  const { panel, tab, device } = await shrinkingInTab(context, extensionId, NEW_PAIR.size - 1);
  await setGap(panel, "2");
  await settle(panel);
  expect(await storedGap(panel)).toBe(2);
  await device.evaluate((d) => (d.slow = false));
  await settle(tab);
  await expect(wallSelect(tab)).toHaveValue("photo");
  const { meta, size } = await storedPhoto(tab, 3024);
  expect(size).toBeLessThan(NEW_PAIR.size);
  // In the picked photo's pixels per inch: 12 in the copy's.
  expect(meta?.scale).toBeCloseTo(20.15, 1);
  expect(await storedGap(tab)).toBe(1);
  for (const page of [tab, panel]) {
    await expect.poll(() => shownWidth(page)).toBe(1800);
    await expect(gap(page)).toHaveValue("1");
  }
});

/** The tab keeps its new photo, which fits in no size, and says so. */
async function keepsUnsaved(tab: Page) {
  await expect(wallSelect(tab)).toHaveValue("photo");
  expect(await shownWidth(tab)).toBe(3024);
  await expect(tab.getByText("Last changes not saved")).toBeVisible();
  expect((await storedWall(tab))?.photo).toBeNull();
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-fits-in-no-size} */
test("a new photo that fits in no size stays on screen over the other page's gap", async ({
  context,
  extensionId,
}) => {
  const { panel, tab, device } = await shrinkingInTab(context, extensionId, 0);
  await setGap(panel, "2");
  await settle(panel);
  await device.evaluate((d) => (d.slow = false));
  await settle(tab);
  await keepsUnsaved(tab);
  expect(await storedGap(tab)).toBe(2);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-fits-in-no-size} */
test("a read queued behind the refused smaller copy does not take the new photo away", async ({
  context,
  extensionId,
}) => {
  const { tab, device } = await shrinkingInTab(context, extensionId, 0);
  const held = await holdStore(tab);
  await queues(tab, "readwrite", () => device.evaluate((d) => (d.slow = false)));
  await queues(tab, "readonly", () => otherPageSaved(tab));
  await held.evaluate((hold) => (hold.store = false));
  await settle(tab);
  await keepsUnsaved(tab);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-is-made-smaller} */
test("a new photo scaled while a gap is saved over the other page's photo is kept", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await storedPhoto(page, 1200);
  // The other page's save, not heard of here.
  const theirs = await storedWall(page);
  await wallPut(page, "current", { ...theirs, photo: { ...theirs?.photo, stamp: "theirs" } });
  const device = await nearlyFull(page, NEW_PAIR.size - 1, true);
  const held = await holdStore(page);
  await setGap(page, "2");
  await settle(page);
  await scalePhoto(page, NEW_PHOTO);
  await settle(page);
  await held.evaluate((hold) => (hold.store = false));
  await settle(page);
  expect(await device.evaluate((d) => d.copies)).toBe(1);
  await device.evaluate((d) => (d.slow = false));
  await settle(page);
  // The copy's own width, read back from the store.
  expect(await shownWidth(page)).toBe(1800);
  const { width, size } = await storedPair(page);
  expect(width).toBe(3024);
  expect(size).toBeLessThan(NEW_PAIR.size);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-a-new-photo-that-is-still-saving} */
test("back to the new photo after its save and the sample room's, before the wall is read again", async ({
  context,
  extensionId,
}) => {
  const { page, held } = await savingNewPhoto(context, extensionId);
  await wallSelect(page).selectOption("sample");
  await settle(page);
  // The read after the sample room's save, which kept the new photo, does not end.
  const read = await page.evaluateHandle(() => {
    const read = { hold: true, held: false };
    const { getAllKeys } = IDBObjectStore.prototype;
    IDBObjectStore.prototype.getAllKeys = function (...args) {
      if (this.transaction.mode === "readonly") {
        const wait = () => {
          read.held = read.hold;
          if (read.hold) this.count().onsuccess = wait;
        };
        wait();
      }
      return getAllKeys.apply(this, args);
    };
    return read;
  });
  await held.evaluate((hold) => (hold.store = false));
  await expect.poll(() => read.evaluate((r) => r.held)).toBe(true);
  await wallSelect(page).selectOption("photo");
  await expect.poll(() => shownWidth(page)).toBe(3024);
  expect(await read.evaluate((r) => r.held)).toBe(true);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a gap saved after the other page's Add was read shows on both pages", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  await setGap(panel, "1");
  await expect.poll(() => storedGap(panel)).toBe(1);
  const tab = await open(context, extensionId, "tab");
  const held = await holdStore(panel);
  // "Add" wins over a save under way, so this read is shown; the gap's save is queued behind it.
  await queues(panel, "readonly", () => otherPageSaved(panel, true));
  await setGap(panel, "2");
  await settle(panel);
  await held.evaluate((hold) => (hold.store = false));
  await settle(panel);
  expect(await storedGap(panel)).toBe(2);
  await expect(gap(panel)).toHaveValue("2");
  await expect(gap(tab)).toHaveValue("2");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("an older save that lands does not take away a new photo's warning", async ({
  context,
  extensionId,
}) => {
  const page = await open(context, extensionId, "sidepanel");
  await setGap(page, "1");
  await expect.poll(() => storedGap(page)).toBe(1);
  const held = await holdStore(page);
  await setGap(page, "2");
  await settle(page);
  // The new photo's file cannot be read: its save fails at once, the gap's still waits.
  await page.evaluate(() => (window.fetch = () => Promise.reject(new TypeError())));
  await scalePhoto(page, NEW_PHOTO);
  const warning = page.getByText("Your last changes are not saved on this device");
  await expect(warning).toBeVisible();
  await held.evaluate((hold) => (hold.store = false));
  await settle(page);
  expect(await storedGap(page)).toBe(2);
  expect(await shownWidth(page)).toBe(3024);
  await expect(warning).toBeVisible();
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-saved-wall-cannot-be-read-again} */
test("a wall that cannot be read again stays on screen with its added frame", async ({
  context,
  extensionId,
}) => {
  const tab = await open(context, extensionId, "tab");
  await setGap(tab, "1");
  await planner(tab).getByRole("button", { name: "Add a frame" }).click();
  await planner(tab)
    .getByRole("button", { name: /^Add \d/ })
    .click();
  await expect.poll(() => storedAdded(tab)).toHaveLength(1);
  expect(await storedGap(tab)).toBe(1);
  const added = await storedAdded(tab);
  const frames = planner(tab).locator(".wf-hit");
  await expect(frames).toHaveCount(6);
  await settle(tab);

  const reads = await refuseReads(tab);
  await otherPageSaved(tab);
  await expect.poll(() => reads.evaluate((r) => r.refused)).toBeGreaterThan(0);
  // The refusal is counted before its result is drawn.
  await settle(tab);
  await expect(gap(tab)).toHaveValue("1");
  await expect(frames).toHaveCount(6);
  const saved = tab.getByText("Saved on this device", { exact: true });
  await expect(saved).toHaveCount(0);
  await expect(tab.locator("header").getByRole("status")).toHaveText("");

  await reads.evaluate((r) => (r.refuse = false));
  await setGap(tab, "2");
  await expect.poll(() => storedGap(tab)).toBe(2);
  expect(await storedAdded(tab)).toEqual(added);
  await expect(saved).toBeVisible();
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-saved-wall-cannot-be-read-again} */
test("after a wall that could not be read, selecting a frame brings the other page's wall", async ({
  context,
  extensionId,
}) => {
  const tab = await open(context, extensionId, "tab");
  await setGap(tab, "1");
  await expect.poll(() => storedGap(tab)).toBe(1);
  await settle(tab);
  // The other page's save, not heard of here yet.
  const wall = await storedWall(tab);
  await wallPut(tab, "current", { ...wall, planner: { ...wall?.planner, gap: 2 } });
  const reads = await refuseReads(tab);
  await otherPageSaved(tab);
  await expect.poll(() => reads.evaluate((r) => r.refused)).toBe(1);
  await settle(tab);
  await reads.evaluate((r) => (r.refuse = false));
  await expect(gap(tab)).toHaveValue("1");

  // Changes nothing saved, yet the read still owed follows.
  const frame = planner(tab).locator(".wf-hit").last();
  await expect(frame).toHaveAttribute("aria-pressed", "false");
  await frame.dispatchEvent("pointerdown", { button: 0 });
  await frame.dispatchEvent("click");
  await settle(tab);
  await expect(frame).toHaveAttribute("aria-pressed", "true");
  await expect(gap(tab)).toHaveValue("2");
  expect(await storedGap(tab)).toBe(2);
});

/** A function in the page that types a gap at once, for steps that must fit in 300 ms. */
const gapTyper = (page: Page) =>
  gap(page).evaluateHandle((el) => (value: string) => {
    const input = el as HTMLInputElement;
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.blur();
  });

for (const [name, back, end] of [
  ["put back after the other page's save shows that save", true, 2],
  ["left as it is after the other page's save wins", false, 3],
] as const) {
  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-waiting-when-the-other-page-saves-then-put-back} */
  test(`a waiting gap ${name}`, async ({ context, extensionId }) => {
    const page = await open(context, extensionId, "sidepanel");
    await setGap(page, "1");
    await expect.poll(() => storedGap(page)).toBe(1);
    await settle(page);
    // The other page's save, not heard of here yet.
    const wall = await storedWall(page);
    await wallPut(page, "current", { ...wall, planner: { ...wall?.planner, gap: 2 } });
    const waited = await page.evaluate(
      async ({ type, channel, back }) => {
        const start = performance.now();
        // Made after the app's own listener, so it hears the message after the app does.
        const ear = new BroadcastChannel(channel);
        const heard = new Promise((resolve) => (ear.onmessage = resolve));
        type("3");
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        // A channel does not hear itself.
        const other = new BroadcastChannel(channel);
        other.postMessage({ from: "another page" });
        await heard;
        if (back) type("1");
        ear.close();
        other.close();
        return performance.now() - start;
      },
      { type: await gapTyper(page), channel: CHANNEL, back },
    );
    expect(waited).toBeLessThan(300);
    await settle(page);
    await expect(gap(page)).toHaveValue(String(end));
    expect(await storedGap(page)).toBe(end);
  });
}

/** Both pages on a gap of 1 in, and the panel's read of the other page's, 4 in, waiting for the store. */
async function readingOtherGap(context: BrowserContext, extensionId: string, added = false) {
  const panel = await open(context, extensionId, "sidepanel");
  await setGap(panel, "1");
  await expect.poll(() => storedGap(panel)).toBe(1);
  const tab = await open(context, extensionId, "tab");
  await expect(gap(tab)).toHaveValue("1");
  await settle(panel);
  const wall = await storedWall(panel);
  await wallPut(panel, "current", { ...wall, planner: { ...wall?.planner, gap: 4 } });
  const held = await holdStore(panel);
  await queues(panel, "readonly", () => otherPageSaved(panel, added));
  return { panel, tab, held };
}

for (const [name, added, end] of [
  ["a gap set while the other page's wall is read wins over it", false, 2],
  ["a gap set while the other page's Add is read is given up", true, 4],
] as const) {
  /**
   * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-not-saved-yet-when-the-other-pages-wall-has-been-read}
   * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall}
   */
  test(name, async ({ context, extensionId }) => {
    const { panel, tab, held } = await readingOtherGap(context, extensionId, added);
    // A render after the read would drop the waiting write too: with "Add" it comes only after the
    // 300 ms, so the read itself must drop it. Holds at once, and again by `data-render`.
    const render = added ? await holdRender(panel) : null;
    await render?.();
    const waited = await panel.evaluate(
      async ({ type, hold, added }) => {
        const start = performance.now();
        type("2");
        // The change is drawn, and waits for its write, when the read ends.
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        if (added) document.documentElement.dataset.render = "held";
        hold.store = false;
        return performance.now() - start;
      },
      { type: await gapTyper(panel), hold: held, added },
    );
    expect(waited).toBeLessThan(300);
    await settle(panel);
    await render?.();
    await settle(panel);
    for (const page of [panel, tab]) await expect(gap(page)).toHaveValue(String(end));
    expect(await storedGap(panel)).toBe(end);
  });
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-photo-step-opened-while-the-other-pages-wall-is-being-read} */
test("a photo step opened while the other page's wall is read stays open", async ({
  context,
  extensionId,
}) => {
  const { panel, held } = await readingOtherGap(context, extensionId);
  await planner(panel).getByRole("button", { name: "Use my wall photo" }).click();
  await settle(panel);
  await held.evaluate((hold) => (hold.store = false));
  await settle(panel);
  await expect(wallSelect(panel)).toHaveValue("new");
  await wallSelect(panel).selectOption("sample");
  await settle(panel);
  await expect(gap(panel)).toHaveValue("4");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-out-of-the-upload-step-after-the-other-page-saved} */
test("out of the upload step the tab shows the gap the panel saved meanwhile", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  const tab = await open(context, extensionId, "tab");
  await planner(tab).getByRole("button", { name: "Use my wall photo" }).click();
  // The tab's own write of the step lands first.
  await settle(tab);
  await setGap(panel, "2");
  await expect.poll(() => storedGap(panel)).toBe(2);
  await settle(panel);
  await wallSelect(tab).selectOption("sample");
  await settle(tab);
  await expect(gap(tab)).toHaveValue("2");
  await expect(gap(panel)).toHaveValue("2");
  expect(await storedGap(tab)).toBe(2);
});

for (const [name, leave] of [
  [
    "Back to my photo",
    (tab: Page) => planner(tab).getByRole("button", { name: "Back to my photo" }).click(),
  ],
  ["My wall photo", (tab: Page) => wallSelect(tab).selectOption("photo")],
] as const) {
  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-my-photo-after-the-other-page-saved} */
  test(`${name} keeps the gap the panel saved meanwhile`, async ({ context, extensionId }) => {
    const panel = await open(context, extensionId, "sidepanel");
    await scalePhoto(panel, PHOTO);
    const { meta } = await storedPhoto(panel, 1200);
    const tab = await open(context, extensionId, "tab");
    await planner(tab).getByRole("button", { name: "Change photo" }).click();
    await settle(tab);
    await setGap(panel, "2");
    await expect.poll(() => storedGap(panel)).toBe(2);
    await settle(panel);
    await leave(tab);
    await settle(tab);
    expect(await storedGap(tab)).toBe(2);
    for (const page of [tab, panel]) {
      await expect(wallSelect(page)).toHaveValue("photo");
      await expect(gap(page)).toHaveValue("2");
    }
    expect((await storedWall(tab))?.photo).toEqual(meta);
  });
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-the-photo-after-the-other-page-went-to-the-sample-room} */
test("My wall photo picked again stays after the panel went to the sample room", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  await scalePhoto(panel, PHOTO);
  const saved = await storedPhoto(panel, 1200);
  const tab = await open(context, extensionId, "tab");
  await planner(tab).getByRole("button", { name: "Change photo" }).click();
  await settle(tab);
  await wallSelect(panel).selectOption("sample");
  await settle(panel);
  expect((await storedWall(panel))?.planner.wall).toBe("sample");

  await wallSelect(tab).selectOption("photo");
  await settle(tab);
  await expect(wallSelect(tab)).toHaveValue("sample");

  await wallSelect(tab).selectOption("photo");
  await settle(tab);
  for (const page of [tab, panel]) await expect(wallSelect(page)).toHaveValue("photo");
  expect((await storedWall(tab))?.planner.wall).toBe("photo");
  expect(await storedPhoto(tab, 1200)).toEqual(saved);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-out-of-the-upload-step-after-the-other-page-saved-the-first-photo} */
test("out of the upload step the tab shows the first photo the panel saved meanwhile", async ({
  context,
  extensionId,
}) => {
  const panel = await open(context, extensionId, "sidepanel");
  const tab = await open(context, extensionId, "tab");
  await planner(tab).getByRole("button", { name: "Use my wall photo" }).click();
  // The tab's own write of the step lands first.
  await settle(tab);
  await scalePhoto(panel, PHOTO);
  await settle(panel);
  const theirs = await storedPhoto(panel, 1200);
  expect((await storedWall(panel))?.planner.wall).toBe("photo");

  await wallSelect(tab).selectOption("sample");
  await settle(tab);
  await expect(wallSelect(tab)).toHaveValue("photo");
  await expect.poll(() => shownWidth(tab)).toBe(1200);
  expect(await storedPhoto(tab, 1200)).toEqual(theirs);

  await wallSelect(tab).selectOption("sample");
  await settle(tab);
  for (const page of [tab, panel]) await expect(wallSelect(page)).toHaveValue("sample");
  expect((await storedWall(tab))?.planner.wall).toBe("sample");
  expect(await storedPhoto(tab, 1200)).toEqual(theirs);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a new photo with the same size, marks and scale is saved though the other page saves", async ({
  context,
  extensionId,
}, testInfo) => {
  // The same picture in another file: bytes after the PNG's end do not change it.
  const second = testInfo.outputPath("same-picture.png");
  writeFileSync(second, Buffer.concat([readFileSync(PHOTO), Buffer.from("another file")]));
  const page = await open(context, extensionId, "sidepanel");
  await scalePhoto(page, PHOTO);
  await settle(page);
  const old = await storedPhoto(page, 1200);
  // No write during the photo steps: the page's saved wall stays the photo one, which the new one
  // differs from only in its file.
  await page.evaluate(() => {
    const { setTimeout } = window;
    const html = document.documentElement.dataset;
    html.writes = "held";
    window.setTimeout = ((run: () => void, ms?: number, ...args: unknown[]) =>
      html.writes && ms === 300 ? 0 : setTimeout(run, ms, ...args)) as typeof setTimeout;
  });
  await markPhoto(page, second);
  await settle(page);
  expect((await storedWall(page))?.planner.wall).toBe("photo");
  const waited = await planner(page)
    .getByRole("button", { name: "Set the scale" })
    .evaluate(async (button: HTMLElement, channel) => {
      const start = performance.now();
      // Made after the app's own listener, so it hears the message after the app does.
      const ear = new BroadcastChannel(channel);
      const heard = new Promise((resolve) => (ear.onmessage = resolve));
      delete document.documentElement.dataset.writes;
      button.click();
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      // A channel does not hear itself.
      const other = new BroadcastChannel(channel);
      other.postMessage({ from: "another page" });
      await heard;
      ear.close();
      other.close();
      return performance.now() - start;
    }, CHANNEL);
  expect(waited).toBeLessThan(300);
  await settle(page);
  const { meta, size } = await storedPhoto(page, 1200);
  expect(size).toBe(statSync(second).size);
  expect({ ...meta, stamp: "" }).toEqual({ ...old.meta, stamp: "" });
});
