import { ART, artKey, CURRENT, done, JOURNAL, journalWins, PHOTO, transact } from "./store";
import {
  initialState,
  type PlannerState,
  type Print,
  reducer,
  type RestorePhoto,
} from "@/components/gallery-wall/state";

/*
 * The wall saved on this device: one IndexedDB record on the extension's origin, the planner's
 * layout and the last scaled wall photo. Nothing here leaves the device.
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-is-saved-on-this-device}
 */

/** The layout fields kept; dialogs, pickers, drafts and the selection are not. */
const KEPT = [
  "view",
  "template",
  "sizes",
  "gap",
  "moved",
  "group",
  "added",
  "removed",
  "hangers",
  "lastType",
  "nextId",
] as const satisfies readonly (keyof PlannerState)[];

export type SavedPlanner = Pick<PlannerState, (typeof KEPT)[number]> & {
  /** Which wall the layout is on. */
  wall: "sample" | "photo";
};

export interface SavedPhoto {
  /** The picked file, or a smaller copy of it when the device had no room for that (BL-223). */
  blob: Blob;
  /** The picked photo's size, which the marks and the scale are in: a copy has fewer pixels. */
  width: number;
  height: number;
  known: RestorePhoto["known"];
  marks: RestorePhoto["marks"];
  floor: number | null;
  scale: number;
  /** Changes with the bytes: the `photo` key is written only when it does (BL-58). */
  stamp?: string;
}

/** The photo as `current` keeps it in v2: its bytes are under the `photo` key. */
export type PhotoMeta = Omit<SavedPhoto, "blob" | "stamp"> & { stamp: string };

/** Record v2: the layout and the photo's meta; the photo and print pictures have their own keys. */
export interface StoredRecord {
  v: 2;
  planner: SavedPlanner;
  photo: PhotoMeta | null;
  /** When it was written, to tell a closing page's journal from a later write. */
  at?: number;
}

/** The wall in memory, either version: the photo with its bytes. */
export interface WallRecord {
  planner: SavedPlanner;
  photo: SavedPhoto | null;
}

/** The Blobs read beside `current`: the photo's bytes and each print's picture by frame id. */
export interface StoredBlobs {
  photo: Blob | null;
  art: Record<string, Blob>;
}

export interface SavedRecord {
  v: 1;
  planner: SavedPlanner;
  photo: SavedPhoto | null;
}

/** Whether the planner holds a photo with its scale, on screen or behind "Change photo". */
export const holdsPhoto = (
  state: PlannerState,
): state is PlannerState & { photo: NonNullable<PlannerState["photo"]>; scale: number } =>
  state.mode !== "sample" && state.photo !== null && state.scale !== null;

/** The planner's part of the record. */
export function toSaved(state: PlannerState): SavedPlanner {
  const kept = Object.fromEntries(KEPT.map((key) => [key, state[key]])) as Pick<
    PlannerState,
    (typeof KEPT)[number]
  >;
  // In the upload or a scale step the layout is still on the wall it came from: the scaled photo
  // ("Change photo") while that photo and its scale are held, else the sample room.
  const wall = holdsPhoto(state) ? "photo" : "sample";
  // A print's picture is an object URL of this page: its bytes are under `art:<id>`.
  const added = kept.added.map((a) => {
    if (!a.print) return a;
    const { w, h, label, framed } = a.print;
    return { ...a, print: { w, h, label, framed } };
  });
  return { ...kept, added, wall };
}

/**
 * The photo the record keeps: the planner's photo while it is held with its scale, as in `toSaved`,
 * else the record's photo as it was. `blob` is the planner photo's own bytes; `fromStore` says its
 * URL was made from a stored photo, so with no `blob` the bytes are the record's. The record may hold
 * another photo by now (BL-231). A new photo whose bytes could not be read changes nothing.
 */
export function savedPhoto(
  state: PlannerState,
  kept: SavedPhoto | null,
  blob: Blob | null,
  fromStore = false,
): SavedPhoto | null {
  if (!holdsPhoto(state)) return kept;
  const bytes = blob ?? (fromStore ? kept?.blob : undefined);
  if (!bytes) return kept;
  const { width, height } = state.photo;
  const { known, marks, floor, scale } = state;
  const photo = { blob: bytes, width, height, known, marks, floor, scale };
  // A v1 photo has no stamp: on screen it counts as new, so its bytes are put again.
  if (state.mode === "photo" && !kept?.stamp) return photo;
  // The stored photo as it is: the very same one, so there is nothing to write.
  // Any Blob is `{}` in JSON: the file is compared as the object it is.
  const same = (key: keyof typeof photo) =>
    key === "blob"
      ? photo.blob === kept?.blob
      : JSON.stringify(photo[key]) === JSON.stringify(kept?.[key]);
  return (Object.keys(photo) as (keyof typeof photo)[]).every(same) ? kept : photo;
}

/** The action that puts a saved photo back, on an object URL made from its Blob. */
export const restoreAction = (photo: SavedPhoto, url: string): RestorePhoto => ({
  type: "restorePhoto",
  photo: { url, width: photo.width, height: photo.height },
  known: photo.known,
  marks: photo.marks,
  floor: photo.floor,
  scale: photo.scale,
});

