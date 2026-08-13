"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { isAuthConfigured } from "@/lib/supabase/config";
import { isPrivatePath } from "@/lib/routes";
import { discardLegacyStorage, setUser as setWatchedUser } from "@/lib/watched";
import { setUser as setWatchlistUser } from "@/lib/watchlist";
import { validateEmail, validatePassword, validateUsername } from "@/lib/auth-rules";

export interface Account {
  id: string;
  email: string;
  username: string;
  /** Slug du héros servant d'avatar, `null` tant que rien n'est choisi. */
  avatarHero: string | null;
}

export type AuthMode = "signin" | "signup";

interface AuthApi {
  account: Account | null;
  /** Faux tant que la session n'a pas été relue au chargement de la page. */
  ready: boolean;
  /** Faux quand le projet Supabase n'est pas configuré. */
  configured: boolean;
  mode: AuthMode | null;
  openAuth: (mode?: AuthMode) => void;
  closeAuth: () => void;
  /** Rendent un message d'erreur en français, ou `null` si tout s'est bien passé. */
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (username: string, email: string, password: string) => Promise<string | null>;
  /** Part chez Google ; ne rend un message que si le départ a échoué. */
  signInWithGoogle: () => Promise<string | null>;
  signOut: () => Promise<void>;
  /**
   * Erreur venue d'ailleurs que du formulaire — aujourd'hui le retour OAuth,
   * qui atterrit sur l'accueil et non dans la fenêtre. Celle-ci la reprend à
   * l'ouverture puis appelle `clearPendingError`.
   */
  pendingError: string | null;
  clearPendingError: () => void;
  /** Choisit le héros servant d'avatar, ou `null` pour revenir à l'emblème. */
  chooseAvatar: (slug: string | null) => Promise<string | null>;
  /** Change le pseudonyme. Rend un message d'erreur, ou `null` si c'est passé. */
  renameAccount: (username: string) => Promise<string | null>;
}

const AuthContext = createContext<AuthApi | null>(null);

export function useAuth(): AuthApi {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans <AuthProvider>.");
  return context;
}

/**
 * Pseudonyme et avatar vivent dans les métadonnées du compte : le premier y est
 * posé à l'inscription, le second par `chooseAvatar`. Les lire ici évite une
 * requête sur `profiles` à chaque chargement de page — cette table ne sert qu'à
 * garantir l'unicité du pseudonyme.
 */
function toAccount(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }): Account {
  const username = user.user_metadata?.username;
  const avatar = user.user_metadata?.avatar_hero;
  return {
    id: user.id,
    email: user.email ?? "",
    username: typeof username === "string" && username ? username : "Compte",
    avatarHero: typeof avatar === "string" && avatar ? avatar : null,
  };
}

