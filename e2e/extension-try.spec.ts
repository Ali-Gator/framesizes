import { statSync } from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import {
  type BrowserContext,
  chromium,
  expect,
  type Locator,
  type Page,
  test as base,
} from "@playwright/test";

import { CHANNEL, JOURNAL } from "../apps/extension/src/store";
import { holdRender } from "./fixtures/hold-render";
import { refuseReads } from "./fixtures/refuse-reads";
import { stopHearing } from "./fixtures/stop-hearing";
import { wallDelete, wallGet, wallHandle, wallKeys, wallPut } from "./fixtures/wall-db";
import { scalePhoto as scaleFile, storedWall } from "./fixtures/wall-photo";

/*
 * "Try on my wall" in the side panel. Playwright cannot click Chrome's context menu or get an
 * activeTab grant, so each test writes the try record the worker would write, then pings the
 * panel as the worker does, and drives the panel from there.
 */
const DIST = path.resolve(import.meta.dirname, "../apps/extension/dist");
const PHOTO = path.resolve(import.meta.dirname, "fixtures/wall-1200x900.png");
const NEW_PHOTO = path.resolve(import.meta.dirname, "fixtures/photo-3024x4032.png");
const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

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

type Found = { w: number; h: number; unit: "in" | "cm" | "mm"; label: string };
const inches = (w: number, h: number): Found => ({ w, h, unit: "in", label: `${w} × ${h} in` });
const THREE = [inches(12, 16), inches(18, 24), inches(24, 36)];

/** The side panel, once the planner has read the saved wall. */
async function openPanel(context: BrowserContext, id: string, page?: Page) {
  const p = page ?? (await context.newPage());
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto(`chrome-extension://${id}/sidepanel.html`);
  await p.waitForFunction(() => document.documentElement.dataset.galleryReady === "true");
  return p;
}

/** Writes the try record as the worker does, with a plain picture, and pings the panel. */
async function seedTry(page: Page, sizes: Found[], shape = { w: 300, h: 450 }) {
  const image = await page.evaluateHandle(async (shape) => {
    const canvas = new OffscreenCanvas(shape.w, shape.h);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#2F4B5A";
      ctx.fillRect(0, 0, shape.w, shape.h);
    }
    return canvas.convertToBlob({ type: "image/png" });
  }, shape);
  await wallPut(page, "try", {
    v: 1,
    id: crypto.randomUUID(),
    image,
    title: "Abstract Sunset",
    host: "shop.example",
    sizes,
  });
  await image.dispose();
  await page.evaluate(() => {
    const bus = new BroadcastChannel("gallery-wall");
    bus.postMessage({ from: "worker", try: true });
    bus.close();
  });
  await expect(page.getByRole("heading", { name: "What size is it?" })).toBeVisible();
}

/** The keys IndexedDB holds, read in the page. */
const storedKeys = async (page: Page) => (await wallKeys(page)).map(String).sort();

const chips = (page: Page) => page.getByRole("group", { name: "Print size" });
const hangButton = (page: Page) => page.getByRole("button", { name: "Hang it on my wall" });
const distance = (page: Page, name: string) => page.getByLabel(name, { exact: true });
const planner = (page: Page) => page.locator("main .g");

async function hang(page: Page, sizes: Found[] = [inches(24, 36)]) {
  await seedTry(page, sizes);
  if (sizes.length > 1) await chips(page).getByRole("button", { name: "24 × 36 in" }).click();
  await hangButton(page).click();
  await expect(distance(page, "To the ceiling")).toBeVisible();
}

