import type { Phase, Work } from "./types";

/**
 * Catalogue du MCU, saisi dans l'ordre de sortie.
 * `chrono` place l'œuvre dans la chronologie interne de l'univers.
 */
export const WORKS: Work[] = [
  // ── Phase 1 ──────────────────────────────────────────────────────────
  { id: "iron-man", title: "Iron Man", year: 2008, releaseDate: "2008-05-02", kind: "film", phase: 1, release: 1, chrono: 3, essential: true },
  { id: "incredible-hulk", title: "L'Incroyable Hulk", searchTitle: "The Incredible Hulk", year: 2008, releaseDate: "2008-06-13", kind: "film", phase: 1, release: 2, chrono: 5 },
  { id: "iron-man-2", title: "Iron Man 2", year: 2010, releaseDate: "2010-05-07", kind: "film", phase: 1, release: 3, chrono: 4 },
  { id: "thor", title: "Thor", year: 2011, releaseDate: "2011-05-06", kind: "film", phase: 1, release: 4, chrono: 6, essential: true },
  { id: "first-avenger", title: "Captain America: First Avenger", searchTitle: "Captain America: The First Avenger", year: 2011, releaseDate: "2011-07-22", kind: "film", phase: 1, release: 5, chrono: 1, chronoNote: "Se déroule en 1943, c'est le vrai point de départ de la chronologie.", essential: true },
  { id: "avengers", title: "Avengers", searchTitle: "The Avengers", year: 2012, releaseDate: "2012-05-04", kind: "film", phase: 1, release: 6, chrono: 7, essential: true },

  // ── Phase 2 ──────────────────────────────────────────────────────────
  { id: "iron-man-3", title: "Iron Man 3", year: 2013, releaseDate: "2013-05-03", kind: "film", phase: 2, release: 7, chrono: 8 },
  { id: "thor-dark-world", title: "Thor: Le Monde des ténèbres", searchTitle: "Thor: The Dark World", year: 2013, releaseDate: "2013-11-08", kind: "film", phase: 2, release: 8, chrono: 9 },
  { id: "winter-soldier", title: "Captain America: Le Soldat de l'hiver", searchTitle: "Captain America: The Winter Soldier", year: 2014, releaseDate: "2014-04-04", kind: "film", phase: 2, release: 9, chrono: 10, essential: true },
  { id: "gotg", title: "Les Gardiens de la Galaxie", searchTitle: "Guardians of the Galaxy", year: 2014, releaseDate: "2014-08-01", kind: "film", phase: 2, release: 10, chrono: 11, essential: true },
  { id: "age-of-ultron", title: "Avengers: L'Ère d'Ultron", searchTitle: "Avengers: Age of Ultron", year: 2015, releaseDate: "2015-05-01", kind: "film", phase: 2, release: 11, chrono: 13, essential: true },
  { id: "ant-man", title: "Ant-Man", year: 2015, releaseDate: "2015-07-17", kind: "film", phase: 2, release: 12, chrono: 14 },

  // ── Phase 3 ──────────────────────────────────────────────────────────
  { id: "civil-war", title: "Captain America: Civil War", year: 2016, releaseDate: "2016-05-06", kind: "film", phase: 3, release: 13, chrono: 15, essential: true },
  { id: "doctor-strange", title: "Doctor Strange", year: 2016, releaseDate: "2016-11-04", kind: "film", phase: 3, release: 14, chrono: 19, essential: true },
  { id: "gotg-2", title: "Les Gardiens de la Galaxie Vol. 2", searchTitle: "Guardians of the Galaxy Vol. 2", year: 2017, releaseDate: "2017-05-05", kind: "film", phase: 3, release: 15, chrono: 12, chronoNote: "L'action suit de quelques mois seulement le premier volet." },
  { id: "spider-man-homecoming", title: "Spider-Man: Homecoming", year: 2017, releaseDate: "2017-07-07", kind: "film", phase: 3, release: 16, chrono: 18, essential: true },
  { id: "thor-ragnarok", title: "Thor: Ragnarok", year: 2017, releaseDate: "2017-11-03", kind: "film", phase: 3, release: 17, chrono: 20, essential: true },
  { id: "black-panther", title: "Black Panther", year: 2018, releaseDate: "2018-02-16", kind: "film", phase: 3, release: 18, chrono: 17, essential: true },
  { id: "infinity-war", title: "Avengers: Infinity War", year: 2018, releaseDate: "2018-04-27", kind: "film", phase: 3, release: 19, chrono: 22, essential: true },
  { id: "ant-man-wasp", title: "Ant-Man et la Guêpe", searchTitle: "Ant-Man and the Wasp", year: 2018, releaseDate: "2018-07-06", kind: "film", phase: 3, release: 20, chrono: 21 },
  { id: "captain-marvel", title: "Captain Marvel", year: 2019, releaseDate: "2019-03-08", kind: "film", phase: 3, release: 21, chrono: 2, chronoNote: "Se déroule en 1995, bien avant les autres films." },
  { id: "endgame", title: "Avengers: Endgame", year: 2019, releaseDate: "2019-04-26", kind: "film", phase: 3, release: 22, chrono: 23, essential: true },
  { id: "far-from-home", title: "Spider-Man: Far From Home", year: 2019, releaseDate: "2019-07-02", kind: "film", phase: 3, release: 23, chrono: 26, essential: true },

  // ── Phase 4 ──────────────────────────────────────────────────────────
  { id: "wandavision", title: "WandaVision", year: 2021, releaseDate: "2021-01-15", kind: "serie", phase: 4, release: 24, chrono: 27, episodes: 9, essential: true },
  { id: "falcon-winter-soldier", title: "Falcon et le Soldat de l'Hiver", searchTitle: "The Falcon and the Winter Soldier", year: 2021, releaseDate: "2021-03-19", kind: "serie", phase: 4, release: 25, chrono: 28, episodes: 6, essential: true },
  { id: "loki-1", title: "Loki — Saison 1", searchTitle: "Loki", season: 1, year: 2021, releaseDate: "2021-06-09", kind: "serie", phase: 4, release: 26, chrono: 24, episodes: 6, chronoNote: "Démarre pendant Endgame, puis quitte la ligne temporelle.", essential: true },
  { id: "black-widow", title: "Black Widow", year: 2021, releaseDate: "2021-07-09", kind: "film", phase: 4, release: 27, chrono: 16, chronoNote: "Se situe juste après Civil War." },
  { id: "what-if", title: "What If...?", year: 2021, releaseDate: "2021-08-11", kind: "serie", phase: 4, release: 28, chrono: 25, episodes: 27, chronoNote: "Anthologie d'univers alternatifs, hors continuité stricte." },
  { id: "shang-chi", title: "Shang-Chi et la Légende des Dix Anneaux", searchTitle: "Shang-Chi and the Legend of the Ten Rings", year: 2021, releaseDate: "2021-09-03", kind: "film", phase: 4, release: 29, chrono: 29 },
  { id: "eternals", title: "Les Éternels", searchTitle: "Eternals", year: 2021, releaseDate: "2021-11-05", kind: "film", phase: 4, release: 30, chrono: 30 },
  { id: "hawkeye", title: "Hawkeye", year: 2021, releaseDate: "2021-11-24", kind: "serie", phase: 4, release: 31, chrono: 31, episodes: 6 },
  { id: "spider-man-no-way-home", title: "Spider-Man: No Way Home", year: 2021, releaseDate: "2021-12-15", kind: "film", phase: 4, release: 32, chrono: 32, essential: true },
  { id: "moon-knight", title: "Moon Knight", year: 2022, releaseDate: "2022-03-30", kind: "serie", phase: 4, release: 33, chrono: 33, episodes: 6, chronoNote: "Récit autonome, aucune connaissance préalable requise." },
  { id: "doctor-strange-2", title: "Doctor Strange in the Multiverse of Madness", year: 2022, releaseDate: "2022-05-06", kind: "film", phase: 4, release: 34, chrono: 35, essential: true },
  { id: "ms-marvel", title: "Ms. Marvel", year: 2022, releaseDate: "2022-06-08", kind: "serie", phase: 4, release: 35, chrono: 34, episodes: 6 },
  { id: "thor-love-thunder", title: "Thor: Love and Thunder", year: 2022, releaseDate: "2022-07-08", kind: "film", phase: 4, release: 36, chrono: 36 },
  { id: "she-hulk", title: "She-Hulk : avocate", searchTitle: "She-Hulk: Attorney at Law", year: 2022, releaseDate: "2022-08-18", kind: "serie", phase: 4, release: 37, chrono: 38, episodes: 9 },
  { id: "werewolf-by-night", title: "Werewolf by Night", year: 2022, releaseDate: "2022-10-07", kind: "special", phase: 4, release: 38, chrono: 37 },
  { id: "black-panther-2", title: "Black Panther: Wakanda Forever", year: 2022, releaseDate: "2022-11-11", kind: "film", phase: 4, release: 39, chrono: 39, essential: true },
  { id: "gotg-holiday-special", title: "Les Gardiens de la Galaxie : Joyeuses Fêtes", searchTitle: "The Guardians of the Galaxy Holiday Special", year: 2022, releaseDate: "2022-11-25", kind: "special", phase: 4, release: 40, chrono: 40 },

  // ── Phase 5 ──────────────────────────────────────────────────────────
  { id: "quantumania", title: "Ant-Man et la Guêpe: Quantumania", searchTitle: "Ant-Man and the Wasp: Quantumania", year: 2023, releaseDate: "2023-02-17", kind: "film", phase: 5, release: 41, chrono: 41, essential: true },
  { id: "gotg-3", title: "Les Gardiens de la Galaxie Vol. 3", searchTitle: "Guardians of the Galaxy Vol. 3", year: 2023, releaseDate: "2023-05-05", kind: "film", phase: 5, release: 42, chrono: 43, essential: true },
  { id: "secret-invasion", title: "Secret Invasion", year: 2023, releaseDate: "2023-06-21", kind: "serie", phase: 5, release: 43, chrono: 42, episodes: 6 },
  { id: "loki-2", title: "Loki — Saison 2", searchTitle: "Loki", season: 2, year: 2023, releaseDate: "2023-10-05", kind: "serie", phase: 5, release: 44, chrono: 44, episodes: 6, essential: true },
  { id: "the-marvels", title: "The Marvels", year: 2023, releaseDate: "2023-11-10", kind: "film", phase: 5, release: 45, chrono: 46 },
  { id: "echo", title: "Echo", year: 2024, releaseDate: "2024-01-09", kind: "serie", phase: 5, release: 46, chrono: 45, episodes: 5 },
  { id: "deadpool-wolverine", title: "Deadpool & Wolverine", year: 2024, releaseDate: "2024-07-24", kind: "film", phase: 5, release: 47, chrono: 49, essential: true },
  { id: "agatha-all-along", title: "Agatha All Along", year: 2024, releaseDate: "2024-09-18", kind: "serie", phase: 5, release: 48, chrono: 47, episodes: 9 },
  { id: "captain-america-brave-new-world", title: "Captain America: Brave New World", year: 2025, releaseDate: "2025-02-14", kind: "film", phase: 5, release: 49, chrono: 50, essential: true },
  { id: "daredevil-born-again", title: "Daredevil: Born Again", year: 2025, releaseDate: "2025-03-04", kind: "serie", phase: 5, release: 50, chrono: 48, episodes: 9 },
  { id: "thunderbolts", title: "Thunderbolts*", year: 2025, releaseDate: "2025-05-02", kind: "film", phase: 5, release: 51, chrono: 51, essential: true },
  { id: "ironheart", title: "Ironheart", year: 2025, releaseDate: "2025-06-24", kind: "serie", phase: 5, release: 52, chrono: 52, episodes: 6 },

  // ── Phase 6 ──────────────────────────────────────────────────────────
  { id: "fantastic-four-first-steps", title: "Les Quatre Fantastiques : Premiers Pas", searchTitle: "The Fantastic Four: First Steps", year: 2025, releaseDate: "2025-07-25", kind: "film", phase: 6, release: 53, chrono: 54, chronoNote: "Se déroule dans un univers parallèle rétro-futuriste.", essential: true },
  { id: "wonder-man", title: "Wonder Man", year: 2026, releaseDate: "2026-01-27", kind: "serie", phase: 6, release: 54, chrono: 53, episodes: 8 },
  { id: "punisher-one-last-kill", title: "The Punisher: One Last Kill", year: 2026, releaseDate: "2026-05-12", kind: "special", phase: 6, release: 55, chrono: 55 },
  { id: "spider-man-brand-new-day", title: "Spider-Man: Brand New Day", year: 2026, releaseDate: "2026-07-31", kind: "film", phase: 6, release: 56, chrono: 56, essential: true },
  { id: "avengers-doomsday", title: "Avengers: Doomsday", year: 2026, releaseDate: "2026-12-18", kind: "film", phase: 6, release: 57, chrono: 57, upcoming: true, essential: true },
  { id: "avengers-secret-wars", title: "Avengers: Secret Wars", year: 2027, releaseDate: "2027-12-17", kind: "film", phase: 6, release: 58, chrono: 58, upcoming: true, essential: true },
];

