"use client";

import { useAuth } from "@/components/auth-provider";
import { useWatchlist } from "@/hooks/use-watchlist";

interface WatchToggleProps {
  id: string;
  title: string;
  /**
   * `button` : libellé « Vu / À voir ».
   * `icon` : carré coché, posé sur une affiche.
   * `marker` : le repère de 18px de la ligne de visionnage.
   */
  variant?: "button" | "icon" | "marker";
  disabled?: boolean;
}

/**
 * Case « vu / pas vu » branchée sur la liste du compte connecté.
 *
 * Elle reste visible et cliquable sans compte : le clic ouvre alors la fenêtre
 * de connexion au lieu de cocher. Rien n'est enregistré localement, donc un
 * visiteur non connecté voit toujours toutes les cases décochées.
 */
export function WatchToggle({ id, title, variant = "button", disabled }: WatchToggleProps) {
  const { isWatched, toggle, ready } = useWatchlist();
  const { account, openAuth } = useAuth();

  const signedIn = Boolean(account);
  const watched = ready && signedIn && isWatched(id);

  const label = !signedIn
    ? `Se connecter pour suivre ${title}`
    : watched
      ? `Marquer ${title} comme non vu`
      : `Marquer ${title} comme vu`;

  const onClick = () => {
    if (!signedIn) {
      openAuth("signin");
      return;
    }
    toggle(id);
  };

  const shared =
    "shrink-0 transition disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  if (variant === "marker") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={watched}
        aria-label={label}
        title={label}
        className={`${shared} size-[18px] border-2 ${
          watched ? "border-accent bg-accent" : "border-ink bg-ground hover:bg-accent-200"
        }`}
      />
    );
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={watched}
        aria-label={label}
        title={label}
        className={`${shared} grid size-6 place-items-center border-2 ${
          watched
            ? "border-accent bg-accent text-ground"
            : "border-ground/80 bg-ink/45 text-ground hover:border-accent hover:bg-accent"
        }`}
      >
        {watched ? <CheckIcon /> : <PlusIcon />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={watched}
      title={label}
      className={`${shared} inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] ${
        watched
          ? "border-accent bg-accent text-ground"
          : "border-divider text-neutral-700 hover:border-accent hover:text-accent"
      }`}
    >
      {watched ? <CheckIcon /> : <PlusIcon />}
      {watched ? "Vu" : "À voir"}
    </button>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-3" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-3" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden>
      <path d="M4 10.5 8 15l8-10" />
    </svg>
  );
}
