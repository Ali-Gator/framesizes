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
   * anything can wait. Until the frame's picture is written the stored try is its only copy, but a
   * failed write deletes it all the same: it may hold the room the next wall write needs.
   * {@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-try-ends-by-adding-the-print-or-going-back}
   */
  const clear = useCallback(
    async (added?: AddedPrint) => {
      if (!record) return;
      endedHere.current = record.id;
      const ended = endTry(record.id, added?.frame, lostFrame.current);
      setRecord(null);
      const failed = added && !(await added.saved);
      await finishEndedTry(failed ? { id: ended.id } : ended);
    },
    [record],
  );

  return { record, image, clear };
}
