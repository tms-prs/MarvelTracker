"use client";

import { Poster } from "@/components/poster";
import { WatchToggle } from "@/components/watch-toggle";
import { Kicker } from "@/components/ui";
import { WorkTrigger } from "@/components/work-dialog";
import { useWatchlist } from "@/hooks/use-watchlist";
import type { Work } from "@/data/types";

/**
 * Rangée d'affiches à défilement horizontal, une par section du profil.
 *
 * Le défilement latéral plutôt qu'une grille : avec près de quarante œuvres à
 * voir, une grille rendrait la page interminable, ce que l'on vient justement
 * de corriger ailleurs.
 */
export function WorkStrip({
  title,
  works,
  empty,
  savable,
}: {
  title: string;
  works: readonly Work[];
  /** Message affiché quand la rangée est vide. */
  empty: string;
  /** Affiche le bouton signet « mettre dans la watchlist ». */
  savable?: boolean;
}) {
  return (
    <section className="border-b-2 border-divider px-5 py-9 last:border-b-0 sm:px-10">
      <div className="mb-5 flex items-baseline justify-between gap-6">
        <h2 className="text-[22px] font-extrabold leading-none tracking-[-0.03em]">{title}</h2>
        <Kicker tone="muted">{works.length}</Kicker>
      </div>

      {works.length === 0 ? (
        <p className="text-sm text-neutral-700">{empty}</p>
      ) : (
        // `overflow-x-auto` sur cette seule bande : le corps de page ne défile
        // jamais horizontalement, c'est une règle du système.
        <ul className="-mx-1 flex gap-5 overflow-x-auto px-1 pb-2">
          {works.map((work) => (
            <StripCard key={work.id} work={work} savable={savable} />
          ))}
        </ul>
      )}
    </section>
  );
}

function StripCard({ work, savable }: { work: Work; savable?: boolean }) {
  const { isSaved, toggle, ready } = useWatchlist();
  const saved = ready && isSaved(work.id);

  return (
    <li className="group w-[140px] shrink-0 sm:w-[160px]">
      <div className="relative aspect-2/3 border-2 border-transparent bg-surface transition group-hover:border-accent">
        <div className="print-bw-hover absolute inset-0 group-hover:filter-none">
          <Poster work={work} sizes="160px" />
        </div>

        {/* Ouvre la fiche : calque sous les deux boutons d'état, qui gardent
            la priorité au clic. */}
        <WorkTrigger work={work} className="absolute inset-0 z-10" />

        <span className="absolute right-1.5 top-1.5 z-20 flex flex-col gap-1.5">
          <WatchToggle id={work.id} title={work.title} variant="icon" disabled={work.upcoming} />
          {savable && (
            <button
              type="button"
              onClick={() => toggle(work.id)}
              aria-pressed={saved}
              aria-label={
                saved ? `Retirer ${work.title} de la watchlist` : `Ajouter ${work.title} à la watchlist`
              }
              title={saved ? "Retirer de la watchlist" : "Ajouter à la watchlist"}
              // Jaune une fois dans la watchlist, comme le rouge dit « vu » sur
              // la case voisine. L'encre par-dessus, pas le fond clair : le
              // contraste du blanc sur ce jaune est insuffisant.
              className={`grid size-6 place-items-center border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                saved
                  ? "border-bookmark bg-bookmark text-ink"
                  : "border-ground/80 bg-ink/45 text-ground hover:border-bookmark hover:bg-bookmark hover:text-ink"
              }`}
            >
              {/* Signet plein une fois mis de côté, creux sinon : l'état reste
                  lisible même pour un œil qui ne distingue pas les deux teintes. */}
              <svg
                viewBox="0 0 20 20"
                className="size-3"
                fill={saved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M5 3h10v14l-5-4-5 4z" />
              </svg>
            </button>
          )}
        </span>

        {work.upcoming && (
          <span className="kicker pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-ink px-2 py-1 text-ground">
            À venir
          </span>
        )}
      </div>

      <h3 className="mt-2.5 text-[13px] font-extrabold leading-[1.2] tracking-[-0.01em]">
        <WorkTrigger work={work} className="transition hover:text-accent">
          {work.title}
        </WorkTrigger>
      </h3>
      <p className="kicker mt-1 text-neutral-700">{work.year}</p>
    </li>
  );
}
