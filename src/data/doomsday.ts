/**
 * « Avant Avengers: Doomsday » : ce qu'il faut avoir vu avant le film, œuvre par œuvre.
 *
 * Source : le guide de 9to5Marvel (mis à jour le 7 décembre 2026), qui reprend
 * aussi le « Countdown to Avengers: Doomsday » de Disney+ — d'où le repère
 * `disney`. Ce repère vient de cet article, pas d'une lecture directe de la
 * collection Disney+ : à revérifier si Disney publie une liste plus précise.
 *
 * Deux niveaux : `essential` (le noyau qui porte l'intrigue) et `recommended`
 * (le contexte des personnages du film). Les films X-Men de la Fox et les
 * Spider-Man de Raimi/Webb que le guide cite aussi n'existent pas au catalogue :
 * ils sont mentionnés en note (`OUTSIDE_CATALOG`), pas listés.
 *
 * Les clés sont des `Work.id`. Une faute de frappe ne lève aucune erreur : la
 * fiche disparaît simplement de la liste, comme pour `Hero.leadIn`.
 *
 * Résumés volontairement sans révélation : ils disent ce que l'œuvre apporte,
 * pas comment elle se termine.
 */
export type DoomsdayLevel = "essential" | "recommended";

export interface DoomsdayPrep {
  level: DoomsdayLevel;
  /** Ce que cette œuvre apporte au film, en une phrase. */
  why: string;
  /** Présente dans le compte à rebours officiel de Disney+. */
  disney?: true;
}

export const DOOMSDAY_ID = "avengers-doomsday";

export const DOOMSDAY_PREP: Record<string, DoomsdayPrep> = {
  // ── Indispensable ───────────────────────────────────────────────
  endgame: {
    level: "essential",
    why: "Le voyage dans le temps et les réalités qu'il ouvre : le point de départ de tout le multivers. C'est aussi, avec Loki, la préparation que citent les frères Russo.",
    disney: true,
  },
  "loki-1": {
    level: "essential",
    why: "La TVA et l'idée même de multivers : la base à connaître avant d'aller plus loin.",
    disney: true,
  },
  "loki-2": {
    level: "essential",
    why: "Suite directe : le rôle de Loki dans la structure du multivers.",
    disney: true,
  },
  "spider-man-no-way-home": {
    level: "essential",
    why: "Le multivers devient réel pour Spider-Man, avec des visages venus d'ailleurs.",
    disney: true,
  },
  "doctor-strange-2": {
    level: "essential",
    why: "Explique les incursions, la menace qui se trouve au cœur du film.",
    disney: true,
  },
  quantumania: {
    level: "essential",
    why: "Scott Lang et Cassie y découvrent le multivers de près, et leurs enjeux reviennent.",
  },
  "deadpool-wolverine": {
    level: "essential",
    why: "Le pont entre l'univers des X-Men de la Fox et le MCU.",
    disney: true,
  },
  thunderbolts: {
    level: "essential",
    why: "Un groupe sous label gouvernemental devient les nouveaux Avengers.",
    disney: true,
  },
  "fantastic-four-first-steps": {
    level: "essential",
    why: "Présente les Quatre Fantastiques et prépare le terrain pour Fatalis.",
    disney: true,
  },
  "spider-man-brand-new-day": {
    level: "essential",
    why: "Le fil le plus récent avant le film.",
  },

  // ── Recommandé ──────────────────────────────────────────────────
  "first-avenger": {
    level: "recommended",
    why: "Steve Rogers, Bucky et le Tesseract : les racines de toute l'histoire.",
    disney: true,
  },
  avengers: {
    level: "recommended",
    why: "La première réunion de l'équipe et la menace de Loki.",
    disney: true,
  },
  "infinity-war": {
    level: "recommended",
    why: "Le modèle de crossover que les frères Russo, de retour aux commandes, reprennent.",
    disney: true,
  },
  wandavision: {
    level: "recommended",
    why: "Wanda, l'étendue de ses pouvoirs et ses liens avec la Vision.",
  },
  "shang-chi": {
    level: "recommended",
    why: "Les Dix Anneaux et Wong : deux éléments à garder en tête.",
    disney: true,
  },
  "black-panther-2": {
    level: "recommended",
    why: "Shuri y prend un nouveau rôle, et Namor y est présenté.",
    disney: true,
  },
  "the-marvels": {
    level: "recommended",
    why: "Des univers se touchent, et la relève des jeunes héros se met en place.",
  },
  "agatha-all-along": {
    level: "recommended",
    why: "Introduit Billy, un nom à retenir pour la relève.",
  },
  "captain-america-brave-new-world": {
    level: "recommended",
    why: "Sam Wilson reprend le bouclier et cherche à reformer une équipe.",
    disney: true,
  },
};

/** Ce que le guide cite encore, mais qui n'est pas des œuvres du catalogue. */
export const OUTSIDE_CATALOG =
  "Le guide source conseille aussi, hors catalogue, les films X-Men de la Fox (dont Days of Future Past et Logan), les Spider-Man de Raimi et de Webb, et Deadpool 1 et 2.";
