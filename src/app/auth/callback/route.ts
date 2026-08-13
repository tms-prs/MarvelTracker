import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isAuthConfigured } from "@/lib/supabase/config";

/**
 * Retour de Google (ou de tout autre fournisseur OAuth).
 *
 * Supabase renvoie un `code` à usage unique ; c'est ici qu'il est échangé
 * contre une session, côté serveur, parce que c'est le serveur qui doit poser
 * les cookies que `src/middleware.ts` rafraîchira ensuite. Le vérificateur PKCE
 * est lui aussi dans un cookie, posé par le client navigateur avant la
 * redirection — d'où l'échange possible sans état partagé.
 *
 * C'est le seul gestionnaire de route du projet : il ne rend aucune page et ne
 * remet donc pas en cause la génération statique du reste du site.
 */
export const dynamic = "force-dynamic";

/**
 * N'accepte qu'un chemin interne. Sans ce filtre, `?next=https://…` ferait de
 * cette route une redirection ouverte utilisable pour du hameçonnage.
 */
function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  // Derrière Vercel, `request.url` porte l'hôte interne : rediriger dessus
  // sortirait l'utilisateur du domaine public.
  const forwardedHost = request.headers.get("x-forwarded-host");
  const base =
    process.env.NODE_ENV === "development" || !forwardedHost
      ? origin
      : `https://${forwardedHost}`;

  const failed = new URL("/?connexion=echec", base);
  const code = searchParams.get("code");

  if (!isAuthConfigured || !code) return NextResponse.redirect(failed);

  const store = await cookies();
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        for (const { name, value, options } of list) store.set(name, value, options);
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Échange du code OAuth impossible :", error.message);
    return NextResponse.redirect(failed);
  }

  return NextResponse.redirect(new URL(safeNext(searchParams.get("next")), base));
}
