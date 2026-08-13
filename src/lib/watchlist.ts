"use client";

/**
 * Watchlist : les œuvres mises de côté pour plus tard, table `public.watchlist`.
 *
 * À ne pas confondre avec `src/lib/watched.ts`, qui dit ce qui a déjà été vu.
 * Ici on répond à « je veux le regarder ». Les deux sont indépendantes : une
 * œuvre peut figurer dans les deux tables, et c'est voulu — la page Profil
 * considère qu'être vue l'emporte pour le classement, si bien que décocher
 * « vu » la remet dans la Watchlist au lieu de la perdre.
 *
 * Même forme que le store des vues : store externe minimal, écritures
 * optimistes, rechargement complet en cas d'échec.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

/** Ensemble d'identifiants d'œuvres mises de côté. */
export type SavedSet = ReadonlySet<string>;

const EMPTY: SavedSet = Object.freeze(new Set<string>()) as SavedSet;

let snapshot: SavedSet = EMPTY;
let ready = false;
let error: string | null = null;

let client: SupabaseClient | null = null;
let userId: string | null = null;
let loadToken = 0;

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function setSnapshot(next: Set<string>): void {
  snapshot = next as SavedSet;
  emit();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): SavedSet {
  return snapshot;
}

export function getServerSnapshot(): SavedSet {
  return EMPTY;
}

export function getReady(): boolean {
  return ready;
}

export function getServerReady(): boolean {
  return false;
}

export function getError(): string | null {
  return error;
}

/** Branche le store sur un compte, ou le vide à la déconnexion. */
export function setUser(nextClient: SupabaseClient | null, nextUserId: string | null): void {
  if (nextUserId === userId && nextClient === client) return;

  client = nextClient;
  userId = nextUserId;
  loadToken += 1;
  error = null;

  if (!client || !userId) {
    ready = true;
    setSnapshot(new Set());
    return;
  }

  ready = false;
  setSnapshot(new Set());
  void load();
}

async function load(): Promise<void> {
  if (!client || !userId) return;
  const token = loadToken;

  const { data, error: failure } = await client
    .from("watchlist")
    .select("work_id")
    .eq("user_id", userId);

  if (token !== loadToken) return;

  if (failure) {
    error = "Impossible de charger votre watchlist.";
    ready = true;
    setSnapshot(new Set());
    return;
  }

  error = null;
  ready = true;
  setSnapshot(new Set((data ?? []).map((row) => row.work_id as string)));
}

export async function toggle(id: string): Promise<void> {
  if (!client || !userId) return;

  const wasSaved = snapshot.has(id);
  const next = new Set(snapshot);
  if (wasSaved) next.delete(id);
  else next.add(id);
  setSnapshot(next);

  const { error: failure } = wasSaved
    ? await client.from("watchlist").delete().eq("user_id", userId).eq("work_id", id)
    : await client.from("watchlist").upsert(
        { user_id: userId, work_id: id },
        { onConflict: "user_id,work_id", ignoreDuplicates: true },
      );

  if (failure) {
    error = "La watchlist n'a pas été enregistrée.";
    emit();
    await load();
  } else if (error) {
    error = null;
    emit();
  }
}