async function axe(page: Page, name: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
    name,
  ).toEqual([]);
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-several-sizes-found} */
test("several sizes: nothing picked, the button waits and says why", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await seedTry(page, THREE);
  await expect(page.getByText("From shop.example")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Abstract Sunset" })).toBeVisible();
  for (const chip of await chips(page).getByRole("button").all()) {
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    expect((await chip.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await expect(hangButton(page)).toBeDisabled();
  await expect(hangButton(page)).toHaveAccessibleDescription(
    "Pick a size first: this page lists three.",
  );
  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-detectable-violations-in-the-try} */
  await axe(page, "size step");
  await chips(page).getByRole("button", { name: "24 × 36 in" }).click();
  await expect(chips(page).getByRole("button", { name: "24 × 36 in" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(hangButton(page)).toBeEnabled();
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-waiting-button-keeps-focus-and-says-why} */
test("a waiting Hang button keeps focus and Enter does nothing", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await seedTry(page, THREE);
  await hangButton(page).focus();
  await expect(hangButton(page)).toBeFocused();
  await expect(hangButton(page)).toBeDisabled();
  await expect(hangButton(page)).toHaveAccessibleDescription(
    "Pick a size first: this page lists three.",
  );
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "What size is it?" })).toBeVisible();
  await expect(hangButton(page)).toBeFocused();
  // The press left nothing behind: picking a size now still waits on the size step.
  await chips(page).getByRole("button", { name: "24 × 36 in" }).click();
  await expect(hangButton(page)).toBeEnabled();
  await expect(distance(page, "To the ceiling")).toHaveCount(0);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-one-size-found} */
test("one size is picked and the button is ready", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  await seedTry(page, [inches(24, 36)]);
  await expect(chips(page).getByRole("button", { name: "24 × 36 in" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(hangButton(page)).toBeEnabled();
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-size-found} */
test("no size found opens the width and height fields", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  await seedTry(page, []);
  await expect(page.getByLabel("Width")).toBeVisible();
  await expect(hangButton(page)).toBeDisabled();
  await page.getByLabel("Width").fill("24");
  await expect(hangButton(page)).toBeDisabled();
  await page.getByLabel("Height").fill("36");
  await expect(hangButton(page)).toBeEnabled();
  await hangButton(page).click();
  await expect(distance(page, "To the ceiling")).toHaveValue("18");
});

/**
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-unframed-in-the-sample-room}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-with-a-1-in-frame}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-tip-over-the-sample-sofa}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-setting-a-distance}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-request-leaves-the-extension}
 */
test("the print hangs at true size in the sample room, framed or not", async ({
  context,
  extensionId,
}) => {
  const urls: string[] = [];
  const page = await context.newPage();
  page.on("request", (request) => urls.push(request.url()));
  await openPanel(context, extensionId, page);
  await hang(page, THREE);
  const values = async () =>
    Promise.all(
      ["To the ceiling", "To the sofa", "From the left", "From the right"].map((name) =>
        distance(page, name).inputValue(),
      ),
    );
  expect(await values()).toEqual(["18", "8", "60", "60"]);
  await expect(page.locator(".wf-hit")).toHaveCount(1);
  await expect(page.locator(".wf-art-img")).toHaveCount(1);
  await expect(
    page.getByText(
      "Art about two-thirds of the sofa's width fills this wall: 56 in over the 84 in sofa.",
    ),
  ).toBeVisible();
  await axe(page, "hang view");

  await page.getByRole("radio", { name: "1 in frame" }).click();
  await expect(page.getByText("24 × 36 in · 26 × 38 framed")).toBeVisible();
  expect(await values()).toEqual(["16", "8", "59", "59"]);

  await page.getByRole("radio", { name: "Unframed" }).click();
  await distance(page, "To the sofa").fill("10");
  await distance(page, "To the sofa").press("Enter");
  await expect(distance(page, "To the ceiling")).toHaveValue("16");
  expect(urls.length).toBeGreaterThan(0);
  expect(urls.filter((url) => !/^(chrome-extension|blob):/.test(url))).toEqual([]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-landscape-picture} */
test("a landscape picture hangs its longer side across", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  await seedTry(page, [inches(24, 36)], { w: 450, h: 300 });
  await hangButton(page).click();
  // 36 wide on the 144 in wall: 54 in each side.
  await expect(distance(page, "From the left")).toHaveValue("54");
  await expect(distance(page, "To the ceiling")).toHaveValue("30");
  await expect(page.getByText("36 × 24 in · unframed")).toBeVisible();
});

/**
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-adding-the-print}
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-an-added-print-survives-a-reload}
 */
test("Add to my layout makes the print frame F, kept with its picture", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  const before = await planner(page)
    .locator(".wf-hit")
    .evaluateAll((els) => els.map((el) => (el as HTMLElement).style.cssText));
  await hang(page);
  await page.getByRole("button", { name: "Add to my layout" }).click();
  await expect(planner(page).locator(".wf-hit")).toHaveCount(6);
  await expect(planner(page).getByRole("button", { name: "F · 24 × 36 in print" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const after = await planner(page)
    .locator(".wf-hit")
    .evaluateAll((els) => els.map((el) => (el as HTMLElement).style.cssText));
  expect(after.slice(0, 5)).toEqual(before);
  await expect(planner(page).locator(".wf-art-img")).toHaveCount(1);
  await expect
    .poll(() => storedKeys(page))
    .toEqual([expect.stringMatching(/^art:a1-[0-9a-f]{8}$/), "current"]);

  await openPanel(context, extensionId, page);
  await expect(planner(page).locator(".wf-hit")).toHaveCount(6);
  await expect(planner(page).getByRole("button", { name: "F · 24 × 36 in print" })).toBeVisible();
  await expect(planner(page).locator(".wf-art-img")).toHaveAttribute("src", /^blob:/);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-an-added-print-survives-a-reload} */
test("a print added just before the panel closes keeps its picture", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await page.getByRole("button", { name: "Add to my layout" }).click();
  await expect(planner(page).locator(".wf-hit")).toHaveCount(6);
  // Closed inside the 300 ms write, as a side panel closes.
  await page.close({ runBeforeUnload: true });
  const again = await openPanel(context, extensionId);
  await expect(planner(again).getByRole("button", { name: "F · 24 × 36 in print" })).toBeVisible();
  await expect(planner(again).locator(".wf-art-img")).toHaveAttribute("src", /^blob:/);
});

/** The saved wall's prints: each frame id and the print's width, read in the page. */
const storedPrints = async (page: Page) => {
  const current = await wallGet<{ planner?: { added?: { id: string; print?: { w: number } }[] } }>(
    page,
    "current",
  );
  const added = current?.planner?.added ?? [];
  return added.flatMap((a) => (a.print ? [{ id: a.id, w: a.print.w }] : []));
};

/** Whether each shown print's picture runs landscape. */
const shownArt = (page: Page) =>
  planner(page)
    .locator(".wf-art-img")
    .evaluateAll((imgs) =>
      imgs.map((img) => {
        const { naturalWidth, naturalHeight } = img as HTMLImageElement;
        return naturalWidth > naturalHeight;
      }),
    );

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-stale-page-adds-a-print} */
test("a stale page's print gets its own id and picture", async ({ context, extensionId }) => {
  const first = await openPanel(context, extensionId);
  const second = await openPanel(context, extensionId);
  await stopHearing(second);
  await planner(second).getByRole("button", { name: "Use my wall photo" }).click();
  // The second page's first write lands before the first page adds anything.
  await expect.poll(() => storedKeys(first)).toContain("current");

  // P1: a portrait 24 × 36 picture, added on the first page.
  await hang(first);
  await first.getByRole("button", { name: "Add to my layout" }).click();
  await expect.poll(() => storedPrints(first)).toHaveLength(1);
  const [p1] = await storedPrints(first);
  expect(p1?.w).toBe(24);

  // P2: the second page, whose wall is stale since it did not hear of P1, backs out of the upload
  // and adds a landscape picture, which hangs 36 wide.
  await second.getByRole("combobox", { name: "Wall" }).selectOption("sample");
  await seedTry(second, [inches(24, 36)], { w: 450, h: 300 });
  await hangButton(second).click();
  await second.getByRole("button", { name: "Add to my layout" }).click();
  await expect.poll(async () => (await storedPrints(second)).map((p) => p.w)).toEqual([36]);
  const [p2] = await storedPrints(second);
  expect(p2?.id).not.toBe(p1?.id);
  // The last write wins: the wall is the second page's, and only P2's picture is kept.
  await expect.poll(() => storedKeys(second)).toEqual([`art:${p2?.id}`, "current"]);
  // Before any reload, the first page takes the second's wall and shows P2's own picture, not
  // P1's cached one. The try reached it too: hang it and go back to see the wall.
  await hangButton(first).click();
  await first.getByRole("button", { name: "Back to my layout" }).click();
  await expect(planner(first).locator(".wf-art-img")).toHaveCount(1);
  await expect.poll(() => shownArt(first)).toEqual([true]);

  // After both reload, the print on the wall shows its own picture: P2's runs landscape.
  for (const page of [first, second]) {
    await openPanel(context, extensionId, page);
    await expect(planner(page).locator(".wf-art-img")).toHaveCount(1);
    await expect.poll(() => shownArt(page)).toEqual([true]);
  }
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-going-back} */
test("Back to my layout leaves the print out", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await page.getByRole("button", { name: "Back to my layout" }).click();
  await expect(planner(page).locator(".wf-hit")).toHaveCount(5);
  await expect.poll(() => storedKeys(page)).not.toContain("try");
});

/** Each shown frame's place on the drawing. */
const framePlaces = (page: Page) =>
  planner(page)
    .locator(".wf-hit")
    .evaluateAll((els) => els.map((el) => (el as HTMLElement).style.cssText));

/** Opens the panel again without waiting for the planner: a returning try would hide it. */
const reopen = (page: Page, id: string) => page.goto(`chrome-extension://${id}/sidepanel.html`);

/*
 * The browser drops a closing panel's last writes (BL-213). No race here: every write lands, then
 * the store is put back to what a dropped write leaves.
 */
/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-right-after-adding} */
test("a print whose last writes were dropped is added once, with its picture", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  const tried = await wallHandle(page, "try");
  await page.getByRole("button", { name: "Add to my layout" }).click();
  await expect
    .poll(() => storedKeys(page))
    .toEqual([expect.stringMatching(/^art:a1-[0-9a-f]{8}$/), "current"]);
  const [print] = await storedPrints(page);
  const art = `art:${print?.id}`;
  await wallPut(page, "try", tried);
  await wallDelete(page, art);
  expect(await storedKeys(page)).toEqual(["current", "try"]);

  await reopen(page, extensionId);
  await expect(planner(page).getByRole("button", { name: "F · 24 × 36 in print" })).toBeVisible();
  // The try's own picture, loaded: 300 × 450 px, as `seedTry` draws it.
  await expect
    .poll(() =>
      planner(page)
        .locator(".wf-art-img")
        .evaluateAll((imgs) =>
          imgs.map((img) => {
            const { naturalWidth, naturalHeight } = img as HTMLImageElement;
            return [naturalWidth, naturalHeight];
          }),
        ),
    )
    .toEqual([[300, 450]]);
  await expect.poll(() => storedKeys(page)).toEqual([art, "current"]);
  await expect(page.getByRole("heading", { name: "What size is it?" })).toHaveCount(0);
  await expect(planner(page).locator(".wf-hit")).toHaveCount(6);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-right-after-going-back} */
test("a try left with Back whose delete was dropped stays gone", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  const before = await framePlaces(page);
  await hang(page);
  const tried = await wallHandle(page, "try");
  await page.getByRole("button", { name: "Back to my layout" }).click();
  // Going back changes nothing on the wall, so the try's delete is the only write.
  await expect.poll(() => storedKeys(page)).toEqual([]);
  await wallPut(page, "try", tried);

  await reopen(page, extensionId);
  await expect(planner(page).locator(".wf-hit")).toHaveCount(5);
  await expect.poll(() => storedKeys(page)).toEqual([]);
  await expect(page.getByRole("heading", { name: "What size is it?" })).toHaveCount(0);
  expect(await framePlaces(page)).toEqual(before);
});

/** Adds the print, then leaves the store as a panel does that could save neither wall nor journal. */
async function addUnsaved(page: Page) {
  const tried = await wallHandle(page, "try");
  await page.getByRole("button", { name: "Add to my layout" }).click();
  await expect
    .poll(() => storedKeys(page))
    .toEqual([expect.stringMatching(/^art:a1-[0-9a-f]{8}$/), "current"]);
  const [art = ""] = await storedKeys(page);
  await wallPut(page, "try", tried);
  await wallDelete(page, art);
  await wallDelete(page, "current");
  expect(await page.evaluate((key) => localStorage.getItem(key), JOURNAL)).toBeNull();
}

/** The natural size of each picture a locator finds. */
const pictureSizes = (pictures: Locator) =>
  pictures.evaluateAll((imgs) =>
    imgs.map((img) => {
      const { naturalWidth, naturalHeight } = img as HTMLImageElement;
      return [naturalWidth, naturalHeight];
    }),
  );

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-before-the-wall-could-be-saved} */
test("a print whose frame reached no saved wall is offered again", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await addUnsaved(page);

  await reopen(page, extensionId);
  await expect(page.getByRole("heading", { name: "What size is it?" })).toBeVisible();
  await expect.poll(() => pictureSizes(page.locator(".x-thumb img"))).toEqual([[300, 450]]);

  // Added again, it stays, picture and all.
  await hangButton(page).click();
  await page.getByRole("button", { name: "Add to my layout" }).click();
  await expect
    .poll(() => storedKeys(page))
    .toEqual([expect.stringMatching(/^art:a1-[0-9a-f]{8}$/), "current"]);
  await reopen(page, extensionId);
  await expect(planner(page).getByRole("button", { name: "F · 24 × 36 in print" })).toBeVisible();
  await expect.poll(() => pictureSizes(planner(page).locator(".wf-art-img"))).toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-right-after-going-back} */
test("a try offered again and left with Back stays gone", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await addUnsaved(page);
  await reopen(page, extensionId);
  await hangButton(page).click();
  const tried = await wallHandle(page, "try");
  await page.getByRole("button", { name: "Back to my layout" }).click();
  await expect.poll(() => storedKeys(page)).toEqual([]);
  // The delete was dropped.
  await wallPut(page, "try", tried);

  await reopen(page, extensionId);
  await expect(planner(page).locator(".wf-hit")).toHaveCount(5);
  await expect.poll(() => storedKeys(page)).toEqual([]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device} */
test("a picture that cannot be written does not keep the try, and the wall is saved after", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  // No room for the picture while the try still holds its own copy: the request fails.
  await page.evaluate(() => {
    const { put, delete: remove } = IDBObjectStore.prototype;
    let full = true;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      return full && String(key).startsWith("art:")
        ? this.add(value, "try")
        : put.call(this, value, key);
    };
    IDBObjectStore.prototype.delete = function (key: IDBValidKey | IDBKeyRange) {
      if (key === "try") full = false;
      return remove.call(this, key);
    };
  });
  await page.getByRole("button", { name: "Add to my layout" }).click();
  await expect.poll(() => storedKeys(page)).not.toContain("try");
  const gap = planner(page).getByLabel("Gap between frames", { exact: true });
  await gap.fill("2");
  await gap.press("Enter");
  await expect
    .poll(
      async () => (await wallGet<{ planner?: { gap?: number } }>(page, "current"))?.planner?.gap,
    )
    .toBe(2);
  expect(await storedPrints(page)).toHaveLength(1);
});

const sizeStep = (page: Page) => page.getByRole("heading", { name: "What size is it?" });
const frameF = (page: Page) =>
  planner(page).getByRole("button", { name: "F · 24 × 36 in print", exact: true });
const addButton = (page: Page) => page.getByRole("button", { name: "Add to my layout" });

/** The saved wall's gap, read in the page. */
const storedGap = async (page: Page) =>
  (await wallGet<{ planner?: { gap?: number } }>(page, "current"))?.planner?.gap;

/** Sets the gap to 2 in and waits for the wall to be saved with it. */
async function saveGap(page: Page) {
  const gap = planner(page).getByLabel("Gap between frames", { exact: true });
  await gap.fill("2");
  await gap.press("Enter");
  await expect.poll(() => storedGap(page)).toBe(2);
}

/** Gives the stored try no picture, or 20 MB more of one: random bytes after the PNG's end, so it still draws. */
async function swapPicture(page: Page, to: "none" | "large") {
  const tried = await wallHandle(page, "try");
  const next = await page.evaluateHandle(
    ([tried, to]) => {
      const record = tried as { image: Blob };
      const noise = () => crypto.getRandomValues(new Uint8Array(65536));
      const image = new Blob([record.image, ...Array.from({ length: 320 }, noise)], {
        type: "image/png",
      });
      return { ...record, image: to === "large" ? image : null };
    },
    [tried, to] as const,
  );
  await wallPut(page, "try", next);
  await tried.dispose();
  await next.dispose();
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-room-for-a-prints-picture} */
test("a print whose picture does not fit hangs plain, and later changes are saved", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  // Room for the try's own copy of the picture, not for a second one. Set before the first write:
  // Chrome keeps the room it found then for some seconds.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Storage.overrideQuotaForOrigin", {
    origin: `chrome-extension://${extensionId}`,
    quotaSize: 30 * 1024 * 1024,
  });
  await seedTry(page, [inches(24, 36)]);
  await swapPicture(page, "large");
  await reopen(page, extensionId);
  await hangButton(page).click();
  await addButton(page).click();
  await saveGap(page);

  await reopen(page, extensionId);
  await expect(frameF(page)).toBeVisible();
  await expect(planner(page).locator(".wf-hit")).toHaveCount(6);
  await expect(planner(page).locator(".wf-art-img")).toHaveCount(0);
  await expect(planner(page).getByLabel("Gap between frames", { exact: true })).toHaveValue("2");
  await expect(sizeStep(page)).toHaveCount(0);
  expect(await storedKeys(page)).toEqual(["current"]);
});

