import type { FoundSize } from "./find-sizes";

/*
 * The extension's one IndexedDB store, with no other imports: the service worker uses it too.
 * Keys: `current` (the saved wall), `photo` (its photo's bytes), `art:<frame id>` (each added
 * print's picture) and `try` (the print being tried on). A page also notes the last ended try in
 * `localStorage`, which the worker does not have: touch it only inside the functions below.
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device}
 */

export const DB = "gallery-wall";
export const DB_VERSION = 1;
export const STORE = "wall";

export const CURRENT = "current";
export const PHOTO = "photo";
export const TRY = "try";
export const ART = "art:";
export const artKey = (frameId: string) => `${ART}${frameId}`;

/**
 * A closing page's last change. Chrome drops an IndexedDB write started while a page closes, so
 * the flush also keeps `current` in localStorage, which is written at once. The next page to read
 * the wall writes it to IndexedDB when nothing newer is stored (BL-59).
 * `ponytail:` new photo bytes are not journaled, nor a wall that needs them; they wait for a write.
 * Nor is a new print's picture: the try holds it until a saved wall holds the frame, and a loading
 * page puts it under the frame (`finishEndedTry`).
 */
export const JOURNAL = "gallery-wall-closing";

/** The channel the panel, the tab and the worker tell each other on after a write. */
export const CHANNEL = "gallery-wall";

/**
 * The print being tried on, written by the worker on the click. "Add" or "Back" ends it: the panel
 * notes that at once and deletes the record, after "Add" only once the wall with the frame is saved
 * and the picture's write has settled; or the next page to load does. It holds no page text.
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-try-keeps-only-what-the-panel-shows}
 */
export interface TryRecord {
  v: 1;
  id: string;
  /** When "Try on my wall" was chosen: a slower, older click never replaces a newer try. */
  at: number;
  image: Blob | null;
  /** The image's own pixel size on the page, for which way it runs; `null` when not found. */
  shape: { w: number; h: number } | null;
  title: string;
  host: string;
  sizes: FoundSize[];
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, DB_VERSION);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * One connection per page, kept open: a write flushed on `pagehide` must start its transaction in
 * that task, before the page is gone, and opening a database takes a task of its own (BL-59).
 */
let connection: IDBDatabase | null = null;
let opening: Promise<IDBDatabase> | null = null;
function db(): IDBDatabase | Promise<IDBDatabase> {
  if (connection) return connection;
  opening ??= openDb().then(
    (opened) => {
      opened.onclose = opened.onversionchange = () => {
        opened.close();
        connection = null;
      };
      connection = opened;
      opening = null;
      return opened;
    },
    (error: unknown) => {
      opening = null;
      throw error;
    },
  );
  return opening;
}

/** One request's result. */
export const done = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/**
 * Runs `work` in one transaction and resolves with its result once the transaction commits.
 * `work` may await `done(...)` between requests: each result lands in the same task.
 */
export async function transact<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => Promise<T>,
): Promise<T> {
  // With the connection open, the transaction and its first request start in this same task.
  const open = db();
  const tx = (open instanceof IDBDatabase ? open : await open).transaction(STORE, mode);
  const committed = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
  // A failed request rejects `work` too, and then nothing awaits this one.
  committed.catch(() => undefined);
  const result = await work(tx.objectStore(STORE));
  await committed;
  return result;
}

export const writeTry = (record: TryRecord) =>
  transact("readwrite", async (store) => {
    const stored = usableTry(await done<unknown>(store.get(TRY)));
    if (!stored || stored.at <= record.at) await done(store.put(record, TRY));
  });
export const deleteTry = () => transact("readwrite", (store) => done(store.delete(TRY)));

/** The last try the visitor ended, and the frame it became on "Add". */
export interface EndedTry {
  id: string;
  frame?: string;
}

const ENDED = "gallery-wall-ended-try";

/** The note `endTry` left, or `null` with none, a broken one or storage blocked. */
export function endedTry(): EndedTry | null {
  try {
    const note = JSON.parse(localStorage.getItem(ENDED) ?? "null") as Partial<EndedTry> | null;
    if (typeof note?.id !== "string") return null;
    return { id: note.id, frame: typeof note.frame === "string" ? note.frame : undefined };
  } catch {
    return null;
  }
}

/**
 * Notes that a try is over. Chrome drops the IndexedDB writes of a page that closes right after
 * the click; `localStorage` is written at once (BL-213). "Back" in a second panel still showing
 * the try keeps the frame the first panel added: its picture may still need `finishEndedTry`. But
 * not `lost`, a frame this page found on no saved wall: the note would not count.
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-try-ends-by-adding-the-print-or-going-back}
 */
