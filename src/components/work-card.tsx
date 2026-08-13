import { Poster } from "@/components/poster";
import { WatchToggle } from "@/components/watch-toggle";
import { runtimeLabel } from "@/lib/media";
import type { Work } from "@/data/types";

const KIND_LABEL: Record<Work["kind"], string> = {
  film: "Film",
  serie: "Série",
  special: "Spécial",
};

interface WorkCardProps {
  work: Work;
  /** Numéro affiché en surimpression (rang dans l'ordre choisi). */
  index?: number;
  priority?: boolean;
}

/**
 * Carte d'œuvre : rien ne flotte, aucun fond, aucun arrondi. L'affiche
 * s'imprime en noir et blanc et retrouve ses couleurs au survol.
 */
export function WorkCard({ work, index, priority }: WorkCardProps) {
  const duration = work.kind === "serie" ? `${work.episodes ?? "?"} ép.` : runtimeLabel(work.id);

  return (
    <article className="group flex flex-col gap-3">
      <div className="relative aspect-2/3 border-2 border-transparent bg-surface transition group-hover:border-accent">
        <div className="print-bw-hover absolute inset-0 group-hover:filter-none">
          <Poster
            work={work}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 200px"
            priority={priority}
          />
        </div>

        {index !== undefined && (
          <span className="absolute left-0 top-0 grid min-w-7 place-items-center bg-accent px-1.5 py-0.5 text-xs font-extrabold text-ground">
            {index}
          </span>
        )}

        <span className="absolute right-1.5 top-1.5">
          <WatchToggle id={work.id} title={work.title} variant="icon" disabled={work.upcoming} />
        </span>

        {work.upcoming && (
          <span className="kicker absolute inset-x-0 bottom-0 bg-ink px-2 py-1 text-ground">
            À venir
          </span>
        )}
      </div>

      <div>
        <h3 className="text-[15px] font-extrabold leading-[1.15] tracking-[-0.015em] text-balance">
          {work.title}
        </h3>
        <p className="kicker mt-1.5 flex flex-wrap items-center gap-x-2 text-neutral-700">
          <span>{work.year}</span>
          <span aria-hidden>·</span>
          <span>{KIND_LABEL[work.kind]}</span>
          {duration && (
            <>
              <span aria-hidden>·</span>
              <span>{duration}</span>
            </>
          )}
        </p>
      </div>
    </article>
  );
}
