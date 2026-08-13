"use client";

import { useMemo, useState } from "react";
import { Btn } from "@/components/ui";
import { ProfileBanner } from "@/components/profile-banner";
import { WorkStrip } from "@/components/work-strip";
import type { AvatarChoice } from "@/components/avatar-picker";
import { useWatched } from "@/hooks/use-watched";
import { useWatchlist } from "@/hooks/use-watchlist";
import { RELEASED_WORKS } from "@/data/catalog";
import { getMedia } from "@/lib/media";

/**
 * Page Profil : le bandeau rouge (avatar + quatre chiffres), puis trois
 * rangées d'affiches.
 *
 * Le bandeau est monté ici, et pas par la page, parce que ses chiffres sortent
 * des mêmes listes que les rangées — les calculer une seconde fois dans le
 * bandeau ferait deux passes sur le catalogue pour le même résultat.
 *
 * Le classement d'une œuvre est exclusif, dans cet ordre : vue → watchlist →
 * à voir. Une œuvre cochée quitte donc la watchlist à l'affichage sans que sa
 * ligne soit supprimée, si bien que la décocher l'y ramène.
 */
export function Profile({ heroes }: { heroes: AvatarChoice[] }) {
  const { watched, ready, error, reset } = useWatched();
  const { saved, error: savedError } = useWatchlist();
  const [confirming, setConfirming] = useState(false);

  const seenWorks = useMemo(
    () =>
      RELEASED_WORKS.filter((work) => work.id in watched).sort(
        (a, b) => (watched[b.id] ?? 0) - (watched[a.id] ?? 0),
      ),
    [watched],
  );

  const savedWorks = useMemo(
    () => RELEASED_WORKS.filter((work) => saved.has(work.id) && !(work.id in watched)),
    [saved, watched],
  );

  const toWatch = useMemo(
    () =>
      RELEASED_WORKS.filter((work) => !(work.id in watched) && !saved.has(work.id)).sort(
        (a, b) => a.release - b.release,
      ),
    [watched, saved],
  );

  const total = RELEASED_WORKS.length;
  const seen = ready ? seenWorks.length : 0;
  const percent = total ? Math.round((seen / total) * 100) : 0;

  const minutesWatched = useMemo(
    () =>
      seenWorks.reduce((minutes, work) => {
        // 45 min par épisode et 2 h par film quand TMDB n'a pas fourni la durée.
        if (work.kind === "serie") return minutes + (work.episodes ?? 0) * 45;
        return minutes + (getMedia(work.id)?.runtime ?? 120);
      }, 0),
    [seenWorks],
  );

  // Tant que la table n'est pas relue, les chiffres restent en attente : les
  // afficher à zéro puis les voir bondir se lirait comme une progression perdue.
  const stats = [
    { value: ready ? `${seen} / ${total}` : "—", label: "œuvres vues" },
    { value: ready ? `${percent} %` : "—", label: "de l'univers couvert" },
    { value: ready ? `${Math.round(minutesWatched / 60)} h` : "—", label: "de visionnage cumulé" },
    { value: ready ? total - seen : "—", label: "restent à voir" },
  ];

  const failure = error ?? savedError;

  return (
    <div className="flex flex-col">
      <ProfileBanner heroes={heroes} stats={stats} />

      {failure && (
        <p
          role="alert"
          className="border-b-2 border-divider bg-accent-100 px-5 py-3 text-sm text-accent-800 sm:px-10"
        >
          {failure} Vérifiez votre connexion, puis rechargez la page.
        </p>
      )}

      {!ready && (
        <p className="px-5 py-16 text-sm text-neutral-700 sm:px-10">Chargement de votre profil…</p>
      )}

      {ready && (
        <>
          <WorkStrip
            title="À voir"
            works={toWatch}
            savable
            empty="Rien ne manque à l'appel : tout est vu ou mis de côté."
          />

          <WorkStrip
            title="Déjà vues"
            works={seenWorks}
            empty="Rien de coché pour l'instant. Cochez une affiche pour commencer."
          />

          <WorkStrip
            title="Watchlist"
            works={savedWorks}
            savable
            empty="Votre watchlist est vide. Utilisez le signet sur une affiche de « À voir » pour mettre une œuvre de côté."
          />

          {/* ── Réinitialisation ─────────────────────────────────── */}
          {seenWorks.length > 0 && (
            <section className="flex flex-wrap items-center gap-4 border-t-2 border-divider px-5 py-6 sm:px-10">
              {confirming ? (
                <>
                  <span className="text-sm text-neutral-700">Effacer toute la progression ?</span>
                  <Btn
                    tone="primary"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => {
                      reset();
                      setConfirming(false);
                    }}
                  >
                    Confirmer
                  </Btn>
                  <Btn
                    tone="secondary"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => setConfirming(false)}
                  >
                    Annuler
                  </Btn>
                </>
              ) : (
                <Btn tone="ghost" onClick={() => setConfirming(true)}>
                  Réinitialiser ma progression
                </Btn>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
