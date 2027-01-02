import { useCallback, useEffect, useReducer, useRef } from "react";

import type { Dispatch } from "@/components/gallery-wall/gallery-wall";
import {
  type Action,
  initialState,
  type PlannerState,
  type Print,
  reducer,
} from "@/components/gallery-wall/state";

import {
  CHANNEL,
  fromSaved,
  holdsPhoto,
  needsBlob,
  dropJournal,
  JOURNAL,
  needsWrite,
  readWall,
  replayJournal,
  restoreAction,
  type SavedPhoto,
  type StoredBlobs,
  sameSaved,
  savedPhoto,
  toSaved,
  toStored,
  toWall,
  type WallRecord,
  journalFor,
  writeArt,
  writeJournal,
  writeWall,
} from "./saved-wall";
import { smallerCopy } from "./smaller-copy";
import { endedTry, endTry, finishEndedTry } from "./store";

/** How long after the last change the wall is written. */
const WRITE_AFTER_MS = 300;

/** How the last save went; "unknown" until the saved wall is read, or when it cannot be. */
export type SaveState = "unknown" | "saved" | "failed";

interface Wall {
  planner: PlannerState;
  /** The saved record has been read: the planner may render and writes may start. */
  ready: boolean;
  /** A wall photo is saved on this device. */
  hasPhoto: boolean;
  save: SaveState;
}

type WallAction =
  | Action
  | { type: "load"; planner: PlannerState; hasPhoto: boolean; read: boolean }
  | { type: "unread" }
  | { type: "saved"; hasPhoto: boolean }
  | { type: "failed" };

function wallReducer(wall: Wall, action: WallAction): Wall {
  switch (action.type) {
    case "load": {
      const { planner, hasPhoto, read } = action;
      return { planner, ready: true, hasPhoto, save: read ? "saved" : "unknown" };
    }
    case "unread":
      // A read that failed does not make a failed save good.
      return { ...wall, save: wall.save === "failed" ? "failed" : "unknown" };
    case "saved":
      return { ...wall, hasPhoto: action.hasPhoto, save: "saved" };
    case "failed":
      return { ...wall, save: "failed" };
    default:
      return { ...wall, planner: reducer(wall.planner, action) };
  }
}

/**
 * A print just added: its frame's id, and whether a saved wall holds the frame, once its picture's
 * write has settled too, stored or not (it never rejects).
 */
export interface AddedPrint {
  frame: string;
  saved: Promise<boolean>;
}

/** The same stored photo: the record's Blob is a new object on every read. */
const samePhoto = (a: SavedPhoto | null | undefined, b: SavedPhoto | null | undefined) =>
  !!a &&
  !!b &&
  (a.stamp && b.stamp ? a.stamp === b.stamp : true) &&
  a.blob.size === b.blob.size &&
  a.width === b.width &&
  a.height === b.height &&
  a.scale === b.scale;

/** In the upload or a scale step: the visitor is mid-task there. */
const inFlow = (p: PlannerState) => p.mode !== "sample" && p.mode !== "photo";

/** A frame id unique to this page: another page's wall may not have reached this one yet (BL-64, BL-73). */
const freshId = (nextId: number) => `a${nextId}-${crypto.randomUUID().slice(0, 8)}`;

/**
 * G1's planner on the wall saved on this device: read on start, written 300 ms after a change
 * (at once when the page is hidden or a print is added), and read again when the other page (the
 * panel or the tab) says it wrote. That read gives way to a write under way, a change waiting and a
 * photo step here, and is made after the next save instead. The last write wins, but keeps a photo
 * the other page saved meanwhile (BL-227).
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall}
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-wall-select-switches-walls-without-losing-the-photo}
 */
