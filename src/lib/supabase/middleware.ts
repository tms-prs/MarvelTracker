import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isAuthConfigured } from "./config";

/** Routes réservées aux comptes. Tout le reste du site est public. */
const PRIVATE_PREFIXES = ["/ma-liste"];

/**
 * Rafraîchit la session à chaque navigation et referme les routes privées.
 *
 * Deux raisons d'être côté middleware plutôt que dans une page :
 *   1. le jeton d'accès expire au bout d'une heure ; c'est ici qu'on le
 *      renouvelle et qu'on repose les cookies, sinon la liste se vide seule ;
 *   2. lire la session dans le layout rendrait *toutes* les pages dynamiques
 *      et ferait perdre la génération statique du catalogue et des fiches.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  // Sans projet Supabase, on ne bloque rien : le site reste consultable.
  if (!isAuthConfigured) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => {
        for (const { name, value } of cookies) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookies) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // `getUser()` et pas `getSession()` : seul le premier revalide le jeton
  // auprès de Supabase, et c'est lui qui déclenche le rafraîchissement.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPrivate = PRIVATE_PREFIXES.some(
    (prefix) =>
      request.nextUrl.pathname === prefix || request.nextUrl.pathname.startsWith(`${prefix}/`),
  );

  if (isPrivate && !user) {
    const home = request.nextUrl.clone();
    home.pathname = "/";
    home.search = "";
    // Indique à l'accueil d'ouvrir la fenêtre de connexion.
    home.searchParams.set("connexion", "requise");
    return NextResponse.redirect(home);
  }

  return response;
}
