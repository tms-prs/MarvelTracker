"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  getError,
  getReady,
  getServerReady,
  getServerSnapshot,
  getSnapshot,
  subscribe,
  toggle,
  type SavedSet,
} from "@/lib/watchlist";

export interface WatchlistApi {
  saved: SavedSet;
  /** Faux tant que la watchlist du compte n'est pas chargée. */
  ready: boolean;
  error: string | null;
  isSaved: (id: string) => boolean;
  toggle: (id: string) => void;
}

/** Watchlist « à regarder plus tard ». Pour l'état « vu », voir `useWatched`. */
export function useWatchlist(): WatchlistApi {
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(subscribe, getReady, getServerReady);
  const error = useSyncExternalStore(subscribe, getError, () => null);

  const isSaved = useCallback((id: string) => saved.has(id), [saved]);
  const toggleId = useCallback((id: string) => void toggle(id), []);

  return useMemo<WatchlistApi>(
    () => ({ saved, ready, error, isSaved, toggle: toggleId }),
    [saved, ready, error, isSaved, toggleId],
  );
}