export function useWall() {
  const [wall, send] = useReducer(wallReducer, {
    planner: initialState(),
    ready: false,
    hasPhoto: false,
    save: "unknown",
  });
  const record = useRef<WallRecord | null>(null);
  /** Pictures of prints added here, each written after the layout that holds its frame. */
  const pendingArt = useRef(new Map<string, Blob>());
  /** Each print's picture as an object URL, by its frame id: ids are unique, so it never changes. */
  const artUrls = useRef(new Map<string, string>());
  /** The state last applied from the record: not the visitor's change, so not written back. */
  const applied = useRef<PlannerState | null>(null);
  /** The planner shown now, for callbacks outside a render. */
  const current = useRef<PlannerState>(wall.planner);
  /** A change waiting for its write, and its timer. */
  const pending = useRef<{ planner: PlannerState; timer: ReturnType<typeof setTimeout> } | null>(
    null,
  );
  /** The frame "Add" put on the wall, until the 300 ms write after it: that write looks after it. */
  const justAdded = useRef<string | null>(null);
  /**
   * The other page wrote in that time, its photo was kept over this page's, or a write landed after
   * its "Add" was read: the next write goes ahead though it changes nothing saved here.
   */
  const overtaken = useRef(false);
  /** Writes under way: a read that ends meanwhile gives way to them. */
  const running = useRef(0);
  /** The stored wall may not be the one shown: it is read after the next save that lands. */
  const owed = useRef(false);
  /** Set while the last save is a failed one, to a new object each time. */
  const failure = useRef<object | null>(null);
  /**
   * Bumped on every wall shown, and on an "Add" of the other page that could not be read: a write
   * that started before is stale, and dropped if it can be.
   */
  const loads = useRef(0);
  /** Bumped on every write: one still making a smaller copy gives way to a newer one. */
  const writes = useRef(0);
  /** Object URLs made from a stored photo: their bytes were saved, though another photo may be now. */
  const madeFromStore = useRef(new Set<string>());
  /**
   * The bytes of the photo at each URL: a picked one's read as soon as its URL appears, before
   * anything can revoke it, a stored one's the Blob the URL was made from (BL-231).
   */
  const picked = useRef(new Map<string, Promise<Blob | null>>());
  /**
   * The one smaller copy of a photo whose file did not fit, by that file: a photo brought back by
   * "My wall photo" has a new URL. It takes the file's place in `picked` only once it is saved
   * (BL-223).
   */
  const copies = useRef(new WeakMap<Blob, Promise<Blob | null>>());
  /** This page's own photo while a write is putting it: `record` holds it once it is saved. */
  const saving = useRef<SavedPhoto | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const pageId = useRef(crypto.randomUUID());
  const persisted = useRef(false);

  useEffect(() => {
    current.current = wall.planner;
  }, [wall.planner]);

  const makeUrl = useCallback((blob: Blob, stored = true) => {
    const url = URL.createObjectURL(blob);
    if (stored) madeFromStore.current.add(url);
    picked.current.set(url, Promise.resolve(blob));
    return url;
  }, []);

  const artUrlFor = useCallback((id: string, blob: Blob) => {
    let url = artUrls.current.get(id);
    if (!url) {
      url = URL.createObjectURL(blob);
      artUrls.current.set(id, url);
    }
    return url;
  }, []);

  /**
   * Reads the saved wall and shows it, unless a write here is under way or has failed meanwhile: the
   * read is then owed. The other page's "Add" (`added`) wins over those. An `owed` read, of a wall
   * the other page saved, also gives way to a change waiting here and to a photo step. A read that
   * fails leaves the wall on screen, and is owed; an `added` one still gives up a write under way.
   */
  const load = useCallback(
    async (kind: "plain" | "added" | "owed" = "plain") => {
      const failedBefore = failure.current;
      let saved: unknown = null;
      let blobs: StoredBlobs = { photo: null, art: {} };
      let read = false;
      try {
        // A page that closed with a change still to write left it in the journal.
        if (await replayJournal()) channel.current?.postMessage({ from: pageId.current });
        // So may a try it had just ended, with the added print's picture (BL-213).
        await finishEndedTry();
        // Only the pictures this page lacks: one it holds keeps its URL (BL-65).
        const known = new Set(artUrls.current.keys());
        ({ record: saved, blobs } = await readWall(known));
        // Another load dropped a held URL meanwhile: its bytes are needed after all.
        if ([...known].some((id) => !artUrls.current.has(id)))
          ({ record: saved, blobs } = await readWall());
        read = true;
      } catch {
        // Storage blocked: the first read starts the planner fresh, a later one keeps the wall shown.
      }
      // After a failure the wall here is only on screen: a read from before it must not take it away.
      const failed = failure.current !== null && failure.current !== failedBefore;
      const busy = kind !== "added" && (running.current > 0 || failed);
      if (busy || (kind === "owed" && (pending.current || inFlow(current.current)))) {
        owed.current = true;
        return;
      }
      // The wall on screen stays: the stored one is read after the next save (BL-248).
      if (!read && applied.current) {
        owed.current = true;
        // As when it is read: a save under way would take the new print off the stored wall. It is
        // given up; the wall is read again after it, or after the next save that lands.
        if (kind === "added") loads.current += 1;
        send({ type: "unread" });
        return;
      }
      owed.current = false;
      if (read) failure.current = null;
      loads.current += 1;
      // A change still waiting goes off the screen here: its write must not follow.
      clearTimeout(pending.current?.timer);
      pending.current = null;
      overtaken.current = false;
      justAdded.current = null;
      const before = record.current?.photo;
      const shown = current.current.photo?.url;
      // The same stored photo already on screen keeps its URL: no reload, no flicker.
      const urlFor = (blob: Blob) =>
        shown && madeFromStore.current.has(shown) && samePhoto(before, toWall(saved, blobs)?.photo)
          ? shown
          : makeUrl(blob);
      const planner = fromSaved(saved, urlFor, blobs, artUrlFor, (id) => artUrls.current.get(id));
      record.current = planner ? toWall(saved, blobs) : null;
      // Each read gives a new Blob: a kept URL goes with the record's, or a save puts it again.
      if (planner?.photo && record.current?.photo)
        picked.current.set(planner.photo.url, Promise.resolve(record.current.photo.blob));
      // Pictures of prints no longer on the wall.
      const prints = new Set(planner?.added.map((a) => a.id));
      for (const [id, url] of artUrls.current) {
        if (prints.has(id)) continue;
        URL.revokeObjectURL(url);
        artUrls.current.delete(id);
      }
      let next = planner ?? initialState();
      // The selection survives the other page's write while its frame does.
      const selected = current.current.selected;
      if (applied.current && next.selected !== selected) {
        const kept = reducer(next, { type: "select", id: selected });
        if (kept.selected === selected) next = kept;
      }
      applied.current = next;
      // Not only once it is drawn: "Add" may come before that, and builds on this wall (BL-242).
      current.current = next;
      send({ type: "load", planner: next, hasPhoto: !!record.current?.photo, read });
    },
    [makeUrl, artUrlFor],
  );

  const bytesOf = useCallback((url: string | undefined): Promise<Blob | null> => {
    if (!url) return Promise.resolve(null);
    let read = picked.current.get(url);
    if (!read) {
      if (!needsBlob(url, madeFromStore.current)) return Promise.resolve(null);
      read = fetch(url)
        .then((response) => response.blob())
        .catch(() => null);
      picked.current.set(url, read);
    }
    return read;
  }, []);

  /**
   * Writes the layout, then the pictures of its prints that are not stored yet. A wall photo whose
   * file does not fit is written as a smaller copy. `true` when the wall is saved, whether or not
   * each picture fitted; `false` when this planner was stale, a newer write took over, the layout's
   * write failed, or the other page took a new print off the wall before its picture's write. Never
   * rejects.
   * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-no-room-for-the-wall-photos-file}
   */
  const write = useCallback(
    async (planner: PlannerState, why?: "closing" | "added"): Promise<boolean> => {
      const closing = why === "closing";
      const startedAt = loads.current;
      const turn = ++writes.current;
      // The save failed, unless a load or a newer write has the say by now.
      const failed = () => {
        if (loads.current === startedAt && writes.current === turn) {
          failure.current = {};
          send({ type: "failed" });
        }
        return false;
      };
      // The wall is saved; but an older save does not undo a newer one's failure, nor its warning.
      const landed = (hasPhoto: boolean) => {
        if (writes.current === turn) failure.current = null;
        send({ type: "saved", hasPhoto });
        if (failure.current) send({ type: "failed" });
      };
      // Over once: when the wall is stored, before its pictures are, or on any other way out.
      let over = false;
      const release = () => {
        if (!over) running.current -= 1;
        over = true;
      };
      running.current += 1;
      try {
        const url = planner.photo?.url;
        const fromStore = !!url && madeFromStore.current.has(url);
        const bytes = await bytesOf(url);
        // The other page's "Add" was read meanwhile: this planner is stale.
        if (loads.current !== startedAt) return false;
        // The new photo cannot be read: its layout must not go on the older saved one.
        if (holdsPhoto(planner) && !fromStore && !bytes) return failed();
        // Read only now: another photo's save may have landed while this one's file was read.
        const kept = record.current?.photo ?? null;
        const photo = savedPhoto(planner, kept, bytes, fromStore);
        const next: WallRecord = { planner: toSaved(planner), photo };
        // The saved wall is what it was only while no other write is under way (BL-229).
        if (!overtaken.current && running.current === 1 && sameSaved(record.current, next)) {
          landed(!!photo);
          return true;
        }
        let stored = toStored(next, record.current);
        const journaled = closing ? writeJournal(journalFor(stored)) : null;
        const put = () => writeWall(stored.current, stored.putPhoto).catch(() => null);
        // This page's own photo is at hand for "My wall photo" until this write is over, not longer.
        const own = stored.putPhoto && photo !== kept ? stored.photo : null;
        if (own) saving.current = own;
        const settled = () => {
          if (saving.current === own) saving.current = null;
        };
        let keptTheirs = await put();
        // No room for the file of the photo held here (`kept` is another's).
        if (keptTheirs === null && stored.putPhoto && photo && photo !== kept) {
          // The write before this one may have stored that very file by now: only the layout is left.
          let retry: typeof stored | null = toStored(next, record.current);
          const file = retry.putPhoto;
          // Else one smaller copy of it.
          if (file) {
            const making = copies.current.get(file) ?? smallerCopy(file);
            copies.current.set(file, making);
            const copy = await making;
            retry = copy && toStored({ ...next, photo: { ...photo, blob: copy } }, record.current);
          }
          // Stale, or a newer write here has the say: it finds the same copy.
          if (loads.current !== startedAt || writes.current !== turn) {
            settled();
            return false;
          }
          if (retry) {
            stored = retry;
            keptTheirs = await put();
          }
        }
        // From here to the new record nothing is awaited.
        settled();
        if (keptTheirs === null) return failed();
        // The other page's "Add" was read while this was being stored: the wall shown is not this one.
        const behind = loads.current !== startedAt;
        overtaken.current = keptTheirs || behind;
        // Show the other page's photo, or the wall that is stored now.
        if (overtaken.current) owed.current = true;
        // The page lived to finish the write: no journal needed.
        if (closing) dropJournal(journaled);
        // The saved wall's prints: a load may have put a wall without them on screen meanwhile.
        const saved = new Set(next.planner.added.map((a) => a.id));
        const pictures = [...pendingArt.current].filter(([id]) => saved.has(id));
        // A picture stays at hand while its print is on this page's wall or the saved one: a write
        // from the other page may drop its key, and the next write here puts it back.
        const shown = new Set([...saved, ...current.current.added.map((a) => a.id)]);
        for (const id of [...pendingArt.current.keys()]) {
          if (!shown.has(id)) pendingArt.current.delete(id);
        }
        // With another photo kept, the one the record holds by now, which may be this page's own new
        // one saved meanwhile: a stamp never goes with other bytes.
        const held = keptTheirs ? (record.current?.photo ?? null) : stored.photo;
        if (!behind) record.current = { planner: next.planner, photo: held };
        release();
        // The bytes saved are this photo's from now on: later saves do not write them again.
        if (!keptTheirs && url && stored.photo && photo !== kept && picked.current.has(url))
          picked.current.set(url, Promise.resolve(stored.photo.blob));
        landed(keptTheirs || !!stored.photo);
        channel.current?.postMessage({ from: pageId.current, added: why === "added" });
        if (!persisted.current) {
          persisted.current = true;
          void navigator.storage?.persist?.();
        }
        // Only now that the layout has committed: a picture that does not fit fails alone.
        let newPictures = false;
        let onWall = true;
        for (const [id, picture] of pictures) {
          const put = await writeArt(id, picture).catch(() => false);
          if (put) newPictures = true;
          if (put === null) onWall = false;
        }
        // The other page may have drawn the frame plain: it reads the picture now.
        if (newPictures) channel.current?.postMessage({ from: pageId.current });
        return onWall;
      } finally {
        release();
        // Not over a failed save's wall, a change still to write or a photo step: the next save that
        // lands makes the read.
        const busy = running.current > 0 || pending.current || inFlow(current.current);
        if (owed.current && !busy && !failure.current) void load("owed");
      }
    },
    [bytesOf, load],
  );

  /** Writes the waiting change now: the page is being hidden or closed. */
  const flush = useCallback(() => {
    const waiting = pending.current;
    if (!waiting) return;
    clearTimeout(waiting.timer);
    pending.current = null;
    justAdded.current = null;
    void write(waiting.planner, "closing");
  }, [write]);

  /**
   * Another page wrote: read its wall. In a photo step, or with a change of this page's own still to
   * write, the read is owed: it follows the next save here, whether or not that had anything to save.
   * - "Add" is written at the click (`added`), so it is later than a change waiting here and wins.
   * - What waits right after an "Add" here, a photo step opened since included, is written again, so
   *   an older write of the other page does not take the print off the wall.
   * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-waiting-in-the-tab-when-the-print-is-added}
   */
  const loadNewer = useCallback(
    (added = false) => {
      const waiting = pending.current?.planner;
      if (!added && waiting?.added.some((a) => a.id === justAdded.current)) {
        overtaken.current = true;
        return;
      }
      if (inFlow(current.current) || (waiting && !added)) {
        owed.current = true;
        return;
      }
      clearTimeout(pending.current?.timer);
      pending.current = null;
      void load(added ? "added" : "owed");
    },
    [load],
  );

  // Start: read the record, listen for the other page's writes, and flush when hidden.
  useEffect(() => {
    void load();
    const bus = new BroadcastChannel(CHANNEL);
    bus.onmessage = (event: MessageEvent<{ from?: string; added?: boolean }>) => {
      // The worker's ping is about a try, not the wall.
      if (event.data?.from === pageId.current || event.data?.from === "worker") return;
      loadNewer(event.data?.added);
    };
    channel.current = bus;
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    // The other page closed with a change still to write: take it from the journal now.
    const onJournal = (event: StorageEvent) => {
      if (event.key === JOURNAL && event.newValue) loadNewer();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    window.addEventListener("storage", onJournal);
    return () => {
      bus.close();
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("storage", onJournal);
    };
  }, [load, loadNewer, flush]);

  // Read a picked photo's bytes at once; forget the bytes and URLs no longer shown.
  const url = wall.planner.photo?.url;
  useEffect(() => {
    void bytesOf(url);
    for (const key of picked.current.keys()) if (key !== url) picked.current.delete(key);
    for (const key of madeFromStore.current) if (key !== url) madeFromStore.current.delete(key);
  }, [url, bytesOf]);

  // Write the visitor's changes, 300 ms after the last one.
  useEffect(() => {
    if (!wall.ready || !needsWrite(wall.planner, applied.current)) return;
    const planner = wall.planner;
    const timer = setTimeout(() => {
      if (pending.current?.planner === planner) pending.current = null;
      justAdded.current = null;
      void write(planner);
    }, WRITE_AFTER_MS);
    pending.current = { planner, timer };
    return () => {
      clearTimeout(timer);
      if (pending.current?.planner === planner) pending.current = null;
    };
  }, [wall.ready, wall.planner, write]);

  const dispatch: Dispatch = useCallback((action: Action) => {
    // The visitor took the added print off, with its frame or the whole layout: its try is over
    // whether or not a wall was saved with it.
    // {@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-frame-removed-after-a-failed-save}
    const before = current.current;
    const ended = before.added.length ? endedTry() : null;
    const holds = (p: PlannerState) => p.added.some((a) => a.id === ended?.frame);
    if (ended && holds(before) && !holds(reducer(before, action)))
      void finishEndedTry(endTry(ended.id, undefined, ended.frame));
    send(
      action.type === "applyPicker" && current.current.picker?.mode === "add"
        ? { ...action, id: freshId(current.current.nextId) }
        : action,
    );
  }, []);

  /**
   * The "Wall" select: the sample room, or the wall photo: this page's new one while it is being
   * saved, else the saved one, else the upload step.
   * {@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-a-new-photo-that-is-still-saving}
   */
  const chooseWall = useCallback(
    (choice: "sample" | "photo") => {
      if (choice === "sample") return dispatch({ type: "toSample" });
      const photo = saving.current ?? record.current?.photo;
      if (!photo) return dispatch({ type: "upload" });
      dispatch(restoreAction(photo, makeUrl(photo.blob, photo !== saving.current)));
    },
    [makeUrl, dispatch],
  );

  /**
   * "Add to my layout": the print as the next frame, the wall written at once and its picture right
   * after. Returns nothing when the wall refuses the print.
   * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-try-ends-by-adding-the-print-or-going-back}
   */
  const addPrint = useCallback(
    (print: Print, picture: Blob | null): AddedPrint | undefined => {
      const id = freshId(current.current.nextId);
      const art = picture ? URL.createObjectURL(picture) : undefined;
      const action: Action = { type: "addPrint", print: { ...print, art }, id };
      const planner = reducer(current.current, action);
      // A print the wall refuses (no room, or 12 frames) keeps no picture under a fresh key.
      if (planner === current.current) {
        if (art) URL.revokeObjectURL(art);
        return;
      }
      if (picture && art) {
        artUrls.current.set(id, art);
        pendingArt.current.set(id, picture);
      }
      const startedAt = loads.current;
      justAdded.current = id;
      send(action);
      // At once: a panel closed right after "Add" must not lose the print.
      const saved = write(planner, "added");
      const lacks = (p: PlannerState | null) => !p?.added.some((a) => a.id === id);
      void saved.then((ok) => {
        // The other page's "Add", read meanwhile, has put a wall without the frame on screen: read
        // the saved one. A change waiting with the frame in it is from before that load,
        // which drops it; one without the frame came after, and wins as on the channel.
        if (!ok || loads.current === startedAt || !lacks(applied.current)) return;
        if (pending.current && lacks(pending.current.planner)) return;
        if (!inFlow(current.current) && !failure.current) void load();
      });
      return { frame: id, saved };
    },
    [load, write],
  );

  const mode = wall.planner.mode;
  return {
    planner: wall.planner,
    ready: wall.ready,
    hasPhoto: wall.hasPhoto,
    save: wall.save,
    // BL-56: the upload and scale steps read "New wall photo".
    wall:
      mode === "sample"
        ? ("sample" as const)
        : mode === "photo"
          ? ("photo" as const)
          : ("new" as const),
    dispatch,
    chooseWall,
    addPrint,
  };
}