/** From the planner or the hang view: a new wall photo, scaled from the marked sofa. */
async function scalePhoto(page: Page) {
  await page.getByRole("button", { name: "Use my wall photo" }).click();
  await planner(page).locator('input[type="file"]').setInputFiles(PHOTO);
  await planner(page)
    .getByRole("radio", { name: /^A sofa/ })
    .check();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Set the scale" }).click();
}

/** Makes every write of the wall fail from now on, as on a full device. */
const refuseWall = (page: Page) =>
  page.evaluate(() => {
    const { put } = IDBObjectStore.prototype;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      if (key !== "current") return put.call(this, value, key);
      const { added } = (value as { planner: { added: unknown[] } }).planner;
      document.documentElement.dataset.refused = String(added.length);
      throw new DOMException("No room", "QuotaExceededError");
    };
  });

/** Adds the hanging print, waits for the wall with its frame to be refused, and opens the panel again. */
async function addRefused(page: Page, id: string) {
  await addButton(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-refused", "1");
  await reopen(page, id);
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-wall-could-not-be-saved-after-adding} */
test("a print added on a new wall photo that could not be saved is offered again", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await refuseWall(page);
  await scalePhoto(page);
  await addRefused(page, extensionId);
  await expect(sizeStep(page)).toBeVisible();
  await expect.poll(() => pictureSizes(page.locator(".x-thumb img"))).toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-wall-could-not-be-saved-after-adding} */
test("a print added on a v1 wall photo that could not be saved is offered again", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await scalePhoto(page);
  await expect.poll(() => storedKeys(page)).toEqual(["current", "photo"]);
  // The same wall as v1 kept it: the photo's bytes inside the record, with no stamp.
  const saved = await wallGet<{ planner: object; photo: object }>(page, "current");
  const blob = await wallHandle(page, "photo");
  const photo = { ...saved?.photo, stamp: undefined, blob };
  await wallPut(page, "current", { v: 1, planner: saved?.planner, photo });
  await wallDelete(page, "photo");

  await openPanel(context, extensionId, page);
  await expect(page.getByRole("combobox", { name: "Wall" })).toHaveValue("photo");
  await seedTry(page, [inches(24, 36)]);
  await hangButton(page).click();
  await refuseWall(page);
  await addRefused(page, extensionId);
  await expect(sizeStep(page)).toBeVisible();
  await expect.poll(() => pictureSizes(page.locator(".x-thumb img"))).toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-before-the-wall-could-be-saved} */
test("a print added on a new wall photo just before the panel closes is not lost", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await scalePhoto(page);
  await addButton(page).click();
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => page.isClosed()).toBe(true);

  // Which write the closing panel got through is the browser's choice: the frame or the try.
  const again = await context.newPage();
  await reopen(again, extensionId);
  await expect(frameF(again).or(sizeStep(again))).toBeVisible();
  await expect
    .poll(() => pictureSizes(again.locator(".wf-art-img, .x-thumb img")))
    .toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-frame-removed-right-after-adding} */
