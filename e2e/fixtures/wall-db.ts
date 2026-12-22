import type { Page } from "@playwright/test";

import { DB, DB_VERSION, STORE } from "../../apps/extension/src/store";

/*
 * The extension's IndexedDB store, read and written in an extension page (BL-75). The name,
 * version and store come from the extension and go in as the argument: the evaluated function
 * cannot see imports. The open fails at once on an error, a block or an upgrade (a schema change,
 * or a database the extension has not made yet), and an upgrade is aborted so it creates nothing.
 * Values cross back as plain data, so read only Blob-free records, or take a handle.
 */
type Op = { keys: true } | { get: string } | { put: string; value: unknown } | { remove: string };

const ask = (op: Op) => ({ name: DB, version: DB_VERSION, store: STORE, op });

/** Runs in the page: no imports or outer names in here. */
const inPage = ({ name, version, store, op }: ReturnType<typeof ask>) =>
  new Promise<unknown>((resolve, reject) => {
    const open = indexedDB.open(name, version);
    open.onupgradeneeded = () => {
      open.transaction?.abort();
      reject(new Error(`${name} has no version ${version} yet: schema changed, or not opened`));
    };
    open.onblocked = () => reject(new Error(`${name} version ${version} is blocked`));
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const fail = (error: unknown) => {
        db.close();
        reject(error);
      };
      try {
        const tx = db.transaction(store, "put" in op || "remove" in op ? "readwrite" : "readonly");
        const s = tx.objectStore(store);
        const request =
          "keys" in op
            ? s.getAllKeys()
            : "get" in op
              ? s.get(op.get)
              : "put" in op
                ? s.put(op.value, op.put)
                : s.delete(op.remove);
        tx.oncomplete = () => {
          db.close();
          resolve(request.result);
        };
        // An error always ends in an abort, so one handler is enough.
        tx.onabort = () => fail(tx.error);
      } catch (error) {
        fail(error);
      }
    };
  });

const run = (page: Page, op: Op): Promise<unknown> => page.evaluate(inPage, ask(op));

/** Every key the store holds, as stored. */
export const wallKeys = (page: Page) => run(page, { keys: true }) as Promise<IDBValidKey[]>;

/** One stored value, `undefined` when the key is not there. */
export const wallGet = <T>(page: Page, key: string) =>
  run(page, { get: key }) as Promise<T | undefined>;

/** Writes one value, resolving once the write commits. `value` may hold JSHandles (a Blob). */
export const wallPut = (page: Page, key: string, value: unknown) =>
  run(page, { put: key, value }).then(() => undefined);

/** One stored value kept in the page, Blobs and all, for a later `wallPut` in the same page. */
export const wallHandle = (page: Page, key: string) =>
  page.evaluateHandle(inPage, ask({ get: key }));

/** Deletes one key, resolving once the delete commits. */
export const wallDelete = (page: Page, key: string) =>
  run(page, { remove: key }).then(() => undefined);