export const WORK_BY_ID: ReadonlyMap<string, Work> = new Map(
  WORKS.map((work) => [work.id, work]),
);

export function getWork(id: string): Work | undefined {
  return WORK_BY_ID.get(id);
}

export function getWorks(ids: readonly string[]): Work[] {
  return ids.map(getWork).filter((work): work is Work => work !== undefined);
}

export const PHASES: { id: Phase; label: string; saga: string; blurb: string }[] = [
  { id: 1, label: "Phase 1", saga: "Saga de l'Infini", blurb: "La naissance des Avengers : six films pour rassembler l'équipe." },
  { id: 2, label: "Phase 2", saga: "Saga de l'Infini", blurb: "L'univers s'étend vers le cosmos et les Pierres d'Infinité se dévoilent." },
  { id: 3, label: "Phase 3", saga: "Saga de l'Infini", blurb: "L'équipe se déchire, puis affronte Thanos. Le sommet de la saga." },
  { id: 4, label: "Phase 4", saga: "Saga du Multivers", blurb: "L'après-Endgame : le deuil, la relève et l'ouverture du multivers." },
  { id: 5, label: "Phase 5", saga: "Saga du Multivers", blurb: "Kang, les incursions et la montée en puissance des nouvelles équipes." },
  { id: 6, label: "Phase 6", saga: "Saga du Multivers", blurb: "Les Quatre Fantastiques, Docteur Fatalis et la convergence finale." },
];

export const SAGAS = [
  {
    id: "infinity",
    label: "Saga de l'Infini",
    phases: [1, 2, 3] as Phase[],
    blurb:
      "Vingt-trois films, de l'atelier de Tony Stark au claquement de doigts final. C'est l'histoire complète d'une équipe qui se construit, se brise et se sacrifie.",
  },
  {
    id: "multiverse",
    label: "Saga du Multivers",
    phases: [4, 5, 6] as Phase[],
    blurb:
      "Le monde d'après. Les héritiers reprennent les masques pendant que les réalités parallèles s'effondrent les unes sur les autres.",
  },
] as const;

/** Nombre d'œuvres déjà sorties (base des statistiques de progression). */
export const RELEASED_WORKS = WORKS.filter((work) => !work.upcoming);
