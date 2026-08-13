/**
 * Règles de saisie des comptes, partagées par le formulaire et la base.
 *
 * Ce fichier ne sécurise rien à lui seul : il donne un message utile avant
 * l'aller-retour réseau. Les garanties réelles sont ailleurs — contrainte
 * `profiles_username_format` et index unique pour le pseudonyme, réglages
 * « Password Requirements » du projet Supabase pour le mot de passe.
 * Garder les deux alignés : si vous durcissez ici, durcissez là-bas.
 */

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 24;
export const PASSWORD_MIN = 12;

/** Doit rester identique à la contrainte CHECK de `public.profiles`. */
const USERNAME_PATTERN = /^[A-Za-z0-9_-]+$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** Mots de passe si courants qu'ils tombent au premier essai d'une attaque. */
const BANNED = [
  "motdepasse",
  "password",
  "azertyuiop",
  "qwertyuiop",
  "123456789",
  "marveltracker",
  "avengers",
  "spiderman",
  "ironman",
];

export function validateUsername(raw: string): string | null {
  const value = raw.trim();
  if (!value) return "Choisissez un pseudonyme.";
  if (value.length < USERNAME_MIN) return `Au moins ${USERNAME_MIN} caractères.`;
  if (value.length > USERNAME_MAX) return `Au plus ${USERNAME_MAX} caractères.`;
  if (!USERNAME_PATTERN.test(value)) {
    return "Lettres, chiffres, tiret et tiret bas uniquement.";
  }
  return null;
}

export function validateEmail(raw: string): string | null {
  const value = raw.trim();
  if (!value) return "Indiquez votre adresse e-mail.";
  if (!EMAIL_PATTERN.test(value)) return "Cette adresse e-mail ne semble pas valide.";
  return null;
}

export interface PasswordCheck {
  label: string;
  ok: boolean;
}

/** Les critères, tels qu'affichés sous le champ pendant la frappe. */
export function passwordChecks(password: string): PasswordCheck[] {
  return [
    { label: `${PASSWORD_MIN} caractères minimum`, ok: password.length >= PASSWORD_MIN },
    { label: "Une minuscule", ok: /[a-z]/.test(password) },
    { label: "Une majuscule", ok: /[A-Z]/.test(password) },
    { label: "Un chiffre", ok: /\d/.test(password) },
  ];
}

/**
 * Refuse aussi ce qui passe les critères mais reste devinable : le pseudonyme
 * ou la partie locale de l'e-mail réutilisés comme mot de passe.
 */
export function validatePassword(
  password: string,
  context: { username?: string; email?: string } = {},
): string | null {
  if (!password) return "Choisissez un mot de passe.";

  const failed = passwordChecks(password).find((check) => !check.ok);
  if (failed) return `Mot de passe trop faible : ${failed.label.toLowerCase()}.`;

  const lowered = password.toLowerCase();

  if (BANNED.some((banned) => lowered.includes(banned))) {
    return "Ce mot de passe est trop courant.";
  }

  const username = context.username?.trim().toLowerCase();
  if (username && username.length >= 3 && lowered.includes(username)) {
    return "Le mot de passe ne doit pas contenir votre pseudonyme.";
  }

  const local = context.email?.trim().toLowerCase().split("@")[0];
  if (local && local.length >= 3 && lowered.includes(local)) {
    return "Le mot de passe ne doit pas contenir votre adresse e-mail.";
  }

  return null;
}