test("a print removed right after it is added stays gone", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await addButton(page).click();
  await planner(page).getByRole("button", { name: "Remove frame F" }).click();
  await reopen(page, extensionId);
  await expect(planner(page).locator(".wf-hit")).toHaveCount(5);
  await expect(sizeStep(page)).toHaveCount(0);
  await expect.poll(() => storedKeys(page)).toEqual(["current"]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-frame-removed-after-a-failed-save} */
test("a print removed after its wall could not be saved stays gone", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await refuseWall(page);
  await addButton(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-refused", "1");
  await planner(page).getByRole("button", { name: "Remove frame F" }).click();
  await reopen(page, extensionId);
  await expect(planner(page).locator(".wf-hit")).toHaveCount(5);
  await expect(sizeStep(page)).toHaveCount(0);
  await expect.poll(() => storedKeys(page)).not.toContain("try");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-waiting-in-the-tab-when-the-print-is-added} */
test("a change waiting in the full-size tab does not take an added print away", async ({
  context,
  extensionId,
}) => {
  const tab = await context.newPage();
  await tab.goto(`chrome-extension://${extensionId}/tab.html`);
  await expect(planner(tab).locator(".wf-hit")).toHaveCount(5);
  const page = await openPanel(context, extensionId);
  await hang(page);
  const gap = planner(tab).getByLabel("Gap between frames", { exact: true });
  await gap.fill("2");
  await gap.press("Enter");
  await addButton(page).evaluate((button: HTMLElement) => button.click());

  await expect(frameF(tab)).toBeVisible();
  await expect(frameF(page)).toBeVisible();
  await expect.poll(() => pictureSizes(planner(tab).locator(".wf-art-img"))).toEqual([[300, 450]]);
  await reopen(page, extensionId);
  await expect(frameF(page)).toBeVisible();
  await expect.poll(() => pictureSizes(planner(page).locator(".wf-art-img"))).toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-waiting-in-the-tab-when-the-print-is-added} */
test("an older change of the tab that lands just after Add does not take the print away", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await saveGap(page);
  await hang(page);
  // In one task chain, well inside 300 ms: "Add", its write, then the tab's write of the old wall.
  await addButton(page).evaluate(async (button: HTMLElement) => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open("gallery-wall");
      open.onsuccess = () => resolve(open.result);
    });
    const run = <T>(work: (store: IDBObjectStore) => IDBRequest<T>) =>
      new Promise<T>((resolve) => {
        const tx = db.transaction("wall", "readwrite");
        const request = work(tx.objectStore("wall"));
        tx.oncomplete = () => resolve(request.result);
      });
    const old = await run((store) => store.get("current"));
    button.click();
    let art: IDBValidKey | undefined;
    while (!art)
      art = (await run((store) => store.getAllKeys())).find((k) => String(k).startsWith("art:"));
    const gone = art;
    await run((store) => {
      store.delete(gone);
      return store.put({ ...old, at: Date.now() }, "current");
    });
    db.close();
    const bus = new BroadcastChannel("gallery-wall");
    bus.postMessage({ from: "the tab" });
    bus.close();
  });

  await expect
    .poll(() => storedKeys(page))
    .toEqual([expect.stringMatching(/^art:a1-[0-9a-f]{8}$/), "current"]);
  await expect(frameF(page)).toBeVisible();
  await reopen(page, extensionId);
  await expect(frameF(page)).toBeVisible();
  await expect.poll(() => pictureSizes(planner(page).locator(".wf-art-img"))).toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-frame-removed-after-a-failed-save} */
