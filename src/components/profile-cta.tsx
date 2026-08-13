"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-provider";

const STYLE =
  "shrink-0 bg-ground px-5 py-3.5 text-sm font-extrabold text-accent no-underline transition hover:bg-ink hover:text-ground";

/**
 * Appel à l'action de l'affiche finale de l'accueil. Mène au profil quand on
 * est connecté, ouvre la fenêtre d'inscription sinon — plutôt que d'envoyer
 * sur une route que le middleware renverrait aussitôt vers l'accueil.
 */
export function ProfileCta() {
  const { account, openAuth } = useAuth();

  if (account) {
    return (
      <Link href="/profil" className={STYLE}>
        Ouvrir mon profil
      </Link>
    );
  }

  return (
    <button type="button" onClick={() => openAuth("signup")} className={STYLE}>
      Créer mon compte
    </button>
  );
}