/**
 * Session et fenêtre de connexion, disponibles partout.
 *
 * La session est relue côté navigateur et non dans le layout serveur : lire
 * les cookies dans le layout rendrait toutes les pages dynamiques. La
 * conséquence assumée est que « Ma liste » apparaît juste après l'hydratation
 * plutôt que dans le HTML initial ; la protection de la route, elle, est bien
 * côté serveur, dans `src/middleware.ts`.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<AuthMode | null>(null);
  const [pendingError, setPendingError] = useState<string | null>(null);

  // L'écoute de session ne s'abonne qu'une fois ; la page courante, elle,
  // change à chaque navigation. Elle est donc lue dans une ref au moment où
  // l'événement arrive, plutôt que mise en dépendance de l'effet.
  const router = useRouter();
  const pathname = usePathname();
  const location = useRef({ router, pathname });
  useEffect(() => {
    location.current = { router, pathname };
  }, [router, pathname]);

  useEffect(() => {
    // La progression de la version sans compte n'est pas reprise.
    discardLegacyStorage();

    const client = getBrowserClient();

    // Les deux stores suivent la session : ils se chargent à la connexion et
    // se vident à la déconnexion.
    const attach = (id: string | null) => {
      setWatchedUser(client, id);
      setWatchlistUser(client, id);
    };

    if (!client) {
      attach(null);
      setReady(true);
      return;
    }

    let active = true;

    // Le pseudonyme d'un compte Google est posé dans les métadonnées par le
    // trigger `handle_new_user`, donc *après* que Supabase a émis le premier
    // jeton : celui-ci peut ne pas le porter. On en redemande un neuf, une
    // seule fois, plutôt que d'afficher « Compte » pendant son heure de vie.
    let repaired = false;
    const repairMissingUsername = (metadata: Record<string, unknown> | undefined) => {
      if (repaired || typeof metadata?.username === "string") return;
      repaired = true;
      void client.auth.refreshSession();
    };

    void client.auth.getUser().then(async ({ data, error }) => {
      if (!active) return;

      // Jeton refusé (compte supprimé, session révoquée, projet changé) : on
      // efface les cookies locaux, sinon la session morte est renvoyée à
      // chaque chargement de page et Supabase répond 403 indéfiniment.
      if (error) await client.auth.signOut({ scope: "local" }).catch(() => {});

      const next = !error && data.user ? toAccount(data.user) : null;
      setAccount(next);
      attach(next?.id ?? null);
      setReady(true);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const next = session?.user ? toAccount(session.user) : null;
      setAccount(next);
      attach(next?.id ?? null);
      setReady(true);
      if (session?.user) repairMissingUsername(session.user.user_metadata);

      // Plus de session alors qu'on est sur une route privée : déconnexion
      // explicite, jeton expiré ou session révoquée ailleurs. Le middleware ne
      // peut rien ici — il ne s'exécute qu'à la requête suivante — donc c'est
      // au client de sortir, sans quoi la page reste affichée et vide.
      // `replace` et non `push` : le retour arrière ne doit pas y ramener.
      if (!next && isPrivatePath(location.current.pathname)) {
        location.current.router.replace("/");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Deux renvois vers l'accueil passent par ce paramètre : le middleware quand
  // une route privée est demandée sans session, et `/auth/callback` quand le
  // retour de Google a échoué. `window.location` plutôt que `useSearchParams`,
  // qui imposerait un Suspense sur des pages statiques.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("connexion");
    if (reason !== "requise" && reason !== "echec") return;

    if (reason === "echec") {
      setPendingError("La connexion avec Google n'a pas abouti. Réessayez.");
    }
    setMode("signin");
    params.delete("connexion");
    const search = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search ? `?${search}` : ""}`,
    );
  }, []);

  const openAuth = useCallback((next: AuthMode = "signin") => setMode(next), []);
  const closeAuth = useCallback(() => setMode(null), []);

  const signIn = useCallback(async (email: string, password: string) => {
    const client = getBrowserClient();
    if (!client) return NOT_CONFIGURED;

    const { error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (!error) return null;

    if (/invalid login credentials/i.test(error.message)) {
      return "E-mail ou mot de passe incorrect.";
    }
    if (/email not confirmed/i.test(error.message)) {
      return "Cette adresse e-mail n'a pas encore été confirmée.";
    }
    if (/rate limit|too many/i.test(error.message)) {
      return "Trop de tentatives. Réessayez dans quelques minutes.";
    }
    console.error("Connexion refusée par Supabase :", error.message);
    return "La connexion a échoué. Réessayez.";
  }, []);

  const signUp = useCallback(async (username: string, email: string, password: string) => {
    const client = getBrowserClient();
    if (!client) return NOT_CONFIGURED;

    const invalid =
      validateUsername(username) ??
      validateEmail(email) ??
      validatePassword(password, { username, email });
    if (invalid) return invalid;

    const pseudo = username.trim();

    // Vérifié avant l'inscription pour rendre « déjà pris » plutôt qu'une
    // erreur de base opaque venue du trigger.
    const { data: available, error: lookup } = await client.rpc("username_available", {
      candidate: pseudo,
    });
    if (lookup) {
      console.error("Vérification du pseudonyme impossible :", lookup.message);
      return "Impossible de vérifier ce pseudonyme. Le schéma SQL est-il bien installé ?";
    }
    if (available === false) return "Ce pseudonyme est déjà pris.";

    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username: pseudo } },
    });

    if (error) {
      if (/already registered|already exists/i.test(error.message)) {
        return "Un compte existe déjà avec cette adresse e-mail.";
      }
      // Le trigger `handle_new_user` a échoué : en pratique, collision de
      // pseudonyme entre la vérification ci-dessus et l'insertion.
      if (/database error/i.test(error.message)) {
        return "Ce pseudonyme vient d'être pris. Choisissez-en un autre.";
      }
      if (/password/i.test(error.message)) {
        return "Mot de passe refusé : il ne respecte pas les exigences du serveur.";
      }
      if (/rate limit|too many/i.test(error.message)) {
        return "Trop de tentatives. Réessayez dans quelques minutes.";
      }
      console.error("Inscription refusée par Supabase :", error.message);
      return "L'inscription a échoué. Réessayez.";
    }

    // Pas de session alors qu'il n'y a pas d'erreur : la confirmation d'e-mail
    // est restée active dans le projet Supabase.
    if (!data.session) {
      return "Compte créé. Confirmez l'e-mail reçu avant de vous connecter.";
    }

    return null;
  }, []);

  /**
   * Connexion Google. Il n'y a pas d'inscription séparée : Supabase crée le
   * compte au premier retour, et le trigger `handle_new_user` lui fabrique un
   * pseudonyme puisque le formulaire n'en a pas demandé.
   *
   * `redirectTo` repasse par `/auth/callback`, qui échange le code contre une
   * session avant de ramener l'utilisateur là où il avait cliqué.
   */
  const signInWithGoogle = useCallback(async () => {
    const client = getBrowserClient();
    if (!client) return NOT_CONFIGURED;

    const next = `${window.location.pathname}${window.location.search}`;
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        // Sans ça, un navigateur déjà connecté à un compte Google enchaîne
        // sans jamais laisser le choix du compte.
        queryParams: { prompt: "select_account" },
      },
    });

    if (error) {
      console.error("Départ vers Google impossible :", error.message);
      if (/provider is not enabled/i.test(error.message)) {
        return "La connexion Google n'est pas activée sur ce projet Supabase.";
      }
      return "La connexion avec Google a échoué. Réessayez.";
    }
    return null;
  }, []);

  const signOut = useCallback(async () => {
    const client = getBrowserClient();
    if (!client) return;
    await client.auth.signOut();
    setAccount(null);
    setWatchedUser(null, null);
    setWatchlistUser(null, null);
    // `onAuthStateChange` s'en charge aussi, mais on ne fait pas dépendre la
    // sortie d'une route privée d'un événement : la répétition est sans effet.
    if (isPrivatePath(location.current.pathname)) location.current.router.replace("/");
  }, []);

  /**
   * Enregistre le héros choisi comme avatar. Passe par les métadonnées du
   * compte : `onAuthStateChange` renvoie ensuite un événement `USER_UPDATED`,
   * donc l'affichage se met à jour sans requête ni rechargement.
   */
  const chooseAvatar = useCallback(async (slug: string | null) => {
    const client = getBrowserClient();
    if (!client) return NOT_CONFIGURED;

    const { data, error } = await client.auth.updateUser({ data: { avatar_hero: slug } });
    if (error) {
      console.error("Avatar non enregistré :", error.message);
      return "L'avatar n'a pas pu être enregistré.";
    }
    if (data.user) setAccount(toAccount(data.user));
    return null;
  }, []);

  const clearPendingError = useCallback(() => setPendingError(null), []);

  /**
   * Renomme le compte. Deux écritures dans cet ordre, et pas l'inverse :
   * `profiles` porte l'unicité (index unique sur `lower(username)`), donc
   * c'est elle qui doit refuser en premier ; les métadonnées, elles,
   * accepteraient n'importe quoi et laisseraient l'écran mentir sur ce que la
   * base contient vraiment.
   */
  const renameAccount = useCallback(
    async (raw: string) => {
      const client = getBrowserClient();
      if (!client) return NOT_CONFIGURED;
      if (!account) return "Vous n'êtes plus connecté.";

      const invalid = validateUsername(raw);
      if (invalid) return invalid;

      const pseudo = raw.trim();
      if (pseudo === account.username) return null;

      const { error: table } = await client
        .from("profiles")
        .update({ username: pseudo })
        .eq("id", account.id);

      if (table) {
        // 23505 : l'index unique a parlé. Inutile d'interroger
        // `username_available` avant — deux inscriptions simultanées passeraient
        // la vérification et l'une des deux échouerait quand même ici.
        if (table.code === "23505") return "Ce pseudonyme est déjà pris.";
        if (table.code === "23514") return "Ce pseudonyme n'a pas un format valide.";
        console.error("Pseudonyme non enregistré :", table.message);
        return "Le pseudonyme n'a pas pu être enregistré.";
      }

      const { data, error } = await client.auth.updateUser({ data: { username: pseudo } });
      if (error) {
        // La table est déjà à jour : le nom est bien réservé, seul l'affichage
        // retarde, et il se remettra d'aplomb au prochain jeton.
        console.error("Métadonnées non mises à jour :", error.message);
        return "Pseudonyme enregistré, mais l'affichage n'a pas suivi. Rechargez la page.";
      }

      if (data.user) setAccount(toAccount(data.user));
      return null;
    },
    [account],
  );

  const api = useMemo<AuthApi>(
    () => ({
      account,
      ready,
      configured: isAuthConfigured,
      mode,
      openAuth,
      closeAuth,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      pendingError,
      clearPendingError,
      chooseAvatar,
      renameAccount,
    }),
    [
      account,
      ready,
      mode,
      openAuth,
      closeAuth,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      pendingError,
      clearPendingError,
      chooseAvatar,
      renameAccount,
    ],
  );

  // `AuthDialog` est monté par le layout, pas ici : il consomme `useAuth`, et
  // l'importer depuis ce fichier créerait un cycle entre les deux modules.
  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

const NOT_CONFIGURED =
  "Comptes indisponibles : les variables Supabase ne sont pas renseignées.";
