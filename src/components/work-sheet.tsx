"use client";

import Image from "next/image";
import { useEffect, useId } from "react";
import { Poster } from "@/components/poster";
import { Kicker, Tag } from "@/components/ui";
import { PHASES } from "@/data/catalog";
import { castOf, profileUrl } from "@/lib/cast";
import { backdropUrl, overview, runtimeLabel, voteAverage } from "@/lib/media";
import type { CastMember, Work } from "@/data/types";

/**
 * Fiche d'une œuvre : nom, affiche, date, durée, note, synopsis, générique.
 *
 * Chargée à la demande par `WorkDialogProvider` — ne l'importez pas
 * directement, sinon la distribution repart dans le bundle de chaque page.
 *
 * Elle est le seul « verre » du site (`work-glass` dans globals.css) : un
 * rouge translucide posé sur l'image du film. Le reste suit le système —
 * angles droits, filets de 2px, tout aligné à gauche, photos en noir et blanc,
 * ce qui donne ici un bichrome rouge plutôt qu'un gris.
 */
export default function WorkSheet({ work, onClose }: { work: Work; onClose: () => void }) {
  const titleId = useId();
  const banner = backdropUrl(work.id, "w1280");
  const synopsis = overview(work.id);
  const cast = castOf(work.id);
  // Pas de note pour une œuvre non sortie : TMDB n'a que des votes d'attente.
  const vote = work.upcoming ? null : voteAverage(work.id);
  const phase = PHASES.find((item) => item.id === work.phase);
  const duration =
    work.kind === "serie" ? `${work.episodes ?? "?"} épisodes` : runtimeLabel(work.id);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    // Empêche l'arrière-plan de défiler sous la fenêtre.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[290] flex items-start justify-center overflow-y-auto bg-ink/75 px-4 py-8 sm:items-center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-rise relative w-full max-w-[880px] overflow-hidden border-2 border-neutral-400"
      >
        {/* L'image du film derrière le verre : c'est elle que `backdrop-filter`
            floute, le rouge n'étant qu'un voile par-dessus. Elle est aussi
            floutée ici, pour tenir là où backdrop-filter n'est pas appliqué. */}
        {banner && (
          <Image
            src={banner}
            alt=""
            fill
            sizes="880px"
            className="print-bw scale-110 object-cover object-[center_30%] opacity-80 blur-[2px]"
          />
        )}

        <div className="work-glass relative">
          {/* ── En-tête ───────────────────────────────────────────────── */}
          <div className="flex items-start justify-between gap-5 border-b-2 border-divider px-5 py-5 sm:px-7">
            <div className="min-w-0">
              <Kicker tone="ink" className="mb-2.5 text-neutral-800">
                {KIND_LABEL[work.kind]}
                {phase && ` · ${phase.label} — ${phase.saga}`}
              </Kicker>
              <h2 id={titleId} className="display-3 max-w-[24ch] text-balance">
                {work.title}
              </h2>
              {(work.essential || work.upcoming) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {work.essential && <Tag tone="outline">Étape essentielle</Tag>}
                  {work.upcoming && <Tag tone="neutral">À venir</Tag>}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la fiche"
              className="grid size-9 shrink-0 place-items-center border-2 border-divider transition hover:bg-ink/12"
            >
              <svg
                viewBox="0 0 20 20"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
          </div>

          {/* ── Affiche, faits, synopsis ──────────────────────────────────
              L'affiche reste en colonne même sur téléphone, mais étroite :
              en pleine largeur, ses 2/3 mangeaient tout l'écran avant le
              premier mot de synopsis. */}
          <div className="grid grid-cols-[104px_minmax(0,1fr)] sm:grid-cols-[200px_minmax(0,1fr)]">
            {/* Affiche en couleurs, sur instruction du propriétaire : dans la
                fiche, l'affiche et les portraits du générique sont l'objet
                même de la fenêtre, pas de la photographie de décor. Seul le
                fond derrière le verre reste en noir et blanc. */}
            <div className="relative aspect-2/3 border-r-2 border-divider bg-surface">
              <Poster work={work} sizes="(max-width: 640px) 104px, 200px" />
            </div>

            <div className="flex min-w-0 flex-col">
              <dl className="grid border-b-2 border-divider sm:grid-cols-3">
                <Fact label="Date de sortie" value={releaseLabel(work)} />
                <Fact label={work.kind === "serie" ? "Épisodes" : "Durée"} value={duration ?? "—"} />
                <Fact label="Note TMDB" value={vote !== null ? <Stars value={vote} /> : "—"} />
              </dl>

              {synopsis ? (
                <p className="px-4 py-4 text-sm leading-relaxed text-neutral-800 text-pretty sm:px-6 sm:py-5">
                  {synopsis}
                </p>
              ) : (
                <p className="px-4 py-4 text-sm text-neutral-700 sm:px-6 sm:py-5">
                  Pas encore de synopsis pour ce titre.
                </p>
              )}
            </div>
          </div>

          {/* ── Générique ────────────────────────────────────────────── */}
          {cast.length > 0 && (
            <div className="border-t-2 border-divider px-5 py-5 sm:px-7">
              <Kicker tone="ink" className="mb-4 text-neutral-800">
                Au générique
              </Kicker>
              {/* Défilement latéral sur cette seule bande, jamais sur la page. */}
              <ul className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1.5">
                {cast.map((person) => (
                  <CastCard key={`${person.name}-${person.character}`} person={person} />
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const KIND_LABEL: Record<Work["kind"], string> = {
  film: "Film",
  serie: "Série",
  special: "Spécial",
};

const DAY_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const MONTH_FORMAT = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

/**
 * Les dates des œuvres à venir sont approximatives (`Work.releaseDate` le
 * dit) : on n'affiche alors que le mois, pour ne pas annoncer un jour faux.
 */
function releaseLabel(work: Work): string {
  const date = new Date(`${work.releaseDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(work.year);
  return work.upcoming ? `Prévu en ${MONTH_FORMAT.format(date)}` : DAY_FORMAT.format(date);
}

/**
 * Cellule de la grille de faits : intitulé en surtitre, valeur en gras.
 * Empilée sur téléphone, en trois colonnes ensuite — la cloison change donc
 * de bord avec la direction de la grille.
 */
function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border-b-2 border-divider px-4 py-3 last:border-b-0 sm:border-b-0 sm:border-r-2 sm:px-5 sm:py-4 sm:last:border-r-0">
      <dt className="kicker text-neutral-700">{label}</dt>
      <dd className="mt-1.5 text-[15px] font-extrabold leading-tight">{value}</dd>
    </div>
  );
}

function CastCard({ person }: { person: CastMember }) {
  const portrait = profileUrl(person.profilePath);
  const initials = person.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <li className="w-[96px] shrink-0">
      <div className="relative aspect-2/3 bg-surface">
        {portrait ? (
          <Image src={portrait} alt="" fill sizes="96px" className="object-cover object-top" />
        ) : (
          <span
            className="absolute inset-0 grid place-items-center text-lg font-extrabold text-neutral-600"
            aria-hidden
          >
            {initials}
          </span>
        )}
      </div>
      <p className="mt-2 text-[12px] font-extrabold leading-tight">{person.name}</p>
      {person.character && (
        <p className="mt-0.5 text-[11px] leading-tight text-neutral-700">{person.character}</p>
      )}
    </li>
  );
}

/** Note sur cinq, en accent de la fenêtre. Le chiffre reste lisible seul. */
function Stars({ value }: { value: number }) {
  const filled = Math.round(value / 2);

  return (
    <span className="flex items-center gap-2">
      <span className="flex gap-0.5 text-accent" aria-hidden>
        {[0, 1, 2, 3, 4].map((index) => (
          <svg
            key={index}
            viewBox="0 0 20 20"
            className="size-3.5"
            fill={index < filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.6}
          >
            <path d="M10 1.6l2.6 5.5 5.9.8-4.3 4.2 1 6-5.2-2.9-5.2 2.9 1-6L1.5 7.9l5.9-.8z" />
          </svg>
        ))}
      </span>
      <span className="tabular-nums">{value.toFixed(1)}</span>
      <span className="kicker text-neutral-700">/ 10</span>
    </span>
  );
}
