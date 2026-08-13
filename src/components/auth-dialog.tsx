"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useAuth, type AuthMode } from "@/components/auth-provider";
import { Btn, Kicker } from "@/components/ui";
import { PASSWORD_MIN, passwordChecks } from "@/lib/auth-rules";

const FIELD =
  "min-h-10 w-full border border-divider bg-surface px-3 py-2 text-sm caret-accent outline-none transition placeholder:text-neutral-600 hover:border-ink/45 focus-visible:border-accent focus-visible:outline-offset-0";

/**
 * Fenêtre de connexion / inscription. Montée une seule fois par le layout et
 * ouverte depuis n'importe où via `useAuth().openAuth()` — notamment par
 * `WatchToggle` quand un visiteur non connecté tente de cocher une œuvre.
 *
 * Fidèle au système : angles droits, filet de 2px, tout aligné à gauche.
 */
export function AuthDialog() {
  const { mode, closeAuth, openAuth, signIn, signUp, configured } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const firstField = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const open = mode !== null;

  // Remise à zéro à chaque ouverture : pas de mot de passe qui traîne dans un
  // champ démonté, pas d'erreur de la tentative précédente.
  useEffect(() => {
    if (!open) return;
    setError(null);
    setNotice(null);
    setPassword("");
    firstField.current?.focus();
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAuth();
    };
    window.addEventListener("keydown", onKeyDown);
    // Empêche l'arrière-plan de défiler sous la fenêtre.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, closeAuth]);

  if (!open) return null;

  const isSignUp = mode === "signup";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError(null);
    setNotice(null);

    const message = isSignUp
      ? await signUp(username, email, password)
      : await signIn(email, password);

    setBusy(false);

    if (!message) {
      closeAuth();
      setUsername("");
      setEmail("");
      setPassword("");
      return;
    }

    // Cas particulier : le compte est créé mais l'e-mail doit être confirmé.
    if (/confirmez/i.test(message)) setNotice(message);
    else setError(message);
  };

  const switchTo = (next: AuthMode) => {
    setError(null);
    setNotice(null);
    openAuth(next);
  };

  return (
    <div
      className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto bg-ink/70 px-4 py-10 sm:items-center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAuth();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-rise w-full max-w-[420px] border-2 border-ink bg-ground"
      >
        {/* ── En-tête : onglets et fermeture ───────────────────────── */}
        <div className="flex items-stretch border-b-2 border-divider">
          {(
            [
              { id: "signin", label: "Connexion" },
              { id: "signup", label: "Créer un compte" },
            ] as { id: AuthMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTo(tab.id)}
              aria-pressed={mode === tab.id}
              className={`flex-1 border-r border-divider px-4 py-3 text-[13px] font-extrabold transition last:border-r-0 ${
                mode === tab.id ? "bg-accent text-ground" : "hover:bg-ink/7"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={closeAuth}
            aria-label="Fermer"
            className="grid w-11 place-items-center border-l border-divider transition hover:bg-ink/7"
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-5 px-6 py-7">
          <div>
            <Kicker className="mb-3">{isSignUp ? "Nouveau compte" : "Votre compte"}</Kicker>
            <h2 id={titleId} className="text-[26px] font-extrabold leading-[1.05] tracking-[-0.03em]">
              {isSignUp ? "Votre liste, à vous seul." : "Reprendre où vous en étiez."}
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-neutral-700">
              {isSignUp
                ? "Pseudonyme, e-mail et mot de passe. Votre progression reste privée."
                : "Connectez-vous pour retrouver votre progression."}
            </p>
          </div>

          {!configured && (
            <p className="border-l-4 border-accent bg-accent-100 px-3 py-2.5 text-[13px] text-accent-800">
              Les comptes ne sont pas configurés sur cette installation.
            </p>
          )}

          {isSignUp && (
            <label className="flex flex-col gap-1.5">
              <span className="kicker text-neutral-700">Pseudonyme</span>
              <input
                ref={firstField}
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="tony_stark"
                className={FIELD}
                required
              />
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="kicker text-neutral-700">Adresse e-mail</span>
            <input
              ref={isSignUp ? undefined : firstField}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="vous@exemple.fr"
              className={FIELD}
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="kicker text-neutral-700">Mot de passe</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={isSignUp ? PASSWORD_MIN : undefined}
              className={FIELD}
              required
            />
          </label>

          {isSignUp && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
              {passwordChecks(password).map((check) => (
                <li
                  key={check.label}
                  className={`flex items-center gap-1.5 text-[11px] ${
                    check.ok ? "text-accent" : "text-neutral-600"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`size-2 shrink-0 ${check.ok ? "bg-accent" : "bg-neutral-400"}`}
                  />
                  {check.label}
                </li>
              ))}
            </ul>
          )}

          {error && (
            <p role="alert" className="border-l-4 border-accent bg-accent-100 px-3 py-2.5 text-[13px] text-accent-800">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="border-l-4 border-divider bg-surface px-3 py-2.5 text-[13px] text-neutral-800">
              {notice}
            </p>
          )}

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={busy || !configured}
              className="inline-flex items-center gap-1.5 bg-accent px-5 py-3 text-sm font-extrabold leading-tight text-ground transition hover:bg-accent-600 active:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {busy ? "Un instant…" : isSignUp ? "Créer mon compte" : "Se connecter"}
            </button>
            <Btn tone="ghost" onClick={() => switchTo(isSignUp ? "signin" : "signup")}>
              {isSignUp ? "J'ai déjà un compte" : "Créer un compte"}
            </Btn>
          </div>

          {isSignUp && (
            <p className="text-[11px] leading-relaxed text-neutral-600">
              L&apos;e-mail sert uniquement d&apos;identifiant de connexion. Aucun envoi, aucun
              partage.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
