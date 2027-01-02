import type { Page } from "@playwright/test";

/**
 * From now on the page's read-only transactions throw, as with storage blocked, until `refuse` is
 * false; `refused` counts them. Read the store through another page meanwhile.
 */
export const refuseReads = (page: Page) =>
  page.evaluateHandle(() => {
    const reads = { refuse: true, refused: 0 };
    const { transaction } = IDBDatabase.prototype;
    IDBDatabase.prototype.transaction = function (...args) {
      if (reads.refuse && args[1] === "readonly") {
        reads.refused += 1;
        throw new DOMException("Blocked", "UnknownError");
      }
      return transaction.apply(this, args);
    };
    return reads;
  });
