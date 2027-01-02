import type { Page } from "@playwright/test";

/**
 * From now on the page takes other pages' messages for a worker's ping with no try, which it ignores:
 * its wall goes out of date. The worker's own pings still arrive.
 */
export const stopHearing = (page: Page) =>
  page.evaluate(() => {
    const data = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "data");
    Object.defineProperty(MessageEvent.prototype, "data", {
      configurable: true,
      get(this: MessageEvent) {
        const message = data?.get?.call(this) as { from?: string } | null;
        return message?.from === "worker" ? message : { from: "worker" };
      },
    });
  });
