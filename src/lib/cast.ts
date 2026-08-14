import generated from "@/data/cast.generated.json";
import type { CastIndex, CastMember } from "@/data/types";

/**
 * Distributions TMDB, produites par `npm run data`. Volontairement séparées
 * de `media.generated.json` : seule la fiche d'une œuvre les lit, et cette
 * fiche est chargée à la demande — ce fichier ne pèse donc sur aucune page
 * tant que le visiteur n'a pas ouvert de fiche. Ne l'importez nulle part
 * ailleurs sans reprendre ce raisonnement.
 *
 * Vide tant que le script n'a pas tourné : la fiche masque alors la section.
 */
const CAST = generated as CastIndex;

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

/** Tête d'affiche d'une œuvre. Toujours un tableau : vide si rien n'est connu. */
export function castOf(workId: string): CastMember[] {
  return CAST[workId] ?? [];
}

/**
 * Portrait d'un interprète. `null` quand TMDB n'en a pas : la fiche affiche
 * alors ses initiales, comme les emblèmes remplacent les photos de héros.
 */
export function profileUrl(path: string | null, size: "w185" | "w342" = "w185"): string | null {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}