/**
 * The planner a record brings back, every dialog closed, or `null` for a record of another
 * version. `makeUrl` turns the stored photo into an object URL, only when the photo is shown.
 * `held` is the URL the page already holds for a print whose bytes were not read (BL-65).
 */
export function fromSaved(
  record: unknown,
  makeUrl: (blob: Blob) => string,
  blobs: StoredBlobs = { photo: null, art: {} },
  artUrl: (frameId: string, blob: Blob) => string = (_, blob) => makeUrl(blob),
  held: (frameId: string) => string | undefined = () => undefined,
): PlannerState | null {
  const r = toWall(record, blobs);
  if (!r) return null;
  const { wall, ...saved } = r.planner;
  const kept = {
    ...saved,
    added: saved.added.map((a) => {
      if (!a.print) return a;
      const bytes = blobs.art[a.id];
      const print: Print = { ...a.print, art: bytes ? artUrl(a.id, bytes) : held(a.id) };
      return { ...a, print };
    }),
  };
  const layout: PlannerState = { ...initialState(), ...kept };
  if (wall !== "photo") return layout;
  const photo = usablePhoto(r.photo);
  if (!photo) {
    // A photo layout with no photo to put it on: the template, laid out again in the sample room.
    const fresh = initialState();
    return {
      ...layout,
      moved: fresh.moved,
      group: fresh.group,
      added: fresh.added,
      removed: fresh.removed,
      hangers: { all: kept.hangers.all, byFrame: {} },
    };
  }
  // The photo's moves are the photo's: they stay over the fresh layout restorePhoto makes.
  return { ...reducer(layout, restoreAction(photo, makeUrl(photo.blob))), ...kept };
}

/** Either version of `current` as the wall in memory, or `null` for any other. */
export function toWall(record: unknown, blobs: StoredBlobs): WallRecord | null {
  const r = record as Partial<SavedRecord> | Partial<StoredRecord> | null | undefined;
  if (!r?.planner) return null;
  if (r.v === 1) return { planner: r.planner, photo: (r.photo as SavedPhoto | null) ?? null };
  if (r.v !== 2) return null;
  const meta = r.photo as PhotoMeta | null | undefined;
  return { planner: r.planner, photo: meta && blobs.photo ? { ...meta, blob: blobs.photo } : null };
}

/**
 * The write of `next`: `current` with the photo's meta, and the photo's bytes only when they are
 * not the bytes already stored (a v1 photo, with no stamp, counts as not stored).
 */
export function toStored(
  next: WallRecord,
  before: WallRecord | null,
  newStamp: () => string = () => crypto.randomUUID(),
): { current: StoredRecord; photo: SavedPhoto | null; putPhoto: Blob | null } {
  const was = before?.photo;
  if (!next.photo)
    return { current: { v: 2, planner: next.planner, photo: null }, photo: null, putPhoto: null };
  const same = !!was?.stamp && was.blob === next.photo.blob;
  const stamp = same && was?.stamp ? was.stamp : newStamp();
  const { blob, ...meta } = next.photo;
  return {
    current: { v: 2, planner: next.planner, photo: { ...meta, stamp } },
    photo: { ...next.photo, stamp },
    putPhoto: same ? null : blob,
  };
}

/** The `art:` keys to put (a new print's picture) and to delete (a print that is gone). */
export function artChanges(
  keys: readonly IDBValidKey[],
  planner: SavedPlanner,
  pending: ReadonlyMap<string, Blob>,
): { put: [string, Blob][]; remove: string[] } {
  const prints = new Set(planner.added.filter((a) => a.print).map((a) => a.id));
  const stored = keys.filter((k): k is string => typeof k === "string" && k.startsWith(ART));
  const have = new Set(stored.map((k) => k.slice(ART.length)));
  const put = [...pending].filter(([id]) => prints.has(id) && !have.has(id));
  const remove = stored.filter((k) => !prints.has(k.slice(ART.length)));
  return { put, remove };
}

/**
 * The stored photo a write without photo bytes must leave as it is: one saved by the other page,
 * which this write does not name (BL-227). `null` when the write may name its own, or none.
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall}
 */
export function photoToKeep(current: StoredRecord, stored: unknown): PhotoMeta | null {
  const photo = (stored as Partial<StoredRecord> | null | undefined)?.photo;
  return photo?.stamp && photo.stamp !== current.photo?.stamp ? photo : null;
}

/** The stored photo when it can be drawn: bytes, a size and a scale. */
function usablePhoto(photo: SavedPhoto | null | undefined): SavedPhoto | null {
  if (!photo || !(photo.blob instanceof Blob)) return null;
  const ok = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n > 0;
  return ok(photo.width) && ok(photo.height) && ok(photo.scale) ? photo : null;
}

/** The record's layout and photo, to tell a real change from one that changes nothing saved. */
export const sameSaved = (a: WallRecord | null, b: WallRecord) =>
  a !== null && a.photo === b.photo && JSON.stringify(a.planner) === JSON.stringify(b.planner);

