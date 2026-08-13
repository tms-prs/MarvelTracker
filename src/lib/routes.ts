/**
 * Routes réservées aux comptes. Tout le reste du site est public.
 *
 * Partagé entre le middleware, qui referme ces routes à la requête, et
 * `AuthProvider`, qui doit en sortir quand la session tombe pendant qu'on y
 * est : sans navigation, le middleware ne revoit rien et la page privée reste
 * affichée, vidée de son contenu, jusqu'au prochain chargement.
 *
 * Aucun import : le fichier est lisible aussi bien depuis le runtime edge du
 * middleware que depuis un composant client.
 */
export const PRIVATE_PREFIXES = ["/profil"];

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
