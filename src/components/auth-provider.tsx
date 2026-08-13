"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { isAuthConfigured } from "@/lib/supabase/config";
import { discardLegacyStorage, setUser } from "@/lib/watchlist";
import { validateEmail, validatePassword, validateUsername } from "@/lib/auth-rules";

export interface Account {
  id: string;
  email: string;
  username: string;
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
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthApi | null>(null);

export function useAuth(): AuthApi {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans <AuthProvider>.");
  return context;
}

/** Le pseudonyme est posé dans les métadonnées au moment de l'inscription. */
function toAccount(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }): Account {
  const username = user.user_metadata?.username;
  return {
    id: user.id,
    email: user.email ?? "",
    username: typeof username === "string" && username ? username : "Compte",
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

  useEffect(() => {
    // La progression de la version sans compte n'est pas reprise.
    discardLegacyStorage();

    const client = getBrowserClient();

    if (!client) {
      setUser(null, null);
      setReady(true);
      return;
    }

    let active = true;

    void client.auth.getUser().then(async ({ data, error }) => {
      if (!active) return;

      // Jeton refusé (compte supprimé, session révoquée, projet changé) : on
      // efface les cookies locaux, sinon la session morte est renvoyée à
      // chaque chargement de page et Supabase répond 403 indéfiniment.
      if (error) await client.auth.signOut({ scope: "local" }).catch(() => {});

      const next = !error && data.user ? toAccount(data.user) : null;
      setAccount(next);
      setUser(client, next?.id ?? null);
      setReady(true);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const next = session?.user ? toAccount(session.user) : null;
      setAccount(next);
      setUser(client, next?.id ?? null);
      setReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Le middleware renvoie vers l'accueil avec ce paramètre quand une route
  // privée est demandée sans session. `window.location` plutôt que
  // `useSearchParams`, qui imposerait un Suspense sur des pages statiques.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("connexion") !== "requise") return;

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

  const signOut = useCallback(async () => {
    const client = getBrowserClient();
    if (!client) return;
    await client.auth.signOut();
    setAccount(null);
    setUser(null, null);
  }, []);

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
      signOut,
    }),
    [account, ready, mode, openAuth, closeAuth, signIn, signUp, signOut],
  );

  // `AuthDialog` est monté par le layout, pas ici : il consomme `useAuth`, et
  // l'importer depuis ce fichier créerait un cycle entre les deux modules.
  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

const NOT_CONFIGURED =
  "Comptes indisponibles : les variables Supabase ne sont pas renseignées.";
