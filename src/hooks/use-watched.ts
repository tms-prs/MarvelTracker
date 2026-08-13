"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  getError,
  getReady,
  getServerReady,
  getServerSnapshot,
  getSnapshot,
  markMany,
  reset,
  subscribe,
  toggle,
  type WatchedMap,
} from "@/lib/watched";

export interface WatchedApi {
  watched: WatchedMap;
  /** Faux pendant le rendu serveur et tant que la liste du compte n'est pas chargée. */
  ready: boolean;
  /** Message à afficher quand une écriture ou un chargement a échoué. */
  error: string | null;
  isWatched: (id: string) => boolean;
  toggle: (id: string) => void;
  markMany: (ids: readonly string[], watched: boolean) => void;
  reset: () => void;
  countIn: (ids: readonly string[]) => number;
}

export function useWatched(): WatchedApi {
  const watched = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(subscribe, getReady, getServerReady);
  const error = useSyncExternalStore(subscribe, getError, () => null);

  const isWatched = useCallback((id: string) => id in watched, [watched]);
  const countIn = useCallback(
    (ids: readonly string[]) => ids.reduce((total, id) => (id in watched ? total + 1 : total), 0),
    [watched],
  );

  // Les mutations sont asynchrones côté store ; les composants n'ont pas à
  // attendre la promesse, l'affichage a déjà été mis à jour de façon optimiste.
  const toggleId = useCallback((id: string) => void toggle(id), []);
  const markManyIds = useCallback(
    (ids: readonly string[], next: boolean) => void markMany(ids, next),
    [],
  );
  const resetAll = useCallback(() => void reset(), []);

  return useMemo<WatchedApi>(
    () => ({
      watched,
      ready,
      error,
      isWatched,
      toggle: toggleId,
      markMany: markManyIds,
      reset: resetAll,
      countIn,
    }),
    [watched, ready, error, isWatched, countIn, toggleId, markManyIds, resetAll],
  );
}
