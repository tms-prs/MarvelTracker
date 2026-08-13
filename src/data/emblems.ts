/**
 * Emblème vectoriel associé à chaque héros.
 * Un slug absent retombe sur l'étoile générique — ajouter un héros sans
 * l'inscrire ici ne casse rien.
 */
export type EmblemId =
  | "arc-reactor"
  | "shield"
  | "hammer"
  | "fist"
  | "hourglass"
  | "arrow"
  | "ant"
  | "gem"
  | "wing"
  | "red-star"
  | "star-burst"
  | "headphones"
  | "blade"
  | "daggers"
  | "rocket"
  | "tree"
  | "circuit"
  | "eye"
  | "chaos"
  | "horns"
  | "crescent"
  | "sigil"
  | "panther"
  | "spear"
  | "devil"
  | "hand"
  | "web"
  | "bolt"
  | "mask"
  | "claws"
  | "rings"
  | "star";

export const EMBLEM_BY_SLUG: Record<string, EmblemId> = {
  "iron-man": "arc-reactor",
  "captain-america": "shield",
  thor: "hammer",
  hulk: "fist",
  "black-widow": "hourglass",
  hawkeye: "arrow",
  "ant-man": "ant",
  vision: "gem",
  "sam-wilson": "wing",
  "winter-soldier": "red-star",
  "captain-marvel": "star-burst",
  "star-lord": "headphones",
  gamora: "blade",
  rocket: "rocket",
  groot: "tree",
  drax: "daggers",
  nebula: "circuit",
  "doctor-strange": "eye",
  "scarlet-witch": "chaos",
  loki: "horns",
  "agatha-harkness": "sigil",
  "moon-knight": "crescent",
  "black-panther": "panther",
  shuri: "panther",
  okoye: "spear",
  daredevil: "devil",
  echo: "hand",
  "spider-man": "web",
  "ms-marvel": "bolt",
  "kate-bishop": "arrow",
  ironheart: "arc-reactor",
  "she-hulk": "fist",
  deadpool: "mask",
  wolverine: "claws",
  "shang-chi": "rings",
  "yelena-belova": "hourglass",
};