test("a print dropped by a template switch after a failed save stays gone", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await refuseWall(page);
  await addButton(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-refused", "1");
  await planner(page).locator(".g-tpl input:not(:checked)").first().dispatchEvent("click");
  await page.getByRole("button", { name: "Switch template" }).click();
  await expect(frameF(page)).toHaveCount(0);
  await reopen(page, extensionId);
  await expect(planner(page).locator(".wf-hit").first()).toBeVisible();
  await expect(sizeStep(page)).toHaveCount(0);
  await expect.poll(() => storedKeys(page)).not.toContain("try");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-frame-removed-after-a-failed-save} */
test("a print dropped by the Wall select after a failed save stays gone", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await refuseWall(page);
  await scalePhoto(page);
  await addButton(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-refused", "1");
  await page.getByRole("combobox", { name: "Wall" }).selectOption("sample");
  await expect(frameF(page)).toHaveCount(0);
  await reopen(page, extensionId);
  await expect(planner(page).locator(".wf-hit")).toHaveCount(5);
  await expect(sizeStep(page)).toHaveCount(0);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-wall-could-not-be-saved-after-adding} */
test("Delete on the last frame, which stays, does not lose an unsaved print", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await refuseWall(page);
  await addButton(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-refused", "1");
  const hits = planner(page).locator(".wf-hit");
  for (let left = 5; left > 0; left--) {
    await hits.first().press("Delete");
    await expect(hits).toHaveCount(left);
  }
  await hits.first().press("Delete");
  await expect(hits).toHaveCount(1);
  await reopen(page, extensionId);
  // On the wall from the closing panel's journal, or offered again: the try held the only picture.
  await expect
    .poll(() => pictureSizes(page.locator(".wf-art-img, .x-thumb img")))
    .toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a frame selected in the panel does not undo a gap just set in the tab", async ({
  context,
  extensionId,
}) => {
  const gap = (page: Page) => planner(page).getByLabel("Gap between frames", { exact: true });
  const page = await openPanel(context, extensionId);
  await gap(page).fill("4");
  await gap(page).press("Enter");
  await expect.poll(() => storedGap(page)).toBe(4);
  const tab = await context.newPage();
  await tab.goto(`chrome-extension://${extensionId}/tab.html`);
  await expect(gap(tab)).toHaveValue("4");

  await gap(tab).fill("2");
  await gap(tab).press("Enter");
  // The tab writes in 300 ms: the click below is still waiting for its own write then.
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 100)));
  await planner(page).locator(".wf-hit").first().dispatchEvent("pointerdown", { button: 0 });
  await planner(page).locator(".wf-hit").first().dispatchEvent("click");

  await expect(gap(page)).toHaveValue("2");
  await expect(gap(tab)).toHaveValue("2");
  expect(await storedGap(page)).toBe(2);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-right-after-adding} */
test("a print taken off the wall before its picture is written keeps it in the try", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await saveGap(page);
  await hang(page);
  // The tab's older write lands between the wall's write and the picture's, and the panel closes.
  await addButton(page).evaluate(async (button: HTMLElement) => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open("gallery-wall");
      open.onsuccess = () => resolve(open.result);
    });
    const get = db.transaction("wall").objectStore("wall").get("current");
    const old = await new Promise<object>((resolve) => {
      get.onsuccess = () => resolve(get.result as object);
    });
    button.click();
    // The panel's write has queued its transaction by now; this one goes right behind it.
    for (let i = 0; i < 20; i++) await null;
    const tx = db.transaction("wall", "readwrite");
    tx.objectStore("wall").put({ ...old, at: Date.now() }, "current");
    await new Promise((resolve) => (tx.oncomplete = resolve));
    db.close();
  });
  await reopen(page, extensionId);
  await expect(frameF(page).or(sizeStep(page))).toBeVisible();
  await expect
    .poll(() => pictureSizes(page.locator(".wf-art-img, .x-thumb img")))
    .toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-try-ends-by-adding-the-print-or-going-back} */
