export type WorkKind = "film" | "serie" | "special";

export type Phase = 1 | 2 | 3 | 4 | 5 | 6;

export interface Work {
  /** Identifiant stable, utilisé comme clé de stockage et dans les URL. */
  id: string;
  title: string;
  /** Titre utilisé pour interroger TMDB quand il diffère du titre affiché. */
  searchTitle?: string;
  year: number;
  /** Date de sortie ISO (YYYY-MM-DD). Approximative pour les œuvres à venir. */
  releaseDate: string;
  kind: WorkKind;
  phase: Phase;
  /** Rang dans l'ordre de sortie. */
  release: number;
  /** Rang dans la chronologie interne de l'univers. */
  chrono: number;
  /** Précision sur le placement chronologique quand il n'est pas évident. */
  chronoNote?: string;
  /** Nombre d'épisodes pour les séries. */
  episodes?: number;
  /** Saison concernée quand une série est découpée en plusieurs entrées. */
  season?: number;
  /** Œuvre pas encore sortie : pas de contenu TMDB fiable, non comptée dans les stats. */
  upcoming?: boolean;
  /** Étape indispensable pour suivre l'intrigue principale. */
  essential?: boolean;
}

/** Un interprète de la distribution principale, tel que TMDB le rend. */
export interface CastMember {
  name: string;
  /** Rôle tenu. Vide quand TMDB ne le renseigne pas. */
  character: string;
  /** Chemin TMDB brut du portrait, ou `null` : la fiche montre alors ses initiales. */
  profilePath: string | null;
}

/** Données récupérées sur TMDB par `npm run data`. */
export interface WorkMedia {
  tmdbId: number;
  tmdbType: "movie" | "tv";
  posterPath: string | null;
  backdropPath: string | null;
  overview: string;
  runtime: number | null;
  voteAverage: number | null;
}

export type MediaIndex = Record<string, WorkMedia>;

/** Distributions par identifiant d'œuvre, dans src/data/cast.generated.json. */
export type CastIndex = Record<string, CastMember[]>;

export interface HeroTheme {
  /** Début du dégradé principal. */
  from: string;
  /** Fin du dégradé principal. */
  to: string;
  /** Couleur d'accent (liens, puces, titres). */
  accent: string;
}

export type HeroCategoryId =
  | "avengers"
  | "gardiens"
  | "mystique"
  | "wakanda"
  | "rue"
  | "nouvelle-generation"
  | "mutants";

export interface Hero {
  slug: string;
  name: string;
  realName: string;
  category: HeroCategoryId;
  tagline: string;
  /** Récit en plusieurs paragraphes. */
  story: string[];
  powers: string[];
  firstAppearance: string;
  theme: HeroTheme;
  /** Œuvre servant d'illustration principale (affiche + fond). */
  signature: string;
  /**
   * Photo choisie à la main pour la carte du personnage : chemin TMDB brut,
   * pas un identifiant d'œuvre. Une photo par héros, montrant ce héros seul.
   * Absent, la carte retombe sur le fond de `signature`, puis sur l'emblème.
   */
  still?: string;
  /** `object-position` du recadrage quand le sujet n'est pas au centre. */
  stillPosition?: string;
  /** Œuvres où le personnage est le protagoniste. */
  leadIn: string[];
  /** Œuvres où il apparaît sans être le rôle principal. */
  appearsIn: string[];
}

export interface HeroCategory {
  id: HeroCategoryId;
  label: string;
  description: string;
  accent: string;
}
