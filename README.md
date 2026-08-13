# Marvel Tracker

Guide de visionnage du Marvel Cinematic Universe : ordre de sortie, ordre chronologique et parcours
essentiel, fiches héros thématisées, et suivi « vu / pas vu » stocké dans le navigateur.

## Stack

- **Next.js 15** (App Router, React 19, composants serveur par défaut)
- **TypeScript** strict
- **Tailwind CSS v4** (tokens de thème dans `src/app/globals.css`)
- **TMDB** pour les affiches, fonds et synopsis — récupérés au moment du build, pas à l'exécution
- **Illustrations SVG dessinées à la main** (emblèmes de héros, trames et éclats de comic), donc
  aucun visuel manquant même sans clé TMDB
- **localStorage** pour la progression (aucun compte, aucun backend)

## Démarrer

```bash
npm install
npm run dev
```

Le site tourne sans clé API : les affiches sont alors remplacées par un visuel de repli.

## Récupérer les visuels TMDB

1. Créer une clé gratuite sur <https://www.themoviedb.org/settings/api>
2. `cp .env.example .env.local` puis coller la clé dans `TMDB_API_KEY`
3. `npm run data`

Le script résout chaque œuvre du catalogue et écrit `src/data/media.generated.json`
(affiches, fonds, synopsis en français, durées, notes). Relancez-le après avoir ajouté une
œuvre au catalogue.

## Structure

```
src/
  app/
    page.tsx              accueil : présentation de l'univers, sagas, parcours
    ordre/                les trois ordres de visionnage + suivi
    heros/                catalogue des héros par catégorie
    heros/[slug]/         fiche héros, thème couleur propre au personnage
    ma-liste/             progression, statistiques, prochaines étapes
  components/             UI (cartes, bascule vu/pas vu, en-tête…)
    container.tsx         largeur de lecture ; le `main` est pleine largeur
    illustrations/        décors et emblèmes SVG, sans image externe
  data/
    catalog.ts            les films et séries, ordre de sortie + chronologie
    heroes.ts             les héros : histoire, pouvoirs, thème, œuvres liées
    media.generated.json  produit par `npm run data`
  hooks/use-watchlist.ts  accès à la progression
  lib/watchlist.ts        store localStorage partagé
  lib/media.ts            accès aux visuels TMDB
scripts/fetch-tmdb.mjs    génération du dataset
```

## Ajouter une œuvre

1. Ajouter une entrée dans `src/data/catalog.ts` (`release` = rang de sortie, `chrono` = rang
   dans la chronologie interne ; décaler les suivants).
2. Relancer `npm run data` pour récupérer son affiche.

## Ajouter un héros

Ajouter un objet dans `src/data/heroes.ts` : `theme` définit les couleurs de sa fiche,
`signature` l'œuvre qui sert d'illustration, `leadIn` les œuvres où il est le héros principal
et `appearsIn` ses autres apparitions. La page est générée automatiquement.

Pour lui donner un emblème, associer son slug à un glyphe dans `src/data/emblems.ts` (sinon
l'étoile générique s'applique). Un nouveau glyphe se dessine dans
`src/components/illustrations/emblem.tsx`, sur une grille de 100 × 100 en `currentColor`.

## Déploiement

Compatible Vercel sans configuration (`npm run build`). Pensez à lancer `npm run data` avant le
build : le fichier généré est versionné et lu à la compilation.

---

Projet personnel sans affiliation avec Marvel Studios ou The Walt Disney Company. Les données
proviennent de l'API TMDB, qui n'est ni approuvée ni certifiée par TMDB.