test("a second panel opened right after Add shows the frame and no try", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  const second = await context.newPage();
  await hang(page);
  await addButton(page).click();
  await reopen(second, extensionId);
  await expect(frameF(second)).toBeVisible();
  await expect(sizeStep(second)).toHaveCount(0);
  await expect
    .poll(() => pictureSizes(planner(second).locator(".wf-art-img")))
    .toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("the full-size tab draws the picture of a print added in the panel", async ({
  context,
  extensionId,
}) => {
  const tab = await context.newPage();
  await tab.goto(`chrome-extension://${extensionId}/tab.html`);
  await expect(planner(tab).locator(".wf-hit")).toHaveCount(5);
  const page = await openPanel(context, extensionId);
  await hang(page);
  await addButton(page).click();
  await expect(frameF(tab)).toBeVisible();
  await expect.poll(() => pictureSizes(planner(tab).locator(".wf-art-img"))).toEqual([[300, 450]]);
});

/**
 * Has the page read the wall again, as after another page's write, and holds that read's
 * transaction open until the returned function is called. `data-reads` counts the reads finished.
 */
async function holdLoad(page: Page) {
  await page.evaluate(() => {
    const html = document.documentElement.dataset;
    const { getAllKeys } = IDBObjectStore.prototype;
    html.hold = "wanted";
    html.reads = "0";
    // Only a load lists the keys in a read-only transaction.
    IDBObjectStore.prototype.getAllKeys = function (...args) {
      if (this.transaction.mode === "readonly") {
        this.transaction.addEventListener("complete", () => {
          html.reads = String(Number(html.reads) + 1);
        });
        const wait = () => {
          if (html.hold) this.count().onsuccess = wait;
        };
        if (html.hold) html.hold = "held";
        wait();
      }
      return getAllKeys.apply(this, args);
    };
    const bus = new BroadcastChannel("gallery-wall");
    bus.postMessage({ from: "another page" });
    bus.close();
  });
  await expect(page.locator("html")).toHaveAttribute("data-hold", "held");
  return () => page.evaluate(() => delete document.documentElement.dataset.hold);
}

for (const [picture, late, how] of [
  [true, false, "with a picture"],
  [false, false, "without a picture"],
  // The frame is saved before the held wall is drawn: the click's own change still looks waiting.
  [false, true, "without a picture, drawn late"],
] as const) {
  /** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-try-ends-by-adding-the-print-or-going-back} */
  test(`a wall read under way at Add does not take the frame away, ${how}`, async ({
    context,
    extensionId,
  }) => {
    const pictures = picture ? [[300, 450]] : [];
    const keys = picture ? [expect.stringMatching(/^art:a1-[0-9a-f]{8}$/), "current"] : ["current"];
    const page = await openPanel(context, extensionId);
    await seedTry(page, [inches(24, 36)]);
    if (!picture) await swapPicture(page, "none");
    await reopen(page, extensionId);
    await hangButton(page).click();
    await expect(addButton(page)).toBeVisible();

    const release = await holdLoad(page);
    await addButton(page).click();
    await expect(frameF(page)).toBeVisible();
    const render = late ? await holdRender(page) : null;
    await release();
    await expect.poll(async () => (await storedPrints(page)).map((p) => p.w)).toEqual([24]);
    // The held read brings the wall without the frame, and one more read brings it back. Two
    // frames for that one to render.
    await expect(page.locator("html")).toHaveAttribute("data-reads", "2");
    await render?.();
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(null))),
        ),
    );
    await expect(frameF(page)).toBeVisible();
    await expect.poll(() => pictureSizes(planner(page).locator(".wf-art-img"))).toEqual(pictures);

    await saveGap(page);
    await expect.poll(() => storedKeys(page)).toEqual(keys);
    await reopen(page, extensionId);
    await expect(frameF(page)).toBeVisible();
    await expect(planner(page).getByLabel("Gap between frames", { exact: true })).toHaveValue("2");
    await expect.poll(() => pictureSizes(planner(page).locator(".wf-art-img"))).toEqual(pictures);
  });
}

/**
 * The panel and the tab on the 1200 px photo; the tab then saves the 3024 px one, and the panel's
 * read of it is held open until `data-photo` is no longer "held". It says "read" once that read is
 * over, and `data-files` counts the wall photos the panel stores. `stamp` is the new photo's.
 */
async function readingNewPhoto(
  context: BrowserContext,
  id: string,
  before: (panel: Page) => Promise<unknown>,
) {
  const panel = await openPanel(context, id);
  await scalePhoto(panel);
  await expect.poll(async () => (await storedWall(panel))?.photo?.width).toBe(1200);
  const tab = await context.newPage();
  await tab.goto(`chrome-extension://${id}/tab.html`);
  await expect(planner(tab).getByAltText("Your wall photo").first()).toBeVisible();
  await before(panel);
  await panel.evaluate(() => {
    const html = document.documentElement.dataset;
    const { get, put } = IDBObjectStore.prototype;
    html.files = "0";
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      if (key === "photo") html.files = String(Number(html.files) + 1);
      return put.call(this, value, key);
    };
    IDBObjectStore.prototype.get = function (key) {
      const request = get.call(this, key) as IDBRequest<
        { photo?: { width: number; stamp: string } } | undefined
      >;
      if (key !== "current" || this.transaction.mode !== "readonly") return request;
      request.addEventListener("success", () => {
        // An earlier save of the tab, in its photo steps, is not held: its next one would wait.
        const photo = request.result?.photo;
        if (html.photo || photo?.width !== 3024) return;
        html.photo = "held";
        html.stamp = photo.stamp;
        const wait = () => {
          if (html.photo === "held") this.count().onsuccess = wait;
        };
        wait();
        this.transaction.addEventListener("complete", () => (html.photo = "read"));
      });
      return request;
    };
  });
  await scaleFile(tab, NEW_PHOTO);
  await expect(panel.locator("html")).toHaveAttribute("data-photo", "held");
  const stamp = await panel.evaluate(() => document.documentElement.dataset.stamp);
  expect(stamp).toBeTruthy();
  return { panel, tab, stamp };
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-added-just-as-the-other-pages-new-photo-arrives} */
test("a print added before the tab's new photo is drawn does not store the older one", async ({
  context,
  extensionId,
}) => {
  const { panel, tab, stamp } = await readingNewPhoto(context, extensionId, async (panel) => {
    await seedTry(panel, [inches(24, 36)]);
    await hangButton(panel).click();
    await expect(addButton(panel)).toBeVisible();
  });
  const render = await holdRender(panel);
  await panel.evaluate(() => (document.documentElement.dataset.photo = "go"));
  await expect(panel.locator("html")).toHaveAttribute("data-photo", "read");
  await addButton(panel).click();
  await render();
  for (const page of [panel, tab]) {
    await expect(frameF(page)).toBeVisible();
    await expect
      .poll(() => pictureSizes(planner(page).getByAltText("Your wall photo").first()))
      .toEqual([[3024, 4032]]);
  }
  // Past the 300 ms write after "Add".
  await panel.waitForTimeout(600);
  await expect(panel.locator("html")).toHaveAttribute("data-files", "0");
  expect((await storedWall(panel))?.photo?.stamp).toBe(stamp);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a gap changed just as the tab's new photo arrives does not store the older one", async ({
  context,
  extensionId,
}) => {
  const { panel, stamp } = await readingNewPhoto(context, extensionId, async (panel) => {
    // Renders can be held from now on, by `data-render`.
    await (
      await holdRender(panel)
    )();
  });
  const waited = await planner(panel)
    .getByLabel("Gap between frames", { exact: true })
    .evaluate(async (el) => {
      const start = performance.now();
      const input = el as HTMLInputElement;
      const html = document.documentElement.dataset;
      input.focus();
      const value = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
      value?.set?.call(input, "2");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.blur();
      // The change is drawn, and waits for its write, when the read ends.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      html.render = "held";
      html.photo = "go";
      return performance.now() - start;
    });
  expect(waited).toBeLessThan(300);
  await panel.waitForTimeout(600);
  expect((await storedWall(panel))?.photo?.stamp).toBe(stamp);
  expect((await storedWall(panel))?.planner.gap).toBe(2);
});

