import type { HeroTheme } from "@/data/types";

/**
 * Dégradé du bandeau de profil, dérivé du thème du héros choisi en avatar.
 *
 * Les thèmes de `heroes.ts` sont pensés pour `hero-invert`, qui ne les emploie
 * jamais tels quels : il les noie dans du presque-noir pour obtenir un fond.
 * Le bandeau porte du texte clair, donc il lui faut la même précaution — sauf
 * qu'un coefficient unique ne convient pas. Les thèmes vont de `#1a1a1f` à
 * `#e5e7eb` : le taux qui rend ce dernier lisible (0,15) éteindrait tous les
 * autres, mesuré à 5,3:1 contre 1,1:1 sans correction.
 *
 * D'où un assombrissement par couleur : on ne retire que ce qu'il faut pour
 * atteindre le contraste visé, si bien qu'un thème déjà sombre ressort intact.
 * Le calcul tourne au build (`profil/page.tsx` est un composant serveur) et ne
 * voyage vers le navigateur que sous forme de deux chaînes hexadécimales.
 */

/** Fond du système sur lequel se pose le texte du bandeau. */
const ON_BANNER = "#f3f2f2";

/** Presque-noir dans lequel on noie la teinte, le même que `hero-invert`. */
const SHADE = "#17151a";

/**
 * Rapport de contraste visé. 4,5:1 est le minimum AA pour du petit texte ; on
 * vise au-dessus parce que le sous-titre du bandeau est posé à 85 % d'opacité.
 */
const TARGET = 6;

const channels = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

/** Mélange en sRGB linéaire : `ratio` est la part de la teinte conservée. */
const mix = (hex: string, ratio: number) => {
  const tint = channels(hex).map(toLinear);
  const shade = channels(SHADE).map(toLinear);
  return `#${tint
    .map((value, index) => {
      const blended = toSrgb(value * ratio + shade[index] * (1 - ratio));
      return Math.round(Math.min(1, Math.max(0, blended)) * 255)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
};

/** Assombrit une teinte juste assez pour que le texte clair y reste lisible. */
function readable(hex: string): string {
  if (contrast(hex, ON_BANNER) >= TARGET) return hex;

  // Par pas de 5 % : la teinte reste reconnaissable et la boucle se termine,
  // `SHADE` dépassant largement la cible à lui seul.
  for (let ratio = 0.95; ratio > 0; ratio -= 0.05) {
    const candidate = mix(hex, ratio);
    if (contrast(candidate, ON_BANNER) >= TARGET) return candidate;
  }
  return SHADE;
}

export interface BannerTheme {
  from: string;
  to: string;
}

export function bannerTheme(theme: HeroTheme): BannerTheme {
  return { from: readable(theme.from), to: readable(theme.to) };
}
