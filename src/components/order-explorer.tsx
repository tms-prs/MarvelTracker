"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Poster } from "@/components/poster";
import { WatchToggle } from "@/components/watch-toggle";
import { Btn, Meter, SearchField, Seg, Tag } from "@/components/ui";
import { useWatchlist } from "@/hooks/use-watchlist";
import { PHASES, SAGAS, WORKS } from "@/data/catalog";
import { overview, runtimeLabel } from "@/lib/media";
import type { Work } from "@/data/types";

type OrderMode = "release" | "chrono" | "essential";
type SagaFilter = "all" | "infinity" | "multiverse";
type KindFilter = "all" | "film" | "serie";
type ViewMode = "rail" | "list";

const ORDER_MODES: { id: OrderMode; label: string; help: string }[] = [
  {
    id: "release",
    label: "Sortie",
    help: "L'ordre dans lequel le monde les a découverts. Le meilleur pour un premier visionnage : les révélations tombent au bon moment.",
  },
  {
    id: "chrono",
    label: "Chronologique",
    help: "L'ordre des événements dans l'univers, de 1943 à aujourd'hui. Idéal pour un re-visionnage, mais il divulgâche quelques surprises.",
  },
  {
    id: "essential",
    label: "Essentiel",
    help: "Uniquement les étapes indispensables pour suivre l'intrigue principale, dans l'ordre de sortie. Environ deux fois moins long.",
  },
];

const KIND_LABEL: Record<Work["kind"], string> = {
  film: "Film",
  serie: "Série",
  special: "Spécial",
};

/** Largeur d'une cellule de la ligne — la « densité » du mockup. */
const CELL_WIDTH = 210;

