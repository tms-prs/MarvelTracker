import generated from "@/data/media.generated.json";
import type { MediaIndex, WorkMedia } from "@/data/types";

/**
 * Index des visuels et synopsis TMDB, produit par `npm run data`.
 * Vide tant que le script n'a pas tourné : le site reste fonctionnel,
 * les affiches sont alors remplacées par un visuel de repli.
 */
export const MEDIA = generated as MediaIndex;

export function getMedia(workId: string): WorkMedia | undefined {
  return MEDIA[workId];
}

export const hasMedia = Object.keys(MEDIA).length > 0;

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type PosterSize = "w342" | "w500" | "original";
export type BackdropSize = "w780" | "w1280" | "original";

export function posterUrl(
  workId: string,
  size: PosterSize = "w500",
): string | null {
  const path = getMedia(workId)?.posterPath;
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}

export function backdropUrl(
  workId: string,
  size: BackdropSize = "w1280",
): string | null {
  const path = getMedia(workId)?.backdropPath;
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}

/**
 * Visuel de la carte d'un personnage : la photo choisie à la main quand il y
 * en a une, sinon le fond de son œuvre de signature. Rend `null` si TMDB n'a
 * rien fourni — l'appelant bascule alors sur l'emblème dessiné.
 */
export function heroStillUrl(
  hero: { still?: string; signature: string },
  size: BackdropSize = "w1280",
): string | null {
  if (hero.still) return `${TMDB_IMAGE_BASE}/${size}${hero.still}`;
  return backdropUrl(hero.signature, size);
}

export function voteAverage(workId: string): number | null {
  return getMedia(workId)?.voteAverage ?? null;
}

export function overview(workId: string): string | null {
  const text = getMedia(workId)?.overview?.trim();
  return text ? text : null;
}

export function runtimeLabel(workId: string): string | null {
  const runtime = getMedia(workId)?.runtime;
  if (!runtime) return null;
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  return hours > 0 ? `${hours} h ${String(minutes).padStart(2, "0")}` : `${minutes} min`;
}
