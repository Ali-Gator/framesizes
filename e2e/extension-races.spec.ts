import { statSync } from "node:fs";
import path from "node:path";

import { type BrowserContext, chromium, expect, type Page, test as base } from "@playwright/test";

import { JOURNAL } from "../apps/extension/src/store";
import { wallDelete, wallGet, wallHandle } from "./fixtures/wall-db";

/*
 * The saved wall's write races (BL-59) and the Wall select in the upload step (BL-56): a panel
 * closed before its 300 ms write, two pages edited at once, and back to the saved photo from
 * "Change photo". And a save that knows nothing of the photo the other page saved (BL-227).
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

  // F2: the second page backs out of the upload without saving, so its wall is stale, and adds
  // another size, so its write is told apart from the first page's.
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

/** Picks a photo in the upload step or from the layout, and sets the scale from the marked sofa. */
async function scalePhoto(page: Page, file: string) {
  await planner(page)
    .getByRole("button", { name: /^(Use my wall photo|Change photo)$/ })
    .click();
  await planner(page).locator('input[type="file"]').setInputFiles(file);
  await planner(page)
    .getByRole("radio", { name: /^A sofa/ })
    .check();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Set the scale" }).click();
}

interface StoredWall {
  planner: { gap: number };
  photo: { width: number; scale: number; stamp: string } | null;
}
const storedWall = (page: Page) => wallGet<StoredWall>(page, "current");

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

  await wallSelect(tab).selectOption("sample");
  await setGap(tab, "2");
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