export function OrderExplorer() {
  const [mode, setMode] = useState<OrderMode>("release");
  const [saga, setSaga] = useState<SagaFilter>("all");
  const [kind, setKind] = useState<KindFilter>("all");
  const [view, setView] = useState<ViewMode>("rail");
  const [hideWatched, setHideWatched] = useState(false);
  const [query, setQuery] = useState("");
  const { isWatched, markMany, ready, countIn } = useWatchlist();
  const { account, openAuth } = useAuth();

  const ordered = useMemo(() => {
    const base = mode === "essential" ? WORKS.filter((work) => work.essential) : WORKS;
    return [...base].sort((a, b) => (mode === "chrono" ? a.chrono - b.chrono : a.release - b.release));
  }, [mode]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const phasesOf = (id: SagaFilter) =>
      SAGAS.find((item) => item.id === id)?.phases ?? ([] as number[]);
    return ordered.filter((work) => {
      if (saga !== "all" && !phasesOf(saga).includes(work.phase)) return false;
      if (kind === "film" && work.kind === "serie") return false;
      if (kind === "serie" && work.kind !== "serie") return false;
      if (hideWatched && ready && isWatched(work.id)) return false;
      if (needle && !work.title.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [ordered, saga, kind, hideWatched, ready, isWatched, query]);

  const trackable = ordered.filter((work) => !work.upcoming).map((work) => work.id);
  const seen = ready ? countIn(trackable) : 0;
  const percent = trackable.length ? Math.round((seen / trackable.length) * 100) : 0;
  const activeMode = ORDER_MODES.find((item) => item.id === mode)!;

  // Comme partout : sans compte, l'action ouvre la connexion au lieu d'écrire.
  const mark = (watched: boolean) => {
    if (!account) {
      openAuth("signin");
      return;
    }
    markMany(trackable, watched);
  };

  return (
    <div className="flex flex-col">
      {/* ── Barre de progression du parcours ──────────────────────── */}
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b-2 border-divider px-5 py-6 sm:px-10">
        <p className="max-w-[62ch] text-sm leading-relaxed text-neutral-700 text-pretty">
          {activeMode.help}
        </p>
        <div className="w-full max-w-[280px]">
          <div className="kicker mb-1.5 flex justify-between text-neutral-700">
            <span>Vu</span>
            <span>
              {seen} / {trackable.length} · {percent} %
            </span>
          </div>
          <Meter percent={percent} label="Progression sur ce parcours" />
          <div className="mt-2.5 flex gap-4">
            <Btn tone="ghost" onClick={() => mark(true)}>
              Tout cocher
            </Btn>
            <Btn tone="ghost" onClick={() => mark(false)}>
              Tout décocher
            </Btn>
          </div>
        </div>
      </div>

      {/* ── Filtres ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4 border-b-2 border-divider px-5 py-4 sm:px-10">
        <Seg label="Ordre" options={ORDER_MODES} value={mode} onChange={setMode} />
        <Seg
          label="Saga"
          options={[
            { id: "all" as SagaFilter, label: "Toutes" },
            { id: "infinity" as SagaFilter, label: "Infini" },
            { id: "multiverse" as SagaFilter, label: "Multivers" },
          ]}
          value={saga}
          onChange={setSaga}
        />
        <Seg
          label="Type"
          options={[
            { id: "all" as KindFilter, label: "Tout" },
            { id: "film" as KindFilter, label: "Films" },
            { id: "serie" as KindFilter, label: "Séries" },
          ]}
          value={kind}
          onChange={setKind}
        />
        <Seg
          label="Vue"
          options={[
            { id: "rail" as ViewMode, label: "Ligne" },
            { id: "list" as ViewMode, label: "Liste" },
          ]}
          value={view}
          onChange={setView}
        />

        <label className="flex cursor-pointer items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={hideWatched}
            onChange={(event) => setHideWatched(event.target.checked)}
            className="size-4 appearance-none border-2 border-divider bg-surface checked:border-accent checked:bg-accent"
          />
          Masquer ce que j&apos;ai vu
        </label>

        <SearchField
          label="Rechercher un titre"
          value={query}
          onChange={setQuery}
          placeholder="Rechercher un titre"
          className="ml-auto w-[220px]"
        />
      </div>

      {visible.length === 0 ? (
        <p className="px-5 py-16 text-sm text-neutral-700 sm:px-10">
          Aucun titre ne correspond à ces filtres. Tout est vu ? Bien joué.
        </p>
      ) : view === "rail" ? (
        <Rail works={visible} mode={mode} />
      ) : (
        <ol className="flex flex-col">
          {visible.map((work, index) => (
            <WorkRow key={work.id} work={work} position={index + 1} mode={mode} />
          ))}
        </ol>
      )}

      {/* ── Légende ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-x-8 gap-y-3 border-t-2 border-divider px-5 py-5 text-xs text-neutral-700 sm:px-10">
        <span className="flex items-center gap-2">
          <span className="inline-block size-3.5 bg-accent" aria-hidden />
          Vu
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block size-3.5 border-2 border-ink" aria-hidden />
          Pas encore vu — cliquez un repère pour le cocher
        </span>
        <span>
          {visible.length} titre{visible.length > 1 ? "s" : ""} affiché
          {visible.length > 1 ? "s" : ""} sur {WORKS.length}
        </span>
      </div>
    </div>
  );
}

/**
 * La ligne : une seule bande horizontale, lue de gauche à droite, les
 * titres alternant au-dessus et au-dessous du filet. Chaque cellule dessine
 * son propre segment de filet, donc aucune position absolue à recalculer.
 */
function Rail({ works, mode }: { works: Work[]; mode: OrderMode }) {
  return (
    <div className="overflow-x-auto px-5 py-8 sm:px-10">
      <div className="flex w-max min-w-full">
        {works.map((work, index) => (
          <div
            key={work.id}
            className="flex flex-none flex-col"
            style={{ width: `${CELL_WIDTH}px` }}
          >
            <div className="flex h-[150px] flex-col items-start justify-end pr-6">
              {index % 2 === 0 && <RailLabel work={work} mode={mode} position={index + 1} />}
            </div>

            <div className="relative flex h-10 items-center">
              <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink" aria-hidden />
              <span className="relative -translate-x-[2px]">
                <WatchToggle
                  id={work.id}
                  title={work.title}
                  variant="marker"
                  disabled={work.upcoming}
                />
              </span>
            </div>

            <div className="flex h-[150px] flex-col items-start justify-start pr-6">
              {index % 2 === 1 && (
                <RailLabel work={work} mode={mode} position={index + 1} below />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RailLabel({
  work,
  mode,
  position,
  below,
}: {
  work: Work;
  mode: OrderMode;
  position: number;
  below?: boolean;
}) {
  const phase = PHASES.find((item) => item.id === work.phase);
  const connector = <span className="h-[22px] w-0.5 bg-divider" aria-hidden />;

  const label = (
    <>
      <div className="flex items-center gap-2">
        <Tag tone={work.kind === "film" ? "accent" : "neutral"}>{KIND_LABEL[work.kind]}</Tag>
        {work.essential && mode !== "essential" && <Tag tone="outline">Essentiel</Tag>}
      </div>
      <div className="text-base font-extrabold leading-[1.12] tracking-[-0.015em]">
        {work.title}
      </div>
      <div className="kicker text-neutral-700">
        {position} · {work.year}
        {phase && ` · ${phase.label}`}
      </div>
    </>
  );

  return (
    <div className="animate-rise flex flex-col items-start gap-2">
      {below ? (
        <>
          {connector}
          {label}
        </>
      ) : (
        <>
          {label}
          {connector}
        </>
      )}
    </div>
  );
}

/** Ligne de la vue « Liste » : affiche, métadonnées, note chronologique, synopsis. */
function WorkRow({ work, position, mode }: { work: Work; position: number; mode: OrderMode }) {
  const [open, setOpen] = useState(false);
  const { isWatched, ready } = useWatchlist();
  const watched = ready && isWatched(work.id);
  const synopsis = overview(work.id);
  const phase = PHASES.find((item) => item.id === work.phase);
  const duration = work.kind === "serie" ? `${work.episodes ?? "?"} épisodes` : runtimeLabel(work.id);

  return (
    <li
      className={`group flex gap-5 border-b border-divider px-5 py-5 transition sm:px-10 ${
        watched ? "bg-accent-100" : "hover:bg-ink/4"
      }`}
    >
      <span className="w-8 shrink-0 pt-1 text-right text-sm font-extrabold text-neutral-600 tabular-nums">
        {position}
      </span>

      <div className="relative aspect-2/3 w-16 shrink-0 bg-surface sm:w-20">
        <div className="print-bw-hover absolute inset-0 group-hover:filter-none">
          <Poster work={work} sizes="80px" />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="text-lg font-extrabold leading-[1.12] tracking-[-0.015em]">
            {work.title}
          </h3>
          <WatchToggle id={work.id} title={work.title} disabled={work.upcoming} />
        </div>

        <p className="kicker flex flex-wrap items-center gap-x-2 gap-y-1 text-neutral-700">
          <span>{work.year}</span>
          <span aria-hidden>·</span>
          <span>{KIND_LABEL[work.kind]}</span>
          {duration && (
            <>
              <span aria-hidden>·</span>
              <span>{duration}</span>
            </>
          )}
          {phase && (
            <>
              <span aria-hidden>·</span>
              <span>
                {phase.label} — {phase.saga}
              </span>
            </>
          )}
        </p>

        <div className="flex flex-wrap gap-2">
          {work.essential && mode !== "essential" && <Tag tone="outline">Essentiel</Tag>}
          {work.upcoming && <Tag tone="neutral">À venir</Tag>}
        </div>

        {mode === "chrono" && work.chronoNote && (
          <p className="border-l-2 border-accent pl-3 text-[13px] leading-relaxed text-neutral-800">
            {work.chronoNote}
          </p>
        )}

        {synopsis && (
          <>
            <Btn
              tone="ghost"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              className="self-start text-xs"
            >
              {open ? "Masquer le synopsis" : "Synopsis"}
            </Btn>
            {open && (
              <p className="max-w-[70ch] text-sm leading-relaxed text-neutral-800 text-pretty">
                {synopsis}
              </p>
            )}
          </>
        )}
      </div>
    </li>
  );
}
