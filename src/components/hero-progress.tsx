"use client";

import { useAuth } from "@/components/auth-provider";
import { Btn, Kicker, Meter } from "@/components/ui";
import { useWatchlist } from "@/hooks/use-watchlist";

/** Compteur « œuvres de ce héros déjà vues », dans la palette de sa fiche. */
export function HeroProgress({ ids, name }: { ids: readonly string[]; name: string }) {
  const { countIn, markMany, ready } = useWatchlist();
  const { account, openAuth } = useAuth();

  const signedIn = Boolean(account);
  const seen = ready && signedIn ? countIn(ids) : 0;
  const percent = ids.length ? Math.round((seen / ids.length) * 100) : 0;

  // Sans compte, les deux boutons servent d'entrée dans la connexion plutôt
  // que d'écrire une progression qui n'irait nulle part.
  const mark = (watched: boolean) => {
    if (!signedIn) {
      openAuth("signin");
      return;
    }
    markMany(ids, watched);
  };

  return (
    <div className="max-w-[420px]">
      <Kicker className="mb-5">Votre progression sur {name}</Kicker>
      <div className="flex items-end justify-between gap-4">
        <p className="stat-num">
          {seen}
          <span className="text-neutral-600"> / {ids.length}</span>
        </p>
        <p className="kicker text-neutral-700">{percent} %</p>
      </div>
      <Meter percent={percent} label={`Progression sur ${name}`} className="mt-4" />
      <div className="mt-3 flex gap-4">
        <Btn tone="ghost" onClick={() => mark(true)}>
          Tout cocher
        </Btn>
        <Btn tone="ghost" onClick={() => mark(false)}>
          Tout décocher
        </Btn>
      </div>
      {!signedIn && (
        <p className="mt-3 text-[11px] leading-relaxed text-neutral-600">
          Connectez-vous pour suivre ce que vous avez vu.
        </p>
      )}
    </div>
  );
}