/**
 * The panel and the tab on one wall, the sample room's or a saved photo's; the tab then opens its
 * photo step, and a print is added in the panel and stored with its picture.
 */
async function addedDuringPhotoStep(context: BrowserContext, id: string, onPhoto: boolean) {
  const panel = await openPanel(context, id);
  if (onPhoto) {
    await scalePhoto(panel);
    await expect.poll(async () => (await storedWall(panel))?.photo?.width).toBe(1200);
  }
  const photo = (await storedWall(panel))?.photo ?? null;
  const tab = await context.newPage();
  await tab.goto(`chrome-extension://${id}/tab.html`);
  await expect(planner(tab).locator(".wf-hit")).toHaveCount(5);
  await planner(tab)
    .getByRole("button", { name: onPhoto ? "Change photo" : "Use my wall photo" })
    .click();
  // The tab's own write of the step lands first.
  await tab.waitForTimeout(600);
  // Not `hang`: on the photo there is no ceiling to measure to.
  await seedTry(panel, [inches(24, 36)]);
  await hangButton(panel).click();
  await addButton(panel).click();
  await expect(frameF(panel)).toBeVisible();
  await expect.poll(() => storedPrints(panel)).toHaveLength(1);
  await expect.poll(() => storedKeys(panel)).toContainEqual(expect.stringMatching(/^art:/));
  // Past the 300 ms write after "Add".
  await panel.waitForTimeout(600);
  return { panel, tab, photo };
}