/**
 * Whether a state is the visitor's change and needs writing: a state the page applied itself, from
 * the record or from the other page, is not. Without this the panel and the tab would echo.
 */
export const needsWrite = (state: PlannerState, applied: PlannerState | null) => state !== applied;

/** Whether a photo URL's bytes need reading: not one the page made from the stored Blob. */
export const needsBlob = (url: string | undefined, madeFromStore: ReadonlySet<string>) =>
  url !== undefined && !madeFromStore.has(url);

/**
 * `current`, the photo's bytes and each print's picture, read in one transaction. A picture under
 * a `known` id is not read: the page holds its URL, and a picture never changes under its id.
 */
export const readWall = (known: ReadonlySet<string> = new Set()) =>
  transact("readonly", async (store) => {
    const record = await done<unknown>(store.get(CURRENT));
    const photo = await done<unknown>(store.get(PHOTO));
    const keys = await done(store.getAllKeys());
    const art: Record<string, Blob> = {};
    for (const key of keys) {
      if (typeof key !== "string" || !key.startsWith(ART) || known.has(key.slice(ART.length)))
        continue;
      const blob = await done<unknown>(store.get(key));
      if (blob instanceof Blob) art[key.slice(ART.length)] = blob;
    }
    return { record, blobs: { photo: photo instanceof Blob ? photo : null, art } as StoredBlobs };
  });

/**
 * One write in one transaction: `current`, the photo's bytes when they changed (none kept with no
 * photo), and no picture of a print that is gone. New pictures follow in `writeArt`: one there is
 * no room for must not take the layout with it.
 * With no bytes to put, a photo the other page saved meanwhile stays, with its own meta under this
 * layout: `true` then, for this page to read it. Meta with no bytes stored is no photo.
 * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-room-for-a-prints-picture}
 */
export const writeWall = (current: StoredRecord, putPhoto: Blob | null) =>
  transact("readwrite", async (store) => {
    let keep: PhotoMeta | null = null;
    // New bytes are put first: a closing page has no journal for them, so its write starts at once.
    if (!putPhoto) {
      keep = photoToKeep(current, await done<unknown>(store.get(CURRENT)));
      if (keep && !((await done<unknown>(store.get(PHOTO))) instanceof Blob)) keep = null;
    }
    const photo = keep ?? current.photo;
    await done(store.put({ ...current, photo, at: current.at ?? Date.now() }, CURRENT));
    if (putPhoto) await done(store.put(putPhoto, PHOTO));
    else if (!photo) await done(store.delete(PHOTO));
    const { remove } = artChanges(await done(store.getAllKeys()), current.planner, new Map());
    for (const key of remove) await done(store.delete(key));
    return keep !== null;
  });

/**
 * A print's picture, only while the stored wall holds its frame and lacks the picture; `true` when
 * it was put, `null` when that wall does not hold the frame. Call it once `writeWall` has resolved:
 * with storage full, a picture's write started before the layout has committed fails them both.
 */
export const writeArt = (frameId: string, picture: Blob) =>
  transact("readwrite", async (store) => {
    const current = await done<Partial<StoredRecord> | undefined>(store.get(CURRENT));
    if (!current?.planner?.added.some((a) => a.id === frameId)) return null;
    const pending = new Map([[frameId, picture]]);
    const { put } = artChanges(await done(store.getAllKeys()), current.planner, pending);
    for (const [id, blob] of put) await done(store.put(blob, artKey(id)));
    return put.length > 0;
  });

/**
 * What a closing write may journal: `current`, unless it names photo bytes not stored yet. A
 * replay would pair the new photo's scale and marks with the old photo's bytes.
 */
export const journalFor = (write: { current: StoredRecord; putPhoto: Blob | null }) =>
  write.putPhoto ? null : write.current;

export function writeJournal(current: StoredRecord | null): string | null {
  if (!current) return null;
  const text = JSON.stringify({ ...current, at: Date.now() });
  try {
    localStorage.setItem(JOURNAL, text);
    return text;
  } catch {
    return null;
  }
}

/** Drops the journal once its change is in IndexedDB, unless a newer one replaced it. */
export function dropJournal(text: string | null) {
  try {
    if (text === null || localStorage.getItem(JOURNAL) === text) localStorage.removeItem(JOURNAL);
  } catch {
    // Storage blocked: nothing was journaled.
  }
}

/** Writes a journaled change newer than the stored wall; `true` when it wrote one. */
export async function replayJournal(): Promise<boolean> {
  let text: string | null;
  try {
    text = localStorage.getItem(JOURNAL);
  } catch {
    return false;
  }
  if (!text) return false;
  let wrote = false;
  try {
    const journaled = JSON.parse(text) as StoredRecord;
    const record = await transact("readonly", (store) => done<unknown>(store.get(CURRENT)));
    if (journalWins(journaled, record)) {
      await writeWall(journaled, null);
      wrote = true;
    }
  } catch {
    // A journal that cannot be read or written is dropped.
  }
  dropJournal(text);
  return wrote;
}

export { CHANNEL, JOURNAL } from "./store";
