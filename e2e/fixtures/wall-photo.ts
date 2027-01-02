import type { Page } from "@playwright/test";

import { wallGet } from "./wall-db";

/* A wall photo in an extension page, and the wall as stored. */

/** Picks a photo in the upload step or from the layout, and marks the sofa: "Set the scale" is next. */
export async function markPhoto(page: Page, file: string) {
  const planner = page.locator("main .g");
  await planner.getByRole("button", { name: /^(Use my wall photo|Change photo)$/ }).click();
  await planner.locator('input[type="file"]').setInputFiles(file);
  await planner.getByRole("radio", { name: /^A sofa/ }).check();
  await planner.getByRole("button", { name: "Next", exact: true }).click();
  await planner.getByRole("button", { name: "Next", exact: true }).click();
}

/** Picks a photo in the upload step or from the layout, and sets the scale from the marked sofa. */
export async function scalePhoto(page: Page, file: string) {
  await markPhoto(page, file);
  await page.locator("main .g").getByRole("button", { name: "Set the scale" }).click();
}

export interface StoredWall {
  /** When it was written. */
  at: number;
  planner: { gap: number; wall: string };
  photo: { width: number; height: number; scale: number; marks: object; stamp: string } | null;
}
export const storedWall = (page: Page) => wallGet<StoredWall>(page, "current");