for (const [name, onPhoto, leave] of [
  [
    "the upload step, left by Sample room",
    false,
    (tab: Page) => tab.getByRole("combobox", { name: "Wall" }).selectOption("sample"),
  ],
  [
    "Change photo, left by Back to my photo",
    true,
    (tab: Page) => planner(tab).getByRole("button", { name: "Back to my photo" }).click(),
  ],
] as const) {
  /** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-added-while-the-other-page-is-in-a-photo-step} */
  test(`a print added while the tab is in ${name}, shows in both`, async ({
    context,
    extensionId,
  }) => {
    const { panel, tab } = await addedDuringPhotoStep(context, extensionId, onPhoto);
    const [print] = await storedPrints(panel);
    await leave(tab);
    await tab.waitForTimeout(600);
    expect(await storedPrints(tab)).toEqual([print]);
    await expect(planner(tab).locator(".wf-hit")).toHaveCount(6);
    const shown = async () => {
      for (const page of [tab, panel]) {
        await expect(frameF(page)).toBeVisible();
        await expect
          .poll(() => pictureSizes(planner(page).locator(".wf-art-img")))
          .toEqual([[300, 450]]);
      }
    };
    await shown();

    await saveGap(tab);
    const both = async () => {
      await shown();
      for (const page of [tab, panel])
        await expect(planner(page).getByLabel("Gap between frames", { exact: true })).toHaveValue(
          "2",
        );
    };
    await both();
    for (const page of [tab, panel]) await page.reload();
    await both();
    expect(await storedPrints(tab)).toEqual([print]);
    expect(await storedKeys(tab)).toContain(`art:${print?.id}`);
  });
}

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-to-the-sample-room-after-a-print-was-added-to-the-photo-wall} */
test("Sample room picked in Change photo drops a print the panel added meanwhile", async ({
  context,
  extensionId,
}) => {
  const { panel, tab, photo } = await addedDuringPhotoStep(context, extensionId, true);
  await tab.getByRole("combobox", { name: "Wall" }).selectOption("sample");
  await tab.waitForTimeout(600);
  for (const page of [tab, panel]) {
    await expect(page.getByRole("combobox", { name: "Wall" })).toHaveValue("sample");
    await expect(planner(page).locator(".wf-hit")).toHaveCount(5);
    await expect(planner(page).locator(".wf-art-img")).toHaveCount(0);
  }
  expect(await storedPrints(tab)).toEqual([]);
  expect(await storedKeys(tab)).toEqual(["current", "photo"]);
  expect((await storedWall(tab))?.photo).toEqual(photo);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a print whose wall the tab could not read stays, though a new photo there is being made smaller", async ({
  context,
  extensionId,
}) => {
  const panel = await openPanel(context, extensionId);
  await saveGap(panel);
  const tab = await context.newPage();
  await tab.goto(`chrome-extension://${extensionId}/tab.html`);
  await expect(planner(tab).locator(".wf-hit")).toHaveCount(5);
  await hang(panel);
  // The tab has no room for the picked file, and its smaller copy is not ready while `slow`.
  const device = await tab.evaluateHandle((size) => {
    const device = { slow: true, copies: 0 };
    const { put } = IDBObjectStore.prototype;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      const request = put.call(this, value, key);
      if (key === "photo" && (value as Blob).size >= size) this.transaction.abort();
      return request;
    };
    const { convertToBlob } = OffscreenCanvas.prototype;
    OffscreenCanvas.prototype.convertToBlob = async function (options) {
      device.copies += 1;
      while (device.slow) await new Promise((resolve) => setTimeout(resolve, 10));
      return convertToBlob.call(this, options);
    };
    return device;
  }, statSync(NEW_PHOTO).size);
  await scaleFile(tab, NEW_PHOTO);
  await expect.poll(() => device.evaluate((d) => d.copies)).toBe(1);

  const reads = await refuseReads(tab);
  await addButton(panel).click();
  await expect.poll(() => reads.evaluate((r) => r.refused)).toBeGreaterThan(0);
  await expect.poll(() => storedKeys(panel)).toContainEqual(expect.stringMatching(/^art:/));
  // Past the 300 ms write after "Add".
  await panel.waitForTimeout(600);
  const [print] = await storedPrints(panel);
  expect(print?.w).toBe(24);
  await reads.evaluate((r) => (r.refuse = false));
  await device.evaluate((d) => (d.slow = false));
  await tab.waitForTimeout(600);

  expect(await storedPrints(panel)).toEqual([print]);
  expect(await storedKeys(panel)).toContain(`art:${print?.id}`);
  for (const page of [tab, panel]) {
    await expect(frameF(page)).toBeVisible();
    await expect
      .poll(() => pictureSizes(planner(page).locator(".wf-art-img")))
      .toEqual([[300, 450]]);
  }
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall} */
test("a photo step opened right after Add does not lose the print to an older save", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await saveGap(page);
  await hang(page);
  // In one go, each step inside the 300 ms: "Add", its write, the other page's write of the old
  // wall, the upload step, and only then that page's message.
  const waited = await addButton(page).evaluate(async (button: HTMLElement, channel) => {
    const drawn = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open("gallery-wall");
      open.onsuccess = () => resolve(open.result);
    });
    const run = <T>(work: (store: IDBObjectStore) => IDBRequest<T>) =>
      new Promise<T>((resolve) => {
        const tx = db.transaction("wall", "readwrite");
        const request = work(tx.objectStore("wall"));
        tx.oncomplete = () => resolve(request.result);
      });
    const old = await run((store) => store.get("current"));
    // Made after the app's own listener, so it hears the message after the app does.
    const ear = new BroadcastChannel(channel);
    const added = performance.now();
    button.click();
    let art: IDBValidKey | undefined;
    while (!art)
      art = (await run((store) => store.getAllKeys())).find((k) => String(k).startsWith("art:"));
    const gone = art;
    await run((store) => {
      store.delete(gone);
      return store.put({ ...old, at: Date.now() }, "current");
    });
    db.close();
    // The hang view has the same button.
    while (button.isConnected) await drawn();
    const upload = [...document.querySelectorAll<HTMLElement>("main .g button")].find(
      (b) => b.textContent?.trim() === "Use my wall photo",
    );
    const opened = performance.now();
    upload?.click();
    await drawn();
    await drawn();
    const heard = new Promise((resolve) => (ear.onmessage = resolve));
    const other = new BroadcastChannel(channel);
    other.postMessage({ from: "the tab" });
    await heard;
    ear.close();
    other.close();
    return { opened: opened - added, heard: performance.now() - opened };
  }, CHANNEL);
  expect(waited.opened).toBeLessThan(300);
  expect(waited.heard).toBeLessThan(300);
  const wallSelect = page.getByRole("combobox", { name: "Wall" });
  await expect(wallSelect).toHaveValue("new");
  await page.waitForTimeout(600);
  await wallSelect.selectOption("sample");
  await page.waitForTimeout(600);

  const prints = await storedPrints(page);
  expect(prints.map((p) => p.w)).toEqual([24]);
  expect(await storedKeys(page)).toEqual([`art:${prints[0]?.id}`, "current"]);
  await expect(frameF(page)).toBeVisible();
  await expect.poll(() => pictureSizes(planner(page).locator(".wf-art-img"))).toEqual([[300, 450]]);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-full-layout} */
test("a full layout cannot take the print", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  for (let n = 5; n < 12; n++) {
    await planner(page).getByRole("button", { name: "Add a frame" }).click();
    await planner(page)
      .getByRole("button", { name: /^Add \d/ })
      .click();
  }
  await expect(planner(page).locator(".wf-hit")).toHaveCount(12);
  await hang(page);
  const add = page.getByRole("button", { name: "Add to my layout" });
  await expect(add).toBeDisabled();
  await expect(add).toHaveAccessibleDescription("That's 12 frames, the most the planner holds.");
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-full-layouts-button-does-nothing} */
test("a full layout's Add button keeps focus and Enter does nothing", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  for (let n = 5; n < 12; n++) {
    await planner(page).getByRole("button", { name: "Add a frame" }).click();
    await planner(page)
      .getByRole("button", { name: /^Add \d/ })
      .click();
  }
  await expect(planner(page).locator(".wf-hit")).toHaveCount(12);
  await hang(page);
  const add = page.getByRole("button", { name: "Add to my layout" });
  await add.focus();
  await expect(add).toBeFocused();
  await expect(add).toBeDisabled();
  await expect(add).toHaveAccessibleDescription("That's 12 frames, the most the planner holds.");
  await page.keyboard.press("Enter");
  await expect(distance(page, "To the ceiling")).toBeVisible();
  await expect(add).toBeFocused();
  await page.getByRole("button", { name: "Back to my layout" }).click();
  await expect(planner(page).locator(".wf-hit")).toHaveCount(12);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-trying-on-a-new-wall-photo} */
test("Use my wall photo runs G1's flow and hangs the print on the new photo", async ({
  context,
  extensionId,
}) => {
  const page = await openPanel(context, extensionId);
  await hang(page);
  await page.getByRole("button", { name: "Use my wall photo" }).click();
  await planner(page).locator('input[type="file"]').setInputFiles(PHOTO);
  await planner(page)
    .getByRole("radio", { name: /^A sofa/ })
    .check();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Next", exact: true }).click();
  await planner(page).getByRole("button", { name: "Set the scale" }).click();
  await expect(distance(page, "To the sofa")).toHaveValue("8");
  await expect(page.getByRole("combobox", { name: "Wall" })).toHaveValue("photo");
  await expect(page.getByRole("button", { name: "Use my wall photo" })).toHaveCount(0);
});

/** {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-during-a-try} */
test("a reload during a try returns to its size step", async ({ context, extensionId }) => {
  const page = await openPanel(context, extensionId);
  await seedTry(page, THREE);
  await chips(page).getByRole("button", { name: "24 × 36 in" }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "What size is it?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Abstract Sunset" })).toBeVisible();
  await expect(chips(page).getByRole("button")).toHaveCount(4);
});
