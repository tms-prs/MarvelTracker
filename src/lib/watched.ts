"use client";

/**
 * Suivi « vu / pas vu », stocké dans la table `public.watched` du projet
 * Supabase et rattaché au compte connecté.
 *
 * À ne pas confondre avec `src/lib/watchlist.ts`, qui est le « à regarder plus
 * tard » de la page Profil. Ici on répond à « l'ai-je déjà vu ? ».
 *
 * L'interface publique est celle d'un store externe minimal consommé par
 * `useSyncExternalStore` (voir `src/hooks/use-watchlist.ts`), ce qui garde les
 * cases à cocher synchronisées entre la liste, les fiches héros et la barre de
 * progression sans contexte React supplémentaire.
 *
 * Les écritures sont optimistes : l'affichage change immédiatement, la requête
 * part ensuite, et un échec est rattrapé par un rechargement complet plutôt
 * que par une tentative de réconciliation — c'est plus court et ça ne peut pas
 * laisser l'écran désaccordé de la base.
 *
 * Aucune ligne n'est jamais écrite pour un visiteur non connecté : sans
 * `userId`, chaque mutation est un no-op. C'est `WatchToggle` qui ouvre la
 * fenêtre de connexion à la place.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

/** id de l'œuvre → date de visionnage (timestamp ms). */
export type WatchedMap = Readonly<Record<string, number>>;

const EMPTY: WatchedMap = Object.freeze({});

/** Clé de l'ancien stockage navigateur, d'avant les comptes. */
const LEGACY_KEY = "marvel-tracker:v1:watched";

let snapshot: WatchedMap = EMPTY;
let ready = false;
let error: string | null = null;

let client: SupabaseClient | null = null;
let userId: string | null = null;

/** Discrimine les chargements concurrents lors d'un changement de compte. */
let loadToken = 0;

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function setSnapshot(next: WatchedMap): void {
  snapshot = Object.freeze(next);
  emit();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): WatchedMap {
  return snapshot;
}

/** Le rendu serveur ne connaît aucune session : tout est « non vu ». */
export function getServerSnapshot(): WatchedMap {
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

/**
 * Branche le store sur un compte, ou le vide à la déconnexion.
 * Appelé par `AuthProvider` à chaque changement d'état d'authentification.
 */
export function setUser(nextClient: SupabaseClient | null, nextUserId: string | null): void {
  if (nextUserId === userId && nextClient === client) return;

  client = nextClient;
  userId = nextUserId;
  loadToken += 1;
  error = null;

  if (!client || !userId) {
    ready = true;
    setSnapshot(EMPTY);
    return;
  }

  ready = false;
  setSnapshot(EMPTY);
  void load();
}

async function load(): Promise<void> {
  if (!client || !userId) return;
  const token = loadToken;

  const { data, error: failure } = await client
    .from("watched")
    .select("work_id, watched_at")
    .eq("user_id", userId);

  // Un autre compte s'est connecté entre-temps : ce résultat est périmé.
  if (token !== loadToken) return;

  if (failure) {
    error = "Impossible de charger votre liste.";
    ready = true;
    setSnapshot(EMPTY);
    return;
  }

  const entries = (data ?? []).map(
    (row) => [row.work_id as string, Date.parse(row.watched_at as string)] as const,
  );

  error = null;
  ready = true;
  setSnapshot(Object.fromEntries(entries));
}

/** Rejoue le chargement après un échec d'écriture. */
async function recover(message: string): Promise<void> {
  error = message;
  emit();
  await load();
}

export async function toggle(id: string): Promise<void> {
  if (!client || !userId) return;

  const wasWatched = id in snapshot;
  const next = { ...snapshot };
  if (wasWatched) delete next[id];
  else next[id] = Date.now();
  setSnapshot(next);

  const { error: failure } = wasWatched
    ? await client.from("watched").delete().eq("user_id", userId).eq("work_id", id)
    : await client.from("watched").upsert(
        { user_id: userId, work_id: id },
        { onConflict: "user_id,work_id", ignoreDuplicates: true },
      );

  if (failure) await recover("La modification n'a pas été enregistrée.");
  else if (error) {
    error = null;
    emit();
  }
}

export async function markMany(ids: readonly string[], watched: boolean): Promise<void> {
  if (!client || !userId || ids.length === 0) return;

  const next = { ...snapshot };
  const now = Date.now();
  for (const id of ids) {
    if (watched) next[id] = next[id] ?? now;
    else delete next[id];
  }
  setSnapshot(next);

  // `ignoreDuplicates` préserve la date de visionnage déjà enregistrée.
  const { error: failure } = watched
    ? await client.from("watched").upsert(
        ids.map((id) => ({ user_id: userId, work_id: id })),
        { onConflict: "user_id,work_id", ignoreDuplicates: true },
      )
    : await client.from("watched").delete().eq("user_id", userId).in("work_id", ids);

  if (failure) await recover("La modification n'a pas été enregistrée.");
}

export async function reset(): Promise<void> {
  if (!client || !userId) return;

  setSnapshot(EMPTY);

  const { error: failure } = await client.from("watched").delete().eq("user_id", userId);
  if (failure) await recover("La réinitialisation a échoué.");
}

/**
 * Supprime la progression laissée par la version sans compte du site.
 * Elle n'est pas reprise dans les comptes : chacun repart de zéro.
 */
export function discardLegacyStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Stockage désactivé : rien à nettoyer.
  }
}
