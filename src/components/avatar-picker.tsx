"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { HeroEmblem } from "@/components/illustrations/emblem";
import { Btn, Kicker } from "@/components/ui";
import type { BannerTheme } from "@/lib/banner-theme";

/** Forme allégée : la page serveur n'envoie que ce que la grille affiche. */
export interface AvatarChoice {
  slug: string;
  name: string;
  image: string | null;
  /** Dégradé du bandeau quand ce héros sert d'avatar, déjà corrigé au build. */
  banner: BannerTheme;
}

/**
 * Choix de l'avatar parmi les visuels de héros déjà en base.
 *
 * Aucun fichier n'est hébergé : on n'enregistre qu'un slug dans les métadonnées
 * du compte. Ajouter l'import d'une photo plus tard demandera Supabase Storage
 * et ne remettra pas ce composant en cause.
 */
export function AvatarPicker({
  heroes,
  open,
  onClose,
}: {
  heroes: AvatarChoice[];
  open: boolean;
  onClose: () => void;
}) {
  const { account, chooseAvatar } = useAuth();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const pick = async (slug: string | null) => {
    setBusy(slug ?? "__none__");
    setError(null);
    const message = await chooseAvatar(slug);
    setBusy(null);
    if (message) setError(message);
    else onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto bg-ink/70 px-4 py-10"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-rise w-full max-w-[860px] border-2 border-ink bg-ground"
      >
        <div className="flex items-center justify-between border-b-2 border-divider px-6 py-4">
          <div>
            <Kicker>Photo de profil</Kicker>
            <h2 id={titleId} className="mt-1.5 text-[22px] font-extrabold leading-none tracking-[-0.02em]">
              Choisissez votre héros
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="grid size-9 place-items-center border border-divider transition hover:bg-ink/7"
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>

        {error && (
          <p role="alert" className="border-b border-divider bg-accent-100 px-6 py-3 text-[13px] text-accent-800">
            {error}
          </p>
        )}

        <div className="grid max-h-[60vh] grid-cols-3 gap-4 overflow-y-auto px-6 py-6 sm:grid-cols-5 lg:grid-cols-6">
          {heroes.map((hero) => {
            const selected = account?.avatarHero === hero.slug;
            return (
              <button
                key={hero.slug}
                type="button"
                onClick={() => void pick(hero.slug)}
                disabled={busy !== null}
                aria-pressed={selected}
                className={`group flex flex-col gap-1.5 border-2 text-left transition disabled:opacity-50 ${
                  selected ? "border-accent" : "border-transparent hover:border-ink"
                }`}
              >
                <span className="relative block aspect-square w-full overflow-hidden bg-surface">
                  {hero.image ? (
                    <Image
                      src={hero.image}
                      alt=""
                      fill
                      sizes="140px"
                      className="print-bw-hover object-cover group-hover:filter-none"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center bg-neutral-300">
                      <HeroEmblem slug={hero.slug} strokeWidth={3} className="size-1/2 text-neutral-600" />
                    </span>
                  )}
                </span>
                <span className="truncate px-1 pb-1 text-[11px] font-extrabold">{hero.name}</span>
              </button>
            );
          })}
        </div>

        {account?.avatarHero && (
          <div className="border-t-2 border-divider px-6 py-4">
            <Btn tone="ghost" onClick={() => void pick(null)} disabled={busy !== null}>
              Retirer la photo
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}