export function endTry(id: string, frame?: string, lost?: string): EndedTry {
  const before = endedTry();
  const earlier = before?.id === id && before.frame !== lost ? before.frame : undefined;
  const note = { id, frame: frame ?? earlier };
  try {
    localStorage.setItem(ENDED, JSON.stringify(note));
  } catch {
    // Storage blocked: no note.
  }
  return note;
}

/** What a wall record is read for here, in either version, stored or journaled. */
type AnyWall = {
  v?: unknown;
  at?: number;
  planner?: { wall?: unknown; added?: { id?: unknown }[] };
  photo?: unknown;
} | null;

/** The journaled wall, or `null` with none, a broken one or storage blocked. */
function journaledWall(): AnyWall {
  try {
    return JSON.parse(localStorage.getItem(JOURNAL) ?? "null") as AnyWall;
  } catch {
    return null;
  }
}

/** Whether a journal is newer than the stored wall, so the next load writes it. */
export function journalWins(journal: unknown, current: unknown): boolean {
  const [j, c] = [journal as AnyWall | undefined, current as AnyWall | undefined];
  return j?.v === 2 && (j.at ?? 0) > (c?.at ?? 0);
}

/**
 * Whether an ended try is over for a page loading now: with a frame, only when the wall that page
 * will show holds it. A closing panel may have saved neither the wall nor a journal, and then the
 * stored try is all that is left of the print. A photo wall with no photo is shown without its
 * frames (`fromSaved`).
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-before-the-wall-could-be-saved}
 */
export function isOver(ended: EndedTry, journal: unknown, current: unknown): boolean {
  if (!ended.frame) return true;
  const wall = (journalWins(journal, current) ? journal : current) as AnyWall | undefined;
  if (wall?.planner?.wall === "photo" && !wall.photo) return false;
  const added = wall?.planner?.added;
  return Array.isArray(added) && added.some((a) => a?.id === ended.frame);
}

/**
 * The stored try, unless it is over; `lost` is the frame of a note that does not count. The
 * journal is read before the transaction: a replay drops it only once `current` holds it, so a
 * saved frame is always in one of the two.
 */
export async function readTry(): Promise<{ tried: TryRecord | null; lost?: string }> {
  const ended = endedTry();
  const journal = journaledWall();
  return transact("readonly", async (store) => {
    const tried = usableTry(await done<unknown>(store.get(TRY)));
    if (!tried || tried.id !== ended?.id) return { tried };
    if (isOver(ended, journal, await done<unknown>(store.get(CURRENT)))) return { tried: null };
    return { tried, lost: ended.frame };
  });
}

/**
 * Deletes the ended try, first keeping its picture as its frame's when that write was dropped. One
 * transaction, and only while the stored try is the ended one: a newer try stays. A loading page
 * passes nothing and leaves a try that is not over. The panel that ended it passes its note after
 * "Back", and after "Add", once the wall is saved, the try's id alone: the picture had its write.
 * Never throws: a failure leaves the try stored for the next load.
 */
export async function finishEndedTry(own?: EndedTry): Promise<void> {
  const ended = own ?? endedTry();
  if (!ended) return;
  const journal = journaledWall();
  try {
    await transact("readwrite", async (store) => {
      const stored = usableTry(await done<unknown>(store.get(TRY)));
      if (stored?.id !== ended.id) return;
      if (!own && !isOver(ended, journal, await done<unknown>(store.get(CURRENT)))) return;
      if (ended.frame && stored.image) {
        const key = artKey(ended.frame);
        if (!(await done(store.count(key)))) await done(store.put(stored.image, key));
      }
      await done(store.delete(TRY));
    });
  } catch {
    // The next load tries again.
  }
}

/** A stored try the panel can show, or `null`. */
export function usableTry(value: unknown): TryRecord | null {
  const r = value as Partial<TryRecord> | null | undefined;
  if (r?.v !== 1 || typeof r.id !== "string" || !Array.isArray(r.sizes)) return null;
  const shape = r.shape;
  return {
    v: 1,
    id: r.id,
    at: typeof r.at === "number" ? r.at : 0,
    image: r.image instanceof Blob ? r.image : null,
    shape: shape && shape.w > 0 && shape.h > 0 ? { w: Number(shape.w), h: Number(shape.h) } : null,
    title: typeof r.title === "string" ? r.title : "",
    host: typeof r.host === "string" ? r.host : "",
    sizes: r.sizes,
  };
}
