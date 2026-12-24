import { useCallback, useEffect, useReducer, useRef, useState } from "react";

import { CHANNEL, endTry, finishEndedTry, readTry, type TryRecord } from "../store";
import type { AddedPrint } from "../use-wall";

/** The try's picture as the panel shows it, and which way it runs once it has loaded. */
export interface TryImage {
  url: string;
  /** `null` until the picture's size is known, or with no picture. */
  landscape: boolean | null;
}

/**
 * The print being tried on: the worker's try record, read on start and on its ping.
 * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-a-try-waits-for-the-visitor}
 */
export function useTry() {
  const [record, setRecord] = useReducer(
    (_: TryRecord | null, next: TryRecord | null) => next,
    null,
  );
  /** The loaded picture, for the Blob it was made from. */
  const [loaded, setLoaded] = useState<(TryImage & { blob: Blob }) | null>(null);

  /** The try this page ended: a read under way at the click must not bring it back. */
  const endedHere = useRef<string | null>(null);
  /** The frame an earlier page added this try as, and that no saved wall holds. */
  const lostFrame = useRef<string | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const { tried, lost } = await readTry();
      lostFrame.current = lost;
      setRecord(tried && tried.id === endedHere.current ? null : tried);
    } catch {
      // Storage blocked: no try.
      setRecord(null);
    }
  }, []);

  useEffect(() => {
    void load();
    const bus = new BroadcastChannel(CHANNEL);
    bus.onmessage = (event: MessageEvent<{ from?: string; try?: boolean }>) => {
      if (event.data?.from === "worker" && event.data.try) void load();
    };
    return () => bus.close();
  }, [load]);

  // The picture's object URL and its shape, shown once it has loaded.
  const blob = record?.image ?? null;
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => setLoaded({ blob, url, landscape: img.naturalWidth > img.naturalHeight });
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  const image: TryImage | null =
    loaded && loaded.blob === blob ? { url: loaded.url, landscape: loaded.landscape } : null;

  /**
   * "Add to my layout", with the frame added, or "Back to my layout": the try is over, noted before
   * anything can wait. An added print's stored try is deleted once a saved wall holds the frame,
   * also when its picture did not fit. While no saved wall does, it is all that is left of the
   * print: it stays, unseen here, and the next page to load offers it.
   * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-try-ends-by-adding-the-print-or-going-back}
   */
  const clear = useCallback(
    async (added?: AddedPrint) => {
      if (!record) return;
      endedHere.current = record.id;
      const ended = endTry(record.id, added?.frame, lostFrame.current);
      setRecord(null);
      if (!added) await finishEndedTry(ended);
      // The picture had its write: only the try is left to delete.
      else if (await added.saved) await finishEndedTry({ id: ended.id });
    },
    [record],
  );

  return { record, image, clear };
}
