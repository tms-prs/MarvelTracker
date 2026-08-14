/**
 * Génère src/data/media.generated.json et src/data/cast.generated.json
 * à partir de TMDB.
 *
 *   1. copier .env.example en .env.local et y coller la clé
 *   2. npm run data
 *
 * Le site fonctionne sans ces fichiers : les affiches sont alors remplacées
 * par un visuel de repli, les synopsis et la distribution sont masqués.
 *
 * Deux fichiers et non un seul : l'index média part dans le bundle de toutes
 * les pages (Poster le lit), alors que la distribution n'est lue que par la
 * fiche d'une œuvre, chargée à la demande. Les garder séparés évite d'alourdir
 * chaque chargement de page de 70 ko de noms d'acteurs.
 */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(ROOT, "src", "data", "media.generated.json");
const CAST_OUTPUT = path.join(ROOT, "src", "data", "cast.generated.json");
const CATALOG = path.join(ROOT, "src", "data", "catalog.ts");
const API = "https://api.themoviedb.org/3";
const LANG = "fr-FR";

async function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    const file = path.join(ROOT, name);
    if (!existsSync(file)) continue;
    const content = await readFile(file, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
      }
    }
  }
}

/**
 * Le catalogue est un module TypeScript : plutôt que d'ajouter un runtime TS
 * juste pour ce script, on en extrait les champs utiles par expression
 * régulière. Le format d'une entrée est stable (un objet littéral par ligne).
 */
async function readCatalog() {
  const source = await readFile(CATALOG, "utf8");
  const works = [];

  for (const line of source.split(/\r?\n/)) {
    if (!line.trimStart().startsWith("{ id:")) continue;
    const field = (name) => {
      const match = new RegExp(`${name}: "([^"]*)"`).exec(line);
      return match ? match[1] : undefined;
    };
    const number = (name) => {
      const match = new RegExp(`${name}: (\\d+)`).exec(line);
      return match ? Number(match[1]) : undefined;
    };

    const id = field("id");
    if (!id) continue;

    works.push({
      id,
      title: field("title"),
      searchTitle: field("searchTitle"),
      kind: field("kind"),
      year: number("year"),
      season: number("season"),
      upcoming: /upcoming: true/.test(line),
    });
  }

  return works;
}

const key = () => process.env.TMDB_API_KEY;

async function tmdb(endpoint, params = {}) {
  const url = new URL(API + endpoint);
  url.searchParams.set("api_key", key());
  url.searchParams.set("language", LANG);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(name, String(value));
  }

  const response = await fetch(url);
  if (response.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return tmdb(endpoint, params);
  }
  if (!response.ok) {
    throw new Error(`TMDB ${response.status} sur ${endpoint}`);
  }
  return response.json();
}

/** Nombre d'interprètes conservés par œuvre : la tête d'affiche, pas le générique. */
const CAST_MAX = 8;

/**
 * Distribution principale, pour la fenêtre d'information d'une œuvre.
 *
 * Une série n'a pas de `credits` global exploitable — le casting change d'un
 * épisode à l'autre : on prend celui de la saison quand elle est précisée,
 * sinon les crédits cumulés de la série, dont les rôles sont dans `roles[]`
 * et non dans `character`.
 */
async function fetchCast(id, isTv, season) {
  const endpoint = isTv
    ? season
      ? `/tv/${id}/season/${season}/credits`
      : `/tv/${id}/aggregate_credits`
    : `/movie/${id}/credits`;

  let data;
  try {
    data = await tmdb(endpoint);
  } catch {
    // Pas de distribution publiée : la fiche s'en passe.
    return [];
  }

  return (data.cast ?? [])
    .slice(0, CAST_MAX)
    .map((person) => ({
      name: person.name ?? "",
      character: person.character ?? person.roles?.[0]?.character ?? "",
      profilePath: person.profile_path ?? null,
    }))
    .filter((person) => person.name);
}

function pickBest(results, year) {
  if (!results?.length) return null;
  const scored = results.map((result) => {
    const date = result.release_date ?? result.first_air_date ?? "";
    const resultYear = Number(date.slice(0, 4));
    const gap = Number.isFinite(resultYear) && year ? Math.abs(resultYear - year) : 99;
    return { result, gap, popularity: result.popularity ?? 0 };
  });
  scored.sort((a, b) => a.gap - b.gap || b.popularity - a.popularity);
  return scored[0].result;
}

async function resolve(work) {
  const isTv = work.kind === "serie";
  const query = work.searchTitle ?? work.title;
  const search = await tmdb(isTv ? "/search/tv" : "/search/movie", {
    query,
    include_adult: false,
    ...(isTv ? { first_air_date_year: work.year } : { primary_release_year: work.year }),
  });

  let match = pickBest(search.results, work.year);

  // Sans résultat sur l'année exacte, on retente sans contrainte de date.
  if (!match) {
    const retry = await tmdb(isTv ? "/search/tv" : "/search/movie", { query, include_adult: false });
    match = pickBest(retry.results, work.year);
  }
  if (!match) return null;

  const details = await tmdb(`${isTv ? "/tv" : "/movie"}/${match.id}`);

  let posterPath = details.poster_path ?? null;
  let overview = details.overview ?? "";

  // Une saison précise a sa propre affiche et son propre résumé.
  if (isTv && work.season) {
    try {
      const season = await tmdb(`/tv/${match.id}/season/${work.season}`);
      posterPath = season.poster_path ?? posterPath;
      overview = season.overview?.trim() ? season.overview : overview;
    } catch {
      // Saison absente côté TMDB : on garde les données de la série.
    }
  }

  return {
    media: {
      tmdbId: details.id,
      tmdbType: isTv ? "tv" : "movie",
      posterPath,
      backdropPath: details.backdrop_path ?? null,
      overview,
      runtime: details.runtime ?? details.episode_run_time?.[0] ?? null,
      voteAverage:
        typeof details.vote_average === "number" ? Number(details.vote_average.toFixed(1)) : null,
    },
    cast: await fetchCast(match.id, isTv, work.season),
  };
}

async function main() {
  await loadEnv();

  if (!key()) {
    console.error(
      "TMDB_API_KEY manquante.\n" +
        "1. créez une clé gratuite sur https://www.themoviedb.org/settings/api\n" +
        "2. copiez .env.example en .env.local et collez-y la clé\n" +
        "3. relancez npm run data",
    );
    process.exit(1);
  }

  const works = await readCatalog();
  console.log(`${works.length} œuvres à résoudre sur TMDB…`);

  const index = {};
  const cast = {};
  const missing = [];

  for (const work of works) {
    try {
      const resolved = await resolve(work);
      if (resolved) {
        index[work.id] = resolved.media;
        if (resolved.cast.length) cast[work.id] = resolved.cast;
        process.stdout.write(".");
      } else {
        missing.push(work.title);
        process.stdout.write("?");
      }
    } catch (error) {
      missing.push(`${work.title} (${error.message})`);
      process.stdout.write("!");
    }
  }

  await writeFile(OUTPUT, `${JSON.stringify(index, null, 2)}\n`, "utf8");
  await writeFile(CAST_OUTPUT, `${JSON.stringify(cast, null, 2)}\n`, "utf8");

  console.log(`\n${Object.keys(index).length} entrées écrites dans src/data/media.generated.json`);
  console.log(`${Object.keys(cast).length} distributions écrites dans src/data/cast.generated.json`);
  if (missing.length) {
    console.warn(`Non résolues (${missing.length}) : ${missing.join(", ")}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
